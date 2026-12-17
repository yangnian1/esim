import Link from 'next/link'
import type { LocalizedProduct } from '@/types/supabase'
import { formatPrice } from '@/lib/mock-data'
import { ProductImage } from '@/components/ProductImage'
import { productImageAlt } from '@/lib/product-image'
import { PriceChecked } from '@/components/PriceChecked'
import { getTurkeyPlans } from '@/lib/blog'
import { productPath } from '@/lib/product-url'
import { TelekomCostComparison } from './TelekomCostComparison'
import { VodafoneCostComparison } from './VodafoneCostComparison'
import { VodafoneRates } from './VodafoneRates'
import { O2CallComparison, O2DataComparison } from './O2Roaming'
import { TurkeyRoamingComparison } from './TurkeyRoamingComparison'

type TurkeyPlansWidgetProps = {
  lng: string
  slugs?: string
  compare?: string
}

export async function TurkeyPlansWidget({ lng, slugs, compare }: TurkeyPlansWidgetProps) {
  if (compare === 'o2-calls' && lng === 'de') return <O2CallComparison />
  if ((compare === 'o2-data' || compare === 'roaming-comparison') && lng === 'de') {
    const { data } = await getTurkeyPlans(lng, 1000)
    const offers = data.flatMap(p => {
      if (!p.provider_name || !p.outbound_link_kind || !p.last_synced_at || p.plan_type !== 'data' ||
        !p.data_gb || p.data_gb <= 0 || !p.validity_days || p.validity_days <= 0 ||
        p.currency !== 'EUR' || !Number.isFinite(p.price) || p.price <= 0) return []
      return [{
        provider: p.provider_name, gb: p.data_gb, days: p.validity_days, cents: Math.round(p.price * 100),
        href: productPath(lng, p), checked: p.last_synced_at,
      }]
    })
    return compare === 'roaming-comparison'
      ? <TurkeyRoamingComparison offers={offers} />
      : <O2DataComparison offers={offers} />
  }
  if (compare === 'vodafone-rates' && lng === 'de') return <VodafoneRates />
  if ((compare === 'telekom-basic' || compare === 'vodafone') && lng === 'de') {
    const { data } = await getTurkeyPlans(lng, 1, ['merhaba-7-days-5gb'])
    const plan = data[0]
    if (plan?.currency !== 'EUR' || plan.data_gb !== 5 || plan.validity_days !== 7 ||
        !Number.isFinite(plan.price) || plan.price <= 0 || !plan.last_synced_at) {
      return <p>Der Preis für 5 GB ist gerade nicht verfügbar. <Link href="/de/esim-tuerkei#vergleich-7-tage">Andere Wochentarife prüfen</Link></p>
    }
    const Comparison = compare === 'vodafone' ? VodafoneCostComparison : TelekomCostComparison
    return (
      <Comparison
        dataCents={Math.round(plan.price * 100)}
        dataHref={productPath(lng, plan)}
        checked={plan.last_synced_at}
      />
    )
  }
  const selection = typeof slugs === 'string'
    ? [...new Set(slugs.split(',').map((slug) => slug.trim()).filter(Boolean))]
    : undefined
  let products: LocalizedProduct[] = []
  if (!selection || selection.length > 0) {
    const { data } = await getTurkeyPlans(lng, selection?.length ?? 6, selection)
    const bySlug = new Map(data.map((product) => [product.slug, product]))
    products = selection ? selection.flatMap((slug) => bySlug.get(slug) ?? []) : data
  }

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
        {lng === 'de' ? 'Derzeit sind keine passenden Tarife verfügbar.' : lng === 'zh' ? '暂无套餐' : 'No plans available'}
      </div>
    )
  }

  if (selection) {
    const duration = new Intl.NumberFormat(lng, { style: 'unit', unit: 'day', unitDisplay: 'long' })
    return (
      <ul className="not-prose my-5 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const data = product.data_label || (product.data_gb != null ? `${product.data_gb} GB` : '')
          return (
            <li key={product.id} className="rounded-lg border border-purple-200 bg-white p-4">
              <Link href={productPath(lng, product)} className="font-semibold text-purple-800 underline underline-offset-4 hover:text-purple-950">
                {[product.provider_name || product.name, data].filter(Boolean).join(' · ')}
              </Link>
              {product.validity_days != null && <p className="mt-1 text-sm text-slate-700">{duration.format(product.validity_days)}</p>}
              <p className="mt-3 text-lg font-bold text-slate-900">{formatPrice(product.price, product.currency, lng)}</p>
              <PriceChecked date={product.last_synced_at} lng={lng} />
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section className="not-prose rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {lng === 'de' ? 'Passende eSIM-Tarife' : lng === 'zh' ? '土耳其 eSIM 套餐' : 'Pick a Turkey eSIM plan'}
          </h3>
        </div>
        <Link
          href={`/${lng}/products?country=Turkey`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          {lng === 'de' ? 'Alle Tarife' : lng === 'zh' ? '查看全部' : 'View all'}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {products.map((product) => (
          <Link key={product.id} href={productPath(lng, product)}
            className="flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-blue-800">
            <ProductImage imageUrl={product.image_url} alt={productImageAlt(product, lng)} country={product.country} />
            <div className="p-4 flex flex-col flex-grow">
              <h4 className="mb-2 text-base font-semibold text-blue-900 underline underline-offset-4">{product.name}</h4>
              {(product.short_description || product.description) && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{product.short_description || product.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between">
                <div className="text-lg font-semibold text-blue-600">
                  {formatPrice(product.price, product.currency || 'USD', lng)}
                </div>
                {product.validity_days ? (
                  <span className="text-xs text-gray-500">
                    {product.validity_days} {lng === 'de' ? 'Tage' : lng === 'zh' ? '天' : 'days'}
                  </span>
                ) : null}
              </div>
              <PriceChecked date={product.last_synced_at} lng={lng} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
