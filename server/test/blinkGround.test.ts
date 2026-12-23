import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { blinkRange, bridgeSection } from '@camwalk/shared'
import { Ray, Vector3 } from 'three'
import { destinations } from '../../client/src/geo/walkingRoute'
import { cameraArm, cameraRadius, sweepCamera } from '../../client/src/three/cameraArm'
import { cityCollision, fountain } from '../../client/src/three/CitySurface'
import { blinkAim, castTarget, groundAim } from '../../client/src/three/groundWalk'
import { hiltonPoint } from '../../client/src/three/hiltonPlan'
import { axisHeight, halfHeight, radius, standingEyeHeight } from '../../client/src/three/motor'
import { walkHeight } from '../../client/src/three/walkHeight'

let world: R.World
before(async () => {
  await R.init()
  world = new R.World({ x: 0, y: -20, z: 0 })
  cityCollision().attach(world, R)
  world.step()
})
after(() => world?.free())

const standing = (x: number, z: number) => ({ x, y: walkHeight(x, z), z })

test('Blink keeps its range on open pavement and ignores the walker', (t) => {
  const p = standing(...destinations.parade)
  const player = world.createRigidBody(
    R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y + axisHeight, p.z)
  )
  world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), player)
  world.step()
  t.after(() => {
    world.removeRigidBody(player)
    world.step()
  })
  assert.equal(blinkRange, 10)
  for (const range of [0.5, 3, 6, 10, 20]) {
    const end = castTarget('blink', world, R, p, [0, -3], range, player)
    assert.ok(end)
    assert.equal(end.x, p.x)
    assert.equal(end.z, p.z - Math.min(range, 10))
    assert.ok(Math.abs(end.y - walkHeight(end.x, end.z)) < 0.05)
  }
  assert.equal(castTarget('blink', world, R, p, [0, 0], 6, player), undefined)
  assert.equal(castTarget('blink', world, R, p, [0, -1], 0.3, player), undefined)
})

test('Rizz uses exact distances and cannot fall short at an obstruction', () => {
  const p = standing(...destinations.parade)
  for (const range of [2, 5, 8]) {
    const at = castTarget('rizz', world, R, p, [0, -1], range)
    assert.ok(at)
    assert.equal(at.x, p.x)
    assert.equal(at.z, p.z - range)
  }
  const [x, z] = fountain
  assert.equal(castTarget('rizz', world, R, standing(x - 4, z), [1, 0], 5), undefined)
})

test('Blink crosses moving obstacles but still needs a free standing capsule at the destination', (t) => {
  const p = standing(...destinations.parade)
  const prop = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y + 0.5, p.z - 3))
  world.createCollider(R.ColliderDesc.cuboid(0.4, 0.5, 0.1), prop)
  world.step()
  t.after(() => {
    world.removeRigidBody(prop)
    world.step()
  })
  assert.equal(castTarget('blink', world, R, p, [0, -1], 10)?.z, p.z - 10)
  assert.equal(castTarget('rizz', world, R, p, [0, -1], 5), undefined)
  const end = castTarget('blink', world, R, p, [0, -1], 3)
  assert.ok(end && p.z - end.z >= 2.45 && p.z - end.z < 2.6)
})

test('Blink can cross the fountain but never lands inside its hollow collision mesh', () => {
  const [x, z] = fountain
  const p = standing(x - 4, z)
  const end = castTarget('blink', world, R, p, [1, 0], 4)
  assert.ok(end && end.x > p.x + 0.5 && end.x < x - 2.2)
  assert.equal(end.z, z)
  assert.equal(castTarget('blink', world, R, end, [1, 0], 6)?.x, end.x + 6)
})

test('Blinking across the Market Square fountain keeps the trailing camera out of the stone finial', () => {
  const p = standing(...destinations.market)
  const dx = fountain[0] - p.x,
    dz = fountain[1] - p.z
  const near = castTarget('blink', world, R, p, [dx, dz], blinkRange)!
  const far = castTarget('blink', world, R, near, [dx, dz], blinkRange)!
  assert.ok(near.x < fountain[0] - 2.43 && far.x > fountain[0] + 2.43)
  // Keep the Market Square arrival view through both casts.
  const eye = new Vector3(far.x, far.y + standingEyeHeight, far.z)
  const forward = new Vector3(dx, -Math.tan(0.025) * Math.hypot(dx, dz), dz).normalize()
  const arm = cameraArm(new Vector3(), forward)
  const reach = sweepCamera(world, R, eye, arm, new R.Ball(cameraRadius))
  const lens = eye.addScaledVector(arm, reach)
  assert.ok(reach > 0.5 && Math.hypot(lens.x - fountain[0], lens.z - fountain[1]) > 0.4)
})

test('Blink aims through a wall and finds the farthest open patch before a blocked endpoint', (t) => {
  const p = standing(...destinations.parade)
  const wall = world.createRigidBody(R.RigidBodyDesc.fixed())
  for (const d of [4.5, 9.5])
    world.createCollider(R.ColliderDesc.cuboid(2, 2, 0.5).setTranslation(p.x, p.y + 2, p.z - d), wall)
  world.step()
  t.after(() => {
    world.removeRigidBody(wall)
    world.step()
  })
  const ray = new Ray(new Vector3(p.x, p.y + 2, p.z), new Vector3(0, -2, -8).normalize())
  assert.equal(groundAim(world, R, ray, 60), undefined)
  const aim = blinkAim(world, R, ray, 60, p.y)
  assert.ok(aim && Math.abs(aim.z - (p.z - 8)) < 0.01)
  const end = castTarget('blink', world, R, p, [0, -1], 10)
  assert.ok(end && p.z - end.z > 8.5 && p.z - end.z < 8.7)
  assert.equal(castTarget('rizz', world, R, p, [0, -1], 8), undefined)
})

test('Blink stays on the bridge deck and out of the Cam', () => {
  const { point, c, s, w } = bridgeSection({ id: 'w12727892' })
  const p = standing(...point(0.5, 0))
  const end = castTarget('blink', world, R, p, [s, c], 6)
  assert.ok(end && Math.hypot(end.x - p.x, end.z - p.z) < w)
})

test('Blink aim can select the floor under a porch but never the roof or the sky', () => {
  const { x, y, z } = standing(...hiltonPoint(0, 1.85))
  const aim = (height: number, direction: number) =>
    groundAim(world, R, new Ray(new Vector3(x, y + height, z), new Vector3(0, direction, 0)), 60)
  assert.ok(aim(1.45, -1))
  assert.equal(aim(6, -1), undefined)
  assert.equal(aim(6, 1), undefined)
})
