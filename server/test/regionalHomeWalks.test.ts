import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { cityCollision } from '../../client/src/three/CitySurface'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import {
  homePieces,
  homePlans,
  openHomes,
  passageOf,
  toLocal,
  toWorld,
} from '../../client/src/three/regional/homePlan'
import { footWidth, roadSection } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { openings } from '../../client/src/three/regional/suburbanHome'
import { nearest, occupies, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

// People walk through the open passages and along the pavements beside the homes of
// the street files. The regionalHomes files plan the routes to every front door.
let world: R.World, body: R.RigidBody, capsule: R.Collider, motor: ReturnType<typeof pedestrian>
before(async () => {
  await R.init()
  world = new R.World({ x: 0, y: -20, z: 0 })
  cityCollision().attach(world, R)
  body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
  motor = pedestrian(world)
  world.step()
})
after(() => {
  motor?.dispose()
  world?.free()
})

/** Homes with a passage or a front which stands back. */
const open = homePlans
  .gaps()
  .flatMap(({ id }) => homePlans.get(id)!)
  .filter((p) => !p.far)
const road = (id: string) => region.roads.find((f) => f.id === id)!
const home = (id: string) => homePlans.get(id.split('-')[0])!.find((p) => p.id === id)!
const lengths = (line: Vec2[]) => line.slice(1).reduce((sum, p, i) => sum + distance(line[i], p), 0)
/** Metres from the start to where a person stops who makes for B. */
function stroll(a: Vec2, b: Vec2) {
  const p = { ...spawn('parade', 0), x: a[0], z: a[1], y: walkHeight(...a) + 0.02 }
  motor.place(body, p)
  world.step()
  for (let n = Math.ceil((distance(a, b) / 1.6) * 60); n > 0; n--) {
    motor.move(body, capsule, p, ((b[0] - p.x) / n) * 60, ((b[1] - p.z) / n) * 60, false)
    world.step()
  }
  return distance(a, [p.x, p.z])
}

test('The mapped paths between the gardens carry a route from end to end', () => {
  // w653216348 stays out: a house stands 0.4 m from its line on the map.
  for (const id of [
    'w653141156',
    'w653141157',
    'w653216344',
    'w653216347',
    'w944575892',
    'w4196812', // Greville Road
  ]) {
    const { points } = road(id)
    for (const line of [points, points.slice().reverse()]) {
      const route = walkingRoute(line[0], line.at(-1)!)
      assert.ok(route.length > 1 && lengths(route) < lengths(points) * 1.1 + 3, `${id} ${lengths(route)}`)
    }
  }
})

test('People walk into every passage and parking bay, and out behind it', () => {
  let through = 0
  let count = 0
  for (const p of open) {
    const way = passageOf(p)
    if (!way) continue
    count++
    assert.ok(openHomes.has(p.site), p.id)
    const [from, to]: Vec2[] = [
      [way.u, -1],
      [way.u, way.through ? way.deep + 1 : way.deep - 0.6],
    ].map((q) => toWorld(p.frame, q as Vec2))
    const long = distance(from, to)
    assert.ok(stroll(from, to) > long - 0.15, p.id + ' is closed')
    if (!way.through) continue
    through++
    assert.ok(stroll(to, from) > long - 0.15, p.id + ' is closed from behind')
    // The walls to both sides stay solid.
    for (const s of [-1, 1]) {
      const wall = toWorld(p.frame, [way.u + s * (way.w / 2 + 0.3), way.deep / 2])
      assert.ok(!streetClear(...wall), p.id + ' has a hollow wall')
    }
  }
  assert.ok(count >= 5, String(count))
  // The one at w171775689-1 ends at the rear wing. The parking bay has a back wall.
  assert.ok(through >= 3, String(through))
})

test('The ground in front of a home which stands back is open up to its wall', () => {
  let count = 0
  for (const p of open.filter((p) => p.options.setBack && p.id === p.site.id)) {
    // The mapped outline begins this far in front of the wall.
    const back = p.options.setBack! + 0.4
    // Walk up to the plain wall beside a bay, a forward part of the house or a garden wall.
    const [x, z] = toWorld(p.frame, [p.wide / 2, 0])
    const box = { west: x - p.wide, east: x + p.wide, north: z - p.wide, south: z + p.wide }
    const forward = homePieces(box).filter(({ id }) => id !== p.id + '-main')
    const u = [0.5, 0.25, 0.75]
      .map((t) => t * p.wide)
      .find((at) =>
        forward.every((part) =>
          [0.2, 0.4, 0.6, 0.8, 1].every(
            (t) => !occupies(...toWorld(p.frame, [at, -back * t]), part, radius + 0.1)
          )
        )
      )
    // Garages, wings and garden walls can stand before the whole front.
    if (u === undefined) continue
    count++
    const walked = stroll(toWorld(p.frame, [u, -back]), toWorld(p.frame, [u, 1]))
    assert.ok(Math.abs(walked - back + radius) < 0.2, `${p.id} ${walked}`)
  }
  assert.ok(count > 0)
})

test('Seymour Street has a pavement on both sides beside Vinery Road', () => {
  const street = road('w3959621')
  const width = footWidth(street)
  let walked = 0
  for (let i = 0, done = 0; i < street.points.length - 1 && done < 45; i++) {
    const { point, d, half } = roadSection(street, i)
    for (let s = 0; s < d && done + s < 45; s += 0.5) {
      if (done + s < 7) continue // the mouth of the junction
      walked++
      for (const side of [-1, 1]) {
        const [x, , z] = point(s / d, side * (half + width / 2), 0)
        assert.ok(streetClear(x, z, radius), `${side} is closed ${done + s} m along the street`)
      }
      // The kerbs are back in line with the map past the first gardens.
      const [x, , z] = point(s / d, 0, 0)
      const off = Math.sqrt(nearest(x, z, street.points[i], street.points[i + 1]))
      if (done + s > 40) assert.ok(off < 0.02, `${off} m off the map`)
      if (done + s < 8) assert.ok(off > 1.5, `${off} m off the map`)
    }
    done += d
  }
  assert.ok(walked > 60)
})

test('Every clad loft room on Vinery Road has a window to the garden', () => {
  let count = 0
  const listed = [...studies].filter(([id]) =>
    region.roads.some((f) => f.id === id && f.tags.name === 'Vinery Road')
  )
  const homes = listed.flatMap(([, study]) => study.homes?.flatMap((row) => row.homes.map(([id]) => id)) ?? [])
  for (const p of homes.flatMap((id) => homePlans.get(id)!))
    for (const [i, { at, wing }] of (p.options.add ?? []).entries()) {
      // A storey on the roof, wider than a chimney or a parapet.
      if (typeof wing !== 'object' || Array.isArray(wing) || !/^board/.test(wing.wall ?? '')) continue
      if (at[1] - at[0] < 2 || wing.eaves < 7) continue
      const block = p.wings.slice(-p.options.add!.length)[i]
      const rear = block.edges.find((e) => e.face === 'rear')!
      count++
      assert.ok(
        openings(p, block, rear).some((o) => o.kind === 'window'),
        p.id
      )
    }
  assert.ok(count >= 2, String(count))
})

test('The drive of the garage behind a corner house reaches the path', () => {
  const p = home('w171775699-3')
  const [garage] = p.options.add!
  const drive = p.garden!.paving.find((ring) => ring.every(([, v]) => v > p.depth))!
  const [u0, u1] = [Math.min(...drive.map((q) => q[0])), Math.max(...drive.map((q) => q[0]))]
  assert.equal(u0, garage.at[1])
  const v = (garage.at[2] + garage.at[3]) / 2
  const [x, z] = toWorld(p.frame, [u1, v])
  const path = road('w1171317763')
  const off = Math.min(...path.points.slice(1).map((q, i) => nearest(x, z, path.points[i], q)))
  assert.ok(Math.sqrt(off) < 0.82, String(Math.sqrt(off)))
  assert.ok(toLocal(p.frame, [x, z])[1] > p.depth)
})
