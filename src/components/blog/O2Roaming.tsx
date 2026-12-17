'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PriceChecked } from '@/components/PriceChecked'
import { callCost, comparePacks, o2Rates, type O2Direction, type TravelOffer } from '@/lib/o2-roaming'

const money = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
const euros = (cents: number) => money.format(cents / 100)
const panel = 'not-prose my-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-base text-slate-900 sm:p-6'
const control = 'mt-1 block w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 font-normal'
const row = 'rounded-xl border border-sky-100 bg-white p-4'
const heading = 'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-semibold'
const tariffs = [o2Rates.contract, o2Rates.prepaid]

function O2Date() {
  return (
    <p className="mt-3 text-sm text-slate-600">
      O₂-Preise geprüft am <time dateTime={o2Rates.checked}>{o2Rates.checked.split('-').reverse().join('.')}</time>
    </p>
  )
}

export function O2DataComparison({ offers }: { offers: TravelOffer[] }) {
  const [days, setDays] = useState(7)
  const [gb, setGb] = useState(1)
  const { match, contractFits, prepaidFits } = comparePacks(days, gb, offers)
  return (
    <section aria-label="Datenpakete für die Türkei" className={panel}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 font-semibold">Reisedauer
          <select value={days} onChange={e => setDays(Number(e.target.value))} className={control}>
            {Array.from({ length: 28 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'Tage' : 'Tag'}</option>)}
          </select>
        </label>
        <label className="min-w-0 font-semibold">Daten für die ganze Reise
          <select value={gb} onChange={e => setGb(Number(e.target.value))} className={control}>
            {[1, 2, 3, 5, 10, 20, 25, 50].map(n => <option key={n} value={n}>{n} GB</option>)}
          </select>
        </label>
      </div>
      <div role="status" aria-atomic="true" className="mt-4 space-y-3">
        {tariffs.map(tariff => {
          const fits = tariff === o2Rates.contract ? contractFits : prepaidFits
          const gaps = []
          const missing = gb - tariff.gb
          if (missing > 0) gaps.push(missing === 1 ? 'Es fehlt 1 GB' : `Es fehlen ${missing} GB`)
          if (tariff === o2Rates.prepaid && days > 7) gaps.push('Laufzeit zu kurz')
          return (
            <div className={row} key={tariff.label}>
              <h3 className={heading}><span>O₂ · {tariff.label}</span><span>{euros(tariff.pack)}</span></h3>
              <p className="mt-1 text-sm">Roaming Plus World · {tariff.gb} GB · {tariff.period}</p>
              <p className={`mt-2 text-sm font-semibold ${fits ? 'text-teal-800' : 'text-amber-900'}`}>
                {fits ? 'Ein Paket reicht für deine Auswahl.' : `Ein Paket reicht nicht. ${gaps.join(' · ')}.`}
              </p>
            </div>
          )
        })}
        <div className={row}>
          {match ? (
            <>
              <h3 className={heading}><span>{match.provider} · Reise-eSIM</span><span>{euros(match.cents)}</span></h3>
              <p className="mt-1 text-sm">{match.gb} GB · {match.days} Tage · günstigstes passendes Datenpaket in unserem Vergleich</p>
              <Link href={match.href} className="mt-2 inline-block font-semibold text-sky-900 underline underline-offset-4">
                Tarifdetails bei hello esims
              </Link>
              <PriceChecked date={match.checked} lng="de" />
            </>
          ) : <p>Für diese Auswahl haben wir aktuell keine passende Reise-eSIM in der Liste.</p>}
        </div>
      </div>
      <O2Date />
      <noscript>Das Beispiel zeigt 1 GB für 7 Tage. Für eigene Werte aktiviere JavaScript.</noscript>
    </section>
  )
}

export function O2CallComparison() {
  const [direction, setDirection] = useState<O2Direction>('germany')
  const [minutes, setMinutes] = useState('1')
  const [seconds, setSeconds] = useState('10')
  const m = Number(minutes)
  const s = Number(seconds)
  const validMinutes = minutes !== '' && Number.isInteger(m) && m >= 0 && m <= 1439
  const validSeconds = seconds !== '' && Number.isInteger(s) && s >= 0 && s <= 59
  return (
    <section aria-label="O₂-Gesprächskosten in der Türkei" className={panel}>
      <label className="block font-semibold">Ein Gespräch über die O₂-SIM
        <select className={control} value={direction} onChange={e => setDirection(e.target.value as O2Direction)}>
          <option value="germany">Nach Deutschland</option>
          <option value="turkey">Innerhalb der Türkei</option>
          <option value="incoming">Anruf annehmen</option>
        </select>
      </label>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="font-semibold">Minuten
          <input type="number" min={0} max={1439} step={1} inputMode="numeric" className={control}
            value={minutes} aria-invalid={!validMinutes} onChange={e => setMinutes(e.target.value)} />
        </label>
        <label className="font-semibold">Sekunden
          <input type="number" min={0} max={59} step={1} inputMode="numeric" className={control}
            value={seconds} aria-invalid={!validSeconds} onChange={e => setSeconds(e.target.value)} />
        </label>
      </div>
      <div role="status" aria-atomic="true" className="mt-4 space-y-3">
        {validMinutes && validSeconds ? tariffs.map(tariff => {
          const cost = callCost(tariff, direction, m * 60 + s)
          if (!cost) return null
          return (
            <div key={tariff.label} className={row}>
              <h3 className={heading}><span>O₂ · {tariff.label}</span><span>{euros(cost.cents)}</span></h3>
              <p className="mt-1 text-sm">{cost.billed} Sek. berechnet · {euros(tariff[direction])} pro Min. · Takt 60/{tariff.step}</p>
            </div>
          )
        }) : <p>Bitte gib ganze Minuten von 0 bis 1439 und Sekunden von 0 bis 59 ein.</p>}
      </div>
      <O2Date />
      <noscript>Das Beispiel zeigt einen Anruf nach Deutschland von 70 Sekunden. Für eigene Werte aktiviere JavaScript.</noscript>
    </section>
  )
}
