import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { terrainHeight } from '@camwalk/shared'
import { Euler, Vector3 } from 'three'
import {
  arcadeFrontLevel,
  arcadeLip,
  arcadePoint,
  arcadeSoffit,
  arcadeYaw,
} from '../../client/src/three/arcadePlan'
import { bridgeSection, camHeadroom, raised } from '../../client/src/three/bridgeProfile'
import { cameraArm, cameraRadius, cameraReach, sweepCamera } from '../../client/src/three/cameraArm'
import { cityCollision } from '../../client/src/three/CitySurface'
import { till } from '../../client/src/three/life/puntDeck'
import { axisHeight, standingEyeHeight } from '../../client/src/three/motor'
import { probeFloor } from '../../client/src/three/navigation'
import { overhead } from '../../client/src/three/regional/openings'
import { bridges, streetClear } from '../../client/src/three/streetPlan'

function puntArm(yaw: number, pitch: number, low: number) {
  const forward = new Vector3(0, 0, -1).applyEuler(new Euler(pitch, yaw, 0, 'YXZ'))
  const arm = cameraArm(new Vector3(), forward).addScaledVector(forward, -1.5)
  arm.y += 0.08 - 1.13 * low
  return arm
}

test('Looking up from a punt keeps the camera ball above water and respects nearer obstacles', () => {
  for (const low of [0, 1]) {
    const eye = till.height + standingEyeHeight - 0.54 * low
    const arm = puntArm(0.5, low ? 0.32 : 0.55, low)
    assert.ok(eye + arm.y < 0)
    const reach = cameraReach(eye, arm.y)
    assert.ok(Math.abs(eye + arm.y * reach - cameraRadius) < 1e-8)
    assert.equal(cameraReach(eye, arm.y, 0.25), 0.25 - 0.018)
    assert.equal(cameraReach(eye, arm.y, 0), 0)
    assert.equal(cameraReach(eye, puntArm(0.5, -0.21, low).y), 1)
  }
})

test('The punt camera stops at the soffit while walking and map arrivals use the road above', async (t) => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  t.after(() => world.free())
  cityCollision().attach(world, R)
  world.step()
  const ball = new R.Ball(cameraRadius)
  const spans = bridges.filter(raised)
  assert.equal(spans.length, 6)
  for (const f of spans) {
    const { point, soffit, height, angle } = bridgeSection(f)
    for (const fraction of [0.43, 0.5, 0.57]) {
      const [x, z] = point(fraction, 0)
      const hit = world.castRay(new R.Ray({ x, y: 0, z }, { x: 0, y: 1, z: 0 }), 6, true)
      assert.ok(hit && Math.abs(hit.timeOfImpact - soffit(fraction)) < 0.0001, f.id)
      const road = probeFloor(world, R, x, z)
      assert.ok(road && Math.abs(road.y - height(fraction)) < 0.02, f.id)
    }
    const [x, z] = point(0.5, 0)
    const eye = new Vector3(x, till.height + standingEyeHeight - 0.54, z)
    const arm = puntArm(angle, -1.2, 1)
    const hit = world.castShape(
      eye,
      { x: 0, y: 0, z: 0, w: 1 },
      arm,
      ball,
      0,
      1,
      true,
      R.QueryFilterFlags.EXCLUDE_SENSORS
    )
    assert.ok(hit, f.id)
    const camera = eye.clone().addScaledVector(arm, cameraReach(eye.y, arm.y, hit.time_of_impact))
    const ceiling = camHeadroom(camera.x, camera.z)
    assert.ok(Number.isFinite(ceiling) && camera.y + cameraRadius < ceiling, f.id)
  }
})

test('The camera stays clear of sloping ground, cantilevers and long building walls', async (t) => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  t.after(() => world.free())
  cityCollision().attach(world, R)
  world.step()
  const x = -91.8412,
    z = 306.41382
  const eye = new Vector3(x, terrainHeight(x, z) + standingEyeHeight, z)
  const ball = new R.Ball(cameraRadius)
  for (const yaw of [Math.PI, (13 * Math.PI) / 12]) {
    const forward = new Vector3(0, 0, -1).applyEuler(new Euler(0.58, yaw, 0, 'YXZ'))
    const arm = cameraArm(new Vector3(), forward)
    const reach = sweepCamera(world, R, eye, arm, ball)
    const camera = eye.clone().addScaledVector(arm, reach)
    assert.ok(reach > 0.6 && reach < 1)
    assert.ok(camera.y >= terrainHeight(camera.x, camera.z) + cameraRadius)
  }

  // Looking down towards the river from Granta Place lifts the camera
  // into the projecting storey above the University Centre entrance.
  const floor = probeFloor(world, R, -87.48, 314.48)
  assert.ok(floor)
  const up = new R.Ray({ x: -87.48, y: floor.y + standingEyeHeight, z: 314.48 }, { x: 0, y: 1, z: 0 })
  const overhang = world.castRay(up, 2, true)
  assert.ok(overhang && overhang.timeOfImpact + standingEyeHeight > 2 * axisHeight + 0.84)
  const soffit = up.origin.y + overhang.timeOfImpact
  const road = probeFloor(world, R, -88.5046, 314.8323)
  assert.ok(road)
  const walker = new Vector3(-88.5046, road.y + standingEyeHeight, 314.8323)
  const yaw = 1.8988
  const river = new Vector3(0, 0, -1).applyEuler(new Euler(-0.9, yaw, 0, 'YXZ'))
  const riverArm = cameraArm(new Vector3(), river)
  const riverReach = sweepCamera(world, R, walker, riverArm, ball)
  assert.ok(riverReach > 0.3 && walker.y + riverReach * riverArm.y + cameraRadius < soffit)

  // Looking down towards St Andrew's Street swings the camera up under
  // the Grand Arcade ceiling or back into its leading edge from outside.
  const ceiling = arcadeFrontLevel() + arcadeSoffit
  const streetYaw = arcadeYaw + Math.PI
  const street = new Vector3(0, 0, -1).applyEuler(new Euler(-0.9, streetYaw, 0, 'YXZ'))
  const normal = new Vector3(Math.sin(arcadeYaw), 0, Math.cos(arcadeYaw))
  for (const depth of [-1, arcadeLip + 1.8]) {
    const [a, b] = arcadePoint(0, depth)
    const ground = probeFloor(world, R, a, b)
    assert.ok(ground && ceiling - ground.y > 2 * axisHeight + 0.84)
    const start = new Vector3(a, ground.y + standingEyeHeight, b)
    const arm = cameraArm(new Vector3(), street)
    const reach = sweepCamera(world, R, start, arm, ball)
    const gap = depth < 0 ? ceiling - start.y - reach * arm.y : depth - arcadeLip + reach * arm.dot(normal)
    assert.ok(gap > cameraRadius && gap < cameraRadius + 0.1)
  }

  // A single narrow triangle spanning Eastbrook used to let the entire
  // camera pass through the wall even though a ray hit its front face.
  // Recorded pose with the camera centred on the walker.
  const origin = new Vector3(787.95148, 7.18987 + standingEyeHeight, 1644.98303)
  const view = new Vector3(0, 0, -1).applyEuler(new Euler(-0.05, Math.PI / 3, 0, 'YXZ'))
  const arm = cameraArm(new Vector3(), view)
  const wall = world.castRay(new R.Ray(origin, arm), 1, true)
  assert.ok(wall && wall.timeOfImpact > 0.8)
  const reach = sweepCamera(world, R, origin, arm, ball)
  assert.ok(reach > 0.7 && (wall.timeOfImpact - reach) * arm.length() >= cameraRadius)
})

test('The camera stays out of the zinc canopy over the Maxwell Centre doors', async (t) => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  t.after(() => world.free())
  cityCollision().attach(world, R)
  world.step()
  const ball = new R.Ball(cameraRadius)
  // The north and south ends of the canopy, each with a cheek hanging from it.
  const ends = overhead.slice(-2)
  let shortened = 0
  for (const { roof, low, high } of ends) {
    const [x, z] = [0, 1].map((i) => roof.reduce((sum, p) => sum + p[i] / 4, 0))
    for (let i = 0; i < 24; i++) {
      const yaw = (i * Math.PI) / 12,
        forward = new Vector3(0, 0, -1).applyEuler(new Euler(-0.3, yaw, 0, 'YXZ')),
        arm = cameraArm(new Vector3(), forward)
      // Stand where the full arm would end inside the cheek.
      const eye = new Vector3(x, 0, z).sub(arm)
      const floor = probeFloor(world, R, eye.x, eye.z)
      if (!floor || !streetClear(eye.x, eye.z, 0.3)) continue
      eye.y = floor.y + standingEyeHeight
      const end = eye.y + arm.y
      if (end < low || end > high) continue
      assert.ok(sweepCamera(world, R, eye, arm, ball) < 0.99, 'Inside the cheek from ' + [eye.x, eye.z])
      shortened++
    }
  }
  assert.ok(shortened > 5, 'Tried ' + shortened + ' views')
})
