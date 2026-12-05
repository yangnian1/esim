import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { productPath } from '@/lib/product-url'
import Image from 'next/image'
import { getPublishedPosts } from '@/lib/blog'
import { ArticleByline } from '@/components/blog/ArticleByline'
import { formatPrice } from '@/lib/mock-data'
import { getProducts, getLandingPagesForLocale } from '@/lib/supabase-services'
import { ProductImage } from '@/components/ProductImage'
import { PriceChecked } from '@/components/PriceChecked'
import { productImageAlt } from '@/lib/product-image'
import { MapPin } from 'lucide-react'

export const revalidate = 3600

// 静态翻译映射
const translations: Record<string, Record<string, string>> = {
  en: {
    destinations_title: 'Popular Destinations',
    destinations_desc: 'Country guides with plan comparisons, activation steps and FAQs.',
    destinations_cta: 'View guide',
    title: 'Global eSIM Service',
    subtitle: 'Stay connected worldwide with our reliable eSIM solutions',
    guides_title: 'Travel eSIM guides',
    learn_more: 'Learn More',
    view_all_products: 'View All Products',
    view_all_articles: 'View All Articles',
    featured_products: 'Featured Products',
    no_products: 'No products available',
    validity: 'Validity',
    days: 'days',
    country: 'Country',
    view_details: 'View Details',
  },
  zh: {
    destinations_title: '热门目的地',
    destinations_desc: '分国家的选购指南：套餐对比、激活步骤与常见问题。',
    destinations_cta: '查看指南',
    title: '全球 eSIM 服务',
    subtitle: '使用我们可靠的 eSIM 解决方案保持全球连接',
    guides_title: '旅行 eSIM 指南',
    learn_more: '了解更多',
    view_all_products: '查看所有产品',
    view_all_articles: '查看所有文章',
    featured_products: '精选产品',
    no_products: '暂无产品',
    validity: '有效期',
    days: '天',
    country: '国家',
    view_details: '查看详情',
  },
  de: {
    destinations_title: 'Beliebte Reiseziele',
    destinations_desc: 'Länder-Ratgeber mit Tarifvergleich, Aktivierung und häufigen Fragen.',
    destinations_cta: 'Zum Ratgeber',
    title: 'eSIM für die Türkei: Tarife und Tipps für deine Reise',
    subtitle: 'Vergleiche Datenvolumen, Laufzeit und Preis. Unsere Ratgeber erklären, wie du deine eSIM einrichtest und in der Türkei erreichbar bleibst.',
    guides_title: 'Ratgeber für deine Reise',
    learn_more: 'Türkei-Tarife vergleichen',
    view_all_products: 'Alle Tarife ansehen',
    view_all_articles: 'Alle Ratgeber lesen',
    featured_products: 'Ausgewählte Datentarife',
    no_products: 'Keine Produkte verfügbar',
    validity: 'Gültigkeit',
    days: 'Tage',
    country: 'Land',
    view_details: 'Details anzeigen',
  },
}

// 产品列表组件（用于首页）
async function FeaturedProducts({ lng }: { lng: string }) {
  const t = (key: string) => translations[lng]?.[key] || translations['en']?.[key] || key

  // 获取前6个产品
  const { data: products, error } = await getProducts({
    locale: lng,
    page: 1,
    pageSize: 6,
  })

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">{error}</p>
        <Link
          href={`/${lng}/products`}
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          {t('view_all_products')}
        </Link>
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">{t('no_products')}</p>
        <Link
          href={`/${lng}/products`}
          className="inline-block bg-[#F97316] text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors shadow-md"
        >
          {t('view_all_products')}
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl shadow-md border border-[#E0F2FE] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
          >
            {/* 产品图片 */}
            <ProductImage
              imageUrl={product.image_url}
              alt={productImageAlt(product, lng)}
              country={product.country}
            />

            <div className="p-6">
              <h3 className="text-xl font-bold text-[#0C4A6E] mb-2 group-hover:text-[#0EA5E9] transition-colors">
                {product.name}
              </h3>

              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {product.short_description || product.description}
              </p>

              {/* 产品信息 */}
              <div className="space-y-3 mb-6 bg-slate-50 p-3 rounded-lg">
                {product.country && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{t('country')}:</span>
                    <span className="font-medium text-gray-800">{lng === 'de' && product.country === 'Turkey' ? 'Türkei' : product.country}</span>
                  </div>
                )}
                {product.validity_days && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{t('validity')}:</span>
                    <span className="font-medium text-gray-800">
                      {product.validity_days} {t('days')}
                    </span>
                  </div>
                )}
              </div>

              {/* 价格和按钮 */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-2xl font-bold text-[#0EA5E9]">
                    {formatPrice(product.price, product.currency || 'USD', lng)}
                  </span>
                  <PriceChecked date={product.last_synced_at} lng={lng} />
                </div>
                <Link
                  href={productPath(lng, product)}
                  className="px-5 py-2.5 bg-[#F97316] text-white rounded-lg hover:bg-orange-600 hover:shadow-md transition-all text-sm font-semibold"
                >
                  {t('view_details')}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 查看所有产品按钮 */}
      <div className="text-center">
        <Link
          href={`/${lng}/products`}
          className="inline-block bg-white text-[#0EA5E9] border-2 border-[#0EA5E9] px-10 py-3 rounded-full font-bold hover:bg-[#0EA5E9] hover:text-white transition-all duration-300"
        >
          {t('view_all_products')}
        </Link>
      </div>
    </>
  )
}

// 逐语种的 title/description。
// 这几个页面原来一个 metadata 都没有，全部继承根 layout 那句英文标题，
// 12 个 URL 共用一个 title —— 对多语种站是致命的。
const SEO_COPY = {
  de: {
    title: 'hello esims – eSIM-Ratgeber für deine Türkei-Reise',
    description: 'Plane deine Türkei-Reise mit unserem eSIM-Ratgeber. Hier findest du den Tarifvergleich sowie Hilfe zur Einrichtung und zum Telefonieren unterwegs.',
  },
  en: {
    title: 'Travel eSIM – Compare Data Plans',
    description: 'Compare travel eSIMs, find the right data plan for your destination and get online as soon as you land.',
  },
  zh: {
    title: '旅行 eSIM — 套餐对比',
    description: '对比旅行 eSIM 套餐，为目的地挑选合适的流量方案，落地即可上网。',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>
}): Promise<Metadata> {
  const { lng } = await params
  return buildPageMetadata({ lng, path: (l) => `/${l}`, copy: SEO_COPY })
}

/**
 * 热门目的地：指向程序化落地页的站内入口。
 *
 * 落地页是这个站商业价值最高的一类页面（"eSIM Türkei" 这类头部词），
 * 但它只出现在 sitemap 里的话就是**孤儿页** —— sitemap 只帮助「被发现」，
 * 站内链接才传递权重、才表明这个页面重要。所以入口放在首页而不是页脚。
 *
 * 数据来自 landing_pages，新增一个国家的落地页会自动出现在这里，不用改代码。
 * 当前语种没有任何落地页时整块不渲染，避免出现空标题。
 */
async function Destinations({ lng }: { lng: string }) {
  const t = (key: string) => translations[lng]?.[key] || translations['en']?.[key] || key
  const { data: pages } = await getLandingPagesForLocale(lng)

  if (pages.length === 0) return null
  // 德语首屏已经直接链接到土耳其，只有这一个目的地时不用重复展示。
  if (lng === 'de' && pages.length === 1 && pages[0].slug === 'esim-tuerkei') return null

  return (
    <section className="py-20 bg-white border-t border-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0C4A6E] mb-4">
            {t('destinations_title')}
          </h2>
          <div className="w-24 h-1 bg-[#F97316] mx-auto rounded-full"></div>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">{t('destinations_desc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {pages.map((page) => (
            <Link
              key={page.slug}
              href={`/${lng}/${page.slug}`}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:border-[#0EA5E9] hover:shadow-md transition-all flex flex-col"
            >
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-5 h-5 text-[#0EA5E9]" />
                <h3 className="text-lg font-bold text-[#0C4A6E]">
                  {page.countryName ?? page.h1}
                </h3>
              </div>
              {page.intro && (
                <p className="text-sm text-gray-600 flex-grow line-clamp-3">{page.intro}</p>
              )}
              <span className="mt-4 text-sm font-medium text-[#0EA5E9] group-hover:underline">
                {t('destinations_cta')} →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

async function TravelGuides({ lng }: { lng: string }) {
  const copy = translations[lng] || translations.en
  const { data: posts } = await getPublishedPosts(lng, 4)
  const guides = posts.filter((post) => post.title.trim() && post.body.trim())
  if (guides.length === 0) return null

  return (
    <section aria-labelledby="travel-guides" className="border-b border-sky-100 bg-white py-12 md:py-16">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="travel-guides" className="text-3xl font-bold text-[#0C4A6E]">{copy.guides_title}</h2>
          <Link href={`/${lng}/blog`} className="text-sm font-semibold text-sky-800 underline underline-offset-4">
            {copy.view_all_articles}
          </Link>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {guides.map((post) => (
            <li key={post.id}>
              <Link
                href={`/${lng}/blog/${post.slug.replace(/^\/+/, '')}`}
                className="group block h-full rounded-xl border border-sky-100 bg-sky-50/50 p-5 hover:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800"
              >
                <h3 className="text-lg font-semibold leading-snug text-[#0C4A6E] group-hover:underline">{post.title}</h3>
                {post.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700">{post.excerpt}</p>}
                <div className="mt-3">
                  <ArticleByline post={post} lng={lng} inCard />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default async function Home({ params }: { params: Promise<{ lng: string }> }) {
  const { lng } = await params
  const t = (key: string) => translations[lng]?.[key] || translations['en']?.[key] || key

  return (
    <main className="flex min-h-screen flex-col bg-[#F0F9FF]">
      {/* Hero Section with Image Background */}
      <section className="relative overflow-hidden bg-blue-950 py-16 text-white md:py-28">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero_bg.png"
            alt=""
            fill
            sizes="100vw"
            preload
            className="object-cover"
          />
          <div className="absolute inset-0 bg-blue-950/75"></div>
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="mx-auto mb-6 max-w-4xl text-balance text-4xl font-extrabold tracking-tight md:text-6xl">
            {t('title')}
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed text-blue-50 md:text-xl">
            {t('subtitle')}
          </p>

          <Link
            href={lng === 'de' ? '/de/esim-tuerkei' : `/${lng}/products`}
            className="inline-block rounded-full bg-[#F97316] px-7 py-4 font-bold text-slate-950 shadow-xl hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {t('learn_more')}
          </Link>
        </div>
      </section>

      {lng === 'de' && (
        <section aria-labelledby="tarifwahl" className="border-b border-sky-100 bg-white py-12">
          <div className="container mx-auto max-w-4xl px-4">
            <h2 id="tarifwahl" className="text-2xl font-bold text-[#0C4A6E] md:text-3xl">
              Welche eSIM passt zu deiner Türkei-Reise?
            </h2>
            <p className="mt-4 leading-relaxed text-slate-700">
              Zähle zuerst die Tage, an denen du unterwegs Internet brauchst. Landest du am Samstag
              und fliegst am nächsten Samstag abends zurück, kann ein 7-Tage-Tarif schon vor dem Rückflug auslaufen.
              Schau danach in den Einstellungen deines Handys nach, wie viele mobile Daten du in einer typischen
              Woche verbrauchst. Plane zusätzliches Volumen ein, wenn du deinen Laptop per Hotspot verbinden möchtest.
            </p>
            <p className="mt-3 leading-relaxed text-slate-700">
              Für WhatsApp-Anrufe reicht eine Datenverbindung. Möchtest du normale Telefonnummern anrufen
              oder auf deiner deutschen Nummer erreichbar bleiben, hilft dir unser{' '}
              <Link href="/de/blog/esim-tuerkei-telefonieren" className="font-semibold text-sky-800 underline">Ratgeber zum Telefonieren</Link>.
            </p>
            <Link href="/de/esim-tuerkei#tariffinder" className="mt-5 inline-block font-semibold text-sky-800 underline underline-offset-4">
              Tarif nach Reisedauer und Datenbedarf finden
            </Link>
          </div>
        </section>
      )}
      <TravelGuides lng={lng} />

      <Destinations lng={lng} />

      {/* Products Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0C4A6E] mb-4">{t('featured_products')}</h2>
            {lng === 'de' && (
              <p className="mx-auto mb-4 max-w-2xl text-slate-700">
                Die Redaktion von hello esims prüft die Preise auf den Anbieterseiten.
                Bei gekennzeichneten Werbelinks können wir eine Provision erhalten.
                {' '}<Link href="/de/about-us#redaktion" className="font-semibold text-sky-800 underline">So vergleichen wir Tarife</Link>
              </p>
            )}
            <div className="w-24 h-1 bg-[#F97316] mx-auto rounded-full"></div>
          </div>

          <FeaturedProducts lng={lng} />
        </div>
      </section>

    </main>
  )
}
