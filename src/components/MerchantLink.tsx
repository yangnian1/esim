import type { ReactNode } from 'react'
import type { LocalizedProduct } from '@/types/supabase'

export function MerchantLink({ product, lng, className, children }: {
  product: Pick<LocalizedProduct, 'id' | 'outbound_link_kind'>
  lng: string
  className?: string
  children: ReactNode
}) {
  if (!product.outbound_link_kind) return null
  return (
    <a
      href={`/api/go/${product.id}?lng=${encodeURIComponent(lng)}`}
      target="_blank"
      rel={product.outbound_link_kind === 'affiliate' ? 'sponsored nofollow noopener' : 'noopener'}
      className={className}
    >
      {children}
    </a>
  )
}
