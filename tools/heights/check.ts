// Smoke-test the complete offline dataset independently from the renderer.
import assert from 'node:assert/strict'
import { city } from '../../client/src/geo'
import { surveyHeight, surveyLift } from '../../client/src/geo/heights'
import rows from '../../client/src/geo/heights.json'

const footprints = new Set(city.buildings.map((building) => building.id))
const records = Object.entries(rows)
assert.ok(records.length > 475)
assert.equal(surveyHeight('unknown'), undefined)
assert.equal(surveyLift('unknown', 0, 0, 0), undefined)
const senate = surveyHeight('w5094870')!
assert.ok(senate.eaves > 12 && senate.ridge > 14 && senate.ridge < 15)
let profiles = 0
for (const [id, record] of records) {
  assert.ok(footprints.has(id), id)
  const { eaves, ridge } = surveyHeight(id)!
  assert.ok(eaves > 2 && ridge >= eaves && ridge < 60, id)
  if (eaves === ridge) {
    assert.equal(surveyLift(id, 0, 0, eaves), eaves)
    continue
  }
  const [, , left, top, width, encoded] = record as [number, number, number, number, number, string]
  const samples = atob(encoded)
  assert.ok(width > 1 && samples.length % width === 0, id)
  let peak = eaves
  for (let i = 0; i < samples.length; i++) {
    const x = left + (i % width)
    const z = top + Math.floor(i / width)
    const value = surveyLift(id, x, z, eaves)!
    assert.ok(Math.abs((value - eaves) * 10 - samples.charCodeAt(i)) < 1e-6, id)
    assert.ok(value <= ridge + 1e-6 && value >= eaves, id)
    peak = Math.max(peak, value)
  }
  assert.ok(peak > eaves, id)
  profiles++
}
console.log(records.length, 'building heights validated, including', profiles, 'roof profiles')
