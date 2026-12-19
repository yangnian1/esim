import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/seo'

const SEO_COPY = {
  de: {
    title: 'Kontakt zur Redaktion – hello esims',
    description: 'Schreib uns bei Fragen zum eSIM-Vergleich oder zu unseren Ratgebern. Hier erfährst du auch, wer dir bei einer bestehenden Buchung hilft.',
  },
  en: {
    title: 'Contact',
    description: 'How to reach us with questions about eSIM plans.',
  },
  zh: {
    title: '联系我们',
    description: '有 eSIM 套餐相关问题可以这样联系我们。',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>
}): Promise<Metadata> {
  const { lng } = await params
  return buildPageMetadata({ lng, path: (l) => `/${l}/contact-us`, copy: SEO_COPY })
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
