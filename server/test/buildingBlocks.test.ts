import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { city } from '../../client/src/geo'
import { views } from '../../tools/blocks/views'
import { blockFile, buildingFootprints } from '../../client/src/geo/buildingFootprints'
import { region } from '../../client/src/geo/region'
import { arrivalViews, distance, inCity, resolveWaypoint, viewpoints } from '../../client/src/geo/walkingRoute'
import { homePlans, toWorld } from '../../client/src/three/regional/homePlan'
import { occupies, streetClear } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

test('Road and path ownership follows the full feature ID even when a street spans both layers', () => {
  const ids = new Set<string>()
  for (const roads of [city.roads, region.roads]) {
    assert.ok(roads.some((road) => road.tags.name === 'Silver Street'))
    for (const { id } of roads) {
      assert.ok(!ids.has(id), 'Duplicate road or path ' + id)
      ids.add(id)
    }
  }
})

test('Regional buildings are distinct from the detailed core and block movement along their walls', () => {
  const ids = new Set(city.buildings.map((b) => b.id))
  for (const { id, points } of region.buildings) {
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.ok(points.length >= 3 && points.every(([x, z]) => Number.isFinite(x + z)), id)
    // The front of a home which stands back behind its outline is open ground.
    // Try the middle of its front wall instead of a corner.
    const back = homePlans.get(id)?.find((home) => home.options.setBack || home.options.splay)
    const wall = back ? toWorld(back.frame, [back.wide / 2, 0.2]) : points[0]
    if (inCity(points[0])) assert.ok(!streetClear(...wall), id)
  }
})

test('Each building file has a current review camera and a searchable public approach', async () => {
  const root = new URL('../../client/src/three/blocks/', import.meta.url)
  const files = (await readdir(root)).filter(blockFile).sort()
  assert.deepEqual(
    files,
    views.map((site) => site.id + '.ts').sort(),
    'Refresh the map directory with npm run blocks -- --write'
  )
  const core = new Set(city.buildings.map((b) => b.id))
  assert.equal(buildingFootprints.size, core.size + region.buildings.length)
  for (const site of views) {
    const b = buildingFootprints.get(site.id)
    assert.ok(b, site.id)
    assert.equal(site.regional, !core.has(site.id), site.id)
    const { default: m }: { default: BuildingDetail } = await import(new URL(site.id + '.ts', root).href)
    assert.equal(m.id, b.id)
    assert.equal(m.name, site.name)
    const [x, z, u, v, y] = m.view
    assert.deepEqual(site.pos, [x, z], m.name)
    assert.deepEqual(site.view, [u, v], m.name)
    assert.equal(site.pitch, +Math.atan2(y - 1.68, Math.hypot(x - u, z - v)).toFixed(4), m.name)
    assert.ok(streetClear(x, z, 0.45), m.name)
    assert.ok(occupies(u, v, b, 1.6), m.name)
    assert.equal('partOf' in site ? site.partOf : undefined, m.partOf, m.name)
    // A satellite camera still needs a clear view of its own footprint.
    // Travel should only offer the public entrance of its parent block.
    const entrance = m.partOf === undefined ? site : views.find((v) => v.id === m.partOf)
    assert.ok(entrance, m.name)
    if (m.partOf !== undefined) {
      assert.ok(site.regional && entrance.regional && !('partOf' in entrance), m.name)
      const stops = arrivalViews.filter((v) => v.name === m.name || v.name === entrance.name)
      assert.deepEqual(
        stops.map((v) => [v.name, v.pos]),
        [[entrance.name, entrance.pos]],
        m.name
      )
    }
    assert.deepEqual(resolveWaypoint(entrance.name)?.pos, entrance.pos, m.name)
    if (site.regional) {
      // The landing chooses a bearing by position, including other
      // public stops outside the building catalogue.
      const [px, pz] = entrance.pos
      const bearing = arrivalViews.find((v) => distance(v.pos, [px, pz]) < 0.01)
      assert.deepEqual(bearing?.view, entrance.view, m.name + ' shares a pin with ' + bearing?.name)
      assert.equal(bearing?.pitch, entrance.pitch, m.name)
    }
  }
})

test('Regional blocks keep one arrival per place without claiming a centre street preview', () => {
  for (const id of ['w5639400', 'w1064052676', 'w5649709', 'w674380818']) {
    const site = views.find((v) => v.id === id)
    assert.ok(site?.regional && site.connected, id)
    const arrivals = arrivalViews.filter((v) => v.name === site.name)
    assert.equal(arrivals.length, 1, id)
    assert.deepEqual(arrivals[0].view, site.view)
    assert.ok(!viewpoints.some((v) => v.name === site.name), id)
  }
  assert.deepEqual(resolveWaypoint('Cambridge Station')?.pos, views.find((v) => v.id === 'w5639400')?.pos)
})
