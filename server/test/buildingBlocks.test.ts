import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { city } from '../../client/src/geo'
import views from '../../client/src/geo/blockViews.json'
import { region } from '../../client/src/geo/region'
import { inCity, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import { occupies, streetClear } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

test('Regional buildings are distinct from the detailed core and block movement along their walls', () => {
  const ids = new Set(city.buildings.map((b) => b.id))
  for (const { id, points } of region.buildings) {
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.ok(points.length >= 3 && points.every(([x, z]) => Number.isFinite(x + z)), id)
    if (inCity(points[0])) assert.ok(!streetClear(...points[0]), id)
  }
})

test('Each building file owns a single mapped site with a current, searchable viewing position', async () => {
  const root = new URL('../../client/src/three/blocks/', import.meta.url)
  const files = (await readdir(root)).filter((f) => /^[wr]\d+\.ts$/.test(f)).sort()
  assert.deepEqual(
    files,
    views.map((site) => site.id + '.ts'),
    'Refresh the map directory with npm run blocks -- --write'
  )
  const outlines = new Map(city.buildings.map((b) => [b.id, b]))
  assert.equal(outlines.size, city.buildings.length)
  for (const site of views) {
    const b = outlines.get(site.id)
    assert.ok(b, site.id)
    const { default: m }: { default: BuildingDetail } = await import(new URL(site.id + '.ts', root).href)
    assert.equal(m.id, b.id)
    assert.equal(m.name, site.name)
    const [x, z, u, v, y] = m.view
    assert.deepEqual(site.pos, [x, z], m.name)
    assert.deepEqual(site.view, [u, v], m.name)
    assert.equal(site.pitch, +Math.atan2(y - 1.68, Math.hypot(x - u, z - v)).toFixed(4), m.name)
    assert.ok(streetClear(x, z, 0.45), m.name)
    assert.ok(occupies(u, v, b, 1.6), m.name)
    assert.deepEqual(resolveWaypoint(m.name)?.pos, site.pos, m.name)
  }
})
