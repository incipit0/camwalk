import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { hireBerths, type Pose } from '@camwalk/shared'
import { attachWalkSurfaces } from '../../tools/verification/walkSurfaces.mjs'
import { isRiverGuard } from '../../client/src/three/CitySurface'
import { hireFleet } from '../../client/src/three/life/hireFleet'
import { findPuntShore, shoreJumpPosition } from '../../client/src/three/life/puntShore'
import { canMoorByBank, togglePunt } from '../../client/src/three/life/selfHire'
import { canFloat } from '../../client/src/three/life/puntWater'

let world: R.World
before(async () => {
  await R.init()
  world = new R.World({ x: 0, y: -20, z: 0 })
  attachWalkSurfaces(world)
  world.step()
})
after(() => world?.free())

const hull = { x: -156, z: -400, yaw: Math.PI / 2 }
const takeoff = { x: -159.2, y: 0.4, z: -400 }

test('A punt can moor at a low bank away from the hire berths without moving its hull', () => {
  const fleet = hireFleet('driver')
  assert.ok(canFloat(hull.x, hull.z, hull.yaw))
  const punt = { ...hull, id: 0, control: true, phase: 0, stroke: 0, drive: 0, steer: 0, speed: 0, low: 0 }
  const p: Pose = { ...hull, x: hull.x + 2.86, y: 0.4, pitch: 0, punt }
  fleet.aboard(p, punt)
  assert.ok(canMoorByBank(p, punt, (from) => !!findPuntShore(world, R, from)))
  togglePunt(p, fleet)
  assert.equal(punt.control, false)
  assert.deepEqual({ x: punt.x, z: punt.z, yaw: punt.yaw }, hull)
  assert.equal(fleet.hulls[0].speed, 0)
})

test('Shore jumps clear the water guard while retaining physical fences and requiring a dry landing', () => {
  const landing = findPuntShore(world, R, takeoff)
  assert.ok(landing)
  assert.ok(landing.x < takeoff.x && landing.y > 0.5)
  assert.deepEqual(shoreJumpPosition(takeoff, landing, 1), landing)
  assert.ok(shoreJumpPosition(takeoff, landing, 0.5).y > landing.y)
  const hit = world.castRay(
    new R.Ray(
      { ...takeoff, y: landing.y + 0.25 },
      { x: landing.x - takeoff.x, y: 0, z: landing.z - takeoff.z }
    ),
    1,
    true
  )
  assert.ok(hit && isRiverGuard(world, hit.collider), 'the ordinary water barrier still blocks the bank')
  assert.equal(findPuntShore(world, R, { x: hull.x, y: 0.4, z: hull.z }), undefined)

  const rail = world.createCollider(R.ColliderDesc.cuboid(0.03, 1.5, 3).setTranslation(-160, 1.3, -400))
  world.step()
  assert.equal(findPuntShore(world, R, takeoff), undefined)
  world.removeCollider(rail, false)
})

test('The bow at Mill Lane can hop onto the original hire landing', () => {
  const home = hireBerths[0]
  const bow = { x: home.x - 3.3 * Math.sin(home.yaw), y: 0.4, z: home.z - 3.3 * Math.cos(home.yaw) }
  const landing = findPuntShore(world, R, bow)
  assert.ok(landing && Math.abs(landing.y - home.height) < 0.05)
})
