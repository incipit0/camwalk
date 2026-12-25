import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import models from '../../client/src/geo/regionalBlockViews.json'
import { foundationLevel } from '../../client/src/three/foundations'
import type { Kit } from '../../client/src/three/kit'
import {
  area,
  homeEdges,
  homePlans,
  planHomes,
  roofHeight,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import { alongEdge, joinedEdge, slopes, wallTop } from '../../client/src/three/regional/homeRoof'
import {
  homeTypes,
  type HomeChange,
  type HomeOptions,
  type HomeRow,
  type HomeType,
} from '../../client/src/three/regional/homeTypes'
import { footWidth, streets } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { openings, paintHome, suburbanHomes, threshold } from '../../client/src/three/regional/suburbanHome'
import { nearest, regionalFurniture, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const sites = new Map(region.buildings.map((b) => [b.id, b]))
const roads = new Map(region.roads.map((f) => [f.id, f]))
const listed = [...homePlans.values()].flat()

// Collect what a painter draws as plain triangles over the ground at the home.
class Faces {
  readonly scope = 'district'
  base = new T.Matrix4()
  points: number[] = []
  count = 0
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  tri(...corners: number[][]) {
    this.count++
    for (const p of corners.slice(0, 3))
      this.points.push(...new T.Vector3(p[0], p[1], p[2]).applyMatrix4(this.base).toArray())
  }
  solid(geometry: T.BufferGeometry, m: T.Matrix4) {
    const g = geometry.toNonIndexed().applyMatrix4(m.premultiply(this.base))
    this.count += g.attributes.position.count / 3
    this.points.push(...(g.attributes.position.array as unknown as number[]))
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, _: string, a = 0, b = 0, c = 0) {
    assert.ok(w > 0 && h > 0 && d > 0, [x, y, z, w, h, d].join(' '))
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(box, new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d)))
  }
  cyl(x: number, y: number, z: number, top: number, bottom: number, h: number, _: string, sides = 12) {
    this.solid(new T.CylinderGeometry(top, bottom, h, sides), new T.Matrix4().setPosition(x, y, z))
  }
  rod(x: number, y: number, z: number, u: number, v: number, w: number, r: number, _: string, sides = 8) {
    const line = new T.Vector3(u - x, v - y, w - z)
    const h = line.length()
    const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize())
    this.solid(
      new T.CylinderGeometry(r, r, h, sides),
      new T.Matrix4().compose(
        new T.Vector3((x + u) / 2, (y + v) / 2, (z + w) / 2),
        turn,
        new T.Vector3(1, 1, 1)
      )
    )
  }
  convexGround(points: Vec2[]) {
    this.count += points.length - 2
  }
}
const box = new T.BoxGeometry()
const paint = (plans: HomePlan[]) => {
  const k = new Faces()
  // The walk places each building on its own foundation.
  for (const p of plans) k.at(0, foundationLevel(p.site), 0, 0, () => paintHome(k as unknown as Kit, p))
  return k
}
// A ray can run right along the line between two faces.
const slack = 1e-5
/** First face along a ray and whether it looks back at the viewer. */
function look({ points: p }: Faces, from: T.Vector3, ray: T.Vector3) {
  let best = Infinity,
    front = false
  const { x: ox, y: oy, z: oz } = from,
    { x: dx, y: dy, z: dz } = ray
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i + 3] - p[i],
      ay = p[i + 4] - p[i + 1],
      az = p[i + 5] - p[i + 2]
    const bx = p[i + 6] - p[i],
      by = p[i + 7] - p[i + 1],
      bz = p[i + 8] - p[i + 2]
    const hx = dy * bz - dz * by,
      hy = dz * bx - dx * bz,
      hz = dx * by - dy * bx
    const det = ax * hx + ay * hy + az * hz
    if (Math.abs(det) < 1e-10) continue
    const sx = ox - p[i],
      sy = oy - p[i + 1],
      sz = oz - p[i + 2]
    const u = (sx * hx + sy * hy + sz * hz) / det
    if (u < -slack || u > 1 + slack) continue
    const qx = sy * az - sz * ay,
      qy = sz * ax - sx * az,
      qz = sx * ay - sy * ax
    const v = (dx * qx + dy * qy + dz * qz) / det
    if (v < -slack || u + v > 1 + slack) continue
    const t = (bx * qx + by * qy + bz * qz) / det
    if (t > 0 && t < best) [best, front] = [t, det > 0]
  }
  return { distance: best, front }
}
const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax) ? !odd : odd
  }, false)

// Real outlines for every type: a deep pair, a stepped pair, a pair with rear
// wings in the outline and the end of a terrace beside an unlisted home.
const langham = roads.get('w4196885')!,
  hobart = roads.get('w4196808')!
const plots: [way: typeof langham, homes: HomeRow['homes']][] = [
  [
    langham,
    [
      ['w172788330', 'L', { edge: 3 }],
      ['w172927395', 'R', { edge: 3 }],
    ],
  ],
  [
    langham,
    [
      ['w172788383', 'L', { edge: 5 }],
      ['w172927402', 'R', { edge: 3 }],
    ],
  ],
  [
    langham,
    [
      ['w172788378', 'R', { edge: 3 }],
      ['w172928902', 'L', { edge: 1 }],
    ],
  ],
  [
    hobart,
    [
      ['w172640756', 'R', { edge: 0 }],
      ['w430376518', 'L', { edge: 0 }],
      ['w430376520', 'R', { edge: 0 }],
    ],
  ],
]
const planned = new Map<string, HomePlan[][]>()
function groups(type: HomeType, change: HomeChange = {}) {
  const key = type + JSON.stringify(change)
  if (!planned.has(key))
    planned.set(
      key,
      plots.map(([way, homes]) => planHomes([{ way, row: { type, ...change, homes } }]))
    )
  return planned.get(key)!
}
const variants: [HomeType, HomeChange][] = [
  ...(Object.keys(homeTypes) as HomeType[]).map((type): [HomeType, HomeChange] => [type, {}]),
  ['baySemi', { roof: 'half', loft: ['light', 'dormer'] }],
  ['baySemi', { roof: 'gable', loft: ['box'], porch: 'glazed' }],
  ['paleSemi', { bay: { shape: 'bow', storeys: 2 }, porch: 'lean' }],
  ['postWarSemi', { ridges: 'across', roof: 'hip', upper: 'tile' }],
  ['tiledSemi', { bay: { top: 'parapet' }, porch: 'recess', loft: ['solar'] }],
]

// Look down on the roof and at the walls from every side. The first face on the
// way has to look back.
function closed(plans: HomePlan[], name: string, rays: number, grid: number) {
  const k = paint(plans.map((p) => ({ ...p, garden: undefined })))
  const tallest = Math.max(...plans.map((p) => p.datum + p.ridge))
  for (const p of plans) {
    for (const block of [p.main, ...p.wings]) {
      for (const { ring } of slopes(p, block)) assert.ok(area(ring) > 0, name)
      const us = block.ring.map((q) => q[0]),
        vs = block.ring.map((q) => q[1])
      for (let i = 0; i < grid * grid; i++) {
        const at: Vec2 = [
          Math.min(...us) + (((i % grid) + 0.37) / grid) * (Math.max(...us) - Math.min(...us)),
          Math.min(...vs) + ((Math.floor(i / grid) + 0.53) / grid) * (Math.max(...vs) - Math.min(...vs)),
        ]
        if (!inside(at, block.ring)) continue
        const [x, z] = toWorld(p.frame, at)
        const hit = look(k, new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0))
        const about = [name, p.id, 'at', at, 'top', 40 - hit.distance].join(' ')
        assert.ok(hit.front, about + ': the roof is open or inside out')
        assert.ok(40 - hit.distance > roofHeight(block.planes, at) + p.datum - 0.02, about + ': the roof sags')
        assert.ok(40 - hit.distance < tallest + 2.6, about + ': something floats')
      }
    }
    for (let i = 0; i < rays; i++) {
      const angle = ((i + 0.31) / rays) * 2 * Math.PI
      const aim: Vec2 = [p.wide * (0.3 + (i % 3) * 0.2), p.depth * (0.35 + (i % 4) * 0.1)]
      if (!inside(aim, p.main.ring)) continue
      const [x, z] = toWorld(p.frame, aim)
      const loft = roofHeight(p.main.planes, aim) - 0.25
      for (const y of [0.12 * p.eaves, 0.45 * p.eaves, 0.83 * p.eaves, loft]) {
        const ray = new T.Vector3(Math.cos(angle), 0, Math.sin(angle))
        const hit = look(k, new T.Vector3(x, p.datum + y, z).addScaledVector(ray, -90), ray)
        const about = [name, p.id, 'from', angle, 'at height', y].join(' ')
        assert.ok(hit.front && hit.distance < 90, about + ': the wall is open or inside out')
      }
    }
  }
}

test('Every type keeps a closed roof and closed walls over real outlines', () => {
  for (const [type, change] of variants)
    for (const plans of groups(type, change)) closed(plans, type + ' ' + JSON.stringify(change), 16, 5)
})

test('The listed homes keep closed roofs and walls', () => {
  const left = new Set(listed)
  for (const first of left) {
    const row = [first]
    left.delete(first)
    for (const p of row)
      for (const next of [...p.joined, ...homePlans.get(p.site.id)!])
        if (typeof next !== 'boolean' && left.delete(next)) row.push(next)
    closed(row, first.type, 6, 3)
  }
})

test('Homes under one roof meet at the party wall', () => {
  let pairs = 0
  const all = [...listed, ...variants.flatMap(([type, change]) => groups(type, change).flat())]
  for (const p of all) {
    const next = p.joined[1]
    if (typeof next === 'boolean') continue
    assert.equal(next.joined[0], p, p.id)
    if (next.roof !== p.roof) continue
    pairs++
    for (let v = 0.2; v < p.depth; v += 0.4) {
      const [x, z] = toWorld(p.frame, [p.wide, v])
      const { x: ox, z: oz, dx, dz } = next.frame
      const there: Vec2 = [(x - ox) * dx + (z - oz) * dz, (x - ox) * dz - (z - oz) * dx]
      const a = roofHeight(p.main.planes, [p.wide, v]),
        b = roofHeight(next.main.planes, there)
      assert.ok(Math.abs(a - b) < 0.02, p.id + ' and ' + next.id + ' part at ' + v)
    }
  }
  assert.ok(pairs > 80)
})

test('Doors and windows stay inside their walls and each home opens at the ground', () => {
  const all = [...listed, ...variants.flatMap(([type, change]) => groups(type, change).flat())]
  for (const p of all) {
    let doors = 0
    for (const block of [p.main, ...p.wings])
      for (const edge of block.edges) {
        const long = Math.hypot(edge.q[0] - edge.p[0], edge.q[1] - edge.p[1])
        const holes = openings(p, block, edge)
        if (joinedEdge(edge)) assert.equal(holes.length, 0, p.id)
        const roof = Math.min(...wallTop(block.planes, edge).map((t) => t[1]))
        holes.forEach((o, i) => {
          const about = [p.id, p.type, edge.face, o.kind, o.x].join(' ')
          assert.ok(o.x - o.w / 2 > 0.05 && o.x + o.w / 2 < long - 0.05, about + ' crosses a corner')
          assert.ok(o.top < roof - 0.05 && o.top - o.low > 0.29, about + ' reaches the roof')
          for (const c of edge.covers)
            if (c.top > o.low)
              assert.ok(
                Math.min(c.to, o.x + o.w / 2) - Math.max(c.from, o.x - o.w / 2) < 0.04,
                about + ' is behind another wall'
              )
          for (const other of holes.slice(i + 1))
            assert.ok(
              Math.abs(o.x - other.x) > (o.w + other.w) / 2 || o.top < other.low || other.top < o.low,
              about + ' overlaps another opening'
            )
        })
        if (block === p.main && edge.face === 'front')
          doors += holes.filter(
            (o) => o.kind !== 'window' && o.style !== 'plank' && (o.style as string) !== 'garage'
          ).length
      }
    if (!p.main.edges.some((e) => e.covers.some((c) => !c.joined && c.top > 4) && e.face === 'front'))
      assert.equal(doors, 1, p.id + ' ' + p.type + ' front doors')
    const [x, z] = toWorld(p.frame, [p.door, -0.3])
    const step = threshold(p) + p.datum - walkHeight(x, z)
    assert.ok(step > 0.02 && step < 0.24, p.id + ' doorstep ' + step)
  }
})

test('Garden pieces are solid for walkers and leave paths, doors, drives and mapped ways open', () => {
  const pieces = new Map(homeEdges.map((f) => [f.id, f]))
  assert.equal(pieces.size, homeEdges.length)
  for (const f of homeEdges) assert.ok(regionalFurniture.includes(f), f.id)
  const ways = [...region.roads, ...city.roads].filter((f) => f.tags.tunnel !== 'yes')
  const spans = ways.flatMap((f) => f.points.slice(1).map((b, i) => ({ f, a: f.points[i], b })))
  for (const p of listed) {
    if (p.far) assert.equal(p.garden, undefined, p.id)
    const { garden } = p
    if (!garden) continue
    const near = spans.filter(({ a, b }) => nearest(p.frame.x, p.frame.z, a, b) < 45 ** 2)
    garden.items.forEach((item, i) => {
      const solid = pieces.get([p.id, item.kind, i].join('-'))
      assert.ok(solid, p.id + ' draws a piece which walkers pass through')
      const [a, b] = [toWorld(p.frame, item.a), toWorld(p.frame, item.b)]
      const long = Math.hypot(a[0] - b[0], a[1] - b[1])
      assert.ok(Math.abs(Math.abs(area(solid.points)) - long * item.thick) < 1e-6, solid.id)
      for (let d = 0.1; d < long; d += 0.4) {
        const at: Vec2 = [a[0] + ((b[0] - a[0]) * d) / long, a[1] + ((b[1] - a[1]) * d) / long]
        assert.ok(inside(at, solid.points), solid.id)
        assert.ok(!streetClear(...at, 0.2), solid.id)
        for (const { f, a, b } of near) {
          const foot = streets.has(f.tags.highway) && f.id === p.options.road ? footWidth(f) : 0
          assert.ok(
            nearest(...at, a, b) > (roadWidth(f) / 2 + foot + item.thick / 2) ** 2,
            solid.id + ' stands in ' + f.id
          )
        }
        // A piece never stands on the way in to this home or the next one.
        for (const other of listed) {
          const { x, z, dx, dz } = other.frame
          if (!other.garden || Math.hypot(x - at[0], z - at[1]) > 25) continue
          const local: Vec2 = [(at[0] - x) * dx + (at[1] - z) * dz, (at[0] - x) * dz - (at[1] - z) * dx]
          if (item.kind === 'screen') continue
          for (const ring of other.garden.paving)
            assert.ok(!inside(local, ring), solid.id + ' blocks ' + other.id)
        }
      }
    })
    // Walk from the footway to the doorstep.
    const out = Math.max(...garden.paving.map((r) => -Math.min(...r.map((q) => q[1]))))
    for (let v = p.options.porch === 'glazed' ? 1.85 : 0.6; v < out + 0.3; v += 0.25)
      assert.ok(streetClear(...toWorld(p.frame, [p.door, -v]), 0.4), p.id + ' path to the door at ' + v)
  }
})

test('Homes keep to their share of triangles, less in the distance', () => {
  for (const [type, change] of variants)
    for (const p of groups(type, change).flat()) {
      const near = paint([p]).count
      assert.ok(near < 2700, [p.id, type, near].join(' '))
      const far = paint([{ ...p, far: true, garden: undefined }]).count
      assert.ok(far <= 700, [p.id, type, 'far', far].join(' '))
    }
  const near = listed.filter((p) => !p.far).map((p) => paint([p]).count)
  assert.ok(near.reduce((s, n) => s + n, 0) / near.length < 2500)
})

test('Only the listed buildings change', () => {
  const owners = new Set(models.map((m) => m.id))
  for (const [id, { terraces, parade, joinery, homes }] of studies) {
    const other = [
      ...(terraces?.rows.flatMap((r) => r.ids) ?? []),
      ...(parade?.map(([shop]) => shop) ?? []),
      ...(joinery ?? []),
    ]
    for (const site of [
      ...other,
      ...(homes?.flatMap((row: HomeRow) => row.homes.map(([home]) => home)) ?? []),
    ]) {
      assert.ok(!owners.has(site), id + ' lists ' + site + ' twice')
      owners.add(site)
    }
    for (const row of homes ?? [])
      for (const [home, doors = 'L', change] of row.homes) {
        const plans = homePlans.get(home)
        assert.ok(sites.has(home) && plans, id + ' lacks ' + home)
        assert.match(doors, /^[LRC]+$/, home)
        assert.equal(plans.length, doors.length, home)
        const road = (change as HomeOptions | undefined)?.road ?? row.road
        assert.ok(!road || roads.has(road), home)
        assert.ok(
          plans.every((p) => p.wide > 2.4 && p.depth > 2 && p.eaves <= p.ridge),
          home
        )
      }
  }
  const silent = new Proxy({}, { get: (_, key) => assert.fail('Unlisted building uses ' + String(key)) })
  for (const b of region.buildings)
    if (!homePlans.has(b.id)) assert.equal(suburbanHomes(silent as Kit, b), false, b.id)
  for (const f of homeEdges) assert.ok(homePlans.has(f.id.split('-')[0]), f.id)
})
