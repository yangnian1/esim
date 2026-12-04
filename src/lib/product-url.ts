import type { LocalizedProduct } from '@/types/supabase'

type RouteProduct = Pick<LocalizedProduct, 'id' | 'country' | 'provider_name' | 'data_label' | 'validity_days'>

export function productSegment(lng: string, product: RouteProduct): string {
  const country = lng === 'de' && product.country === 'Turkey' ? 'Türkei' : product.country
  const data = product.data_label?.replace(/(\d)\s+(GB|MB|TB)\b/gi, '$1$2')
  const days = product.validity_days
  const dayUnit = lng === 'de' ? (days === 1 ? 'Tag' : 'Tage') : (days === 1 ? 'day' : 'days')
  // A stable ID distinguishes plans with the same provider, allowance and duration.
  return ['esim', country, product.provider_name, data, days && `${days}-${dayUnit}`, product.id]
    .filter(Boolean)
    .join('-')
    .toLowerCase()
    .replace(/ü/g, 'ue').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
}

export function productPath(lng: string, product: RouteProduct): string {
  return `/${lng}/products/${productSegment(lng, product)}`
}
