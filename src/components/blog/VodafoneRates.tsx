import { euros, vodafone as rate } from '@/lib/vodafone-roaming'

export function VodafoneRates() {
  const rows = [
    ['EasyTravel Tag', euros(rate.day), 'Je Nutzungstag nach deutscher Zeit. Du nutzt das verfügbare Datenvolumen deines Vertrags.'],
    ['EasyTravel Woche', euros(rate.week), 'Sieben Kalendertage ab dem Folgetag der Buchung. Auch hier gelten die Datengrenzen deines Vertrags.'],
    ['EasyTravel Flat Flex', euros(rate.flexMonth) + ' / Monat', `Mindestens ${rate.flexMonths} Monate, zusammen ${euros(rate.flexMonth * rate.flexMonths)}. Kündigungsfrist beachten.`],
    ['CallYa Travel Day', euros(rate.callYaDay), 'Prepaid · 1 GB für einen Tag in Zone 2.'],
    ['CallYa Travel Week', euros(rate.callYaWeek), 'Prepaid · 5 GB für sieben Tage in Zone 2. Gespräche kosten extra.'],
  ]
  return (
    <aside aria-label="Vodafone-Preise für die Türkei" className="not-prose my-5 text-base text-slate-900">
      <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {rows.map(([name, price, description]) => (
          <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 p-4">
            <dt className="font-semibold">{name}</dt>
            <dd className="font-bold tabular-nums text-sky-900">{price}</dd>
            <dd className="col-span-2 text-sm text-slate-700">{description}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3">Drei einzelne EasyTravel-Tage kosten {euros(3 * rate.day)}. Mit der rechtzeitig gebuchten Woche sparst du dann {euros(3 * rate.day - rate.week)}. Nutzt du am Buchungstag bereits EasyTravel Tag, zahlst du für Tag und Woche zusammen {euros(rate.day + rate.week)}.</p>
      <p className="mt-3 text-sm text-slate-600">Vodafone-Preise geprüft am <time dateTime={rate.checked}>{rate.checked.split('-').reverse().join('.')}</time>. Die Grundgebühr deines Vertrags läuft weiter.</p>
    </aside>
  )
}
