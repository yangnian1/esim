import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight, Calculator, ChartNoAxesColumn, Compass, MapPin, PhoneCall,
  PlaneLanding, ScanLine, ShieldCheck, SlidersHorizontal,
} from 'lucide-react'
import { ArticleByline } from '@/components/blog/ArticleByline'
import { getPublishedPosts } from '@/lib/blog'
import { buildPageMetadata } from '@/lib/seo'
import { getLandingPagesForLocale } from '@/lib/supabase-services'

export const revalidate = 3600

const copy = {
  de: {
    title: 'hello esims – Reise-eSIM, Roaming und Internet im Urlaub',
    description: 'Plane mit hello esims dein mobiles Internet im Urlaub. Vergleiche Türkei-Tarife, berechne Roamingkosten und richte deine eSIM vor der Reise ein.',
    guides: 'Neu im Ratgeber',
    seeAll: 'Alle Ratgeber',
    destinations: 'Weitere Reiseziele',
  },
  en: {
    title: 'hello esims – Mobile internet and eSIMs for travel',
    description: 'Compare travel eSIMs, choose a data plan and learn how to set up your phone before you travel.',
    guides: 'Latest guides',
    seeAll: 'All guides',
    destinations: 'Destinations',
  },
  zh: {
    title: 'hello esims – 旅行上网与 eSIM 指南',
    description: '根据旅程和流量需求比较旅行 eSIM 套餐，了解漫游费用与手机设置。',
    guides: '最新旅行指南',
    seeAll: '全部指南',
    destinations: '旅行目的地',
  },
}

type Locale = keyof typeof copy
type HomeProps = { params: Promise<{ lng: Locale }> }

export async function generateMetadata({ params }: HomeProps): Promise<Metadata> {
  const { lng } = await params
  return buildPageMetadata({ lng, path: (l) => `/${l}`, copy })
}

function SiteIdentity({ lng }: { lng: Locale }) {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  if (!base) return null
  const name = 'hello esims'
  const url = `${base}/${lng}`
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name, url, inLanguage: lng,
    description: copy[lng].description,
    publisher: { '@type': 'Organization', name, url, logo: `${base}/logo.png` },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
}

const wrap = 'mx-auto w-full max-w-[1220px] px-5 sm:px-8'
const heading = 'text-[1.7rem] font-bold leading-tight tracking-tight text-[#103650] sm:text-3xl'
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-800'
const hub = '/de/esim-tuerkei'
const calculator = '/de/blog/tuerkei-roaming-vergleich#kostenrechner-fur-deine-turkei-reise'

function TravelIntro() {
  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-[#eff9fc]">
      <div className={wrap}>
        <div className="relative z-10 pt-9 sm:pt-12 md:w-[55%] md:py-16 lg:py-[4.75rem]">
          <p className="mb-4 flex items-center gap-2 text-sm font-bold tracking-wide text-[#066978]">
            <Compass size={20} aria-hidden /> Reise-eSIM &amp; Roaming
          </p>
          <h1 id="home-title" className="text-[clamp(2rem,9vw,3.1rem)] font-bold leading-[1.07] tracking-[-0.045em] text-[#103650] md:text-[clamp(2.45rem,4.6vw,3.9rem)]">
            Dein Ratgeber für <span className="block text-[#007781]">mobiles Internet</span> auf Reisen
          </h1>
          <p className="mt-5 max-w-[30rem] text-pretty text-base leading-relaxed text-slate-700 md:max-w-[86%] lg:max-w-[30rem] lg:text-lg">
            Reicht dein deutscher Tarif für die Türkei? Prüfe, was dich Daten und Anrufe mit und ohne Reise-eSIM kosten.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-8">
            <Link href={hub} className={`${focus} inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#ff893e] px-6 py-3 font-bold text-slate-950 transition-colors hover:bg-orange-300`}>
              Türkei-Tarife vergleichen <ArrowRight size={19} aria-hidden />
            </Link>
            <Link href={calculator} className={`${focus} inline-flex min-h-11 items-center gap-2 font-semibold text-[#0c4966] hover:underline hover:underline-offset-4`}>
              <Calculator size={19} aria-hidden /> Roaming berechnen
            </Link>
          </div>
        </div>
      </div>
      <div className="relative -mt-4 ml-auto aspect-[1.78] w-full md:absolute md:inset-y-0 md:right-0 md:mt-0 md:aspect-auto md:w-[57%] 2xl:left-[46%] 2xl:w-auto min-[1800px]:max-w-[960px] min-[1800px]:ml-0 min-[1800px]:mask-r-from-90%">
        <Image src="/images/istanbul-bosporus.svg" alt="" fill preload unoptimized
          className="object-cover object-[center_65%] md:object-[47%_60%]" />
        <div className="absolute inset-0 bg-linear-to-b from-[#eff9fc] to-transparent to-20% md:bg-linear-to-r md:via-[#eff9fc]/90 md:via-14% md:to-43%" />
      </div>
    </section>
  )
}

const tasks = [
  {
    title: 'Datenbedarf schätzen',
    text: 'Wie viele GB brauche ich für Karten, WhatsApp und Videos?',
    href: '/de/blog/tuerkei-datenvolumen',
    icon: ChartNoAxesColumn, color: 'bg-sky-100 text-sky-800',
  },
  {
    title: 'Tarif finden',
    text: 'Welches Paket reicht vom ersten Tag bis zum Rückflug?',
    href: `${hub}#tariffinder`,
    icon: SlidersHorizontal, color: 'bg-teal-100 text-teal-800',
  },
  {
    title: 'eSIM einrichten',
    text: 'Was stelle ich vor dem Abflug auf dem iPhone oder Android-Handy ein?',
    href: '/de/blog/esim-tuerkei-aktivieren',
    icon: ScanLine, color: 'bg-orange-100 text-orange-800',
  },
  {
    title: 'Nach Hause telefonieren',
    text: 'Wie rufe ich in Deutschland an und bleibe für SMS erreichbar?',
    href: '/de/blog/esim-tuerkei-telefonieren',
    icon: PhoneCall, color: 'bg-indigo-100 text-indigo-800',
  },
]

function TravelHelp() {
  return (
    <section aria-labelledby="tarifwahl" className={`${wrap} py-10 sm:py-14`}>
      <h2 id="tarifwahl" className={`${heading} scroll-mt-24`}>Wobei brauchst du Hilfe?</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {tasks.map(({ title, text, icon: Icon, color, href }) => (
          <li key={href}>
            <Link href={href} className={`${focus} group grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-2xl border border-slate-200 p-4 transition-colors hover:border-teal-600 sm:grid-cols-[1fr_auto] sm:content-start sm:p-5`}>
              <span className={`${color} inline-flex size-11 items-center justify-center rounded-xl`}>
                <Icon aria-hidden size={23} />
              </span>
              <div className="sm:order-last sm:col-span-2 sm:mt-4">
                <h3 className="font-bold leading-snug text-[#103650] group-hover:text-teal-800 lg:text-[1.05rem]">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
              <ArrowRight aria-hidden size={18} className="text-slate-500 group-hover:text-teal-800" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-[#f1f8fa] px-5 py-4 text-sm sm:text-base">
        <h3 className="flex items-center gap-3 font-semibold text-[#103650]">
          <PlaneLanding aria-hidden size={21} /> WLAN und Anreise ab Flughafen
        </h3>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <Link href="/de/blog/esim-istanbul" className={`${focus} py-1 font-semibold text-sky-800 underline underline-offset-4`}>Istanbul (IST &amp; SAW)</Link>
          <Link href="/de/blog/esim-antalya" className={`${focus} py-1 font-semibold text-sky-800 underline underline-offset-4`}>Antalya (AYT)</Link>
        </div>
      </div>
    </section>
  )
}

// The German hero already features Türkiye. Future destinations appear automatically.
async function Destinations({ lng }: { lng: Locale }) {
  const { data } = await getLandingPagesForLocale(lng)
  const pages = data.filter(page => `/${lng}/${page.slug}` !== hub)
  if (!pages.length) return null

  return (
    <section className={`${wrap} pb-12`}>
      <h2 className={heading}>{copy[lng].destinations}</h2>
      <ul className="mt-5 flex flex-wrap gap-4">
        {pages.map(page => (
          <li key={page.slug}>
            <Link href={`/${lng}/${page.slug}`} className={`${focus} inline-flex items-center gap-2 rounded-full border border-sky-200 px-5 py-3 font-semibold text-sky-900 hover:bg-sky-50`}>
              <MapPin size={18} aria-hidden /> {page.countryName || page.h1}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

async function LatestGuides({ lng }: { lng: Locale }) {
  const { data: posts } = await getPublishedPosts(lng, 3)
  const guides = posts.filter(post => post.title.trim() && post.body.trim())
  if (!guides.length) return null

  return (
    <section aria-labelledby="travel-guides" className="border-y border-slate-200 bg-[#f7fafb] py-10 sm:py-14">
      <div className={wrap}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="travel-guides" className={`${heading} scroll-mt-24`}>{copy[lng].guides}</h2>
          <Link href={`/${lng}/blog`} className={`${focus} inline-flex items-center gap-2 py-2 font-semibold text-sky-800 hover:underline`}>
            {copy[lng].seeAll} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <ul className="mt-5 grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {guides.map(post => (
            <li key={post.id} className="py-5 first:pt-0 last:pb-0 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0 lg:px-8">
              <Link href={`/${lng}/blog/${post.slug.replace(/^\/+/, '')}`} className={`${focus} group flex h-full flex-col`}>
                <h3 className="text-lg font-bold leading-snug text-[#103650] group-hover:underline group-hover:underline-offset-4 lg:text-xl">{post.title}</h3>
                {post.excerpt && <p className="mt-3 text-[0.95rem] leading-relaxed text-slate-700">{post.excerpt}</p>}
                <div className="mt-auto pt-4">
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

function ComparisonMethod() {
  return (
    <section aria-labelledby="method" className={`${wrap} grid gap-4 py-10 md:grid-cols-[1fr_1.6fr] md:py-14`}>
      <h2 id="method" className="flex items-start gap-3 text-xl font-bold tracking-tight text-[#103650] md:text-2xl">
        <ShieldCheck className="mt-0.5 shrink-0 text-teal-700" size={26} aria-hidden /> So vergleichen wir Tarife
      </h2>
      <div className="leading-relaxed text-slate-700">
        <p>Die Redaktion von hello esims prüft Datenvolumen, Laufzeit und Preis direkt beim Anbieter. Bei jedem Tarif siehst du das Prüfdatum. Im Tariffinder steht das günstigste Paket zuerst, das zu deiner Reise passt.</p>
        <p className="mt-2">Buchst du über einen gekennzeichneten Werbelink, können wir eine Provision erhalten. Dein Preis bleibt gleich.</p>
        <Link href="/de/about-us#redaktion" className={`${focus} mt-3 inline-block py-1 font-semibold text-sky-800 underline underline-offset-4`}>Mehr zur Redaktion und Tarifauswahl</Link>
      </div>
    </section>
  )
}

export default async function Home({ params }: HomeProps) {
  const { lng } = await params
  return (
    <div className="bg-white text-slate-900">
      <SiteIdentity lng={lng} />
      {lng === 'de' ? (
        <>
          <TravelIntro />
          <TravelHelp />
        </>
      ) : (
        <section className={`${wrap} py-16`}>
          <h1 className={heading}>{copy[lng].title}</h1>
          <p className="my-5">{copy[lng].description}</p>
          <Link className={`${focus} font-semibold text-sky-800 underline`} href={`/${lng}/products`}>
            {lng === 'zh' ? '查看旅行套餐' : 'Explore plans'}
          </Link>
        </section>
      )}
      <Destinations lng={lng} />
      <LatestGuides lng={lng} />
      {lng === 'de' && <ComparisonMethod />}
    </div>
  )
}
