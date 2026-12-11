import { extractFaqSection, extractHeadings, firstBodyImage } from '@/lib/markdown'
import { BlogLayout } from '@/components/blog/BlogLayout'
import { PillarLayout } from '@/components/blog/PillarLayout'
import type { LocalizedBlogPost } from '@/types/supabase'

// 文章正文的渲染主体。
// 正式页（静态生成）和预览页（强制动态）都用这一个组件渲染，
// 两条路径唯一的区别是「怎么把 post 取出来」，取到之后的渲染必须完全一致 ——
// 否则预览看到的排版就不是读者最终看到的排版，预览也就失去意义了。
interface BlogArticleProps {
  post: LocalizedBlogPost
  lng: string
  tocTitle: string
  faqTitle: string
}

const stripMarkdown = (value: string) =>
  value
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[`*_>#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export async function BlogArticle({ post, lng, tocTitle, faqTitle }: BlogArticleProps) {
  const markdownSource = post.body || ''

  const metaData = post.meta_data as Record<string, unknown> | null
  const resolvedTemplate = metaData?.template === 'pillar' ? 'pillar' : 'blog'
  const tocEnabled = (metaData?.toc as { enabled?: boolean } | undefined)?.enabled !== false

  const { content: contentWithoutFaq, faqs } = extractFaqSection(markdownSource)
  const headings = extractHeadings(contentWithoutFaq)

  // Article 结构化数据。Google 的图片文档明确写着「必须提供图片属性字段
  // 才能显示标记」—— image 是拿到富媒体结果的前提，不是可选项。
  // 图片优先用头图，没有就取正文第一张。
  const primaryImage = post.featured_image || firstBodyImage(markdownSource)

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  const articleJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || undefined,
    inLanguage: lng,
    author: post.meta_data?.author_name?.trim()
      ? { '@type': 'Person', name: post.meta_data.author_name.trim() }
      : { '@type': 'Organization', name: 'hello esims', url: siteUrl ? `${siteUrl}/${lng}/about-us#redaktion` : undefined },
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || post.published_at || undefined,
    image: primaryImage ? [primaryImage] : undefined,
    mainEntityOfPage: siteUrl
      ? {
          '@type': 'WebPage',
          '@id': `${siteUrl}/${lng}/blog/${post.slug.replace(/^\/+/, '')}`,
        }
      : undefined,
  })

  const faqJsonLd =
    faqs.length > 0
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: stripMarkdown(faq.answer || ''),
            },
          })),
        })
      : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd }} />
      {faqJsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      ) : null}
      {resolvedTemplate === 'pillar' ? (
        <PillarLayout
          post={post}
          lng={lng}
          mdxSource={contentWithoutFaq}
          headings={headings}
          faqs={faqs}
          tocTitle={tocTitle}
          faqTitle={faqTitle}
          showToc={tocEnabled}
        />
      ) : (
        <BlogLayout post={post} lng={lng} mdxSource={markdownSource} />
      )}
    </>
  )
}
