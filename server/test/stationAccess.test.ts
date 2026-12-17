import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawn } from '@camwalk/shared'
import R from '@dimforge/rapier3d-compat'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import four from '../../client/src/three/blocks/w915481006'
import one from '../../client/src/three/blocks/w455715705'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { Kit } from '../../client/src/three/kit'
import { halfHeight, pedestrian, radius, standingEyeHeight } from '../../client/src/three/motor'
import { followRoute, safeLanding } from '../../client/src/three/navigation'
import { streetClear } from '../../client/src/three/streetPlan'

// Read positions from the ground-floor models so a moved door, column or
// piece of furniture cannot silently drift out of sync with the physics.
function frontage(model: typeof one) {
  const building = region.buildings.find((b) => b.id === model.id)!
  const k = new Kit()
  k.sign = () => {}
  const doors: { at: (offset: number, outward: number) => Vec2; dir: Vec2 }[] = []
  const columns: Vec2[] = [],
    bays: Vec2[] = [],
    furniture: Vec2[] = []
  k.at = (x, _y, z, yaw, paint) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const point = (u: number, v: number): Vec2 => [x + c * u + s * v, z - s * u + c * v]
    k.box = (u, y, v, w, h, d) => {
      if ((model === four && w === 1.99 && h === 2.62) || (model === one && w === 0.047 && h === 2.56)) {
        doors.push({ at: (du, dv) => point(u + du, v + dv), dir: [-s, -c] })
      }
      if ((model === one && h === 18.18) || (model === four && h === 7.08 && w === 0.58))
        columns.push(point(u, v))
      if (model === four && h === 3.258) bays.push(point(u, v + 0.85))
      if (w > 3 && y > 0.3 && y < 0.6 && h < 0.15 && d > 0.5) furniture.push(point(u, v))
    }
    k.cyl = (u, y, v) => {
      if (y === 0.77 || y === 0.46) furniture.push(point(u, v))
    }
    paint()
  }
  model.extra!(k, building, model.eaves!)
  return { doors, columns, bays, furniture }
}

test('The arcade keeps the piers solid and the eye-level view above the seats clear', () => {
  const { columns, furniture } = frontage(one)
  const colonnade = frontage(four)
  assert.ok(columns.length >= 11)
  assert.equal(furniture.length, 17)
  assert.equal(colonnade.bays.length, 18)
  for (const point of colonnade.bays) assert.ok(streetClear(...point), 'Blocked bay ' + point)
  for (const point of [...columns, ...colonnade.columns]) {
    assert.equal(streetClear(...point), false, 'Walk through column ' + point)
    assert.equal(streetClear(...point, 0.16, true), false, 'Camera through column ' + point)
  }
  for (const point of furniture) {
    assert.equal(streetClear(...point), false, 'Walk through seat or table ' + point)
    assert.equal(streetClear(...point, 0.16, true), true, 'View obstructed at ' + point)
  }
})

test('Walk and land under the colonnades, stopping at the rendered doors', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  const motor = pedestrian(world)
  const ground = collisionSurface()
  try {
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.from(ground.getAttribute('position').array),
        Uint32Array.from(ground.index!.array)
      )
    )
    const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
    const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
    const p = spawn('parade', 0)
    function place([x, z]: Vec2) {
      Object.assign(p, { x, y: 0.02, z })
      motor.place(body, p)
      world.step()
    }
    function move(x: number, z: number) {
      motor.move(body, capsule, p, x, z, false)
      world.step()
      assert.ok(Math.abs(p.y) < 0.08)
    }
    const shops = frontage(one).doors,
      offices = frontage(four).doors
    assert.equal(shops.length, 6)
    assert.equal(offices.length, 2)
    // Strike a stone pier on each building, a café table and a bench.
    for (const [door, offset, gap] of [
      [offices[0], 3.44, 1.35],
      [shops[0], 4.03, 2.5],
      [shops[0], 2.32, 1.52],
      [shops[2], 4.03, 3.37],
    ] as const) {
      const origin = door.at(offset, 0)
      place(door.at(offset, 5))
      for (let i = 0; i < 80; i++) move(door.dir[0] * 4, door.dir[1] * 4)
      assert.ok(Math.abs(distance([p.x, p.z], origin) - gap - radius) < 0.07, 'Collision near ' + origin)
      assert.equal(safeLanding(world, R, body, door.at(offset, gap - 0.25))?.snapped, true)
    }
    for (const { at, dir } of [...offices, ...shops]) {
      const threshold = at(0, 0.78)
      place(at(0, 4))
      assert.equal(safeLanding(world, R, body, threshold)?.snapped, false, 'Landing ' + threshold)
      assert.equal(streetClear(...at(0, -0.2)), false)
      for (let i = 0; i < 75; i++) move(dir[0] * 4, dir[1] * 4)
      const gap = distance([p.x, p.z], at(0, 0))
      assert.ok(gap > radius && gap < radius + 0.23, 'Door gap ' + gap + ' at ' + threshold)
      const hit = world.castRay(
        new R.Ray({ x: p.x, y: standingEyeHeight, z: p.z }, { x: dir[0], y: 0, z: dir[1] }),
        1,
        true,
        R.QueryFilterFlags.ONLY_FIXED
      )
      assert.ok(hit && Math.abs(hit.timeOfImpact - radius) < 0.05, 'View through door ' + threshold)
    }
    // Cross from Wasabi to Pret under the overhang, behind their shared pier.
    const from = shops[2].at(0, 1),
      to = shops[3].at(0, 1)
    place(from)
    const span = distance(from, to)
    for (let i = 0; i < 120; i++) move(((to[0] - from[0]) * 4) / span, ((to[1] - from[1]) * 4) / span)
    assert.ok(distance([p.x, p.z], to) < 0.2)
    for (const [name, target] of [
      ['4 Station Square', offices[0].at(0, 0.78)],
      ['One Station Square', shops[5].at(0, 0.78)],
      ['Nero Station Square', shops[0].at(0, 0.78)],
      ['Greggs Station Square', shops[1].at(0, 0.78)],
      ['Wasabi Station Square', shops[2].at(0, 0.78)],
      ['Pret Station Square', shops[3].at(0, 0.78)],
      ['Sainsburys Station Square', shops[4].at(0, 0.78)],
    ] as const) {
      place(resolveWaypoint(name)!.pos)
      const guide = followRoute(p, target)
      for (let i = 0; ; i++) {
        assert.ok(i < 700, 'Timeout ' + name)
        const step = guide.step(p, 4, world.timestep)
        if (typeof step === 'string') {
          assert.equal(step, 'arrived')
          assert.ok(distance([p.x, p.z], target) < 1, name)
          break
        }
        move(step.x, step.z)
      }
    }
  } finally {
    ground.dispose()
    motor.dispose()
    world.free()
  }
})
