'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PriceChecked } from '@/components/PriceChecked'
import { comparePacks, o2Rates, type TravelOffer } from '@/lib/o2-roaming'
import { telekom, tripCosts } from '@/lib/roaming-comparison'
import { euros, vodafone } from '@/lib/vodafone-roaming'

const rates = { o2: o2Rates.contract, vodafone }
const control = 'mt-1 block w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 font-normal'
const dayOptions = (n: number) => Array.from({ length: n }, (_, i) =>
  <option key={i} value={i + 1}>{i + 1} {i ? 'Tage' : 'Tag'}</option>)
const examples = [
  { label: 'Nur WhatsApp', outgoing: '0', voiceDays: 0 },
  { label: '30 Min. an 1 Tag', outgoing: '30', voiceDays: 1 },
  { label: '30 Min. an 3 Tagen', outgoing: '30', voiceDays: 3 },
]

type Costs = { roaming: number | null, calls: number, withEsim: number | null }

function Result({ name, detail, costs }: { name: string, detail: string, costs: Costs }) {
  const { roaming, calls, withEsim } = costs
  const diff = roaming !== null && withEsim !== null ? roaming - withEsim : null
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-bold text-slate-950">{name}</h3>
      <dl className="mt-2 grid gap-2 text-sm tabular-nums sm:grid-cols-2">
        <div>
          <dt>Über den Vertrag</dt>
          <dd className="text-lg font-semibold">{roaming === null ? 'Paket reicht nicht' : euros(roaming)}</dd>
          <dd className="text-slate-600">{detail}</dd>
        </div>
        <div>
          <dt>Mit Reise-eSIM</dt>
          <dd className="text-lg font-semibold">{withEsim === null ? 'Kein Treffer' : euros(withEsim)}</dd>
          {withEsim !== null && <dd className="text-slate-600">Davon {euros(calls)} für Telefonie über {name}</dd>}
        </div>
      </dl>
      {diff !== null && (
        <p className="mt-3 border-t border-slate-100 pt-2 text-sm font-semibold text-teal-800">
          {diff === 0 ? 'Beide Varianten kosten gleich viel.' :
            `${diff > 0 ? 'Mit Reise-eSIM' : 'Über den Vertrag'} sparst du ${euros(Math.abs(diff))}.`}
        </p>
      )}
    </div>
  )
}

export function TurkeyRoamingComparison({ offers }: { offers: TravelOffer[] }) {
  const [days, setDays] = useState(7)
  const [gb, setGb] = useState(2)
  const [out, setOut] = useState('0')
  const [inc, setInc] = useState('0')
  const [selectedDays, setSelectedDays] = useState(1)
  const outgoing = out === '' ? NaN : Number(out)
  const incoming = inc === '' ? NaN : Number(inc)
  const minutes = outgoing + incoming
  const maxDays = Math.min(days, minutes)
  const voiceDays = Math.min(selectedDays, maxDays)
  const { match } = comparePacks(days, gb, offers)
  const result = tripCosts({ days, gb, outgoing, incoming, voiceDays }, match?.cents, rates)
  const vodafoneDetail = days > 7
    ? 'Eine EasyTravel Woche deckt nur sieben Tage ab. Weitere Tage separat prüfen.'
    : result?.vodafone.useWeek ? 'EasyTravel Woche · Start am Folgetag' : `${days} × EasyTravel Tag`

  return (
    <section aria-label="Roaming und Reise-eSIM im Kostenvergleich" className="not-prose my-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-base text-slate-900 sm:p-6">
      <p className="mb-2 font-semibold">Beispiele für 7 Tage und 2 GB</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {examples.map(example => (
          <button key={example.label} type="button"
            className="rounded-lg border border-sky-700 bg-white px-3 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-100"
            onClick={() => {
              setDays(7)
              setGb(2)
              setOut(example.outgoing)
              setInc('0')
              setSelectedDays(example.voiceDays || 1)
            }}>
            {example.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 font-semibold">Reisedauer
          <select className={control} value={days} onChange={e => setDays(Number(e.target.value))}>{dayOptions(28)}</select>
        </label>
        <label className="min-w-0 font-semibold">Daten insgesamt
          <select className={control} value={gb} onChange={e => setGb(Number(e.target.value))}>
            {[1, 2, 3, 5, 10, 20, 25, 50].map(n => <option key={n} value={n}>{n} GB</option>)}
          </select>
        </label>
        <label className="min-w-0 font-semibold">Nach Deutschland (Min.)
          <input className={control} type="number" min="0" max={telekom.includedMinutes} inputMode="numeric"
            value={out} onChange={e => setOut(e.target.value)} aria-invalid={!result} />
        </label>
        <label className="min-w-0 font-semibold">Angenommene Anrufe (Min.)
          <input className={control} type="number" min="0" max={telekom.includedMinutes} inputMode="numeric"
            value={inc} onChange={e => setInc(e.target.value)} aria-invalid={!result} />
        </label>
        {result && minutes > 0 && (
          <label className="min-w-0 font-semibold sm:col-span-2">Vodafone · Tage mit Telefonaten
            <select className={control} value={voiceDays} onChange={e => setSelectedDays(Number(e.target.value))}>
              {dayOptions(maxDays)}
            </select>
          </label>
        )}
      </div>
      <p className="mt-3 text-sm">Jedes normale Gespräch auf volle Minuten aufrunden. WhatsApp zählt nur zum Datenverbrauch.</p>
      <div role="status" aria-atomic="true" className="mt-4 space-y-3">
        {!result ? <p className="font-semibold text-amber-900">Gib in beiden Feldern ganze Minuten ab 0 ein, zusammen höchstens {telekom.includedMinutes}.</p> : (
          <>
            {match ? (
              <div className="rounded-xl bg-sky-100 p-4">
                <p className="font-semibold">Günstigste passende Reise-eSIM in unserer Liste</p>
                <Link href={match.href} className="font-bold text-sky-900 underline underline-offset-4">
                  {match.provider} · {match.gb} GB · {match.days} Tage · {euros(match.cents)}
                </Link>
                <PriceChecked date={match.checked} lng="de" />
              </div>
            ) : <p>Für diese Auswahl haben wir keine passende Reise-eSIM in unserer Liste.</p>}
            <Result name="Telekom" costs={result.telekom}
              detail={`Travel Mobil Basic · ${telekom.gb} GB und ${telekom.includedMinutes} Min.`} />
            <Result name="Vodafone" costs={result.vodafone}
              detail={`${vodafoneDetail} · Genug Inlandsdaten vorausgesetzt.${voiceDays ? ' Mit eSIM fallen ' + voiceDays + ' × ' + euros(vodafone.day) + ' an.' : ''}`} />
            <Result name="O₂" costs={result.o2}
              detail={`Roaming Plus World · ${rates.o2.gb} GB · Gespräche extra`} />
          </>
        )}
      </div>
      <noscript>Die Beträge gelten für 7 Tage, 2 GB und keine Telefonate. Für eigene Werte aktiviere JavaScript.</noscript>
    </section>
  )
}
