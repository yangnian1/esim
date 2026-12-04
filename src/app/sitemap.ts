import { MetadataRoute } from 'next'
import { languages, fallbackLng } from '@/i18n/settings'
import { productPath } from '@/lib/product-url'
import {
  getProducts,
  getPublishedLandingPages,
  getPublishedPostLocales,
  getPublishedPostImages,
} from '@/lib/supabase-services'

// sitemap 一次性取完，不能用服务层的默认分页
// （getBlogPosts 默认 pageSize=10、getProducts 默认 20，
//   照默认值取会导致只有最新几条进 sitemap）
const SITEMAP_PAGE_SIZE = 1000

// sitemap 必须能在不重新部署的情况下更新。
// 没有这一行时它是构建时静态生成的（next build 输出里的 ○），
// 后台发一篇新文章、调完 /api/revalidate，文章页上线了，
// sitemap 里却还是旧的一份 —— 要等下次部署才跟上。
//
// 一小时是兜底；发布后调 /api/revalidate 会立刻刷新它（那边显式刷了这个路径）。
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawBaseUrl = process.env.NEXT_PUBLIC_SITE_URL
  if (!rawBaseUrl) {
    console.warn(
      '[sitemap] 未配置 NEXT_PUBLIC_SITE_URL，生成的将是占位域名，不要在这种状态下提交给搜索引擎'
    )
  }
  const baseUrl = (rawBaseUrl || 'https://your-domain.com').replace(/\/$/, '')

  // 每条 URL 都带上全语种 hreflang + x-default，指向 en
  const alternatesFor = (path: (lng: string) => string) => ({
    languages: {
      ...Object.fromEntries(languages.map((l) => [l, `${baseUrl}${path(l)}`])),
      'x-default': `${baseUrl}${path(fallbackLng)}`,
    },
  })

  const staticEntries: MetadataRoute.Sitemap = []
  for (const lng of languages) {
    staticEntries.push(
      {
        url: `${baseUrl}/${lng}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1.0,
        alternates: alternatesFor((l) => `/${l}`),
      },
      {
        url: `${baseUrl}/${lng}/products`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
        alternates: alternatesFor((l) => `/${l}/products`),
      },
      {
        url: `${baseUrl}/${lng}/blog`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
        alternates: alternatesFor((l) => `/${l}/blog`),
      }
    )
  }
  // 注意：/[lng]/orders 不进 sitemap —— 联盟模式下没有站内订单，
  // 那个页面只是历史占位页，收录它等于给搜索引擎一个空页面。

  const { data: products } = await getProducts({
    locale: fallbackLng,
    pageSize: SITEMAP_PAGE_SIZE,
  })
  const productEntries: MetadataRoute.Sitemap = (products ?? []).flatMap((product) =>
    languages.map((lng) => ({
      url: baseUrl + productPath(lng, product),
      ...(product.image_url ? { images: [product.image_url] } : {}),
      lastModified: product.updated_at ? new Date(product.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates: alternatesFor((l) => productPath(l, product)),
    }))
  )

  // 只收录**真正有该语种译文**的文章 URL。
  // 以前这里是 languages × posts 的笛卡尔积，结果没有英文版的文章
  // 也会生成 /en/blog/xxx —— 页面几乎是空的，却带着 hreflang 声称自己是有效的英文版。
  const { data: postLocales } = await getPublishedPostLocales()

  // 图片站点地图：Google 说它能帮忙发现「可能遗漏的图片」，
  // 而图片搜索对内容站是一条独立的流量来源。
  const { data: postImages } = await getPublishedPostImages()
  const imagesByKey = new Map<string, string[]>()
  for (const row of postImages ?? []) {
    imagesByKey.set(
      `${row.locale}:${row.slug}`,
      row.images.map((img) => img.url)
    )
  }

  const blogEntries: MetadataRoute.Sitemap = (postLocales ?? []).flatMap((post) =>
    post.locales.map((lng) => ({
      url: `${baseUrl}/${lng}/blog/${post.slug}`,
      images: imagesByKey.get(`${lng}:${post.slug}`),
      lastModified: post.updated_at ? new Date(post.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      // hreflang 只列这篇文章真实存在的语种；只有一个语种时不输出
      alternates:
        post.locales.length > 1
          ? {
              languages: Object.fromEntries(
                post.locales.map((l) => [l, `${baseUrl}/${l}/blog/${post.slug}`])
              ),
            }
          : undefined,
    }))
  )

  // 程序化落地页。注意这里**不做** languages × slugs 的笛卡尔积 ——
  // 每条 landing_pages 行自带 locale，只有真实存在的组合才进 sitemap。
  const { data: landings } = await getPublishedLandingPages()
  const landingRows = (landings ?? []).filter((row) => languages.includes(row.locale))
  const slugCount = new Map<string, string[]>()
  for (const row of landingRows) {
    const slug = row.slug.replace(/^\/+/, '')
    slugCount.set(slug, [...(slugCount.get(slug) ?? []), row.locale])
  }
  const landingEntries: MetadataRoute.Sitemap = landingRows.map((row) => {
    const slug = row.slug.replace(/^\/+/, '')
    const locales = slugCount.get(slug) ?? [row.locale]
    return {
      url: `${baseUrl}/${row.locale}/${slug}`,
      lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      // hreflang 只列这个 slug 真实存在的语种
      alternates:
        locales.length > 1
          ? { languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}/${slug}`])) }
          : undefined,
    }
  })

  return [...staticEntries, ...productEntries, ...blogEntries, ...landingEntries]
}
