import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { buildPageMetadata } from '@/lib/seo'
import { IMPRESSUM, isImpressumConfigured } from '@/lib/legal'
import { languages } from '@/i18n/settings'

/**
 * Impressum（DDG §5 / MStV §18）。
 *
 * ⚠️ 数据没填齐时整页 notFound() —— 见 lib/legal.ts 里的说明：
 * 发布一份编造的 Impressum 比没有 Impressum 更糟。
 *
 * 配置完整后通过全站页脚直接访问。
 */
export const revalidate = 3600

export function generateStaticParams() {
  if (!isImpressumConfigured()) return []
  return languages.map((lng) => ({ lng }))
}

const SEO_COPY = {
  de: {
    title: 'Impressum',
    description: 'Angaben zum Betreiber von hello esims und seinen Kontaktmöglichkeiten.',
  },
  en: {
    title: 'Legal notice',
    description: 'Operator and contact details for hello esims.',
  },
  zh: {
    title: '法律声明',
    description: 'hello esims 的运营者信息及联系方式。',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>
}): Promise<Metadata> {
  const { lng } = await params
  const base = buildPageMetadata({ lng, path: (l) => `/${l}/impressum`, copy: SEO_COPY })
  return base
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-3 border-b border-gray-100 last:border-0 sm:flex sm:gap-6">
      <dt className="text-sm font-medium text-gray-500 sm:w-56 sm:flex-shrink-0">{label}</dt>
      <dd className="text-gray-900 mt-1 sm:mt-0">{children}</dd>
    </div>
  )
}

export default async function ImpressumPage({ params }: { params: Promise<{ lng: string }> }) {
  const { lng } = await params

  if (!isImpressumConfigured()) notFound()

  const d = IMPRESSUM
  const responsible = d.contentResponsible

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <Link
            href={`/${lng}`}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors text-sm"
          >
            ← Zurück zur Startseite
          </Link>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Impressum</h1>
            <p className="text-gray-500 mb-8">Angaben gemäß § 5 DDG</p>

            <dl>
              <Row label="Anbieter">
                {d.name}
                {d.representative?.trim() && (
                  <>
                    <br />
                    <span className="text-gray-600">
                      Vertreten durch: {d.representative}
                    </span>
                  </>
                )}
              </Row>
              <Row label="Anschrift">
                {d.street}
                <br />
                {d.city}
                <br />
                {d.country}
              </Row>
              <Row label="E-Mail">
                <a href={`mailto:${d.email}`} className="text-blue-600 hover:text-blue-800">
                  {d.email}
                </a>
              </Row>
              {d.phone?.trim() && <Row label="Telefon">{d.phone}</Row>}
              {d.registration?.trim() && <Row label="Registereintrag">{d.registration}</Row>}
              {d.vatId?.trim() && (
                <Row label="USt-IdNr.">
                  {d.vatId}
                  <br />
                  <span className="text-sm text-gray-500">
                    Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG
                  </span>
                </Row>
              )}
              {responsible?.name.trim() && responsible.address.trim() && (
                <Row label="Inhaltlich verantwortlich gemäß § 18 Abs. 2 MStV">
                  {responsible.name}
                  <br />
                  <span className="whitespace-pre-line text-gray-600">{responsible.address}</span>
                </Row>
              )}
            </dl>
          </div>

          {/* 联盟披露 —— Impressum 页也说一遍，广告标识要显著 */}
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Hinweis zu Werbelinks</h2>
            <p className="text-gray-700 leading-relaxed">
              hello esims ist eine Vergleichs- und Ratgeberseite und verkauft selbst keine eSIMs.
              Bei Buchungen über einen als Werbung gekennzeichneten Link können wir eine
              Provision erhalten. Für dich bleibt der Preis gleich. Wir verlinken auch direkt
              zu Anbietern, von denen wir keine Provision erhalten.
            </p>
          </div>

          {d.disputeResolution?.trim() && (
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Streitbeilegung</h2>
              <p className="text-gray-700 leading-relaxed">{d.disputeResolution}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
