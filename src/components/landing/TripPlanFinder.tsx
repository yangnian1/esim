'use client'

import Link from 'next/link'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { LandingLink, TripPreset } from '@/types/landing'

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

function presetId(preset: TripPreset) {
  return `tariffinder-${preset.days}-tage-${preset.gb}-gb${preset.hotspot === true ? '-hotspot' : ''}`
}

function useTripFilters(presets: TripPreset[]) {
  const [filters, setFilters] = useState({ daysInput: '7', gb: 3, budget: '', hotspot: false })
  const selectPreset = useCallback((preset: TripPreset) => {
    setFilters(current => ({ ...current, daysInput: String(preset.days), gb: preset.gb, hotspot: preset.hotspot === true }))
  }, [])

  // A visitor can follow a link before hydration, open it in another tab or use Back.
  useEffect(() => {
    function readHash() {
      const preset = presets.find(p => presetId(p) === window.location.hash.slice(1))
      if (preset) selectPreset(preset)
    }
    readHash()
    window.addEventListener('hashchange', readHash)
    return () => window.removeEventListener('hashchange', readHash)
  }, [presets, selectPreset])
  return { filters, setFilters, selectPreset, presets }
}

const TripContext = createContext<ReturnType<typeof useTripFilters> | null>(null)

export function TripPlanProvider({ children, presets }: { children: ReactNode; presets: TripPreset[] }) {
  const filters = useTripFilters(presets)
  return <TripContext.Provider value={filters}>{children}</TripContext.Provider>
}

function useTrip() {
  const value = useContext(TripContext)
  if (!value) throw new Error('TripPlanProvider is missing')
  return value
}

export function TripPresetLink({ cta, preset, className }: {
  cta: LandingLink; preset?: TripPreset; className: string
}) {
  const { selectPreset } = useTrip()
  if (!preset || cta.href !== '#tariffinder') {
    return <Link href={cta.href} className={className}>{cta.label}</Link>
  }
  const hash = '#' + presetId(preset)
  return (
    <a href={hash} className={className} onClick={event => {
      // Clicking the current fragment again scrolls but doesn't emit hashchange.
      if (window.location.hash === hash && !event.metaKey && !event.ctrlKey && !event.shiftKey) selectPreset(preset)
    }}>
      {cta.label}
    </a>
  )
}

export function TripPlanFinder({ plans }: { plans: TripPlan[] }) {
  const { filters, setFilters, presets } = useTrip()
  const { daysInput, gb, budget, hotspot } = filters
  const volumes = [...new Set([1, 3, 5, 10, 20, 50, ...presets.map(p => p.gb), ...plans.map(p => p.gb)])].sort((a, b) => a - b)
  const days = Number(daysInput)
  const validDays = Number.isSafeInteger(days) && days >= 1
  const match = plans.find(p => p.days >= days && p.gb >= gb && (!hotspot || p.confirmedHotspot))
  const overBudget = match && budget !== '' && match.price > Number(budget)

  return (
    <section id="tariffinder" aria-labelledby="tariffinder-title" className="relative scroll-mt-20 bg-purple-50 py-10 md:py-14">
      {[...new Set(presets.map(presetId))].map(id => (
        <span key={id} id={id} aria-hidden="true" className="absolute top-0 left-0 scroll-mt-20" />
      ))}
      <div className="container mx-auto max-w-4xl px-4">
        <h2 id="tariffinder-title" className="text-2xl font-bold text-gray-900 md:text-3xl">Welcher Tarif passt zu deiner Türkei-Reise?</h2>
        {plans.length === 0 ? (
          <p className="mt-3 text-gray-700">Zurzeit liegen keine vergleichbaren Tarifdaten vor. In unserem <Link href="/de/blog/tuerkei-datenvolumen" className="underline">Ratgeber zum Datenvolumen</Link> kannst du deinen Bedarf abschätzen.</p>
        ) : (
          <>
            <p className="mt-3 max-w-3xl text-gray-700">Der Finder zeigt den günstigsten passenden Tarif aus der Tabelle unten. Er vergleicht Pakete mit festem Datenvolumen und einem Gesamtpreis in Euro. Rechne bei geteilter Nutzung den Verbrauch aller Geräte zusammen. Unser <Link href="/de/blog/tuerkei-datenvolumen" className="text-purple-800 underline underline-offset-4">Ratgeber zum Datenvolumen</Link> hilft dir beim Schätzen.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <label className="font-medium text-gray-900">Reisedauer in Tagen
                <input type="number" inputMode="numeric" min="1" step="1" value={daysInput} onChange={e => setFilters({ ...filters, daysInput: e.target.value })} className={inputClass} />
              </label>
              <label className="font-medium text-gray-900">Daten für die gesamte Reise
                <select value={gb} onChange={e => setFilters({ ...filters, gb: Number(e.target.value) })} className={inputClass}>
                  {volumes.map(g => <option key={g} value={g}>Mindestens {g} GB</option>)}
                </select>
              </label>
              <label className="font-medium text-gray-900">Budget für die Reise
                <select value={budget} onChange={e => setFilters({ ...filters, budget: e.target.value })} className={inputClass}>
                  <option value="">Beliebig</option>
                  {[5, 10, 15, 20, 30].map(b => <option key={b} value={b}>Bis {b} €</option>)}
                </select>
              </label>
            </div>
            <label className="mt-4 flex w-fit items-start gap-2 text-gray-800">
              <input type="checkbox" checked={hotspot} onChange={e => setFilters({ ...filters, hotspot: e.target.checked })} className="mt-1 h-4 w-4 accent-purple-700" />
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
