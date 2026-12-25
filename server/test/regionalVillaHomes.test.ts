import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import {
  heightAt,
  homeSolids,
  planHomes,
  roofHeight,
  toLocal,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import type { HomeChange, HomeType } from '../../client/src/three/regional/homeTypes'
import {
  gableCuts,
  homeGables,
  openPorch,
  placeDormer,
  placeGable,
  porchPosts,
} from '../../client/src/three/regional/homeVillaPlan'
import { villaTypes } from '../../client/src/three/regional/homeVillaTypes'
import { openings, paintHome } from '../../client/src/three/regional/suburbanHome'

// The kit test tries every type on real outlines and looks for open roofs and
// walls. This one covers what only the villas have, on three houses in a row.
const way = region.roads.find((f) => f.id === 'w4196808')!
const types = Object.keys(villaTypes) as (keyof typeof villaTypes)[]
const row = (type: HomeType, change: HomeChange = {}) =>
  planHomes([
    {
      way,
      row: {
        type,
        ...change,
        homes: [
          ['w172640756', 'R', { edge: 0 }],
          ['w430376518', 'L', { edge: 0 }],
          ['w430376520', 'R', { edge: 0 }],
        ],
      },
    },
  ])

const cube = new T.BoxGeometry().toNonIndexed().attributes.position
/** Counts triangles and keeps where they lie, in the frame of the home. */
class Count {
  scope = 'district'
  base = new T.Matrix4()
  n = 0
  seen: { at: T.Vector3; tint: string }[] = []
  faces: T.Triangle[] = []
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  keep(x: number, y: number, z: number, tint: string, n: number) {
    assert.ok([x, y, z].every(Number.isFinite))
    this.n += n
    this.seen.push({ at: new T.Vector3(x, y, z).applyMatrix4(this.base), tint })
  }
  tri([a, b, c]: number[], [d, e, f]: number[], [g, h, i]: number[], tint: string) {
    this.keep((a + d + g) / 3, (b + e + h) / 3, (c + f + i) / 3, tint, 1)
    const at = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyMatrix4(this.base)
    this.faces.push(new T.Triangle(at(a, b, c), at(d, e, f), at(g, h, i)))
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, a = 0, b = 0, c = 0) {
    assert.ok(w > 0 && h > 0 && d > 0)
    this.keep(x, y, z, tint, 12)
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d))
    const at = (i: number) =>
      new T.Vector3().fromBufferAttribute(cube, i).applyMatrix4(m).applyMatrix4(this.base)
    for (let i = 0; i < 36; i += 3) this.faces.push(new T.Triangle(at(i), at(i + 1), at(i + 2)))
  }
  cyl(x: number, y: number, z: number, _t: number, _b: number, _h: number, tint: string, sides = 12) {
    this.keep(x, y, z, tint, sides * 4)
  }
  rod(x: number, y: number, z: number, X: number, Y: number, Z: number, _r: number, tint: string, sides = 8) {
    this.keep((x + X) / 2, (y + Y) / 2, (z + Z) / 2, tint, sides * 4)
  }
  ball(x: number, y: number, z: number, _a: number, _b: number, _c: number, tint: string) {
    this.keep(x, y, z, tint, 80)
  }
  convexGround() {}
}
const paint = (plan: HomePlan) => {
  const k = new Count()
  paintHome(k as unknown as Kit, { ...plan, garden: undefined })
  return k
}

test('A front gable stays between the party walls and below the ridge, and its roof is closed behind', () => {
  let count = 0
  for (const type of types)
    for (const plan of row(type))
      for (const gable of plan.options.gables ?? []) {
        const about = placeGable(plan, gable)
        assert.ok(about, plan.id + ' ' + type + ' lost its gable')
        count++
        const { u0, u1, low, apex, front } = about
        assert.ok(u0 > -0.01 && u1 < plan.wide + 0.01 && u1 - u0 > 2, type)
        assert.ok(apex < plan.ridge && apex > low + 0.5, type)
        assert.ok(roofHeight(plan.main.planes, [(u0 + u1) / 2, Math.max(0, front)]) < apex, type)
      }
  assert.ok(count >= 12)
})

test('The roof of a gable is closed from behind, from the side and from above, also beside a hip', () => {
  const ways: T.Vector3[] = [
    [0, -1, 0],
    [0, -0.35, 1],
    [1, -0.35, 0.2],
    [-1, -0.35, 0.2],
    [0, -0.1, -1],
  ].map(([x, y, z]) => new T.Vector3(x, y, z).normalize())
  const cases: [HomeType, HomeChange][] = [
    ...types.map((type): [HomeType, HomeChange] => [type, {}]),
    ['gabledVilla', { roof: 'hip' }],
    ['roughcastVilla', { roof: 'half', gables: [{ wide: 4.6, top: 8.5 }] }],
    ['timberedSemi', { gables: [{ wide: 3, at: 0, top: 7.9 }] }],
    ['stoneBayVilla', { ridge: 9.4, dormers: [{ at: 0.1 }, { at: 0.9, roof: 'hip' }] }],
    ['gabledVilla', { dormers: [{ shared: true, wide: 1.8 }] }],
    ['gabledDetached', { roof: 'hip', dormers: [{ at: 0, roof: 'flat', wide: 1.1 }] }],
  ]
  const hit = new T.Vector3(),
    normal = new T.Vector3()
  for (const [type, change] of cases) {
    const plans = row(type, change)
    // Every ray comes from above, so the walls below the eaves never count.
    const eaves = Math.min(...plans.map((p) => p.eaves)) - 0.6
    const faces = plans.flatMap((p) => paint(p).faces).filter(({ a, b, c }) => Math.max(a.y, b.y, c.y) > eaves)
    for (const plan of plans) {
      const abouts = [
        ...homeGables(plan).map(({ about }) => about),
        ...(plan.options.dormers ?? []).map((d) => (Array.isArray(d) ? undefined : placeDormer(plan, d))),
      ]
      for (const about of abouts) {
        if (!about) continue
        const { u0, u1, low, apex, front, hip } = about
        for (const s of [0.17, 0.63])
          for (const back of hip ? [1.1] : [0.15, 1.6]) {
            const [u, v] = [u0 + s * (u1 - u0), Math.max(front, 0) + back]
            const y = Math.max(low, apex - Math.abs(s - 0.5) * 2 * (apex - low)) - 0.12
            const { frame } = plan
            const [x, z] = toWorld(frame, [u, v])
            const inside = new T.Vector3(x, y, z)
            for (const local of ways) {
              // Along the front, up, and into the house, turned to the axes of the map.
              const way = new T.Vector3(
                local.x * frame.dx + local.z * frame.dz,
                local.y,
                local.x * frame.dz - local.z * frame.dx
              )
              const ray = new T.Ray(inside.clone().addScaledVector(way, -60), way)
              let best = Infinity,
                front = true
              for (const f of faces) {
                if (!ray.intersectTriangle(f.a, f.b, f.c, false, hit)) continue
                const far = hit.distanceTo(ray.origin)
                if (far < best) [best, front] = [far, f.getNormal(normal).dot(way) < 0]
              }
              assert.ok(
                best < Infinity && front,
                [plan.id, type, JSON.stringify(change), 'open at', u, v, y, 'seen along', local.toArray()].join(
                  ' '
                )
              )
            }
          }
      }
    }
  }
})

test('A house with a bay on each side of its door has a gable over both', () => {
  const [plan] = planHomes([
    {
      way: region.roads.find((f) => f.id === 'w3994644')!,
      row: {
        type: 'gabledVilla',
        roof: 'hip',
        porch: 'hood',
        bay: { twin: true, wide: 2.3 },
        gables: [{ wide: 2.9 }],
        homes: [['w36146964', 'C', { edge: 0 }]],
      },
    },
  ])
  const middles = homeGables(plan).map(({ about }) => (about.u0 + about.u1) / 2)
  assert.equal(middles.length, 2)
  assert.ok(Math.abs(middles[0] + middles[1] - plan.wide) < 0.01)
  assert.ok(Math.abs(middles[0] - middles[1]) > 3)
  assert.equal(gableCuts(plan).length, 2)
})

test('No gutter crosses the face of a gable, and one above the eaves leaves the gutter whole', () => {
  for (const plan of row('gabledVilla')) {
    const [[from, to]] = gableCuts(plan)
    const { u0, u1 } = placeGable(plan, plan.options.gables![0])!
    assert.ok(from < u0 && to > u1)
  }
  const [high] = row('gabledVilla', { gables: [{ wide: 2.4, low: 6.6, top: 8.2 }] })
  assert.deepEqual(gableCuts(high), [])
})

test('A dormer stands on the front slope, between the eaves and the ridge', () => {
  for (const roof of ['gable', 'hip', 'flat'] as const)
    for (const plan of row('stoneBayVilla', { ridge: 9.4, dormers: [{ at: 0.8, roof }] })) {
      const about = placeDormer(plan, plan.options.dormers![0] as { at: number })
      assert.ok(about, plan.id)
      const { u0, u1, front, base, low, apex } = about
      assert.ok(u0 > 0 && u1 < plan.wide && apex < plan.ridge && low > plan.eaves)
      const slope = plan.main.planes.find((p) => p[1] > 0.05)!
      // Its foot is buried in the slope by the width of a board.
      const sunk = heightAt(slope, [(u0 + u1) / 2, front]) - base
      assert.ok(sunk > 0.05 && sunk < 0.2, roof + ' ' + sunk)
      const without = paint({ ...plan, options: { ...plan.options, dormers: undefined } }).n
      assert.ok(paint(plan).n > without + 40, 'the dormer is drawn')
    }
  // A roof with too little height gets none, and no broken faces either.
  const [low] = row('stoneBayVilla', { ridge: 7.2, dormers: [{ high: 1.4 }] })
  assert.equal(placeDormer(low, { high: 1.4 }), undefined)
  paint(low)
})

test('Two homes with their doors side by side share one dormer over the party wall', () => {
  const plans = row('gabledVilla', { dormers: [{ shared: true }] })
  const places = plans.map((p) => placeDormer(p, { shared: true }))
  const pairs = plans.filter((p) => {
    const next = p.joined[1]
    return typeof next === 'object' && p.side > 0 && next.side < 0
  })
  assert.equal(pairs.length, 1)
  const [left] = pairs
  const about = places[plans.indexOf(left)]!
  assert.ok(Math.abs((about.u0 + about.u1) / 2 - left.wide) < 0.01)
  assert.equal(places[plans.indexOf(left.joined[1] as HomePlan)], undefined)
  // The third one stands alone and keeps its own.
  const third = places.find((p, i) => p && plans[i] !== left)!
  assert.ok(third.u0 > 0 && third.u1 < plans[places.indexOf(third)].wide)
})

test('A balcony can have crossed rails and a roof on posts, below the eaves', () => {
  const [plain] = row('balconyVilla')
  const [open] = row('balconyVilla', { crossed: true, loggia: true })
  const { out } = openPorch(open)!
  const over = (p: HomePlan) => {
    const { frame } = p
    const [x, z] = toWorld(frame, [p.door, -out + 0.15])
    const ray = new T.Ray(new T.Vector3(x, 30, z), new T.Vector3(0, -1, 0))
    const at = new T.Vector3()
    let best = 0
    for (const f of paint(p).faces)
      if (ray.intersectTriangle(f.a, f.b, f.c, false, at)) best = Math.max(best, at.y)
    return best
  }
  assert.ok(over(plain) < 3.6, 'nothing stands over the plain balcony')
  assert.ok(over(open) > 5 && over(open) < open.eaves)
  // Too little height for a second row of posts.
  const [low] = row('balconyVilla', { loggia: true, eaves: 4.9, ridge: 8 })
  assert.ok(over(low) < 3.6)
})

test('Porch posts are solid, stand clear of the way to the door and two homes share one', () => {
  for (const type of ['balconyVilla', 'verandaVilla'] as const) {
    const plans = row(type)
    for (const plan of plans) {
      const { l, r } = openPorch(plan)!
      assert.ok(l > -0.01 && r < plan.wide + 0.01 && l < plan.door - 0.5 && r > plan.door + 0.5, plan.id)
      const posts = porchPosts(plan, true)
      const solids = homeSolids(plan).filter((s) => s.id.includes('-fret-'))
      assert.equal(solids.length, posts.length)
      assert.ok(posts.length > 0)
      posts.forEach(([u, out], i) => {
        assert.ok(Math.abs(u - plan.door) > 0.52, plan.id + ' has a post before its door')
        const at = solids[i].points.map((q) => toLocal(plan.frame, q))
        assert.ok(at.every(([a, b]) => Math.abs(a - u) < 0.06 && Math.abs(b + out) < 0.06))
      })
    }
    // The doors of the first two lie side by side.
    const [left, right] = plans
    const drawn = [left, right].map((p) => porchPosts(p).length)
    assert.equal(drawn[0] + drawn[1], porchPosts(left, true).length + porchPosts(right, true).length - 1)
  }
  assert.deepEqual(porchPosts(row('stoneBayVilla')[0], true), [])
})

test('Bays of every villa keep off the door and end at the party wall', () => {
  for (const type of types)
    for (const plan of row(type)) {
      const { bay, door, wide } = plan
      assert.ok(bay, type)
      assert.ok(Math.abs(bay.centre - door) > bay.wide / 2 + 0.4, type)
      assert.ok(bay.centre - bay.wide / 2 > -0.01 && bay.centre + bay.wide / 2 < wide + 0.01, type)
      const holes = plan.main.edges
        .filter((e) => e.face === 'front')
        .flatMap((e) => openings(plan, plan.main, e))
      assert.equal(holes.filter((o) => o.kind !== 'window').length, 1, type + ' has one door')
    }
})

test('Joinery, crests and spikes are left out far from the walk', () => {
  const [plan] = row('balconyVilla')
  const near = paint(plan),
    far = paint({ ...plan, far: true })
  const small = (k: Count) =>
    k.seen.filter((s) => s.tint === plan.options.finial || s.tint === plan.options.fret).length
  assert.ok(small(near) > 100)
  assert.ok(small(far) < 12)
})

test('A villa costs less than a semi between the wars', () => {
  const cost = types.map((type) => {
    const plans = row(type)
    const mean = (far: boolean) =>
      Math.round(plans.reduce((sum, p) => sum + paint({ ...p, far }).n, 0) / plans.length)
    const [near, far] = [mean(false), mean(true)]
    assert.ok(near < 2300 && far < 560, [type, near, far].join(' '))
    return [type, near, far].join(' ')
  })
  if (process.env.COST) console.log(cost.join('\n'))
})
