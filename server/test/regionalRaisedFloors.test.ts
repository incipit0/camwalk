import assert from 'node:assert/strict'
import { test } from 'node:test'
import RAPIER from '@dimforge/rapier3d-compat'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { cityCollision } from '../../client/src/three/CitySurface'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import { followRoute, safeLanding } from '../../client/src/three/navigation'
import { placedFloors, placedWays } from '../../client/src/three/regional/bridgeDecks'
import { overhead } from '../../client/src/three/regional/openings'
import { places } from '../../client/src/three/regional/places'
import { piazza, stair, toMap, type UV } from '../../client/src/three/regional/rayDolbyDecks'
import { streetClear } from '../../client/src/three/streetPlan'
import { regionalFloor, walkHeight } from '../../client/src/three/walkHeight'

/** A point of the Ray Dolby plan, and the level to land on where two share it. */
type Stop = [...UV, level?: number]
const under = 13.5
const at = ([u, v]: Stop) => toMap([u, v])
const length = (line: Vec2[]) => line.slice(1).reduce((sum, b, i) => sum + distance(line[i], b), 0)

async function streets(run: (walker: ReturnType<typeof makeWalker>) => void) {
  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: -20, z: 0 })
  const walker = makeWalker(world)
  try {
    run(walker)
  } finally {
    walker.dispose()
    world.free()
  }
}
function makeWalker(world: RAPIER.World) {
  const motor = pedestrian(world)
  cityCollision().attach(world, RAPIER)
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())
  const capsule = world.createCollider(RAPIER.ColliderDesc.capsule(halfHeight, radius), body)
  world.step()
  const land = (pos: Vec2, level?: number) => {
    const spot = safeLanding(world, RAPIER, body, pos, level)
    assert.ok(spot, 'No landing at ' + pos)
    return spot
  }
  const place = (pos: Vec2, level?: number) => {
    const { x, y, z } = land(pos, level)
    const p = { x, y, z, yaw: 0, pitch: 0 }
    motor.place(body, p)
    world.step()
    return p
  }
  return {
    land,
    /** Follow the map route on foot. Returns its length and the highest level on the way. */
    walk(name: string, from: Vec2, to: Vec2, low?: number, high?: number) {
      const p = place(from, low),
        end = land(to, high)
      const route = walkingRoute([p.x, p.z], [end.x, end.z], p.y, end.y)
      assert.ok(route.length, name + ' has no route')
      const guide = followRoute(p, [end.x, end.z], end.y, route)
      let top = p.y
      for (let i = 0; ; i++) {
        assert.ok(i < 60 * 90, name + ' timed out at ' + [p.x, p.y, p.z])
        const step = guide.step(p, 4, world.timestep)
        if (typeof step === 'string') {
          assert.equal(step, 'arrived', name + ' stopped at ' + [p.x, p.y, p.z])
          break
        }
        motor.move(body, capsule, p, step.x, step.z, false)
        world.step()
        const gap = p.y - walkHeight(p.x, p.z, p.y)
        assert.ok(gap > -0.04 && gap < 0.12, name + ' is ' + gap + ' m off the floor at ' + [p.x, p.z])
        top = Math.max(top, p.y)
      }
      assert.ok(Math.abs(p.y - end.y) < 0.15, name + ' ends on the wrong level')
      assert.ok(distance([p.x, p.z], [end.x, end.z]) < 1.5, name + ' stops short')
      return { metres: length(route), top }
    },
    /** Sprint in one direction with the longest jumps. */
    leap(from: Vec2, [x, z]: Vec2, level: number) {
      const p = place(from, level)
      for (let i = 0; i < 180; i++) {
        motor.move(body, capsule, p, x * 9, z * 9, i % 40 === 20 && 'variable')
        world.step()
      }
      return p
    },
    dispose: () => motor.dispose(),
  }
}

test('Raised squares and flights face up and keep both levels open', () => {
  const closed = new Set([...places.values()].flatMap((plan) => plan.closed ?? []))
  const mapped = new Set(region.roads.map((f) => f.id))
  assert.deepEqual([...placedWays].filter((id) => mapped.has(id)).sort(), [
    'w1302270332',
    'w1302270334',
    'w1302278425',
  ])
  for (const id of [...placedWays, 'w1302270344', 'w1302270345']) assert.ok(!closed.has(id), id + ' is closed')
  for (const { way, corners } of placedFloors) {
    const area = corners.reduce((sum, [x, , z], i) => {
      const [u, , v] = corners[(i + 1) % 4]
      return sum + z * u - x * v
    }, 0)
    assert.ok(area > 0.5, way + ' faces down')
  }
  // A rack below the deck leaves the deck clear, and a seat on it leaves the store clear.
  const rack = toMap([-28.6, 11.9]),
    planter = toMap([-22.6, 12.9])
  assert.ok(streetClear(...rack, 0.33, false, piazza.level))
  assert.ok(!streetClear(...rack, 0.33, false, under))
  assert.ok(!streetClear(...planter, 0.33, false, piazza.level))
  assert.ok(!streetClear(...rack) && !streetClear(...planter), 'Both count without a level')
})

test('Pins on the piazza land on the deck and those in the cycle store below it', () =>
  streets(({ land }) => {
    for (const [u, v] of [
      [-44, 14],
      [-34, 14.2],
      [-15, 13],
      [-5, 12],
      [1.2, 14],
      [3.2, 7.6],
    ] as UV[]) {
      const pos = toMap([u, v])
      assert.ok(Math.abs(land(pos).y - piazza.level) < 0.05, 'Deck at ' + [u, v])
      const below = land(pos, under).y
      assert.ok(below < 14 && below > 11.5, 'Below the deck at ' + [u, v] + ' is ' + below)
    }
    const halfway = land(toMap([-52.6, 13.8])).y
    assert.ok(halfway > 14.8 && halfway < 15.2, 'Landing of the stair')
  }))

test('People walk the stair, piazza, ramp and steps of the Ray Dolby Centre both ways', () =>
  streets(({ walk }) => {
    const green: Stop = [-61, 13.8],
      doors: Stop = [1.6, 14.3]
    const walks: [name: string, from: Stop, to: Stop, most: number, top?: number][] = [
      ['w1302270334, east lane', green, [-44, 13.8], 22, piazza.level],
      ['w1302270334, west lane', [-61, 17], [-44, 17], 22, piazza.level],
      ['w1302270344', [-46, 14], doors, 55, piazza.level],
      ['w1302278425', [-60, -0.4], [-44, 9], 42 + 62, piazza.level],
      ['w1302270332, from corner to corner', [-44, 17], [3.2, 7.6], 58, piazza.level],
      ['Steps from the turn', [-18.5, 3], [-17.3, 12], 16, piazza.level],
      ['Steps from the garden', [-10.8, 5.2], [-18, 2.5], 16, piazza.turn],
      // The passage and the store stay on the ground.
      ['w1302278428', [-58, 19.6], [-20, 19.4, under], 45, 14],
      ['Cycle store', green, [-34, 14.2, under], 45, 14],
      ['Garden below the doors', [2, 12, 12.3], [-10.8, 5.2], 24, 14],
    ]
    for (const [name, from, to, most, top] of walks)
      for (const [a, b] of [
        [from, to],
        [to, from],
      ]) {
        const result = walk(name, at(a), at(b), a[2], b[2])
        assert.ok(result.metres < most, name + ' goes round, ' + result.metres + ' m')
        if (top) assert.ok(result.top < top + 0.1, name + ' climbs to ' + result.top)
      }
  }))

test('Routes to and from a rail stay on its own side', () =>
  streets(({ walk }) => {
    const deck: Stop = [-30, 14, piazza.level],
      passage: Stop = [-20, 19.4, under]
    // The nearest cells of the map grid lie on the ramp, and on the stair above the passage.
    for (const [pos, stop] of [
      [[-1837.5, -764.75], deck],
      [[-1835.25, -773.5], deck],
      [[-1834.5, -777.7], deck],
      [[-1849, -755.6], passage],
    ] as [Vec2, Stop][]) {
      const level = stop[2]!
      walk('From ' + pos, pos, at(stop), level, level)
      const end = walkingRoute(at(stop), pos, level, level).at(-1)!
      assert.ok(Math.abs(walkHeight(...end, level) - walkHeight(...pos, level)) < 0.3, pos + ' ends at ' + end)
    }
  }))

test('Rails hold a sprinting jump on the piazza, the stair and the ramp', () =>
  streets(({ leap }) => {
    const [north, west] = [toMap([1, 0]), toMap([0, 1])].map(([x, z]): Vec2 => {
      const [a, b] = toMap([0, 0])
      return [x - a, z - b]
    })
    const back = ([x, z]: Vec2): Vec2 => [-x, -z]
    for (const [u, v, way, level] of [
      [-28, 15, west, piazza.level],
      [-32, 7.6, back(west), piazza.level],
      [-6, 7.6, back(west), piazza.level],
      [-46.4, 7.5, back(north), piazza.level],
      [1.2, 18.9, north, piazza.level],
      [-30, 5, west, 16],
      [-30, -0.4, west, 15],
      [-30, -0.4, back(west), 15],
      [-14.4, 4.5, west, 14.4],
    ] as [number, number, Vec2, number][]) {
      const p = leap(toMap([u, v]), way, level)
      assert.ok(regionalFloor(p.x, p.z) !== undefined, 'Left the floor from ' + [u, v])
      assert.ok(p.y > level - 0.9, 'Fell from ' + [u, v])
    }
    // Down the stair along its west rail, above the passage.
    const p = leap(toMap([stair.to + 1, 14]), [west[0] - 0.3 * north[0], west[1] - 0.3 * north[1]], 17)
    assert.ok(p.y < 16.9 && regionalFloor(p.x, p.z) !== undefined, 'Jumped off the stair to ' + [p.x, p.z])
  }))

test('The passage below the Mott Building link is open, with the link as its ceiling', () =>
  streets(({ walk }) => {
    const ends: [Vec2, Vec2] = [
      [-1754, -554.4],
      [-1743, -552.7],
    ]
    for (const [a, b] of [ends, [ends[1], ends[0]]]) {
      const { metres } = walk('w164348378', a, b)
      assert.ok(metres < 16, 'The route goes round, ' + metres + ' m')
    }
    assert.ok(overhead[0].low > walkHeight(-1748.5, -553.5) + 3)
  }))

test('A route between two benches of the piazza leaves room on both sides', () => {
  // The steps of the map grid pass closest to a bench on the way to this spot.
  const end = toMap([-7.5, 7.5])
  for (const start of [
    [-44, 14],
    [-20, 14],
    [-2, 14],
  ] as UV[]) {
    const route = walkingRoute(toMap(start), end, piazza.level, piazza.level)
    assert.ok(route.length > 2, start + ' has no route')
    for (const [i, q] of route.entries()) {
      if (i < 2) continue
      const p = route[i - 1],
        n = Math.ceil(distance(p, q) / 0.05)
      for (let j = 0; j <= n; j++) {
        const [x, z] = [0, 1].map((k) => p[k] + ((q[k] - p[k]) * j) / n)
        assert.ok(streetClear(x, z, 0.4, false, piazza.level), `${start} brushes a bench at ${x}, ${z}`)
      }
    }
  }
})

test('The laboratory beside the piazza stops the camera above the ground floor', async (t) => {
  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: -20, z: 0 })
  t.after(() => world.free())
  cityCollision().attach(world, RAPIER)
  world.step()
  for (const [u, v] of [
    [-44, 14],
    [-30, 14],
    [-15, 13],
  ] as UV[]) {
    const [x, z] = toMap([u, v]),
      [a, b] = toMap([u, v + 1])
    for (const up of [1.7, 5]) {
      const ray = new RAPIER.Ray({ x, y: piazza.level + up, z }, { x: a - x, y: 0, z: b - z })
      assert.ok(world.castRay(ray, 10, true), `${up} m above the deck at ${u}, ${v}`)
    }
  }
})
