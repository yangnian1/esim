// Run with Node 22.18+ from web: node --test scripts/test-o2-roaming.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { comparePacks, callCost, o2Rates } from '../src/lib/o2-roaming.ts'

const { contract, prepaid } = o2Rates

test('A single O2 pack must cover both the duration and the data requirement', () => {
  assert.equal(comparePacks(7, 1, []).prepaidFits, true)
  assert.equal(comparePacks(8, 1, []).prepaidFits, false)
  assert.equal(comparePacks(7, 2, []).prepaidFits, false)
  assert.equal(comparePacks(28, 2, []).contractFits, true)
  assert.equal(comparePacks(7, 3, []).contractFits, false)
  assert.equal(comparePacks(7, 3, []).match, undefined)
})

test('Find the cheapest qualifying package, breaking price ties by data then days', () => {
  const plans = [
    { days: 7, gb: 3, cents: 600 }, { days: 3, gb: 3, cents: 500 },
    { days: 7, gb: 1, cents: 300 }, { days: 15, gb: 5, cents: 900 },
    { days: 7, gb: 5, cents: 900 }, { days: 30, gb: 10, cents: 1300 },
  ]
  assert.equal(comparePacks(7, 1, plans).match.cents, 300)
  assert.equal(comparePacks(7, 2, plans).match.cents, 600)
  assert.equal(comparePacks(8, 2, plans).match.days, 15)
  assert.equal(comparePacks(7, 5, plans).match.days, 15)
  assert.equal(comparePacks(21, 5, plans).match.cents, 1300)
  assert.equal(comparePacks(28, 20, plans).match, undefined)
})

test('One standard call from Turkey, including minimums and rounding boundaries', () => {
  for (const [seconds, post, pre] of [[0, 0, 0], [1, 60, 60], [60, 60, 60], [61, 120, 70],
    [70, 120, 70], [71, 120, 80], [120, 120, 120], [121, 180, 130]]) {
    assert.equal(callCost(contract, 'germany', seconds).billed, post)
    assert.equal(callCost(prepaid, 'germany', seconds).billed, pre)
  }
  assert.equal(callCost(contract, 'germany', 70).cents, 298)
  assert.equal(callCost(prepaid, 'germany', 70).cents, 186)
  assert.equal(callCost(prepaid, 'turkey', 60).cents, 179)
  assert.equal(callCost(contract, 'turkey', 60).cents, 149)
  assert.equal(callCost(contract, 'incoming', 60).cents, 69)
  assert.equal(callCost(prepaid, 'incoming', 70).cents, 81)
  for (const secs of [-1, NaN, 1.5, 86401]) assert.equal(callCost(prepaid, 'incoming', secs), null)
})
