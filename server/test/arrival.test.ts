import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pinGap, arrivalMessage } from '../../client/src/geo/arrival'
import { terrainHeight } from '@camwalk/shared'
import { sameLevel } from '../../client/src/three/motor'
import { walkHeight } from '../../client/src/three/walkHeight'

test('arrivals tolerate a small pathfinding offset at a place or a dropped pin', () => {
  assert.equal(pinGap([3, 4], [3, 6]), 0)
  assert.equal(arrivalMessage([3, 4], [3, 5], 'The Eagle'), 'Arrived at The Eagle')
  assert.equal(arrivalMessage([3, 4], [3, 4], 'Dropped pin'), 'Arrived at your pin')
})

test('stopping outside a distant pin reports the actual straight-line gap', () => {
  assert.equal(pinGap([1, 1], [4, 5]), 5)
  assert.equal(arrivalMessage([1, 1], [4, 5], 'Shop'), 'Stopped 5 m from the pin on safe ground.')
  assert.ok(pinGap([0, 0], [0, -2.01]) > 0)
})

test('a pin on the road above a path is reached only on the upper level', () => {
  const pin: [number, number] = [1325.9, -761]
  const street = walkHeight(...pin)
  const path = walkHeight(...pin, terrainHeight(...pin))
  assert.equal(pinGap(pin, pin), 0)
  assert.ok(!sameLevel(path, street))
  assert.ok(sameLevel(street + 0.12, street))
  assert.ok(sameLevel(street, street))
})
