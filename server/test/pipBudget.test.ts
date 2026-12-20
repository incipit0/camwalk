import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pipBudget } from '../src/pipBudget'

test('Pip limits each address independently and charges only accepted turns', () => {
  let now = 0
  const budget = pipBudget(() => now, '12')
  for (let i = 0; i < 10; i++) assert.equal(budget.allow('a'), true)
  now = 59_999
  assert.equal(budget.allow('a'), false)
  assert.equal(budget.available(), true)
  assert.equal(budget.allow('b'), true)
  now = 60_000
  assert.equal(budget.allow('a'), true)
  assert.equal(budget.allow('b'), false)
})

test('Pip shares a daily limit across addresses until UTC midnight', () => {
  let now = Date.UTC(2026, 0, 1, 22)
  const budget = pipBudget(() => now, '1')
  assert.equal(budget.available(), true)
  assert.equal(budget.allow('a'), true)
  assert.equal(budget.available(), false)
  now = Date.UTC(2026, 0, 1, 23, 59, 59)
  assert.equal(budget.allow('b'), false)
  now += 1000
  assert.equal(budget.available(), true)
  assert.equal(budget.allow('b'), true)
})

test('Pip defaults to zero billable turns and reads the configured server limit', () => {
  const previous = process.env.CAMWALK_PIP_DAILY_LIMIT
  try {
    delete process.env.CAMWALK_PIP_DAILY_LIMIT
    assert.equal(pipBudget().available(), false)
    assert.equal(pipBudget().allow('a'), false)
    process.env.CAMWALK_PIP_DAILY_LIMIT = '250'
    const budget = pipBudget(() => 0)
    for (let i = 0; i < 250; i++) assert.equal(budget.allow(String(i)), true)
    assert.equal(budget.allow('new'), false)
    process.env.CAMWALK_PIP_DAILY_LIMIT = '0'
    assert.equal(pipBudget().available(), false)
    assert.equal(pipBudget().allow('a'), false)
  } finally {
    if (previous === undefined) delete process.env.CAMWALK_PIP_DAILY_LIMIT
    else process.env.CAMWALK_PIP_DAILY_LIMIT = previous
  }
})

test('Pip disables requests when the daily limit is invalid', () => {
  for (const limit of ['', '-1', '1.2', '10 turns', 'Infinity', '9007199254740992']) {
    assert.equal(pipBudget(Date.now, limit).available(), false)
    assert.equal(pipBudget(Date.now, limit).allow('a'), false)
  }
})

test('Pip bounds address tracking without evicting active counters', () => {
  let now = 0
  const budget = pipBudget(() => now, '5000')
  for (let i = 0; i < 4096; i++) assert.equal(budget.allow(String(i)), true)
  assert.equal(budget.allow('new'), false)
  assert.equal(budget.allow('0'), true)
  now = 60_000
  assert.equal(budget.allow('new'), true)
})
