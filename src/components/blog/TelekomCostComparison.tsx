'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PriceChecked } from '@/components/PriceChecked'

// Deutsche Telekom, Privatkunden-Preisliste, Abschnitte 2.1 und 6.1.
// https://www.telekom.de/agb/downloads/55455.pdf
const minuteCents = 29
const bundleCents = 1495
const includedMinutes = 200
const euros = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
const price = (cents: number) => euros.format(cents / 100)

type Props = {
  dataCents: number
  dataHref: string
  checked: string
}

export function TelekomCostComparison({ dataCents, dataHref, checked }: Props) {
  const [input, setInput] = useState('30')
  const [hasData, setHasData] = useState(false)
  const minutes = Number(input)
  const valid = input !== '' && Number.isInteger(minutes) && minutes >= 0 && minutes <= includedMinutes
  const calls = minutes * minuteCents
  const data = hasData ? 0 : dataCents
  const difference = data + calls - bundleCents
  const cheaper = difference > 0 ? 'Travel Mobil Basic' : hasData ? 'Dein bestehender Vertrag' : 'Die eSIM mit Einzelabrechnung'

  return (
    <section aria-label="Zusatzkosten für 5 GB und Telefonate" className="not-prose my-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="font-semibold text-slate-900">
          Abgerechnete Gesprächsminuten
          <input type="number" min="0" max={includedMinutes} step="1" inputMode="numeric" value={input}
            onChange={event => setInput(event.target.value)} aria-invalid={!valid}
            className="mt-2 block w-32 rounded-lg border border-slate-400 bg-white px-3 py-2 text-base" />
        </label>
        <button type="button" onClick={() => setInput('0')} className="rounded-lg border border-sky-700 bg-white px-3 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-100">
          Nur WhatsApp (0 Min.)
        </button>
      </div>
      <label className="my-4 flex items-start gap-2 text-base text-slate-800">
        <input type="checkbox" checked={hasData} onChange={event => setHasData(event.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-sky-800" />
        Ich habe noch mindestens 5 GB für die Türkei im Telekom-Vertrag.
      </label>
      <div role="status" aria-atomic="true" className="rounded-xl border border-sky-100 bg-white p-4 text-base text-slate-800">
        {valid ? (
          <>
            <dl className="space-y-3 tabular-nums">
              <div className="flex items-baseline justify-between gap-3">
                <dt>{hasData ? 'Vorhandenes Datenvolumen' : 'Airalo · 5 GB für 7 Tage'}</dt>
                <dd className="whitespace-nowrap">{price(data)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt>Telekom · {minutes} Min. × {price(minuteCents)}</dt>
                <dd className="whitespace-nowrap">{price(calls)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3 font-semibold">
                <dt>Daten und Einzelgespräche</dt>
                <dd className="whitespace-nowrap">{price(data + calls)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 font-semibold">
                <dt>Travel Mobil Basic (5 GB und 200 Min.)</dt>
                <dd className="whitespace-nowrap">{price(bundleCents)}</dd>
              </div>
            </dl>
            <p className="mt-4 font-semibold text-teal-800">
              {difference === 0 ? 'Beide Varianten kosten gleich viel.' : `${cheaper} ist um ${price(Math.abs(difference))} günstiger.`}
            </p>
          </>
        ) : <p>Gib eine ganze Zahl von 0 bis {includedMinutes} ein. Darüber hinaus können Zusatzkosten anfallen.</p>}
      </div>
      <noscript>Das Beispiel zeigt 30 Minuten ohne Restvolumen. Für eigene Werte aktiviere JavaScript.</noscript>
      <div className="mt-4 text-sm">
        <Link href={dataHref} className="font-semibold text-sky-900 underline underline-offset-4">Airalo · 5 GB für 7 Tage ansehen</Link>
        <PriceChecked date={checked} lng="de" />
      </div>
    </section>
  )
}
