'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PriceChecked } from '@/components/PriceChecked'
import { callYaCosts, contractCosts, euros, vodafone } from '@/lib/vodafone-roaming'

const control = 'mt-1 block w-full rounded-lg border border-slate-400 bg-white px-3 py-2 font-normal'
const daysOfUse = [1, 2, 3, 4, 5, 6, 7]

export function VodafoneCostComparison({ dataCents, dataHref, checked }: {
  dataCents: number
  dataHref: string
  checked: string
}) {
  const [prepaid, setPrepaid] = useState(false)
  const [days, setDays] = useState(7)
  const [voiceDays, setVoiceDays] = useState(0)
  const [minutes, setMinutes] = useState('0')
  const rows = prepaid
    ? callYaCosts(minutes === '' ? NaN : Number(minutes), dataCents)
    : contractCosts(days, voiceDays, dataCents)
  const sorted = rows?.slice().sort((a, b) => a.cents - b.cents)
  const gap = sorted ? sorted[1].cents - sorted[0].cents : 0

  return (
    <section aria-label="Vodafone-Kosten für 5 GB in der Türkei" className="not-prose my-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-base text-slate-900 sm:p-6">
      <fieldset className="grid min-w-0 grid-cols-2 gap-2">
        <legend className="mb-2 font-semibold">Welche SIM hast du in Deutschland?</legend>
        {['Vertrag', 'CallYa'].map((label, i) => (
          <button key={label} type="button" aria-pressed={prepaid === (i === 1)} onClick={() => setPrepaid(i === 1)}
            className="rounded-lg border border-sky-800 bg-white px-2 py-2 font-semibold text-sky-900 aria-pressed:bg-sky-900 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </fieldset>
      {prepaid ? (
        <>
          <label className="mt-4 block font-semibold">Abgerechnete CallYa-Minuten
            <input className={control} type="number" min={0} max={vodafone.talkUnits} step={1} inputMode="numeric"
              value={minutes} onChange={e => setMinutes(e.target.value)} aria-invalid={!rows} />
          </label>
          <p className="mt-2 text-sm">Zähle angenommene Anrufe und Standardgespräche nach Deutschland. Wir rechnen ohne SMS mit {euros(vodafone.callYaMinute)} je Minute oder mit {euros(vodafone.callYaTalk)} für Travel Talk, je nachdem, was weniger kostet. Das Paket musst du selbst buchen.</p>
        </>
      ) : (
        <>
          <label className="mt-4 block font-semibold">Tage mit mobiler Nutzung innerhalb einer Woche
            <select className={control} value={days} onChange={e => {
              const next = Number(e.target.value)
              setDays(next)
              setVoiceDays(current => Math.min(current, next))
            }}>
              {daysOfUse.map(d => <option key={d} value={d}>{d} {d === 1 ? 'Tag' : 'Tage'}</option>)}
            </select>
          </label>
          <label className="mt-4 block font-semibold">Davon Tage mit Anrufen oder SMS über Vodafone
            <select className={control} value={voiceDays} onChange={e => setVoiceDays(Number(e.target.value))}>
              <option value={0}>0 Tage · nur Internet</option>
              {daysOfUse.slice(0, days).map(d => <option key={d} value={d}>{d} {d === 1 ? 'Tag' : 'Tage'}</option>)}
            </select>
          </label>
          <p className="mt-2 text-sm">Auch angenommene Anrufe und verschickte SMS zählen. Für WhatsApp über die Reise-eSIM wähle 0 Tage, wenn du die Vodafone-Leitung sonst nicht nutzt.</p>
        </>
      )}
      <div role="status" aria-atomic="true" className="mt-4 rounded-xl border border-sky-100 bg-white p-4">
        {rows && sorted ? (
          <>
            <dl className="space-y-3">
              {rows.map(row => (
                <div key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2">
                  <dt>{row.name}</dt>
                  <dd className="whitespace-nowrap font-bold tabular-nums">{euros(row.cents)}</dd>
                  <dd className="col-span-2 text-sm text-slate-600">{row.detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-slate-200 pt-3 font-semibold text-teal-800">
              {gap === 0 ? `${sorted[0].name} und ${sorted[1].name} kosten gleich viel.`
                : `${sorted[0].name} kostet ${euros(gap)} weniger als ${sorted[1].name}.`}
            </p>
          </>
        ) : <p>Gib eine ganze Zahl zwischen 0 und {vodafone.talkUnits} ein. Für mehr Minuten gilt diese Rechnung nicht.</p>}
      </div>
      <noscript>Das Beispiel zeigt sieben Nutzungstage ohne Telefonate oder SMS. Für eigene Werte aktiviere JavaScript.</noscript>
      <div className="mt-4 text-sm">
        <Link href={dataHref} className="font-semibold text-sky-900 underline underline-offset-4">
          Airalo · 5 GB für 7 Tage · {euros(dataCents)}
        </Link>
        <PriceChecked date={checked} lng="de" />
      </div>
    </section>
  )
}
