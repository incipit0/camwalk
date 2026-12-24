import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import survey from '../../client/src/geo/regionalHeights.json'

test('Regional roof samples stay keyed to mapped outlines and retain only qualified gable axes', () => {
  const footprints = new Map(region.buildings.map((b) => [b.id, b]))
  for (const b of city.buildings) assert.equal(regionalHeight(b.id), undefined, b.id)
  let level = 0,
    gables = 0,
    ranges = 0
  for (const [id, row] of Object.entries(survey.roofs)) {
    const b = footprints.get(id)
    assert.ok(b, id)
    assert.ok(row.length === 2 || row.length === 3, id)
    assert.ok(row.every(Number.isInteger), id)
    const { eaves, ridge, eaveEdge } = regionalHeight(id)!
    assert.ok(eaves >= 2.9 && ridge >= eaves && ridge <= 62, id)
    assert.ok(ridge - eaves <= 6.01, id)
    if (row.length === 3) {
      assert.equal(b.points.length, 4, id)
      assert.ok(!b.holes?.length, id)
      assert.ok(eaveEdge === 0 || eaveEdge === 1, id)
      assert.equal(eaveEdge, row[2] - 1)
      assert.ok(ridge - eaves >= 0.99, id)
      gables++
    } else {
      assert.equal(eaveEdge, undefined)
      if (ridge === eaves) level++
      else ranges++
    }
  }
  assert.ok(level > 500 && gables > 1000 && ranges > 12000)
  assert.equal(regionalHeight('unknown'), undefined)
  assert.equal(regionalHeight('w860363254.2'), undefined)
  assert.equal(regionalHeight('constructor'), undefined)
})

test('Keep separate evidence for neighbouring wings and both mapped eave directions', () => {
  assert.deepEqual(regionalHeight('w860363254'), { eaves: 5.9, ridge: 8.2, eaveEdge: 0 })
  assert.deepEqual(regionalHeight('w1037950898'), { eaves: 6.1, ridge: 8.3, eaveEdge: 1 })
  assert.deepEqual(regionalHeight('w164110938'), { eaves: 12.8, ridge: 12.8, eaveEdge: undefined })
  assert.equal(regionalHeight('w26378136'), undefined)
})
