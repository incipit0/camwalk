import assert from 'node:assert/strict'
import { test } from 'node:test'
import { area, cityStops, spawn, type CityStop } from '@camwalk/shared'
import { project } from '../../client/src/geo'
import { streetClear } from '../../client/src/three/streetPlan'

test('both players can arrive at each Cambridge stop and walk up King’s Parade', () => {
  for (const stop of Object.keys(cityStops) as CityStop[]) {
    for (const slot of [0, 1]) {
      const p = spawn('centre', slot, stop)
      assert.ok(streetClear(p.x, p.z), `Obstructed at ${stop}, player ${slot}`)
    }
  }
  for (let z = -10; z > -119; z -= 0.25)
    assert.ok(streetClear(5.5 - 0.087 * z, z), `Obstructed at ${z} on King’s Parade`)
})

test('the local metre grid keeps north at negative Z and blocks water off the bridge', () => {
  const [east, south] = project(52.205, 0.1185)
  assert.ok(Math.abs(east - 68.37) < 0.1 && Math.abs(south + 111.27) < 0.1)
  assert.ok(streetClear(-230, 23.8))
  assert.equal(streetClear(-230, 11), false)
})

test('legacy venue coordinates no longer define indoor areas or spawns', () => {
  for (const [zone, x, z] of [
    ['pub', 12, -0.5],
    ['cavendish', 18.5, -34],
    ['observatory', 27, -45],
  ] as const) {
    assert.equal(area(x, z), 'parade')
    for (const slot of [0, 1]) {
      const p = spawn(zone, slot)
      assert.deepEqual(p, spawn('parade', slot))
      assert.ok(streetClear(p.x, p.z))
    }
  }
})
