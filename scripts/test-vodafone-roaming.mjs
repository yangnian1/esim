// Run with Node 22.18+ from web: node --test scripts/test-vodafone-roaming.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { callYaCosts, contractCosts } from '../src/lib/vodafone-roaming.ts'

const amounts = rows => rows.map(row => row.cents)

test('EasyTravel day, week and a €9 data eSIM, including remaining voice days', () => {
  assert.deepEqual(amounts(contractCosts(1, 0, 900)), [799, 2199, 900])
  assert.deepEqual(amounts(contractCosts(2, 2, 900)), [1598, 2199, 2498])
  assert.deepEqual(amounts(contractCosts(3, 2, 900)), [2397, 2199, 2498])
  assert.deepEqual(amounts(contractCosts(7, 1, 900)), [5593, 2199, 1699])
  assert.deepEqual(amounts(contractCosts(7, 0, 975)), [5593, 2199, 975])
})

test('CallYa uses the cheaper voice option on both data alternatives', () => {
  assert.deepEqual(amounts(callYaCosts(0, 900)), [999, 900])
  assert.deepEqual(amounts(callYaCosts(52, 900)), [1987, 1888])
  assert.deepEqual(amounts(callYaCosts(53, 900)), [1998, 1899])
  assert.deepEqual(amounts(callYaCosts(200, 999)), [1998, 1998])
  for (const input of [NaN, -1, 1.5, 201]) assert.equal(callYaCosts(input, 900), null)
})
