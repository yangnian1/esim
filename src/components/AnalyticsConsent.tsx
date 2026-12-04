'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { applyConsent, consentKey, isPublicAnalyticsPage, readConsent, saveConsent } from '@/lib/google-analytics'

export function AnalyticsConsent() {
  const pathname = usePathname()
  const settings = useRef<HTMLButtonElement>(null)
  const [choice, setChoice] = useState<boolean | null>(null)
  const [open, setOpen] = useState(false)
  const [eligible, setEligible] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    function sync() {
      const publicPage = isPublicAnalyticsPage()
      const saved = readConsent()
      setEligible(publicPage)
      setChoice(saved)
      setOpen(publicPage && saved === null)
      applyConsent(publicPage ? saved : false)
    }
    function syncOtherTab(event: StorageEvent) {
      if (event.key === consentKey || event.key === null) sync()
    }
    sync()
    window.addEventListener('storage', syncOtherTab)
    window.addEventListener('pageshow', sync)
    return () => {
      window.removeEventListener('storage', syncOtherTab)
      window.removeEventListener('pageshow', sync)
    }
  }, [pathname])

  function choose(granted: boolean) {
    const wasEditing = choice !== null
    saveConsent(granted)
    setChoice(granted)
    setOpen(false)
    if (wasEditing) settings.current?.focus()
  }

  if (!eligible) return null
  return (
    <>
      <button ref={settings} type="button" className="text-gray-600 underline hover:text-gray-900"
        onClick={() => { setOpen(true); requestAnimationFrame(() => heading.current?.focus()) }}>
        Statistik-Einstellungen
      </button>
      {open && (
        <section aria-labelledby="analytics-heading" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-slate-300 bg-white p-4 text-left text-slate-900 shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:p-5">
          <h2 ref={heading} tabIndex={-1} id="analytics-heading" className="text-lg font-semibold">Darf hello esims Google Analytics verwenden?</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Mit deiner Einwilligung erfassen wir Seitenaufrufe und die Nutzung unserer Ratgeber mit Google Analytics und Cookies.
            Deine Wahl kannst du im Fußbereich ändern. <Link href="/de/datenschutz" className="text-sky-800 underline">Datenschutzhinweise</Link>
          </p>
          {choice !== null && <p className="mt-2 text-sm">Aktuelle Auswahl: {choice ? 'Statistik erlaubt' : 'Statistik abgelehnt'}.</p>}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" className="rounded-md border border-slate-500 px-3 py-2 font-medium hover:bg-slate-100" onClick={() => choose(false)}>Ablehnen</button>
            <button type="button" className="rounded-md border border-slate-500 px-3 py-2 font-medium hover:bg-slate-100" onClick={() => choose(true)}>Zustimmen</button>
          </div>
        </section>
      )}
    </>
  )
}
