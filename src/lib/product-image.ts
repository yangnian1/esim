import type { LocalizedProduct } from '@/types/supabase'

export function productImageAlt(product: LocalizedProduct, lng: string) {
  const { country, provider_name, data_label, validity_days } = product
  if (lng !== 'de' || country !== 'Turkey' || !provider_name || !data_label || !validity_days) return product.name
  const duration = validity_days === 1 ? '1 Tag' : `${validity_days} Tage`
  return `Tarifkarte von ${provider_name} für die Türkei, ${data_label}, gültig für ${duration}`
}
