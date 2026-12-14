import Link from 'next/link'
import { productPath } from '@/lib/product-url'
import { MerchantLink } from '@/components/MerchantLink'
import { getProducts } from '@/lib/supabase-services'
import type { PlanComparisonSection } from '@/types/landing'

const LABELS = {
  de: {
    plan: 'Tarif', price: 'Gesamtpreis', hotspot: 'Hotspot', offer: 'Angebot',
    days: 'Tage', yes: 'Erlaubt', no: 'Nicht erlaubt', unknown: 'Keine Angabe',
    checked: 'Geprüft am', at: 'Zum Angebot bei', affiliate: 'Werbelink',
    empty: 'Für diese Auswahl sind derzeit keine aktiven Tarife verfügbar.',
  },
  en: {
    plan: 'Plan', price: 'Total price', hotspot: 'Hotspot', offer: 'Offer',
    days: 'days', yes: 'Allowed', no: 'Not allowed', unknown: 'Not specified',
    checked: 'Checked on', at: 'View offer at', affiliate: 'Affiliate link',
    empty: 'There are currently no active plans in this selection.',
  },
  zh: {
    plan: '套餐', price: '总价', hotspot: '热点共享', offer: '官网套餐',
    days: '天', yes: '支持', no: '不支持', unknown: '未说明',
    checked: '核对日期', at: '查看官网套餐', affiliate: '联盟链接',
    empty: '此选单中暂无在售套餐。',
  },
}

export async function PlanComparison({ section, lng }: { section: PlanComparisonSection; lng: string }) {
  const t = LABELS[lng as keyof typeof LABELS] ?? LABELS.en
  const { data } = await getProducts({
    locale: lng,
    country: section.country,
    slugs: section.plans.map((p) => p.slug),
    pageSize: section.plans.length,
  })
  const ordered = section.plans.flatMap((plan) => {
    const product = data.find((p) => p.slug === plan.slug)
    return product ? [{ product, hotspotNote: plan.hotspotNote }] : []
  })
  const dateFormat = new Intl.DateTimeFormat(lng, { dateStyle: 'medium', timeZone: 'Europe/Berlin' })

  return (
    <section id={section.anchor} className="scroll-mt-20 bg-white py-10 md:py-14">
      <div className="container mx-auto max-w-4xl px-4">
        <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">{section.heading}</h2>
        {section.intro && <p className="mt-3 max-w-3xl text-gray-700">{section.intro}</p>}
        {ordered.length === 0 ? (
          <p className="mt-5 text-gray-600">{t.empty}</p>
        ) : (
          <table aria-label={section.heading} className="mt-6 block w-full overflow-hidden rounded-2xl border border-gray-200 text-left text-sm sm:table">
            <thead className="sr-only bg-gray-50 text-gray-700 sm:not-sr-only sm:table-header-group">
              <tr>{[t.plan, t.price, t.hotspot, t.offer].map((label) =>
                <th key={label} scope="col" className="p-4">{label}</th>
              )}</tr>
            </thead>
            <tbody className="block sm:table-row-group">
              {ordered.map(({ product, hotspotNote }) => {
                const provider = product.provider_name || product.name
                const hotspot = product.hotspot_supported === null ? hotspotNote || t.unknown
                  : product.hotspot_supported ? t.yes : t.no
                const checked = product.last_synced_at
                return (
                  <tr key={product.id} className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 border-t border-gray-200 p-4 first:border-t-0 sm:table-row sm:align-top sm:first:border-t">
                    <th scope="row" className="font-normal sm:p-4">
                      <Link href={productPath(lng, product)} className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-purple-800">
                        {provider} · {product.data_label}
                      </Link>
                      <span className="mt-1 block text-gray-600">{product.validity_days} {t.days}</span>
                      {lng === 'de' && product.network_partner && (
                        <span className="mt-1 hidden text-gray-600 sm:block">Netz · {product.network_partner}</span>
                      )}
                    </th>
                    <td className="text-right sm:p-4 sm:text-left">
                      <strong className="whitespace-nowrap text-base text-gray-900">
                        {new Intl.NumberFormat(lng, { style: 'currency', currency: product.currency }).format(product.price)}
                      </strong>
                      {checked && <small className="mt-1 block text-sm text-gray-600">
                        {t.checked}{' '}<time dateTime={checked}>{dateFormat.format(new Date(checked))}</time>
                      </small>}
                    </td>
                    <td className="col-span-2 text-gray-700 sm:p-4">
                      <span className="font-medium sm:hidden">{t.hotspot} · </span>{hotspot}
                      {lng === 'de' && product.network_partner && (
                        <span className="mt-1 block sm:hidden">Netz · {product.network_partner}</span>
                      )}
                    </td>
                    <td className="col-span-2 sm:p-4">
                      <MerchantLink product={product} lng={lng} className="inline-block py-1 font-semibold text-purple-800 underline underline-offset-4 hover:text-purple-950">
                        {t.at} {provider}<span className="sr-only"> ({product.data_label})</span>
                      </MerchantLink>
                      {product.outbound_link_kind === 'affiliate' && <span className="block text-gray-600">{t.affiliate}</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {section.link && <p className="mt-4 text-sm">
          <a href={section.link.href} className="text-purple-800 underline underline-offset-4 hover:text-purple-950">{section.link.label}</a>
        </p>}
      </div>
    </section>
  )
}
