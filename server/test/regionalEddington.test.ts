import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import { ShapeUtils, Triangle, Vector2, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { isCentre, region } from '../../client/src/geo/region'
import { distance, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import { followRoute } from '../../client/src/three/navigation'
import { isEddingtonSquare, paveEddingtonSquare } from '../../client/src/three/regional/eddington'

const market = resolveWaypoint('Eddington')!
const shop = resolveWaypoint('27 Eddington Avenue')!
const hotel = resolveWaypoint('37 Eddington Avenue')!
const centre = resolveWaypoint("Storey's Field Centre")!
const nursery = resolveWaypoint('Eddington Nursery')!

test('Eddington has separate district, supermarket, hotel and community approaches', () => {
  assert.deepEqual(market.pos, [-2086.2, -1586.9])
  assert.deepEqual(resolveWaypoint('Sainsburys Eddington'), shop)
  assert.deepEqual(resolveWaypoint('Hyatt Centric Cambridge'), hotel)
  assert.deepEqual(resolveWaypoint('Storey’s Field Community Centre'), centre)
  assert.ok(isCentre(...resolveWaypoint('Sainsburys')!.pos))
  assert.equal(resolveWaypoint('Sainsbury’s Local')!.name, 'Sainsbury’s Local · Station Square')
})

test('Paving follows the re-entrant edges of the hall and joins across Eddington Avenue', () => {
  const areas = region.roads.filter(isEddingtonSquare)
  assert.deepEqual(areas.map((f) => f.id).sort(), ['w501347129', 'w501347137', 'w501347148'])
  const surfaces = new Map<string, Triangle[]>()
  for (const f of areas) {
    assert.equal(isEddingtonSquare({ ...f, points: f.points.slice(0, -1) }), false)
    const faces: Triangle[] = []
    paveEddingtonSquare(
      {
        tri(a, b, c) {
          const face = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c))
          assert.ok(face.getNormal(new Vector3()).y > 0.99)
          // Ground is below -0.046, ordinary footways and cycleways above -0.021.
          assert.ok([a, b, c].every(([, y]) => y > -0.046 && y < -0.021))
          faces.push(face)
        },
      },
      f
    )
    const area = faces.reduce((sum, face) => sum + face.getArea(), 0)
    assert.ok(Math.abs(area - Math.abs(ShapeUtils.area(f.points.map((p) => new Vector2(...p))))) < 0.01, f.id)
    surfaces.set(f.id, faces)
  }
  function covered(id: string, [x, z]: Vec2) {
    return surfaces.get(id)!.some((t) => t.containsPoint(new Vector3(x, t.a.y, z)))
  }
  assert.ok(covered('w501347148', market.pos) && covered('w501347148', shop.pos))
  assert.ok(covered('w501347137', hotel.pos) && covered('w501347129', centre.pos))
  assert.equal(covered('w501347129', [-1966, -1641]), false, 'Paving spills through the main hall')
  // Sample either side of the common surveyed edge, under the busway.
  for (const [dx, id] of [
    [-0.01, 'w501347137'],
    [0.01, 'w501347129'],
  ] as const)
    assert.ok(covered(id, [-2013.45 + dx, -1648.9]))
})

test('Walk both ways from Market Square across the Ridgeway, terrace and nursery frontage', async () => {
  const stops: Vec2[] = [
    market.pos,
    shop.pos,
    hotel.pos,
    [-2046, -1642],
    [-2017, -1634],
    [-2007, -1634],
    centre.pos,
    [-1996, -1645],
    [-1985, -1643],
    [-2000, -1658],
    [-2005, -1680],
    [-1993, -1699],
    nursery.pos,
  ]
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
    const p = { ...spawn('parade', 0), x: market.pos[0], z: market.pos[1], y: 0.02 }
    motor.place(body, p)
    world.step()
    for (const target of [...stops.slice(1), ...stops.slice(0, -1).reverse()]) {
      const guide = followRoute(p, target)
      for (let i = 0; ; i++) {
        assert.ok(i < 1250, 'Timed out walking to ' + target)
        const step = guide.step(p, 4, world.timestep)
        if (typeof step === 'string') {
          assert.equal(step, 'arrived', 'Walking to ' + target)
          assert.ok(distance([p.x, p.z], target) < 1.5, 'Stopped short of ' + target)
          break
        }
        motor.move(body, capsule, p, step.x, step.z, false)
        world.step()
        assert.ok(Math.abs(p.y) < 0.08, 'Unexpected step approaching ' + target)
      }
    }
  } finally {
    ground.dispose()
    motor.dispose()
    world.free()
  }
})
