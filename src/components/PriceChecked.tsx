export function PriceChecked({ date, lng }: { date: string | null; lng: string }) {
  if (!date) return null
  return (
    <p className="mt-1 text-sm text-slate-600">
      {lng === 'de' ? 'Preis geprüft am' : lng === 'zh' ? '价格核对日期' : 'Price checked on'}{' '}
      <time dateTime={date}>{new Date(date).toLocaleDateString(lng, { timeZone: 'Europe/Berlin' })}</time>
    </p>
  )
}
