import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Ray, Vector3 } from 'three'
import { cityStops, type Pose } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import terrace from '../../client/src/three/blocks/w162153182'
import { Kit } from '../../client/src/three/kit'
import { cameraArm } from '../../client/src/three/cameraArm'
import { fountain } from '../../client/src/three/CitySurface'
import { buildingLevel, roofProfiles } from '../../client/src/three/foundations'
import { standingEyeHeight } from '../../client/src/three/motor'
import { readPipGaze } from '../../client/src/three/pipGaze'
import { streetTargets } from '../../client/src/three/streetPlan'
import { inCam } from '../../client/src/three/terrainMesh'
import { walkHeight } from '../../client/src/three/walkHeight'

// Pilot supplies the same world-space boxes to interaction and gaze rays.
const interactions = streetTargets.map((target) => {
  const centre = target.box.getCenter(new Vector3())
  const y = walkHeight(centre.x, centre.z)
  return { ...target, box: target.box.clone().translate(centre.set(0, y, 0)) }
})

function street(x: number, height: number, z: number): [number, number, number] {
  return [x, walkHeight(x, z) + height, z]
}

function look(from: [number, number, number], to: [number, number, number], stop?: number) {
  const eye = new Vector3(...from)
  const ray = new Ray(eye, new Vector3(...to).sub(eye).normalize())
  const { x, z } = eye
  const pose: Pose = { x, y: inCam(x, z) ? 0.115 : walkHeight(x, z), z, yaw: 0, pitch: 0 }
  return readPipGaze(pose, ray, 1, interactions, stop).target
}

test('Pip uses the camera for sight and the player for location', () => {
  const { x, z } = cityStops.chapel
  const pose: Pose = { ...cityStops.chapel, y: walkHeight(x, z), seated: true, bodyYaw: 0 }
  const ray = new Ray(new Vector3(13, pose.y + 2, -97), new Vector3(-1, 0.5, 0).normalize())
  const view = readPipGaze(pose, ray, 2, interactions)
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
  assert.equal(look(street(10, 2, -97), street(-40, 8, -97), 5), undefined)
  assert.equal(look(street(10, 2, -97), street(10, 20, -97)), undefined)
  assert.equal(look(street(10, 2, -97), street(10, 0, -97)), undefined)
})

test('the chapel roofline is relative to its foundation above the Cam', () => {
  const eye = street(10, 2, -97)
  // At Z −97 the chapel’s east wall is just west of X −19.
  const roof = buildingLevel('w164848633') + 29
  assert.equal(look(eye, [-19, roof - 1, -97], 44), 'King’s College Chapel')
  assert.equal(look(eye, [-19, roof + 1, -97], 44), undefined)
})

test('fixtures and the gate above the open passage are visible outside interaction range', () => {
  assert.equal(look(street(3, 2, 16), street(12.8, 1.5, 26.8)), 'The Corpus Clock')
  assert.equal(look(street(3, 2, 16), street(12.8, 1.5, 26.8), 3), undefined)
  assert.equal(look(street(0, 2, -38), street(-18, 10, -39)), 'King’s College Gate')
})

test('Pip sees the Market Square fountain above the raised street', () => {
  const [x, z] = fountain
  assert.equal(look(street(x, 2.5, z), street(x, 0, z), 1.5), 'Market Square fountain')
})

test('a bridge span and the river below it give different subjects', () => {
  assert.equal(look([-147, 2, 220], [-167.51, 3.5, 198.865]), 'Mathematical Bridge')
  assert.equal(look([-167.51, 1.5, 198.865], [-167.51, 0, 198.865]), 'River Cam')
})

test('clear, shallow views along a street identify the street without naming a distant building', () => {
  const { x, z, yaw, pitch } = cityStops.parade
  const player = { ...cityStops.parade, y: walkHeight(x, z) }
  const direction = new Vector3(0, 0, -1).applyEuler(new Euler(pitch, yaw, 0, 'YXZ'))
  const eye = new Vector3(x, player.y + standingEyeHeight, z).add(cameraArm(new Vector3(), direction))
  const ray = new Ray(eye, direction)
  assert.equal(readPipGaze(player, ray, 1, interactions).target, 'King’s Parade')
  assert.equal(readPipGaze(player, ray, 1, interactions, 10).target, undefined)
})

test('a market canopy without a named vendor can be recognised as stalls', () => {
  assert.equal(look(street(90, 2, -137.88), street(96, 2, -137.88), 5.32), 'Market Square stalls')
})

test('Pip follows the Hertford Street roof from the downhill corner to the tall gable', (t) => {
  const site = region.buildings.find((f) => f.id === terrace.id)!
  t.after(() => {
    roofProfiles.delete(site)
  })
  assert.ok(terrace.mass(new Kit(), site))
  const corner = street(-25.8875, 1.68, -959.7498)
  assert.equal(look(corner, [-19.5621, 9, -968.4934]), terrace.name)
  assert.equal(look(corner, [-19.5621, 16, -968.4934]), undefined)
  const eye = street(-65.8108, 1.68, -997.6449)
  assert.equal(look(eye, [-60.1926, 18.2, -1004.0625]), terrace.name)
  assert.equal(look(eye, [-60.1926, 20.2, -1004.0625]), undefined)
})
