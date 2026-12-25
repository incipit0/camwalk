import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import {
  homeSolids,
  planHomes,
  roofHeight,
  toLocal,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import { cutCorner, freeBehind } from '../../client/src/three/regional/homeTerracePlan'
import { terraceTypes } from '../../client/src/three/regional/homeTerraceTypes'
import { resolve, type HomeChange, type HomeType } from '../../client/src/three/regional/homeTypes'
import { openings, paintHome } from '../../client/src/three/regional/suburbanHome'

// Two pairs of real houses in Sedgwick Street, one of them at the end of its row.
const street = region.roads.find((r) => r.id === 'w43868212')!
const ids = ['w133504435', 'w430553453', 'w430813361', 'w430813365']
const types = Object.keys(terraceTypes) as (keyof typeof terraceTypes)[]
const plan = (type: HomeType, change: HomeChange = {}, homes = ids) =>
  planHomes([{ way: street, row: { type, ...change, homes: homes.map((id, i) => [id, i % 2 ? 'L' : 'R']) } }])

const inside = (ring: Vec2[], [x, z]: Vec2) =>
  ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax) ? !odd : odd
  }, false)

/** Counts triangles as the painter asks for them. */
class Counter {
  readonly scope = 'district'
  count = 0
  tints = new Set<string>()
  at(_x: number, _y: number, _z: number, _yaw: number, paint: () => void) {
    paint()
  }
  tri(...a: unknown[]) {
    this.count++
    this.tints.add(a[3] as string)
  }
  box(...a: unknown[]) {
    this.count += 12
    this.tints.add(a[6] as string)
  }
  cyl(...a: unknown[]) {
    this.count += 4 * ((a[7] as number) ?? 12)
  }
  rod(...a: unknown[]) {
    this.count += 4 * ((a[8] as number) ?? 8)
  }
  sign(..._: unknown[]) {
    this.count += 2
  }
  convexGround() {
    this.count += 2
  }
}
const cost = (p: HomePlan) => {
  const k = new Counter()
  paintHome(k as never, p)
  return k
}

test('A terraced house costs less than a semi', () => {
  for (const type of types) {
    const plans = plan(type)
    const each = plans.reduce((s, p) => s + cost(p).count, 0) / plans.length
    const { bay, floors = 2 } = resolve(type)
    const limit = bay || floors > 2 ? 1350 : 1100
    assert.ok(each < limit, `${type} takes ${Math.round(each)} triangles`)
  }
})

test('Rooms behind the house stop at the next building and at every way', () => {
  // Two metres free in the middle, a way behind that and a wall beside the strip.
  const wall = { a: [-1, 0] as Vec2, b: [-1, 20] as Vec2, clear: 0.05 }
  const lane = { a: [-9, 12] as Vec2, b: [9, 13] as Vec2, clear: 1.5 }
  assert.equal(freeBehind(0, 3, 8, [wall]), Infinity)
  const free = freeBehind(0, 3, 8, [wall, lane])
  assert.ok(free > 2 && free < 3, String(free))
  assert.equal(freeBehind(0, 3, 14, [lane]), Infinity)
  for (const p of plan('lintelRow', { outrigger: { two: 6, one: 9 } }))
    for (const s of homeSolids(p))
      for (const [x, z] of s.points)
        for (const b of region.buildings) {
          if (ids.includes(b.id)) continue
          assert.ok(!inside(b.points, [x, z]), p.id + ' runs into ' + b.id)
        }
})

test('Two doors side by side have their rooms behind them side by side too', () => {
  const [left, right] = plan('lintelRow')
  const span = (p: HomePlan) => p.wings.map((w) => w.ring.map((q) => q[0])).flat()
  assert.ok(Math.max(...span(left)) > left.wide - 0.01, 'the left house has its door at the right')
  assert.ok(Math.min(...span(right)) < 0.01)
  const far = plan('lintelRow', { outrigger: { two: 3, side: 'far' } })
  assert.ok(Math.min(...span(far[0])) < 0.01)
  assert.equal(plan('lintelRow', { outrigger: false })[0].wings.length, 0)
})

test('Each side of the house can have rooms of its own', () => {
  const [p] = plan('lintelRow', {
    outrigger: [
      { side: 'left', one: 2 },
      { side: 'right', two: 3, one: 1.5 },
    ],
  })
  const across = p.wings.map(({ ring }) => [
    Math.min(...ring.map((q) => q[0])),
    Math.max(...ring.map((q) => q[0])),
  ])
  assert.equal(across.length, 3)
  assert.ok(across[0][1] < across[1][0] + 0.01 && across[1][1] < p.wide + 0.01)
  assert.ok(p.wings[0].wing!.eaves < 3 && p.wings[1].wing!.eaves > 4 && p.wings[2].wing!.eaves < 3)
  // Two of two storeys lean on the house below its gutter.
  const [q] = plan('lintelRow', {
    outrigger: [
      { side: 'left', two: 3 },
      { side: 'right', two: 5 },
    ],
  })
  for (const { wing } of q.wings)
    assert.ok(wing!.roof === 'lean' && wing!.ridge! < q.eaves && wing!.eaves > 3.9)
})

test('A coat of paint covers the bricks and their courses but not the stone', () => {
  const o = resolve('bandedRow', { coat: 'painted:#ece8dc' })
  assert.equal(o.wall, 'painted:#ece8dc')
  assert.equal(o.band, o.wall)
  assert.equal(o.dentil, o.wall)
  assert.equal(o.lintel, resolve('bandedRow').lintel)
  assert.equal(resolve('redArchRow', { coat: 'render:#ffffff' }).lintel, 'render:#ffffff')
  assert.ok(o.sides?.startsWith('gault'), 'the end wall stays brick')
})

test('Doors line up with the windows beside them', () => {
  for (const type of types)
    for (const p of plan(type)) {
      const holes = p.main.edges.filter((e) => e.face === 'front').flatMap((e) => openings(p, p.main, e))
      const door = holes.find((o) => /door|round|shop/.test(o.kind))
      assert.ok(door, p.id + ' has no front door')
      const low = holes.find((o) => o.kind === 'window' && o.low < 2)
      if (door.kind === 'door' && low && !resolve(type).raise)
        assert.ok(Math.abs(door.top - low.top) < 0.02, type)
    }
})

test('A splayed corner is open to walk across and has the door in it', () => {
  // The first house stands at the end of its row. The other one is in the middle.
  const change = { splay: { size: 1.3, door: true, window: true } }
  const [corner, next] = plan('cornerShop', change, [ids[0], 'w430813386'])
  assert.ok(corner.options.splay && corner.options.splay.end === 'left')
  assert.equal(next.options.splay, false)
  const cut = corner.main.edges.find((e) => e.splay)!
  assert.ok(Math.abs(Math.hypot(cut.q[0] - cut.p[0], cut.q[1] - cut.p[1]) - 1.3 * Math.SQRT2) < 0.1)
  assert.ok(corner.door < 1.3, 'the path leads to the corner')
  assert.deepEqual(
    openings(corner, corner.main, cut).map((o) => o.kind),
    ['shop', 'window']
  )
  const { frame } = corner
  const wall = homeSolids(corner).find((s) => s.id.endsWith('-main'))!
  assert.ok(!inside(wall.points, toWorld(frame, [0.3, 0.3])), 'the corner is free')
  assert.ok(inside(wall.points, toWorld(frame, [1.2, 1.2])))
  // The roof covers the cut corner and nothing beyond it.
  for (const [u, v] of corner.main.ring) assert.ok(roofHeight(corner.main.planes, [u, v]) > corner.eaves - 0.35)
  assert.throws(() => plan('cornerPub', { splay: { end: 'right' } }, ['w430813386']), /no open corner/)
  assert.equal(cutCorner({ ...corner.main, edges: [] }, true, 1), 0)
})

test('A shop window leaves room for the door beside it and runs on round the end wall', () => {
  for (const p of plan('shopRow')) {
    const holes = openings(p, p.main, p.main.edges.find((e) => e.face === 'front')!)
    const [shop, door] = ['shop', 'door'].map((kind) => holes.find((o) => o.kind === kind)!)
    assert.ok(shop && door, p.id)
    assert.ok(Math.abs(shop.x - door.x) > (shop.w + door.w) / 2)
    for (const o of holes)
      if (o.low > 2) assert.ok(o.low > shop.top + 0.05, 'the fascia stays under the window')
  }
  const [corner] = plan('cornerShop')
  const side = corner.main.edges.find((e) => e.face === 'left')!
  assert.ok(openings(corner, corner.main, side).some((o) => o.kind === 'shop'))
})

test('Steps to a raised door and the walls of a yard stop a walker', () => {
  const [town] = plan('tallTownRow', { yard: { deep: 6, shed: true, gate: 'left' }, outrigger: { one: 1.5 } })
  const solids = homeSolids(town)
  const steps = solids.find((s) => s.id.endsWith('-steps'))!
  assert.ok(steps && steps.height > 0.5)
  const out = Math.max(...steps.points.map((p) => -toLocal(town.frame, p)[1]))
  assert.ok(out > 0.8 && out < 1.2)
  if (town.garden?.path) assert.ok(town.garden.path.every((p) => p[1] <= -out + 0.01))
  const walls = town.garden!.items.filter((i) => i.a[1] > town.depth - 1)
  assert.ok(
    walls.some((i) => i.kind === 'screen'),
    'the yard has a gate'
  )
  // The first of two houses builds the wall between them, the last one its own as well.
  const [left, right] = plan('lintelRow', { yard: { deep: 7 } })
  const sides = (p: HomePlan) =>
    p.garden!.items.filter((i) => i.kind === 'wall' && i.a[0] === i.b[0] && i.a[1] > p.depth - 1).length
  assert.deepEqual([sides(left), sides(right)], [1, 2])
})

/** Collects walls, frames and leaves as triangles in the frame of the map. */
class Sheets extends Counter {
  base = new T.Matrix4()
  points: number[] = []
  override at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  override tri(...a: unknown[]) {
    for (const p of a.slice(0, 3) as [number, number, number][])
      this.points.push(...new T.Vector3(...p).applyMatrix4(this.base).toArray())
  }
  override box(...a: unknown[]) {
    const [x, y, z, w, h, d, , ...turn] = a as number[]
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...(turn as [number, number, number])))
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
    const g = new T.BoxGeometry().toNonIndexed().applyMatrix4(m.premultiply(this.base))
    this.points.push(...(g.attributes.position.array as unknown as number[]))
  }
}
test('No sky shows between the sheets of a door, a window or a shopfront', () => {
  const side = new T.Vector3(),
    [a, b, c, at] = [0, 1, 2, 3].map(() => new T.Vector3())
  for (const type of types) {
    const [p] = plan(type, type === 'lintelRow' ? { lower: [[0.68, 1.3, 2]] } : {})
    const k = new Sheets()
    k.at(0, foundationLevel(p.site), 0, 0, () => paintHome(k as never, p))
    const show = (ray: T.Ray) => {
      let [best, front] = [Infinity, false]
      for (let i = 0; i < k.points.length; i += 9) {
        a.fromArray(k.points, i)
        b.fromArray(k.points, i + 3)
        c.fromArray(k.points, i + 6)
        if (!ray.intersectTriangle(a, b, c, false, at)) continue
        const far = at.distanceTo(ray.origin)
        if (far > best - 1e-6) continue
        side.crossVectors(b.sub(a), c.sub(a))
        best = far
        front = side.dot(ray.direction) < 0
      }
      return front
    }
    for (const e of p.main.edges.filter((e) => e.face === 'front')) {
      const w = Math.hypot(e.q[0] - e.p[0], e.q[1] - e.p[1])
      const [u, v] = [(e.q[0] - e.p[0]) / w, (e.q[1] - e.p[1]) / w]
      // From the left and right, from above and below, just before the opening.
      for (const o of openings(p, p.main, e))
        for (const [along, up] of [
          [-0.57, 0],
          [0.57, 0],
          [0.2, 0.27],
          [-0.2, -0.27],
          [0.57, 0.2],
        ])
          for (let n = 1; n < 40; n++) {
            // A roof over the door hides it from above.
            if (up > 0 && p.options.porch === 'lean') break
            const x = o.x + (((n * 0.618034) % 1) - 0.5) * o.w,
              y = o.low + 0.3 + ((n * 0.754878) % 1) * (o.top - o.low - 0.32)
            const on: Vec2 = [e.p[0] + u * x, e.p[1] + v * x]
            const eye: Vec2 = [on[0] + u * along + v * 0.3, on[1] + v * along - u * 0.3]
            const [[x0, z0], [x1, z1]] = [toWorld(p.frame, eye), toWorld(p.frame, on)]
            const from = new T.Vector3(x0, p.datum + y + up, z0)
            const ray = new T.Ray(from, new T.Vector3(x1, p.datum + y, z1).sub(from).normalize())
            assert.ok(show(ray), [type, p.id, o.kind, 'at', x - o.x, y - o.low, 'from', along, up].join(' '))
          }
    }
  }
})
