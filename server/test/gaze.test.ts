import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Ray, Vector3 } from 'three'
import { cityStops, type Pose } from '@camwalk/shared'
import { cameraArm } from '../../client/src/three/cameraArm'
import { standingEyeHeight } from '../../client/src/three/motor'
import { readPipGaze } from '../../client/src/three/pipGaze'
import { streetTargets } from '../../client/src/three/streetPlan'

function look(from: [number, number, number], to: [number, number, number], stop?: number) {
  const eye = new Vector3(...from)
  const ray = new Ray(eye, new Vector3(...to).sub(eye).normalize())
  const pose: Pose = { x: eye.x, y: 0, z: eye.z, yaw: 0, pitch: 0 }
  return readPipGaze(pose, ray, 1, streetTargets, stop).target
}

test('Pip uses the camera for sight and the player for location', () => {
  const pose: Pose = { ...cityStops.chapel, y: 0, seated: true, bodyYaw: 0 }
  const ray = new Ray(new Vector3(13, 2, -97), new Vector3(-1, 0.5, 0).normalize())
  const view = readPipGaze(pose, ray, 2, streetTargets)
  assert.equal(view.target, 'King’s College Chapel')
  assert.equal(view.x, pose.x)
  assert.equal(view.y, pose.y)
  assert.equal(view.z, pose.z)
  assert.equal(view.yaw, pose.yaw)
  assert.equal(view.pitch, pose.pitch)
  assert.equal(view.zoom, 2)
  assert.ok(view.nearby.length <= 5)
  assert.ok(view.nearby.includes('King’s College Chapel'))
  assert.equal('seated' in view, false)
  assert.equal('bodyYaw' in view, false)
})

test('a nearby landmark is not a sighting through a wall or above the roofline', () => {
  assert.equal(look([10, 2, -97], [-40, 8, -97], 5), undefined)
  assert.equal(look([10, 2, -97], [10, 20, -97]), undefined)
  assert.equal(look([10, 2, -97], [10, 0, -97]), undefined)
})

test('fixtures and the gate above the open passage are visible outside interaction range', () => {
  assert.equal(look([3, 2, 16], [12.8, 1.5, 26.8]), 'The Corpus Clock')
  assert.equal(look([3, 2, 16], [12.8, 1.5, 26.8], 3), undefined)
  assert.equal(look([0, 2, -38], [-18, 10, -39]), 'King’s College Gate')
})

test('a bridge span and the river below it give different subjects', () => {
  assert.equal(look([-147, 2, 220], [-167.51, 3.5, 198.865]), 'Mathematical Bridge')
  assert.equal(look([-167.51, 1.5, 198.865], [-167.51, 0, 198.865]), 'River Cam')
})

test('clear, shallow views along a street identify the street without naming a distant building', () => {
  const player = { ...cityStops.parade, y: 0 }
  const { x, z, yaw, pitch } = player
  const direction = new Vector3(0, 0, -1).applyEuler(new Euler(pitch, yaw, 0, 'YXZ'))
  const eye = new Vector3(x, standingEyeHeight, z).add(cameraArm(new Vector3(), direction))
  const ray = new Ray(eye, direction)
  assert.equal(readPipGaze(player, ray, 1, streetTargets).target, 'King’s Parade')
  assert.equal(readPipGaze(player, ray, 1, streetTargets, 10).target, undefined)
})

test('a market canopy without a named vendor can be recognised as stalls', () => {
  assert.equal(look([90, 2, -137.88], [96, 2, -137.88], 5.32), 'Market Square stalls')
})
