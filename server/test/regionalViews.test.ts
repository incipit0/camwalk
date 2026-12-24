import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isCentre, region } from '../../client/src/geo/region'
import type { Vec2 } from '../../client/src/geo'
import { streetViews } from '../../client/src/geo/previews'
import { length, streetClear } from '../../client/src/three/streetPlan'
import { views } from '../../tools/blocks/views'
import controls from '../../tools/streets/sample.json'
import { frontSites, pilotWays, regionalSites, waySites } from '../../tools/verification/region.mjs'

test('A neighbouring frontage gets reproducible full-size and zoomed views from the selected way', () => {
  const single = ['w1113762764']
  const fronts = ['w134415814', 'w134415820']
  const sites = frontSites(single, fronts)
  assert.deepEqual(frontSites(single, [...fronts, fronts[0]]), sites)
  assert.equal(new Set(sites.map((f) => f.id)).size, 6)
  for (const id of fronts) {
    const shots = sites.filter((s) => s.id.startsWith(single[0] + '-' + id + '-'))
    assert.deepEqual(
      shots.map((s) => s.zoom),
      [1, 4, 4]
    )
    const [street, ground, upper] = shots
    assert.ok(shots.every((s) => s.way === single[0]))
    assert.deepEqual(street.pos, upper.pos)
    assert.notDeepEqual(ground.pos, upper.pos)
    assert.equal(ground.pitch, 0)
    assert.ok(upper.pitch > street.pitch)
    assert.ok(street.pitch > 0)
  }
  assert.throws(() => frontSites(pilotWays, fronts), /one --way/)
  assert.throws(() => frontSites(single, ['../w1']), /no frontage/)
  assert.throws(() => frontSites(single, ['w26987091']), /no frontage/)
})

test('Developer views cover the approach and return in both directions with unambiguous file names', () => {
  const ids = pilotWays
  const shots = waySites(ids)
  assert.equal(new Set(shots.map((s) => s.id)).size, 30)
  assert.deepEqual(waySites([...ids, ids[0]]), shots)
  for (const id of ids) {
    const rows = shots.filter((s) => s.way === id)
    assert.equal(rows.length, 10)
    assert.ok(rows.every((s) => s.id.startsWith(id + '-') && streetClear(...s.pos, 0.33)))
    assert.ok(rows.some((s) => s.pitch > 0.3))
  }
  assert.throws(() => waySites(['../w1']), /Unknown regional way/)
})

test('The regional sample is reproducible, geographically balanced and outside the development sets', () => {
  const sites = regionalSites(20261224)
  assert.deepEqual(sites, regionalSites(20261224))
  assert.notDeepEqual(sites, regionalSites(20261225))
  for (const seed of [0, -1, 1.5, 2 ** 32]) assert.throws(() => regionalSites(seed), /Seed/)
  assert.equal(sites.length, 100)
  assert.equal(new Set(sites.map((s) => s.name)).size, 100)
  assert.equal(new Set(sites.map((s) => s.way)).size, 100)
  const avoid = [...controls, ...views, ...streetViews, ...waySites(pilotWays)].map((s) => s.pos as Vec2)
  const byId = new Map(region.roads.map((f) => [f.id, f]))
  for (const sector of ['n', 'e', 's', 'w']) {
    const group = sites.filter((s) => s.id.startsWith('r-' + sector))
    assert.equal(group.length, 25)
    assert.equal(
      group.filter((s) => /^(path|footway|cycleway|bridleway)$/.test(byId.get(s.way)!.tags.highway)).length,
      5
    )
  }
  for (const [i, s] of sites.entries()) {
    assert.ok(byId.has(s.way))
    assert.ok(!isCentre(...s.pos))
    assert.ok(streetClear(...s.pos, 0.46))
    assert.ok(streetClear(...s.view, 0.1))
    assert.ok(s.heading >= 0 && s.heading < 360)
    assert.ok(avoid.every((p) => length(p, s.pos) >= 14))
    assert.ok(sites.slice(0, i).every((p) => length(p.pos, s.pos) >= 45))
  }
})
