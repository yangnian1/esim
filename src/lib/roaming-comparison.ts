import type { o2Rates } from './o2-roaming'
import type { vodafone } from './vodafone-roaming'

// Telekom Privatkunden, Basic Roaming and Travel Mobil Basic, sections 2.1 and 6.
// https://www.telekom.de/agb/downloads/55455.pdf
export const telekom = { minuteCents: 29, bundleCents: 1495, includedMinutes: 200, gb: 5 } as const

type Trip = {
  days: number
  gb: number
  outgoing: number
  incoming: number
  voiceDays: number
}

type Rates = { o2: typeof o2Rates.contract, vodafone: typeof vodafone }

// One new data package per alternative. A missing total is never a zero price.
// With a separate data SIM, Vodafone voice days are charged individually.
export function tripCosts(trip: Trip, esimCents: number | undefined, { o2, vodafone }: Rates) {
  const { days, gb, outgoing, incoming, voiceDays } = trip
  const minutes = outgoing + incoming
  if (!Object.values(trip).every(Number.isSafeInteger) || days < 1 || days > 28 || gb < 1 ||
      outgoing < 0 || incoming < 0 || minutes > telekom.includedMinutes ||
      voiceDays < (minutes ? 1 : 0) || voiceDays > Math.min(days, minutes)) return null

  const withData = (calls: number) => esimCents == null ? null : esimCents + calls
  const telekomCalls = minutes * telekom.minuteCents
  const o2Calls = outgoing * o2.germany + incoming * o2.incoming
  const vodafoneCalls = voiceDays * vodafone.day
  const useWeek = days * vodafone.day >= vodafone.week
  return {
    telekom: {
      roaming: gb <= telekom.gb ? telekom.bundleCents : null,
      calls: telekomCalls, withEsim: withData(telekomCalls),
    },
    vodafone: {
      roaming: days > 7 ? null : useWeek ? vodafone.week : days * vodafone.day,
      useWeek, calls: vodafoneCalls, withEsim: withData(vodafoneCalls),
    },
    o2: {
      roaming: gb <= o2.gb ? o2.pack + o2Calls : null,
      calls: o2Calls, withEsim: withData(o2Calls),
    },
  }
}
