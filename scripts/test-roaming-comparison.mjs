import assert from 'node:assert/strict'
import test from 'node:test'
import { tripCosts } from '../src/lib/roaming-comparison.ts'
import { o2Rates } from '../src/lib/o2-roaming.ts'
import { vodafone } from '../src/lib/vodafone-roaming.ts'

const rates = { o2: o2Rates.contract, vodafone }
const trip = { days: 7, gb: 2, outgoing: 0, incoming: 0, voiceDays: 0 }
const quote = (options, price = 600) => tripCosts({ ...trip, ...options }, price, rates)

test('Data alone incurs no voice charges on any line', () => {
  const costs = quote({})
  assert.deepEqual(Object.values(costs).map(c => c.roaming), [1495, 2199, 1499])
  for (const c of Object.values(costs)) assert.equal(c.withEsim, 600)
})

test('Same minutes, different days: only the Vodafone total changes', () => {
  const [a, b, c] = [1, 2, 3].map(voiceDays => quote({ outgoing: 30, voiceDays }))
  for (const cost of [a, b, c]) {
    assert.equal(cost.telekom.withEsim, 1470)
    assert.equal(cost.o2.withEsim, 5070)
    assert.equal(cost.o2.roaming, 5969)
    assert.equal(cost.vodafone.roaming, 2199)
  }
  assert.deepEqual([a, b, c].map(x => x.vodafone.withEsim), [1399, 2198, 2997])
})

test('An answered call uses the incoming rate. Two days cost less than a week, three cost more', () => {
  const two = quote({ days: 2, outgoing: 1, incoming: 2, voiceDays: 1 })
  assert.equal(two.o2.calls, 149 + 2 * 69)
  assert.equal(two.telekom.calls, 87)
  assert.equal(two.vodafone.roaming, 1598)
  assert.equal(quote({ days: 3 }).vodafone.roaming, 2199)
  assert.equal(quote({ incoming: 1, voiceDays: 1 }).vodafone.calls, 799)
})

test('Only complete options get totals. No offer does not make data free', () => {
  assert.equal(quote({ days: 8 }).vodafone.roaming, null)
  assert.equal(quote({ days: 28, gb: 5 }).telekom.roaming, 1495)
  assert.equal(quote({ gb: 3 }).o2.roaming, null)
  assert.equal(quote({ gb: 10 }).telekom.roaming, null)
  const costs = tripCosts(trip, undefined, rates)
  for (const c of Object.values(costs)) {
    assert.equal(c.withEsim, null)
    assert.ok(c.roaming > 0)
  }
})

test('Enforce whole minutes, the bundle limit and feasible call days', () => {
  assert.equal(quote({ outgoing: 100, incoming: 100, voiceDays: 7 }).telekom.roaming, 1495)
  for (const bad of [{ incoming: NaN }, { incoming: -1 }, { incoming: 1.5, voiceDays: 1 },
    { days: 0 }, { days: 29 }, { gb: 0 }, { voiceDays: 1 }, { outgoing: 1 },
    { incoming: 1, voiceDays: 2 }, { outgoing: 10, voiceDays: 8 },
    { incoming: 200, outgoing: 1, voiceDays: 2 }]) assert.equal(quote(bad), null)
})
