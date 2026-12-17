// German retail prices in cents, checked against the O2 price lists.
// Postpaid: pp. 5–6, 12–13. Prepaid: pp. 12–13, 17 and note 36 on p. 21.
export const o2Rates = {
  checked: '2026-12-17',
  contract: {
    label: 'Vertrag', pack: 1499, gb: 2, period: '1 Monat',
    germany: 149, turkey: 149, incoming: 69, step: 60,
  },
  prepaid: {
    label: 'Prepaid', pack: 999, gb: 1, period: '7 Tage',
    germany: 159, turkey: 179, incoming: 69, step: 10,
  },
} as const

export type O2Tariff = typeof o2Rates.contract | typeof o2Rates.prepaid
export type O2Direction = 'germany' | 'turkey' | 'incoming'
export type TravelOffer = {
  provider: string
  gb: number
  days: number
  cents: number
  href: string
  checked: string
}

// Compare fresh packs only. Even February covers the longest selectable trip.
export function comparePacks(days: number, gb: number, offers: TravelOffer[]) {
  const match = offers.filter(p => p.days >= days && p.gb >= gb)
    .sort((a, b) => a.cents - b.cents || b.gb - a.gb || b.days - a.days)[0]
  return {
    match,
    contractFits: days <= 28 && gb <= o2Rates.contract.gb,
    prepaidFits: days <= 7 && gb <= o2Rates.prepaid.gb,
  }
}

// Round each conversation separately, then round the displayed total to cents.
export function callCost(tariff: O2Tariff, direction: O2Direction, seconds: number) {
  if (!Number.isSafeInteger(seconds) || seconds < 0 || seconds > 86400) return null
  const billed = seconds === 0 ? 0 : Math.ceil(Math.max(60, seconds) / tariff.step) * tariff.step
  return { billed, cents: Math.round(billed * tariff[direction] / 60) }
}
