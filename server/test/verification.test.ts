import assert from 'node:assert/strict'
import test from 'node:test'
import { project, type Vec2 } from '../../client/src/geo'
import { inCity } from '../../client/src/geo/walkingRoute'
import { streetViews } from '../../client/src/geo/previews'
import { length, streetClear } from '../../client/src/three/streetPlan'
import control from '../../tools/streets/sample.json'
import { heldOutSites } from '../../tools/verification/sample.mjs'

test('held-out street sampling is reproducible, geographically separated and starts without grades', () => {
  const sites = heldOutSites(20261216)
  assert.deepEqual(sites, heldOutSites(20261216))
  assert.notDeepEqual(
    sites.map((s) => s.pos),
    heldOutSites(1256300).map((s) => s.pos)
  )
  assert.equal(sites.length, 100)
  assert.equal(new Set(sites.map((s) => s.id)).size, 100)
  for (const zone of ['n', 'e', 's', 'm', 'w']) {
    assert.equal(sites.filter((s) => s.id.startsWith('h-' + zone)).length, 20)
  }
  for (const [i, site] of sites.entries()) {
    const { id, pos, lat, lon, view, heading } = site
    assert.deepEqual(Object.keys(site).sort(), [
      'heading',
      'id',
      'lat',
      'lon',
      'name',
      'pitch',
      'pos',
      'view',
      'way',
    ])
    assert.ok(inCity(pos) && streetClear(...pos, 0.46) && streetClear(...view, 0.1), id)
    assert.ok(length(pos, project(lat, lon)) < 0.01, id)
    assert.ok(Math.abs(length(pos, view) - 11) < 0.01, id)
    const yaw = (heading * Math.PI) / 180
    assert.ok(length(view, [pos[0] + 11 * Math.sin(yaw), pos[1] - 11 * Math.cos(yaw)]) < 0.01, id)
    assert.ok(
      sites.slice(0, i).every((s) => length(s.pos, pos) >= 14),
      id
    )
    assert.ok(
      control.every((s) => length(s.pos as Vec2, pos) >= 14),
      id
    )
    assert.ok(
      streetViews.every((s) => length(s.pos, pos) >= 8),
      id
    )
  }
})

test('sampling refuses invalid seeds instead of silently rolling to another sample', () => {
  for (const value of [NaN, 0, -1, 0.5, 2 ** 32]) assert.throws(() => heldOutSites(value), /Seed/)
})
