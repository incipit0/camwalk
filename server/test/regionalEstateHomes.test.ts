import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { estateTypes } from '../../client/src/three/regional/homeEstateTypes'
import { cladding, raised } from '../../client/src/three/regional/homeModern'
import { planHomes, roofHeight, type HomePlan } from '../../client/src/three/regional/homePlan'
import type { HomeChange, HomeType } from '../../client/src/three/regional/homeTypes'
import { openings, paintHome } from '../../client/src/three/regional/suburbanHome'

// The kit test tries every type on real outlines and looks for open roofs and
// walls. This one covers what only the newer houses have.
const way = region.roads.find((f) => f.id === 'w4196885')!
const pair = (type: HomeType, change: HomeChange = {}) =>
  planHomes([
    {
      way,
      row: {
        type,
        depth: 7,
        ...change,
        homes: [
          ['w172788330', 'L', { edge: 3 }],
          ['w172927395', 'R', { edge: 3 }],
        ],
      },
    },
  ])
/** Counts triangles and keeps the middle of every box and face in the frame of the building. */
class Count {
  scope = 'district'
  base = new T.Matrix4()
  n = 0
  seen: { at: T.Vector3; tint: string; box: boolean }[] = []
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  keep(x: number, y: number, z: number, tint: string, n: number, box: boolean) {
    assert.ok([x, y, z].every(Number.isFinite))
    this.n += n
    this.seen.push({ at: new T.Vector3(x, y, z).applyMatrix4(this.base), tint, box })
  }
  tri([a, b, c]: number[], [d, e, f]: number[], [g, h, i]: number[], tint: string) {
    this.keep((a + d + g) / 3, (b + e + h) / 3, (c + f + i) / 3, tint, 1, false)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string) {
    assert.ok(w > 0 && h > 0 && d > 0)
    this.keep(x, y, z, tint, 12, true)
  }
  cyl(x: number, y: number, z: number, _t: number, _b: number, _h: number, tint: string, sides = 12) {
    this.keep(x, y, z, tint, sides * 4, true)
  }
  rod(x: number, y: number, z: number, X: number, Y: number, Z: number, _r: number, tint: string, sides = 8) {
    this.keep((x + X) / 2, (y + Y) / 2, (z + Z) / 2, tint, sides * 4, true)
  }
  convexGround() {}
}
const paint = (plan: HomePlan) => {
  const k = new Count()
  paintHome(k as unknown as Kit, { ...plan, garden: undefined })
  return k
}
const front = (plan: HomePlan) =>
  plan.main.edges.filter((e) => e.face === 'front').flatMap((e) => openings(plan, plan.main, e))

test('A mansard bends at its knee and carries every dormer on the steep slope', () => {
  const [left] = pair('mansardRow')
  const { eaves, ridge, depth, main, wide } = left
  const at = (v: number) => roofHeight(main.planes, [wide / 2, v])
  assert.ok(Math.abs(at(0) - eaves) < 0.15 && Math.abs(at(depth / 2) - ridge) < 0.15)
  assert.ok(Math.abs(at(0.75) - eaves - 2.2) < 0.2)
  const glass = paint(left).seen.filter((s) => s.tint.startsWith('glass') && s.at.y > eaves)
  assert.ok(glass.length >= 4, 'two dormers have panes')
  // Slates as steep as these would let the top of the wall show through. An end wall keeps its height.
  for (const edge of main.edges) {
    const under = roofHeight(main.planes, edge.p) - raised(left, main, edge)[0][1]
    const steep = edge.face === 'front' || edge.face === 'rear'
    assert.ok(steep ? under > 0.02 && under < 0.05 : Math.abs(under) < 1e-6, edge.face)
  }
})

test('A mansard front can run down behind to lower eaves in one slope', () => {
  const [{ main, eaves, ridge, depth, wide }] = pair('mansardRow', { ridgeAt: 2.9, rearEaves: 4.6 })
  const at = (v: number) => roofHeight(main.planes, [wide / 2, v])
  assert.ok(Math.abs(at(0) - eaves) < 0.15 && Math.abs(at(2.9) - ridge) < 0.15)
  assert.ok(Math.abs(at(depth) - 4.6) < 0.15)
  assert.ok(Math.abs(at((2.9 + depth) / 2) - (ridge + 4.6) / 2) < 0.15, 'no knee behind')
})

test('Every home of a bent mansard row keeps level eaves, and homes in line share a roof', () => {
  const homes = ['w884149436', 'w884149435', 'w884149434', 'w884149433', 'w884149432']
  const plans = planHomes([
    {
      way: region.roads.find((f) => f.tags.name === "St Matthew's Gardens")!,
      row: { type: 'mansardRow', edge: 1, depth: 7.3, homes: homes.map((id) => [id, 'L']) },
    },
  ])
  assert.equal(plans.length, 5)
  for (const { main, id } of plans)
    for (const { p, q } of main.edges.filter((e) => e.face === 'front'))
      assert.ok(Math.abs(roofHeight(main.planes, p) - roofHeight(main.planes, q)) < 0.1, id)
  const row = {
    type: 'mansardRow' as const,
    depth: 7,
    homes: [['w172788330', 'LR', { edge: 3 }]] as [string, string, HomeChange][],
  }
  const [left, right] = planHomes([{ way, row }])
  assert.equal(left.roof, right.roof)
})

test('Windows in a gable stand below the slope and leave the wall round them closed', () => {
  for (const plan of pair('ownGable')) {
    const high = front(plan).filter((o) => o.low > plan.eaves - 1.5 && o.top > plan.eaves)
    assert.equal(high.length, 1, plan.id)
    const [{ x, w, top }] = high
    for (const u of [x - w / 2, x + w / 2]) assert.ok(roofHeight(plan.main.planes, [u, 0]) > top + 0.2)
  }
  const [plan] = pair('flushRow', { walls: { left: { gable: [[0.5, 0.8, 1]] } } })
  const end = plan.main.edges.find((e) => e.face === 'left')!
  assert.equal(openings(plan, plan.main, end).length, 1)
})

test('Railings stand only in front of upper windows which reach the floor', () => {
  const plain = (plan: HomePlan) => paint({ ...plan, options: { ...plan.options, juliet: undefined } }).n
  const [tall] = pair('slopedRow', { juliet: 'bars' })
  assert.ok(paint(tall).n > plain(tall) + 30)
  const low = pair('slopedRow', { juliet: 'bars', upperWindows: [[0.5, 1.2, 2]] })[0]
  assert.equal(paint(low).n, plain(low))
})

test('Panels leave the windows open and metal gets its seams', () => {
  const k = new Count()
  const hole = { kind: 'window', x: 2, w: 1, low: 1, top: 2, deep: 0.1, lights: 1 } as const
  cladding(k as unknown as Kit, [0, 4], [0, 3], 0.02, 'zinc:#5c4a41', [hole])
  for (const { at } of k.seen) assert.ok(!(Math.abs(at.x - 2) < 0.45 && at.y > 1.05 && at.y < 1.95))
  assert.ok(k.n > 25)
})

test('One slope rises to the side it names and a parapet stands above the roof', () => {
  for (const [mono, u, v] of [
    ['front', 3, 0],
    ['rear', 3, 7],
    ['left', 0, 3],
    ['right', 6, 3],
  ] as const) {
    const [plan, next] = pair('metalTop', { mono })
    const high = roofHeight(plan.main.planes, [u === 6 ? plan.wide : u, v])
    assert.ok(Math.abs(high - plan.ridge) < 0.25, mono + ' ' + high)
    assert.equal(plan.roof === next.roof, mono === 'front' || mono === 'rear')
  }
  const [cube] = pair('cubeTown')
  const top = Math.max(...paint(cube).seen.map((s) => s.at.y))
  assert.ok(top > cube.eaves + 0.4 && top < cube.eaves + 0.6)
})

test('Newer homes cost no more than the older ones', () => {
  const cost = (Object.keys(estateTypes) as (keyof typeof estateTypes)[]).map((type) => {
    const [plan] = pair(type)
    const near = paint(plan).n,
      far = paint({ ...plan, far: true }).n
    assert.ok(near < 2100 && far < 620, [type, near, far].join(' '))
    return [type, near, far].join(' ')
  })
  if (process.env.COST) console.log(cost.join('\n'))
})
