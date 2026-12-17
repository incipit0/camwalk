import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { regionalApproaches } from '../../client/src/geo/regionalApproaches'
import { distance, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import { followRoute, safeLanding } from '../../client/src/three/navigation'
import { nearest } from '../../client/src/three/streetPlan'

// In walking order. Exercise street addresses and older search names as well
// as named landmarks. An old map label must still find the same doorway.
const walks = [
  [
    ['w110256317', '14 Chesterton Road'],
    ['w110256311', 'Tivoli Cinema'],
    ['w175094997', 'Restaurant Twenty-Two'],
  ],
  [
    ['w134995431', '92A Mill Road'],
    ['w134995426', '94A Mill Road'],
    ['w134995430', '96A Mill Road'],
    ['w134995424', '98A Mill Road'],
    ['w134995429', '102A Mill Road'],
  ],
  [
    ['r8388', 'Computer Laboratory'],
    ['w1104719928', 'William Gates Building cycle park'],
    ['w390253291', 'Maxwell Centre'],
    ['w25644867', 'Centre for Physics of Medicine'],
    ['w1064052676', 'West Cambridge'],
  ],
]

// These three pairs join a new viewpoint to an existing place. The shaft
// and the painted gable are sight lines, not pedestrian entrances.
const landmarks = [
  ['Castle Mound', 'Cambridge and County Folk Museum'],
  ['Cambridge Museum of Technology', 'Pumping station chimney'],
  ['Eddington', 'Burkitt Lane Energy Centre'],
]

test('Regional streets and landmark approaches are walkable in both directions', async () => {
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
    world.step()
    const streets = walks.map((walk) =>
      walk.map(([id, query]) => {
        const building = region.buildings.find((f) => f.id === id)!
        const place = resolveWaypoint(query)
        assert.ok(place, query)
        const camera = regionalApproaches.find((site) => site.name === place.name)
        assert.ok(camera, query)
        assert.deepEqual(place.pos, camera.pos, query)
        if (building.tags.name) assert.deepEqual(resolveWaypoint(building.tags.name), place, query)
        const ring = building.points
        assert.ok(
          ring.some((a, i) => nearest(...camera.view, a, ring[(i + 1) % ring.length]) < 0.5 ** 2),
          query + ' must target the outside wall of ' + id
        )
        const landing = safeLanding(world, R, body, place.pos)
        assert.ok(landing && !landing.snapped, 'Unsafe approach at ' + query)
        return place
      })
    )
    const links = landmarks.map((pair) =>
      pair.map((name) => {
        const place = resolveWaypoint(name)
        assert.ok(place, name)
        const landing = safeLanding(world, R, body, place.pos)
        assert.ok(landing && !landing.snapped, 'Unsafe approach at ' + name)
        return place
      })
    )
    for (const stops of [...streets, ...links]) {
      // Castle Mound to the museum covers 181 m each way.
      const limit = links.includes(stops) ? 3600 : 2400
      // Start once per district, then carry the same player through all the
      // intervening joins, turn around at the far stop and retrace the walk.
      const [x, z] = stops[0].pos
      const p = { ...spawn('parade', 0), x, z, y: 0.02 }
      motor.place(body, p)
      world.step()
      for (const target of [...stops.slice(1), ...stops.slice(0, -1).reverse()]) {
        const guide = followRoute(p, target.pos)
        for (let tick = 0; ; tick++) {
          assert.ok(tick < limit, 'Timed out walking to ' + target.name)
          const step = guide.step(p, 4, world.timestep)
          if (typeof step === 'string') {
            assert.equal(step, 'arrived', target.name)
            assert.ok(distance([p.x, p.z], target.pos) < 1.5, 'Stopped short of ' + target.name)
            break
          }
          motor.move(body, capsule, p, step.x, step.z, false)
          world.step()
          assert.ok(Math.abs(p.y) < 0.08, 'Unexpected step towards ' + target.name)
        }
      }
    }
  } finally {
    ground.dispose()
    motor.dispose()
    world.free()
  }
})
