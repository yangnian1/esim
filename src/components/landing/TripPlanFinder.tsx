'use client'

import Link from 'next/link'
import { useState } from 'react'

export type TripPlan = {
  href: string
  provider: string
  days: number
  gb: number
  price: number
  confirmedHotspot: boolean
  checked: string | null
}

const euros = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
const date = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'Europe/Berlin' })
const inputClass = 'mt-2 block w-full rounded-lg border border-gray-400 bg-white px-3 py-2.5 text-base font-normal text-gray-900'

export function TripPlanFinder({ plans }: { plans: TripPlan[] }) {
  const [daysInput, setDaysInput] = useState('7')
  const [gb, setGb] = useState(3)
  const [budget, setBudget] = useState('')
  const [hotspot, setHotspot] = useState(false)
  const days = Number(daysInput)
  const validDays = Number.isSafeInteger(days) && days >= 1
  const match = plans.find(p => p.days >= days && p.gb >= gb && (!hotspot || p.confirmedHotspot))
  const overBudget = match && budget !== '' && match.price > Number(budget)

  return (
    <section id="tariffinder" aria-labelledby="tariffinder-title" className="scroll-mt-20 bg-purple-50 py-10 md:py-14">
      <div className="container mx-auto max-w-4xl px-4">
        <h2 id="tariffinder-title" className="text-2xl font-bold text-gray-900 md:text-3xl">Welcher Tarif passt zu deiner Türkei-Reise?</h2>
        {plans.length === 0 ? (
          <p className="mt-3 text-gray-700">Zurzeit liegen keine vergleichbaren Tarifdaten vor. In unserem <Link href="/de/blog/tuerkei-datenvolumen" className="underline">Ratgeber zum Datenvolumen</Link> kannst du deinen Bedarf abschätzen.</p>
        ) : (
          <>
            <p className="mt-3 max-w-3xl text-gray-700">Der Finder zeigt den günstigsten passenden Tarif aus der Tabelle unten. Er vergleicht Pakete mit festem Datenvolumen und einem Gesamtpreis in Euro. Rechne bei geteilter Nutzung den Verbrauch aller Geräte zusammen. Unser <Link href="/de/blog/tuerkei-datenvolumen" className="text-purple-800 underline underline-offset-4">Ratgeber zum Datenvolumen</Link> hilft dir beim Schätzen.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <label className="font-medium text-gray-900">Reisedauer in Tagen
                <input type="number" inputMode="numeric" min="1" step="1" value={daysInput} onChange={e => setDaysInput(e.target.value)} className={inputClass} />
              </label>
              <label className="font-medium text-gray-900">Daten für die gesamte Reise
                <select value={gb} onChange={e => setGb(Number(e.target.value))} className={inputClass}>
                  {[1, 3, 5, 10, 20, 50].map(g => <option key={g} value={g}>Mindestens {g} GB</option>)}
                </select>
              </label>
              <label className="font-medium text-gray-900">Budget für die Reise
                <select value={budget} onChange={e => setBudget(e.target.value)} className={inputClass}>
                  <option value="">Beliebig</option>
                  {[5, 10, 15, 20, 30].map(b => <option key={b} value={b}>Bis {b} €</option>)}
                </select>
              </label>
            </div>
            <label className="mt-4 flex w-fit items-start gap-2 text-gray-800">
              <input type="checkbox" checked={hotspot} onChange={e => setHotspot(e.target.checked)} className="mt-1 h-4 w-4 accent-purple-700" />
              Nur Tarife mit vom Anbieter ausdrücklich erlaubtem Hotspot anzeigen
            </label>
            <div role="status" aria-atomic="true" className="mt-5 rounded-xl border border-purple-200 bg-white p-5 text-gray-800">
              {!validDays ? <p>Gib eine Reisedauer in ganzen Tagen ab 1 ein.</p>
                : !match ? <p>Kein gelisteter Tarif erfüllt diese Auswahl für die gesamte Reisedauer{hotspot ? ' mit ausdrücklich erlaubtem Hotspot' : ''}.</p>
                : overBudget ? <p>Kein passender Tarif liegt im Budget. Das günstigste Paket für deine Auswahl kostet {euros.format(match.price)}.</p>
                : <>
                  <h3 className="text-lg font-bold text-gray-900">{match.provider} · {match.gb} GB für {euros.format(match.price)}</h3>
                  <p className="mt-1">{match.days} Tage gültig.{match.checked && <> Preis geprüft am <time dateTime={match.checked}>{date.format(new Date(match.checked))}</time>.</>}</p>
                  <Link href={match.href} className="mt-2 inline-block font-medium text-purple-800 underline underline-offset-4">Tarifdetails ansehen</Link>
                </>}
            </div>
            <noscript><p className="mt-3 text-sm text-gray-700">Ohne JavaScript siehst du die Auswahl für 7 Tage und 3 GB. Weitere Angebote findest du in der Tabelle unten.</p></noscript>
          </>
        )}
      </div>
    </section>
  )
}
