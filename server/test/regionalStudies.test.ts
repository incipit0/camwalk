import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import models from '../../client/src/geo/regionalBlockViews.json'
import { studies } from '../../client/src/three/regional/streetStudies'
import { paints } from '../../client/src/three/life/vehiclePanels'

test('One street study per regional way and one treatment per complete building ID', async () => {
  const root = new URL('../../client/src/three/regional/streets/', import.meta.url)
  const files = (await readdir(root)).filter((name) => name.endsWith('.ts')).sort()
  assert.deepEqual([...studies.keys()].map((id) => id + '.ts').sort(), files)
  const roads = new Map(region.roads.map((f) => [f.id, f]))
  const sites = new Set(region.buildings.map((f) => f.id))
  const owners = new Map(models.map((m) => [m.id, 'block']))
  for (const [wayId, study] of studies) {
    const way = roads.get(wayId)
    assert.ok(way, wayId)
    // Import each data file as ESM too, as in the browser.
    assert.deepEqual(study, (await import(new URL(wayId + '.ts', root).href)).default, wayId)
    const terraces = study.terraces?.rows.flatMap((r) => r.ids) ?? []
    const shops = study.parade?.map(([id]) => id) ?? []
    for (const id of [...terraces, ...shops, ...(study.joinery ?? [])]) {
      assert.ok(sites.has(id), wayId + ' missing building ' + id)
      assert.ok(!owners.has(id), id + ' claimed by ' + owners.get(id) + ' and ' + wayId)
      owners.set(id, wayId)
    }
    for (const [id, row] of study.parade ?? []) assert.ok(row.shops.length > 0, id)
    for (const [i, station, offset, paint] of study.parking ?? []) {
      const a = way.points[i]
      const b = way.points[i + 1]
      assert.ok(a && b, wayId)
      const d = Math.hypot(a[0] - b[0], a[1] - b[1])
      assert.ok(station > 2.2 && station < d - 2.2 && Math.abs(offset) > 0.91, wayId)
      assert.ok(Number.isInteger(paint) && paints[paint] !== undefined, wayId)
    }
  }
})
