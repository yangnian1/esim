// German retail prices in cents. Recheck against Vodafone InfoDok 4607 (pp. 1–4),
// 397 (pp. 2–3, 9) and 4608 (pp. 2–3) before changing the date.
export const vodafone = {
  checked: '2026-12-14',
  day: 799,
  week: 2199,
  flexMonth: 999,
  flexMonths: 6,
  callYaDay: 499,
  callYaWeek: 999,
  callYaMinute: 19,
  callYaTalk: 999,
  talkUnits: 200,
} as const

const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
export const euros = (cents: number) => eur.format(cents / 100)

// Up to seven consecutive calendar days in German local time, booked in advance.
// The eSIM covers only data. Every remaining day of voice/SMS use still counts.
export function contractCosts(days: number, voiceDays: number, dataCents: number) {
  return [
    { name: 'EasyTravel Tag', detail: `${days} × ${euros(vodafone.day)}`, cents: days * vodafone.day },
    { name: 'EasyTravel Woche', detail: 'Einmal für sieben Tage', cents: vodafone.week },
    {
      name: voiceDays ? 'Airalo + EasyTravel Tag' : 'Airalo ohne Vodafone-Nutzung',
      detail: voiceDays ? `${euros(dataCents)} + ${voiceDays} × ${euros(vodafone.day)}` : '5 GB für sieben Tage',
      cents: dataCents + voiceDays * vodafone.day,
    },
  ]
}

export function callYaCosts(minutes: number, dataCents: number) {
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > vodafone.talkUnits) return null
  const byMinute = minutes * vodafone.callYaMinute
  const calls = Math.min(byMinute, vodafone.callYaTalk)
  const detail = byMinute > vodafone.callYaTalk
    ? `Travel Talk für ${euros(calls)}`
    : `${minutes} Min. × ${euros(vodafone.callYaMinute)}`
  return [
    { name: 'CallYa Travel Week', cents: vodafone.callYaWeek + calls, detail: `${euros(vodafone.callYaWeek)} + ${detail}` },
    { name: 'Airalo mit CallYa', cents: dataCents + calls, detail: `${euros(dataCents)} + ${detail}` },
  ]
}
