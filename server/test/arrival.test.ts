import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pinGap, arrivalMessage, onPinLevel, sameMapPose } from '../../client/src/geo/arrival'
import { terrainHeight } from '@camwalk/shared'
import { sameLevel } from '../../client/src/three/motor'
import { regionalFloor, walkHeight } from '../../client/src/three/walkHeight'

test('arrivals tolerate a small pathfinding offset at a place or a dropped pin', () => {
  const end = { x: 3, y: walkHeight(3, 4), z: 4 }
  assert.equal(pinGap([3, 4], [3, 6]), 0)
  assert.equal(arrivalMessage(end, [3, 5], 'The Eagle'), 'Arrived at The Eagle')
  assert.equal(arrivalMessage(end, [3, 4], 'Dropped pin'), 'Arrived at your pin')
})

test('A two-metre search ring remains on the pin after the physics step', () => {
  const pin: [number, number] = [226.9, -972.6]
  assert.equal(pinGap([226.9, -970.6], pin), 0)
  assert.equal(pinGap([Math.fround(226.9), Math.fround(-970.6)], pin), 0)
})

test('stopping outside a distant pin reports the actual straight-line gap', () => {
  const end = { x: 1, y: walkHeight(1, 1), z: 1 }
  assert.equal(pinGap([1, 1], [4, 5]), 5)
  assert.equal(arrivalMessage(end, [4, 5], 'Shop'), 'Stopped 5 m from the pin on safe ground.')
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
  const [x, z] = pin
  assert.equal(
    arrivalMessage({ x, y: path, z }, pin, 'Dropped pin'),
    'Stopped 6 m from the pin on safe ground.'
  )
  assert.equal(arrivalMessage({ x, y: street, z }, pin, 'Dropped pin'), 'Arrived at your pin')
})

test('A blocked pin by Jesus Lock can stop on the bridge instead of the bank', () => {
  const pin: [number, number] = [220.1, -979]
  const end = { x: 221.3, y: walkHeight(221.3, -979), z: -979 }
  assert.equal(pinGap([end.x, end.z], pin), 0)
  assert.equal(arrivalMessage(end, pin, 'Dropped pin'), 'Stopped 4 m from the pin on safe ground.')
})

test('the bank beside Jesus Lock is near the pin but below its footbridge', () => {
  const bank: [number, number] = [222, -974.4]
  const pin: [number, number] = [223.3, -975.4]
  assert.equal(pinGap(bank, pin), 0)
  assert.equal(onPinLevel(walkHeight(...bank), pin), false)
  assert.equal(onPinLevel(walkHeight(...pin), pin), true)
})

test('A change of level refreshes the map route even when position and heading are fixed', () => {
  for (const [x, z] of [
    [564, -1017.6],
    [1325.9, -761],
  ]) {
    const low = { x, z, y: walkHeight(x, z, terrainHeight(x, z)), yaw: 0, pitch: 0 }
    const high = { ...low, y: walkHeight(x, z) }
    assert.equal(regionalFloor(x, z, low.y), undefined)
    assert.equal(regionalFloor(x, z, high.y), high.y)
    assert.equal(sameMapPose(low, high), false)
    assert.equal(sameMapPose(high, low), false)
    assert.ok(sameMapPose(low, { ...low, y: low.y + 0.12 }))
    assert.equal(sameMapPose(low, { ...low, yaw: 0.25 }), false)
  }
})
