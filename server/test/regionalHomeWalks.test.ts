import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { spawn, withinCity } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { cityCollision } from '../../client/src/three/CitySurface'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import {
  homePlans,
  openHomes,
  passageOf,
  toLocal,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import { footWidth, roadSection } from '../../client/src/three/regional/roadSection'
import { openings } from '../../client/src/three/regional/suburbanHome'
import { nearest, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

// People walk from the street to the doors, through the open passages and along
// the pavements beside the homes of the street files.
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

const homes = [...homePlans.values()].flat()
const near = homes.filter((p) => !p.far)
const road = (id: string) => region.roads.find((f) => f.id === id)!
const home = (id: string) => homes.find((p) => p.id === id)!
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

test('A planned route leads to every front door and back to the street', () => {
  const hub: Vec2 = [2359.4, 965.1] // Hobart Road
  const lost: string[] = []
  // Most routes share their way along the streets. Look at each leg once.
  const seen = new Set<string>()
  function follow(id: string, route: Vec2[]) {
    for (const [i, b] of route.entries()) {
      const a = route[i - 1]
      if (!i || seen.has(a + ' ' + b)) continue
      seen.add(a + ' ' + b)
      const n = Math.ceil(distance(a, b) / 0.04)
      for (let j = 0; j <= n; j++) {
        const at: Vec2 = [a[0] + ((b[0] - a[0]) * j) / (n || 1), a[1] + ((b[1] - a[1]) * j) / (n || 1)]
        if (streetClear(...at, 0)) continue
        lost.push(`${id} has a way through something solid at ${at.map((v) => v.toFixed(1))}`)
        break
      }
    }
  }
  let count = 0
  for (const p of near) {
    if (!p.garden || /none|garage/.test(p.options.doorStyle ?? '')) continue
    const door = toWorld(p.frame, [p.door, p.options.porch === 'glazed' ? -1.85 : -0.6])
    if (!withinCity(...door)) continue
    count++
    const to = walkingRoute(hub, door)
    if (!to.length || distance(to.at(-1)!, door) > 1.7) lost.push(p.id + ' has no way in')
    const back = walkingRoute(door, hub)
    if (!back.length) lost.push(p.id + ' has no way out')
    follow(p.id, to)
    follow(p.id, back)
  }
  assert.ok(count > 480, String(count))
  assert.deepEqual(lost, [])
})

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
  for (const p of near) {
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
  assert.equal(count, 5)
  // The one at w171775689-1 ends at the rear wing. The parking bay has a back wall.
  assert.equal(through, 3)
})

test('The ground in front of a home which stands back is open up to its wall', () => {
  let count = 0
  for (const p of near.filter((p) => p.options.setBack && p.id === p.site.id)) {
    count++
    // The mapped outline begins this far in front of the wall.
    const back = p.options.setBack! + 0.4
    const walked = stroll(toWorld(p.frame, [p.wide / 2, -back]), toWorld(p.frame, [p.wide / 2, 1]))
    assert.ok(Math.abs(walked - back + radius) < 0.2, `${p.id} ${walked}`)
  }
  assert.ok(count > 0)
})

test('Doors, garages and garden doors stand on the ground before them', () => {
  const wrong: string[] = []
  let count = 0
  for (const p of near)
    for (const block of [p.main, ...p.wings])
      for (const edge of block.edges)
        for (const o of openings(p, block, edge)) {
          const door = o.kind !== 'window'
          // Glass down to the floor is a garden door.
          if (!door && (o.low > 0.6 || o.top - o.low < 1.9)) continue
          // A front door may have a step. A hatch above the ground is no door.
          const front =
            block === p.main && edge.face === 'front' && o.kind !== 'passage' && o.style !== 'garage'
          if (o.low > 1.2) continue
          const long = distance(edge.p, edge.q)
          const [du, dv] = [(edge.q[0] - edge.p[0]) / long, (edge.q[1] - edge.p[1]) / long]
          const grounds = [-0.5, -0.25, 0, 0.25, 0.5].map((s) => {
            const x = o.x + s * o.w
            const at: Vec2 = [edge.p[0] + x * du + 0.3 * dv, edge.p[1] + x * dv - 0.3 * du]
            return walkHeight(...toWorld(p.frame, at)) - p.datum
          })
          const above = o.low - Math.max(...grounds)
          count++
          if (above < -0.03 || above > (front ? 0.4 : 0.14))
            wrong.push(`${p.id} ${edge.face} ${o.kind} ${above.toFixed(2)}`)
        }
  assert.ok(count > 900, String(count))
  assert.deepEqual(wrong, [])
})

test('The garden round a corner keeps off the pavement of the side street', () => {
  const wrong: string[] = []
  const streets = region.roads.filter((f) => f.tags.name && /residential|tertiary|primary/.test(f.tags.highway))
  for (const p of near)
    for (const { kind, a, b } of p.garden?.items ?? []) {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const at: Vec2 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
        if (at[0] > -0.1 && at[0] < p.wide + 0.1) continue
        const [x, z] = toWorld(p.frame, at)
        for (const f of streets) {
          if (f.tags.name === p.way.tags.name) continue
          for (let i = 1; i < f.points.length; i++) {
            const gap = Math.sqrt(nearest(x, z, f.points[i - 1], f.points[i])) - roadWidth(f) / 2 - footWidth(f)
            if (gap < -0.1) wrong.push(`${p.id} ${kind} ${gap.toFixed(2)} ${f.tags.name}`)
          }
        }
      }
    }
  assert.deepEqual([...new Set(wrong)], [])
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
  for (const p of near)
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
