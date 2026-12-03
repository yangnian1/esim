type MerchantProduct = {
  affiliate_url: string | null
  source_url: string | null
  providers: { website_url: string | null } | null
}

export type MerchantLinkKind = 'affiliate' | 'official'

function parseWebUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.username || url.password) return null
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

export function getMerchantDestination(product: MerchantProduct): { kind: MerchantLinkKind; url: URL } | null {
  const affiliate = parseWebUrl(product.affiliate_url)
  if (affiliate) return { kind: 'affiliate', url: affiliate }

  const official = parseWebUrl(product.source_url)
  const website = parseWebUrl(product.providers?.website_url ?? null)
  if (official?.protocol !== 'https:' || !website || official.port !== website.port) return null

  const merchantHost = website.hostname.replace(/^www\./, '')
  if (official.hostname !== merchantHost && !official.hostname.endsWith(`.${merchantHost}`)) return null
  return { kind: 'official', url: official }
}
