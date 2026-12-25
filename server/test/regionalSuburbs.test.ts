import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import * as T from 'three'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import models from '../../client/src/geo/regionalBlockViews.json'
import { foundationLevel } from '../../client/src/three/foundations'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import {
  area,
  endBays,
  frontBays,
  homeEdges,
  homePlans,
  homeSolids,
  jamb,
  mixed,
  planHomes,
  porchBox,
  quoin,
  roofHeight,
  toLocal,
  toWorld,
  type Edge,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import {
  bayRoof,
  joinedEdge,
  paintLoft,
  ridgeLine,
  slopes,
  wallTop,
} from '../../client/src/three/regional/homeRoof'
import {
  homeTypes,
  resolve,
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
  constructor(readonly scope: 'district' | 'building' = 'district') {}
  base = new T.Matrix4()
  points: number[] = []
  count = 0
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  tint(tint: string) {
    assert.match(tint, /^([\w-]+:)?#[0-9a-f]{6}$/i)
  }
  tri(a: number[], b: number[], c: number[], tint: string, uv: number[][] = [], shade: number[] = []) {
    this.count++
    this.tint(tint)
    assert.ok(
      uv.flat().every(Number.isFinite) && shade.every((n) => n >= 0),
      'a face has a broken scan or shade'
    )
    // The export with material colours has nowhere to store a gradient.
    if (this.scope === 'building') assert.ok(new Set(shade).size < 2, 'a face changes colour')
    for (const p of [a, b, c])
      this.points.push(...new T.Vector3(p[0], p[1], p[2]).applyMatrix4(this.base).toArray())
  }
  solid(geometry: T.BufferGeometry, m: T.Matrix4) {
    const g = geometry.toNonIndexed().applyMatrix4(m.premultiply(this.base))
    this.count += g.attributes.position.count / 3
    this.points.push(...(g.attributes.position.array as unknown as number[]))
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, a = 0, b = 0, c = 0) {
    this.tint(tint)
    assert.ok(w > 0 && h > 0 && d > 0, [x, y, z, w, h, d].join(' '))
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(box, new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d)))
  }
  cyl(x: number, y: number, z: number, top: number, bottom: number, h: number, tint: string, sides = 12) {
    this.tint(tint)
    this.solid(new T.CylinderGeometry(top, bottom, h, sides), new T.Matrix4().setPosition(x, y, z))
  }
  sign(_x: number, _y: number, _z: number, w: number, h: number, text: string, back: string, ink: string) {
    this.tint(back)
    this.tint(ink)
    assert.ok(w > 0 && h > 0 && text, 'a name board is empty')
    this.count += 2
  }
  rod(x: number, y: number, z: number, u: number, v: number, w: number, r: number, tint: string, sides = 8) {
    this.tint(tint)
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
  convexGround(points: Vec2[], _: number, tint: string) {
    this.tint(tint)
    this.count += points.length - 2
  }
}
const box = new T.BoxGeometry()
const paint = (plans: HomePlan[], scope?: Faces['scope']) => {
  const k = new Faces(scope)
  // The walk places each building on its own foundation.
  for (const p of plans) k.at(0, foundationLevel(p.site), 0, 0, () => paintHome(k as unknown as Kit, p))
  assert.ok(k.points.every(Number.isFinite), plans[0].id + ' has a point nowhere')
  return k
}
const corners = ({ points: p }: Faces) =>
  Array.from({ length: p.length / 3 }, (_, i): Point => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
type Point = [x: number, y: number, z: number]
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
// wings in the outline, the end of a terrace beside an unlisted home and a pair
// with a corner cut out.
const langham = roads.get('w4196885')!,
  hobart = roads.get('w4196808')!,
  vinery = roads.get('w775132614')!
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
  // The right one stands back at its outer corner.
  [
    vinery,
    [
      ['w430376565', 'L', { edge: 0 }],
      ['w134016450', 'R', { edge: 2 }],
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
const long = ({ p, q }: Pick<Edge, 'p' | 'q'>) => Math.hypot(q[0] - p[0], q[1] - p[1])
const variants: [HomeType, HomeChange][] = [
  ...(Object.keys(homeTypes) as HomeType[]).map((type): [HomeType, HomeChange] => [type, {}]),
  ['baySemi', { roof: 'half', loft: ['light', 'dormer'] }],
  ['baySemi', { roof: 'gable', loft: ['box'], porch: 'glazed' }],
  ['paleSemi', { bay: { shape: 'bow', storeys: 2 }, porch: 'lean' }],
  ['postWarSemi', { ridges: 'across', roof: 'hip', upper: 'tile', cover: 'concrete', crest: undefined }],
  ['tiledSemi', { bay: { top: 'parapet' }, porch: 'recess', loft: ['solar'] }],
  [
    'gaultBay',
    { bay: { top: 'battlement', storeys: 2 }, porch: 'round', dentil: 'brick', bandAt: [3], band: 'brick' },
  ],
  [
    'detached',
    { door: 2.8, bay: { wide: 1.2, twin: true, at: 0.85 }, walls: { left: { bay: { wide: 1.8 } } }, crown: 2 },
  ],
  ['councilPlain', { passage: [0.85, 1.1, 'arch'], lower: [[0.5, 1.2, 2]], heads: [2.2, 4.8] }],
  ['gaultBay', { bay: { pier: 0.2 }, divider: 'wall', jambs: 'brick' }],
  [
    'renderedRow',
    { bay: { top: 'roof' }, heads: [2.35, 4.35], tall: [1.5, 1.25], quoins: 'render', quoinsAt: 'left' },
  ],
  [
    'gaultBay',
    {
      bay: { top: 'parapet', roundels: true },
      porch: 'round',
      keystone: true,
      pipes: 'corner',
      garden: 'ranch',
      divider: 'wall',
      gardenWall: 'gault',
    },
  ],
  ['infill', { add: [{ at: [1.9, 3.5, -2, 0.2], wing: { eaves: 2.6, garage: true } }], porch: 'none' }],
  [
    'infill',
    {
      porch: 'cheeks',
      plinth: 'render:#3a3d43',
      loft: ['lights'],
      garden: 'beds',
      add: [
        { at: [0.4, 3.6, -6, -3], wing: { eaves: 2.4, ridge: 3.4, roof: 'cross', open: 2.1, posts: true } },
      ],
    },
  ],
  ['gaultBay', { band: 'brick', bandAt: [0.45, 3, 5.6, 6.6], bandHigh: 0.075, stackIn: 0.2, stackHigh: 1.4 }],
  [
    'lowSemi',
    { rear: { eaves: 5.1, walls: { rear: { lower: [[0.5, 1.9]], upper: [[0.5, 1.2, 2]] } } }, screen: true },
  ],
]

/** Listed homes and every type on the test outlines. */
const all = () => [...listed, ...variants.flatMap(([type, change]) => groups(type, change).flat())]
const bare = (p: HomePlan): HomePlan => ({ ...p, garden: undefined })
// Look down on the roof and at the walls from every side. The first face on the
// way has to look back.
function closed(plans: HomePlan[], name: string, rays: number, grid: number, scope?: Faces['scope']) {
  const k = paint(plans.map(bare), scope)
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
        // A ray can graze a round ridge tile, but not twice.
        const shut = [0, 0.03].some((more) => {
          const hit = look(k, new T.Vector3(x, p.datum + y + more, z).addScaledVector(ray, -90), ray)
          return hit.front && hit.distance < 90
        })
        // Daylight shows through an open passage.
        const through = p.options.passage && y < 2.5
        const about = [name, p.id, 'from', angle, 'at height', y].join(' ')
        assert.ok(shut || through, about + ': the wall is open or inside out')
      }
    }
  }
}

test('Every type keeps a closed roof and closed walls over real outlines', () => {
  for (const [type, change] of variants)
    for (const plans of groups(type, change)) closed(plans, type + ' ' + JSON.stringify(change), 16, 5)
})

test('A home drawn on its own for the export is closed at its party walls too', () => {
  for (const [type, change] of variants)
    for (const p of groups(type, change).slice(0, 2).flat())
      closed([p], 'alone ' + type + ' ' + JSON.stringify(change), 12, 4, 'building')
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
  for (const p of all()) {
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

test('Joined homes with the same eaves and ridge stand under one roof', () => {
  for (const p of listed) {
    const next = p.joined[1]
    if (typeof next === 'boolean' || next.roof === p.roof || next.type !== p.type) continue
    if (Math.abs(next.eaves - p.eaves) > 0.02 || Math.abs(next.ridge - p.ridge) > 0.02) continue
    const [, back] = toLocal(p.frame, [next.frame.x, next.frame.z])
    if (Math.abs(back) > 0.38 || Math.abs(next.datum - p.datum) > 0.4) continue
    const named = [p, next].some(({ options: o }) => o.ridges === 'each' || o.ridgeAt || o.crown || o.rearEaves)
    assert.ok(
      named,
      [p.id, 'and', next.id, 'part at the ridge. Name one `depth` for both:', p.depth, next.depth].join(' ')
    )
  }
})

test('The main roof meets its walls at the eaves and hips every free end which asks for one', () => {
  let hips = 0
  for (const p of all()) {
    const { roof = 'gable', ridges, rearEaves } = p.options
    if (rearEaves === undefined)
      for (const at of p.main.ring)
        assert.ok(
          roofHeight(p.main.planes, at) > p.eaves - 0.35,
          [p.id, p.type, at, 'lies under low eaves'].join(' ')
        )
    if (ridges !== 'along' || p.ridge - p.eaves < 0.5) continue
    for (const end of [0, 1] as const) {
      if (p.joined[end]) continue
      const wall = p.main.edges
        .filter((e) => e.face === (end ? 'right' : 'left'))
        .sort((a, b) => long(b) - long(a))[0]
      if (!wall || long(wall) < p.depth * 0.7) continue
      const top = Math.max(...wallTop(p.main.planes, wall).map((t) => t[1]))
      const wish = Array.isArray(roof) ? roof[end] : roof
      const about = [p.id, p.type, 'has a', wish, 'with its wall up to', top - p.eaves].join(' ')
      if (wish === 'hip') {
        hips++
        assert.ok(top < p.eaves + 0.4, about)
      } else assert.ok(top > p.eaves + (p.ridge - p.eaves) * (wish === 'half' ? 0.4 : 0.85), about)
    }
  }
  assert.ok(hips > 100)
  // The ground beside the last test pair stands back and gets a low roof of its own.
  const [, corner] = groups('baySemi').at(-1)!
  assert.ok(corner.wings.some((w) => w.place === 'left' && w.wing!.eaves < 3))
  assert.ok(Math.min(...corner.main.ring.map(([u]) => u)) > -0.3)
})

test('Doors and windows stay inside their walls and each home opens at the ground', () => {
  for (const p of all()) {
    let doors = 0,
      ahead = 0
    for (const block of [p.main, ...p.wings])
      for (const edge of block.edges) {
        const w = long(edge)
        const holes = openings(p, block, edge)
        if (joinedEdge(edge)) assert.equal(holes.length, 0, p.id)
        const roof = Math.min(...wallTop(block.planes, edge).map((t) => t[1]))
        holes.forEach((o, i) => {
          const about = [p.id, p.type, edge.face, o.kind, o.x].join(' ')
          // A passage runs along the party wall.
          const beside = o.kind === 'passage' ? jamb - 0.001 : 0.05
          assert.ok(o.x - o.w / 2 > beside && o.x + o.w / 2 < w - beside, about + ' crosses a corner')
          assert.ok(o.top < roof - 0.05 && o.top - o.low > 0.29, about + ' reaches the roof')
          for (const c of edge.covers)
            if (c.top > o.low && (c.low ?? 0) < o.top)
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
        const entrances = holes.filter(
          (o) => o.kind !== 'window' && o.style !== 'plank' && (o.style as string) !== 'garage'
        ).length
        if (block === p.main && edge.face === 'front') doors += entrances
        // The way in can lie in a porch of brick.
        if (block.place === 'front') ahead += entrances
      }
    if (!p.main.edges.some((e) => e.covers.some((c) => !c.joined && c.top > 4) && e.face === 'front'))
      assert.equal(
        p.options.doorStyle === 'none' ? doors : doors || ahead,
        (p.options.doorStyle === 'none' ? 0 : 1) + (p.options.passage ? 1 : 0),
        p.id + ' ' + p.type + ' front doors. A bay, a wing or another opening can hide one'
      )
    const [x, z] = toWorld(p.frame, [p.door, -0.3])
    const step = threshold(p) + p.datum - walkHeight(x, z)
    assert.ok(step > 0.02 && step < 0.24, p.id + ' doorstep ' + step)
  }
})

test('Doors stand at their end, clear of the corner bricks, with their windows and bays drawn in place', () => {
  const letters = new Map(
    [...studies.values()].flatMap(({ homes }) =>
      (homes ?? []).flatMap((row) => row.homes.map(([id, doors = 'L']) => [id, doors] as const))
    )
  )
  for (const p of listed) {
    const letter = letters.get(p.site.id)![Number(p.id.split('-')[1] ?? 0)]
    if (letter === 'C' || p.options.door !== undefined) continue
    assert.equal(p.door < p.wide / 2, letter === 'L', p.id + ' has its door at the wrong end')
  }
  for (const p of all()) {
    if (p.far) continue
    const k = paint([bare(p)])
    // Straight at a point of a wall from a little way off.
    const sight = (edge: Edge, along: number, y: number, off: number) => {
      const w = long(edge)
      const [du, dv] = [(edge.q[0] - edge.p[0]) / w, (edge.q[1] - edge.p[1]) / w]
      const at = (out: number): Vec2 => [edge.p[0] + du * along + dv * out, edge.p[1] + dv * along - du * out]
      const [a, b] = [toWorld(p.frame, at(off)), toWorld(p.frame, at(0))]
      const ray = new T.Vector3(b[0] - a[0], 0, b[1] - a[1]).normalize()
      const hit = look(k, new T.Vector3(a[0], p.datum + y, a[1]), ray)
      return { ...hit, out: off - hit.distance }
    }
    for (const block of [p.main, ...p.wings])
      for (const edge of block.edges)
        for (const o of openings(p, block, edge)) {
          const about = [p.id, p.type, edge.face, o.kind, o.x].join(' ')
          if (block === p.main && edge.face === 'front' && p.options.quoins && o.kind === 'window')
            for (const [end, room] of [o.x - o.w / 2 + edge.p[0], p.wide - o.x - o.w / 2 - edge.p[0]].entries())
              assert.ok(p.joined[end] || room > quoin.wide, about + ' cuts the corner bricks')
          if (o.kind === 'passage') continue
          const { front, out } = sight(edge, o.x + 0.07, (o.low + o.top) / 2 + 0.09, 0.3)
          assert.ok(front && out < 0.1 && out > -o.deep - 0.1, about + ' is not in its opening: ' + out)
        }
    const front: Edge = { p: [0, 0], q: [p.wide, 0], face: 'front', covers: [] }
    const bays = [...frontBays(p).map((bay) => ({ edge: front, bay })), ...endBays(p)]
    for (const { edge, bay } of bays) {
      // From near the ground up to a small gable over it.
      const heights = [0.35, 0.8, 1.6]
      if (bay.storeys === 2) heights.push(4.2)
      if (bay.top === 'gable' && bay.storeys === 2) heights.push(p.eaves + 0.4)
      for (const y of heights) {
        const { front, out } = sight(edge, bay.centre + 0.05, y, bay.out + 0.8)
        const about = [p.id, p.type, edge.face, 'bay at height', y].join(' ')
        assert.ok(front && Math.abs(out - bay.out) < 0.16, about + ' stands out by ' + out)
      }
    }
  }
})

test('Chimneys, roof lights and panels sit on the roof', () => {
  let stacks = 0
  for (const p of all()) {
    const { stack = 'none', loft = [] } = p.options
    const row = [p, ...p.joined.filter((n) => typeof n !== 'boolean')]
    if (stack !== 'none') {
      const far = p.side > 0 ? 0 : 1
      const ends = { none: [], middle: [0.5], far: [far], door: [1 - far], both: [0, 1] }[stack]
      const k = paint(row.map(bare))
      for (const end of ends) {
        stacks++
        const own = p.options.stackIn ?? 0.32
        const inset = end === 0.5 || p.joined[end] ? 0 : end ? -own : own
        const [x, z] = toWorld(p.frame, [p.wide * end + inset, ridgeLine(p)])
        const hit = look(k, new T.Vector3(x, 60, z), new T.Vector3(0, -1, 0))
        assert.ok(60 - hit.distance > p.datum + p.ridge + 0.6, p.id + ' ' + p.type + ' lacks its chimney')
      }
    }
    for (const thing of ['light', 'solar'] as const) {
      if (!loft.includes(thing)) continue
      const k = new Faces()
      paintLoft(k as unknown as Kit, { ...p, options: { ...p.options, loft: [thing] } })
      for (const [u, y, z] of corners(k)) {
        assert.ok(u > 0 && u < p.wide, p.id + ' ' + thing + ' overhangs the next roof')
        const off = y - roofHeight(p.main.planes, [u, -z])
        assert.ok(off > -0.2 && off < 0.3, [p.id, p.type, thing, 'floats', off].join(' '))
      }
    }
  }
  assert.ok(stacks > 100)
})

test('Everything a walker can touch outside the outline is solid, and nothing invisible is', () => {
  for (const p of all()) {
    if (p.far) continue
    const solids = homeSolids(p)
    const [bays, ends] = [frontBays(p), endBays(p)].map((list) => list.length)
    assert.equal(new Set(solids.map((f) => f.id)).size, solids.length, p.id)
    const parts = solids.filter((f) => /-(bay|porch|wing)/.test(f.id)).length
    // Walkers pass below a bridge or a canopy.
    const added = (p.options.add ?? []).filter(
      ({ wing }) => typeof wing === 'number' || !('open' in wing && wing.open)
    ).length
    assert.equal(parts, bays + ends + added + (p.options.porch === 'glazed' ? 1 : 0), p.id + ' solids')
    // Drawn on its own, so that the garden keeps to a level. Heights count from the ground
    // of this home, because a long row on a slope has one datum for all its roofs.
    const level = foundationLevel(p.site)
    const drawn = [
      ...corners(paint([bare(p)])).map(([x, y, z]): Point => [x, y - level, z]),
      ...(p.garden
        ? corners(
            ((k) => (
              k.at(p.frame.x, 0, p.frame.z, Math.atan2(-p.frame.dz, p.frame.dx), () =>
                paintGarden(k as unknown as Kit, p)
              ),
              k
            ))(new Faces())
          )
        : []),
    ]
    const near = (at: Vec2, ring: Vec2[], by: number) =>
      inside(at, ring) || ring.some((a, i) => nearest(...at, a, ring[(i + 1) % ring.length]) < by ** 2)
    for (const [x, y, z] of drawn.filter(([, y]) => y > 0.35 && y < 1.5))
      assert.ok(
        [p.site, ...solids].some((f) => near([x, z], f.points, 0.16)),
        [p.id, p.type, 'draws something at', toLocal(p.frame, [x, z]), y, 'which walkers pass through'].join(
          ' '
        )
      )
    for (const f of solids)
      for (const [i, corner] of f.points.entries())
        assert.ok(
          f.id.includes('-main') || drawn.some(([x, , z]) => Math.hypot(x - corner[0], z - corner[1]) < 0.35),
          f.id + ' corner ' + i + ' has nothing drawn at it'
        )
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
      const run = Math.hypot(a[0] - b[0], a[1] - b[1])
      assert.ok(Math.abs(Math.abs(area(solid.points)) - run * item.thick) < 1e-6, solid.id)
      for (let d = 0.1; d < run - 1e-6; d += 0.4) {
        const at: Vec2 = [a[0] + ((b[0] - a[0]) * d) / run, a[1] + ((b[1] - a[1]) * d) / run]
        assert.ok(inside(at, solid.points), solid.id)
        assert.ok(!streetClear(...at, 0.2), solid.id)
        for (const { f, a, b } of near) {
          const own = f === p.way
          const foot = streets.has(f.tags.highway) && own ? footWidth(f) : 0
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
    if (p.options.doorStyle === 'none') continue
    // Walk from the footway to the doorstep. A glazed porch can stand right on the pavement.
    const paved = p.options.garden === 'paved'
    const doorstep: Vec2 = [p.door, -(p.options.porch === 'glazed' && !paved ? porchBox.out + 0.1 : 0.4)]
    assert.ok(
      garden.paving.some((ring) => inside(doorstep, ring)),
      p.id + ' has no path to its door'
    )
    const out = Math.max(...garden.paving.map((r) => -Math.min(...r.map((q) => q[1]))))
    // The mapped outline of a home which really stands back is solid as well.
    const first = (p.options.setBack ?? 0) + (p.options.porch === 'glazed' ? 1.85 : 0.6)
    for (let v = first, u = p.door; v < out + 0.3; v += 0.25) {
      // Behind a garage of its own the path turns off the drive.
      const lane = garden.gates[0]
      if (p.options.drive === 'garage' && !garden.paving.some((ring) => inside([u, -v], ring)))
        u = (lane[0] + lane[1]) / 2
      const at = toWorld(p.frame, [u, -v])
      // Nothing counts as clear beyond the edge of the walk. There the garden itself still leaves the path open.
      const open = withinCity(...at)
        ? streetClear(...at, 0.4)
        : homeSolids(p).every(({ points }) => !inside(at, points))
      assert.ok(open, p.id + ' path to the door at ' + v)
    }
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
  const near = listed.filter((p) => !p.far).map((p) => ({ p, count: paint([p]).count }))
  // A block of flats counts as several homes.
  for (const { p, count } of near)
    assert.ok(count < 2700 * Math.max(1, p.wide / 8), [p.id, p.type, count].join(' '))
  assert.ok(near.reduce((s, n) => s + n.count, 0) / near.length < 2500)
})

test('Every garden of a mix turns up and the homes of a street differ', () => {
  for (const [name, type] of Object.entries(homeTypes) as [HomeType, HomeOptions][]) {
    if (!type.mix) continue
    const seen = new Set(region.buildings.slice(0, 600).map((b) => (mixed(b.id) >>> 2) % type.mix!.length))
    assert.equal(seen.size, type.mix.length, name)
  }
  const row = homes(['w172640756', 'w430376518', 'w430376520', 'w430376526', 'w430376531', 'w430376536'], {
    edge: 0,
  })
  assert.ok(new Set(row.map((p) => p.options.garden)).size > 1)
})

/** Homes of one council row on the test street. */
function homes(ids: string[], change: HomeChange = {}, doors = 'L', way = hobart) {
  return planHomes([{ way, row: { type: 'councilRow', ...change, homes: ids.map((id) => [id, doors]) } }])
}
test('A home faces the road it names', () => {
  const site = sites.get('w172640756')!
  const reach = (p: HomePlan, id: string) => {
    const ahead = [0, -4].map((v) => {
      const at = toWorld(p.frame, [p.wide / 2, v])
      const { points } = roads.get(id)!
      return Math.min(...points.slice(1).map((b, i) => nearest(...at, points[i], b)))
    })
    return ahead[1] < ahead[0]
  }
  // Without an edge the plan takes the wall towards the road, also a named one.
  const [here] = homes([site.id])
  assert.ok(reach(here, hobart.id))
  const other = region.roads.find(
    (f) =>
      f.id !== hobart.id &&
      f.tags.highway === 'residential' &&
      f.points.some(([x, z]) => Math.hypot(x - site.points[0][0], z - site.points[0][1]) < 60)
  )!
  const [there] = homes([site.id], { road: other.id })
  assert.ok(reach(there, other.id), 'faces away from ' + other.id)
})

test('The gable of a front part carries timber above its eaves', () => {
  const tint = '#123456'
  const wing = { eaves: 5.1, ridge: 7, roof: 'gable', walls: { front: {} } } as const
  const [plain, framed] = ([undefined, tint] as const).map((timber) => {
    const [p] = homes(['w172640756'], { bay: false, add: [{ at: [1, 5, -0.5, 0], wing: { ...wing, timber } }] })
    const k = new Faces()
    const studs: Vec2[] = []
    const { tri } = k
    k.tri = (a, b, c, colour, ...rest) => {
      if (colour === tint)
        for (const corner of [a, b, c]) {
          const [x, y, z] = new T.Vector3(...(corner as Point)).applyMatrix4(k.base)
          const [u, v] = toLocal(p.frame, [x, z])
          assert.ok(Math.abs(v + 0.5) < 0.05, 'a timber stands off its wall')
          studs.push([u, y])
        }
      tri.call(k, a, b, c, colour, ...rest)
    }
    paintHome(k as unknown as Kit, p)
    // The home stands on its datum here.
    return { studs: studs.map(([u, y]): Vec2 => [u, y - p.datum + foundationLevel(p.site)]), count: k.count }
  })
  assert.equal(plain.studs.length, 0)
  assert.ok(framed.count > plain.count + 10)
  for (const [u, y] of framed.studs) {
    assert.ok(u > 0.99 && u < 5.01 && y > 4.95, 'timber at ' + u + ', ' + y)
    assert.ok(y < 7 - Math.abs(u - 3) * 0.95 + 0.12, 'timber over the roof at ' + u + ', ' + y)
  }
})

test('The ceiling over an open part keeps to a stepped outline', () => {
  // The fronts of these bungalows step forward beside their doors.
  const front = { eaves: 2.6, ridge: 4.05, roof: 'lean', open: 2.1 } as const
  const change: HomeChange = { edge: [29, 13], depth: 5.3, porch: 'none', front }
  const row: HomeRow = { type: 'lowBungalow', ...change, homes: [['w174291176', 'LLLL']] }
  let bent = 0
  for (const p of planHomes([{ way: roads.get('w27733871')!, row }])) {
    const rings = p.wings.filter((w) => w.wing?.open).map((w) => w.ring)
    if (rings.some((r) => r.length > 4)) bent++
    const k = new Faces()
    let covered = 0
    const { tri } = k
    k.tri = (a, b, c, ...rest) => {
      const ceiling = [a, b, c].map(([x, , z]): Vec2 => [x, -z])
      if (k.base.elements[13] === p.datum - foundationLevel(p.site) && [a, b, c].every((q) => q[1] === 2.1)) {
        covered += Math.abs(area(ceiling))
        const middle = [0, 1].map((i) => (ceiling[0][i] + ceiling[1][i] + ceiling[2][i]) / 3) as Vec2
        assert.ok(
          rings.some((r) => inside(middle, r)),
          p.id + ' has a ceiling outside its walls'
        )
      }
      tri.call(k, a, b, c, ...rest)
    }
    paintHome(k as unknown as Kit, p)
    const under = rings.reduce((sum, r) => sum + area(r), 0)
    assert.ok(Math.abs(covered - under) < 0.01, [p.id, covered, 'of', under].join(' '))
  }
  assert.ok(bent > 1)
})

test('Mistakes in a street file name the building', () => {
  const wrong: [HomeChange, string, RegExp][] = [
    [{}, 'left', /doors/],
    [{ edge: 40 }, 'L', /edge 40/],
    [{ at: [2] }, 'L', /party lines/],
    [{ each: { 2: {} } }, 'LR', /home 2/],
    [{ wall: 'brik:#8d6351' as never }, 'L', /wall cannot be brik/],
    [{ cover: 'plain:#57' }, 'L', /cover cannot be/],
    [{ trim: 'white' as never }, 'L', /trim cannot be white/],
    [{ rear: [2.4, 3.3], side: 0 }, 'L', /0 m high/],
    [{ front: { eaves: 5, timber: 'black' as never } }, 'L', /wing timber cannot be black/],
    [{ walls: { left: { board: ['A', 0.5, 3, 1, 'blue' as never] } } }, 'L', /board ink cannot be blue/],
    [{ road: 'w1' }, 'L', /no road w1/],
    [{ bay: { at: 0.3 } }, 'L', /covers the door/],
    [{ walls: { rear: { bay: { at: 0.5 } } } }, 'L', /not to the rear/],
    [{ garden: 'none', fences: [['fence', [0, -2], [3, -2]]] }, 'L', /fences need a garden/],
  ]
  for (const [change, doors, text] of wrong)
    assert.throws(
      () => homes(['w172640756'], change, doors),
      (e: Error) => e.message.startsWith('Home w172640756: ') && text.test(e.message),
      JSON.stringify(change)
    )
  // Neither a typing error nor a building with its own model passes unseen.
  assert.throws(() => homes(['w17264075']), /^Error: Home w17264075: the map has no such building/)
  assert.throws(() => homes(['w620733684']), /^Error: Home w620733684 has a model of its own/)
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
          plans.every((p) => p.wide > (row.type === 'shed' ? 1.9 : 2.4) && p.depth > 2 && p.eaves <= p.ridge),
          home
        )
      }
  }
  const silent = new Proxy({}, { get: (_, key) => assert.fail('Unlisted building uses ' + String(key)) })
  for (const b of region.buildings)
    if (!homePlans.has(b.id)) assert.equal(suburbanHomes(silent as Kit, b), false, b.id)
  for (const f of homeEdges) assert.ok(homePlans.has(f.id.split('-')[0]), f.id)
})

/** A pair with its doors together and what it draws, in the frame of each home. */
function pair(change: HomeChange, doors = ['R', 'L']) {
  const row: HomeRow = {
    type: 'councilRow',
    edge: 0,
    lintel: 'render',
    ...change,
    homes: ['w430376507', 'w430376504'].map((id, i): HomeRow['homes'][number] => [id, doors[i]]),
  }
  return planHomes([{ way: hobart, row }]).map((plan) => {
    const k = paint([bare(plan)])
    const points = corners(k).map(([x, y, z]): Point => {
      const [u, v] = toLocal(plan.frame, [x, z])
      return [u, y - plan.datum, v]
    })
    return { plan, points, count: k.count }
  })
}
/** Corners in the first list which the second one lacks. */
const extra = (a: Point[], b: Point[]) => {
  const key = (p: Point) => p.map((n) => n.toFixed(3)).join()
  const seen = new Set(b.map(key))
  return a.filter((p) => !seen.has(key(p)))
}

test('A paved front runs from the wall to the footway without a garden', () => {
  for (const { plan } of pair({ garden: 'paved', bins: true, screen: true })) {
    assert.deepEqual(plan.garden!.items, [])
    const [strip] = plan.garden!.paving
    assert.ok(Math.max(...strip.map((q) => q[1])) > -0.05)
    for (const at of strip.slice(0, 2)) {
      const { points } = hobart
      const off = Math.min(
        ...points.slice(1).map((b, i) => nearest(...toWorld(plan.frame, at), points[i], b) ** 0.5)
      )
      assert.ok(off < roadWidth(hobart) / 2 + footWidth(hobart), 'a gap of grass is left at ' + at)
    }
    const tints: string[] = []
    const k = { convexGround: (_: Vec2[], y: number, tint: string) => tints.push(y + ' ' + tint) }
    paintGarden(k as unknown as Kit, plan)
    assert.deepEqual(tints, ['0.03 pavement:#cbc5b9'])
  }
})

test('A home can do without a front door', () => {
  const kinds = ({ plan }: { plan: HomePlan }) =>
    openings(plan, plan.main, plan.main.edges.find((e) => e.face === 'front')!).map((o) => o.kind)
  assert.ok(pair({}).every((home) => kinds(home).includes('door')))
  assert.ok(pair({ doorStyle: 'none' }).every((home) => kinds(home).every((kind) => kind === 'window')))
})

test('Door heads follow the window heads, meet between two doors and can be cambered', () => {
  const plain = pair({})
  const span = (i: number, change: HomeChange, doors?: string[]) => {
    const { plan, points } = pair({ doorLintel: true, ...change }, doors)[i]
    const head = extra(points, doors ? pair(change, doors)[i].points : pair(change)[i].points)
    const us = head.map((q) => q[0])
    const ys = head.map((q) => q[1])
    return { plan, from: Math.min(...us), to: Math.max(...us), tall: Math.max(...ys) - Math.min(...ys) }
  }
  assert.deepEqual(extra(plain[0].points, pair({ doorLintel: false })[0].points), [])
  const [left, right] = [span(0, {}), span(1, {})]
  assert.ok(Math.abs(left.to - left.plan.wide) < 0.01 && Math.abs(right.from) < 0.01, 'the heads do not meet')
  assert.ok(left.from < left.plan.door - 0.5 && left.from > left.plan.door - 0.8)
  assert.ok(Math.abs(left.tall - 0.21) < 0.01)
  // Each door has its own head where they stand apart or have an arch.
  const apart = span(0, {}, ['L', 'R'])
  assert.ok(Math.abs((apart.from + apart.to) / 2 - apart.plan.door) < 0.01 && apart.to < 2)
  const arched = span(0, { camber: true })
  assert.ok(Math.abs((arched.from + arched.to) / 2 - arched.plan.door) < 0.01)
  assert.ok(arched.tall > 0.22 && arched.tall < 0.25)
})

test('Courses can stop at the corner', () => {
  const courses = (change: HomeChange) => {
    const [{ points }] = pair({ band: 'brick', bandAt: [2.7], ...change })
    return extra(points, pair({})[0].points)
  }
  const side = ([u, , v]: Point) => u < 0.01 && v > 0.5
  assert.ok(courses({}).some(side))
  const front = courses({ bandOn: 'front' })
  assert.ok(front.length && !front.some(side))
})

test('Pipes can keep to the party walls with a chimney', () => {
  const pipe = (change: HomeChange) => pair({ pipes: 'stack', ...change })[0].count - pair(change)[0].count
  assert.equal(pipe({ stack: 'door' }), 0)
  assert.equal(pipe({ stack: 'both' }), 0)
  assert.ok(pipe({ stack: 'far' }) < 0)
  assert.ok(pipe({ stack: 'none' }) < 0)
})

test('A garden can have its own depth away from the street', () => {
  const change: HomeChange = { edge: 0, garden: 'hedge', drive: 'none', bins: false, plot: 4.8 }
  for (const plan of homes(['w172640756', 'w430376518'], change)) {
    const front = plan.garden!.items.filter(({ a, b }) => Math.abs(a[1] - b[1]) < 0.01)
    assert.ok(front.length && front.every(({ a }) => Math.abs(a[1] + 4.8) < 0.01))
  }
})

test('A garden wall has a thin coping without eaves', () => {
  const add: HomeChange['add'] = [{ at: [0.2, 0.43, 9, 14], wing: { eaves: 1.9, cover: 'plain:#8f4a38' } }]
  const points = extra(pair({ add })[0].points, pair({})[0].points)
  const [us, ys] = [points.map((q) => q[0]), points.map((q) => q[1])]
  assert.ok(Math.max(...ys) > 1.9 && Math.max(...ys) < 1.96)
  assert.ok(Math.min(...us) > 0.15 && Math.max(...us) < 0.48, 'the coping hangs over')
})

test('Corner bricks can stand at a party wall too and one home can do without', () => {
  const [plain, bricks, both] = [{}, { quoins: 'brick' }, { quoins: 'brick', quoinsAt: 'right' }] as const
  const { plan, points } = pair(both)[0]
  const more = extra(points, pair(bricks)[0].points)
  assert.ok(more.length && more.every(([u, , v]) => u > plan.wide - 0.5 && v < 0.01))
  assert.ok(extra(pair(bricks)[0].points, pair(plain)[0].points).some(([u]) => u < 0.5))
  assert.equal(resolve('councilRow', { quoins: 'brick' }, { quoins: false }).quoins, undefined)
  assert.equal(resolve('councilRow', { quoins: 'brick' }, {}).quoins, 'brick')
})

test('The main roof runs down over a tall bay and over two which meet', () => {
  const change: HomeChange = { bay: { top: 'roof', storeys: 2, wide: 2.4, at: 1 }, heads: [2.35, 4.35] }
  const met = pair(change, ['L', 'R']).map(({ plan }) => plan)
  assert.deepEqual(
    met.map((p) => bayRoof(p, p.bay!).shared),
    [
      [false, true],
      [true, false],
    ]
  )
  // On its own each bay has both splays.
  assert.deepEqual(bayRoof(met[0], met[0].bay!, false).shared, [false, false])
  for (const plans of [met, pair(change, ['R', 'L']).map(({ plan }) => plan)]) {
    const k = paint(plans.map(bare))
    for (const p of plans) {
      const { outline, level } = bayRoof(p, p.bay!)
      const us = outline.map((q) => q[0])
      for (let i = 1; i < 12; i++) {
        const at: Vec2 = [Math.min(...us) + ((Math.max(...us) - Math.min(...us)) * i) / 12, -0.4]
        if (!inside(at, outline)) continue
        const [x, z] = toWorld(p.frame, at)
        const hit = look(k, new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0))
        const top = 40 - hit.distance - p.datum
        assert.ok(hit.front && top > level - 0.02 && top < p.eaves + 0.2, p.id + ' bay roof at ' + at)
      }
    }
  }
})

test('Pipes can keep to the free corners', () => {
  const [left, right] = pair({ pipes: 'corner', stack: 'none' }).map(({ plan, points }, i) => ({
    plan,
    us: extra(points, pair({ pipes: 'stack', stack: 'none' })[i].points).map((q) => q[0]),
  }))
  assert.ok(left.us.length && left.us.every((u) => u < 0.2))
  // The other home stands between two neighbours.
  assert.ok(right.plan.joined[1] && !right.us.length)
})

test('A garden names its bricks and the boundary between two homes', () => {
  const change: HomeChange = { edge: 0, garden: 'rail', drive: 'none', bins: false }
  const kinds = (more: HomeChange) =>
    homes(['w172640756', 'w430376518'], { ...change, ...more }).map((p) => {
      const items = p.garden!.items.map(({ kind, a, b }) => [
        Math.abs(a[1] - b[1]) < 1 ? 'front' : 'side',
        kind,
      ])
      return new Set(items.map(String))
    })
  for (const set of kinds({})) assert.ok(set.has('front,rail') && !set.has('side,wall'))
  assert.ok(kinds({ divider: 'wall' }).some((set) => set.has('side,wall')))
  assert.ok(kinds({ garden: 'ranch' }).every((set) => set.has('front,ranch')))
  const tints = (gardenWall?: 'brick:#a35a46') => {
    const seen = new Set<string>()
    for (const p of homes(['w172640756'], { ...change, gardenWall })) {
      const k = new Faces()
      k.tint = (tint) => seen.add(tint)
      paintGarden(k as unknown as Kit, p)
    }
    return seen
  }
  assert.ok(tints().has('stock:#dcc9a2') && !tints('brick:#a35a46').has('stock:#dcc9a2'))
})

test('A row can run on past an old outline and stays solid there', () => {
  const [short] = homes(['w172640756'], { edge: 0 })
  const [long] = homes(['w172640756'], { edge: 0, stretch: [1, 2] })
  assert.ok(Math.abs(long.wide - short.wide - 3) < 0.01)
  const end = toWorld(short.frame, [short.wide + 1.5, short.depth / 2])
  assert.ok(!homeSolids(short).some((f) => inside(end, f.points)))
  assert.ok(homeSolids(long).some((f) => inside(end, f.points)))
})

test('Parapets can have roundels and round doors a keystone', () => {
  const grows = (plain: HomeChange, more: HomeChange) => pair(more)[0].count > pair(plain)[0].count
  assert.ok(grows({ bay: { top: 'parapet' } }, { bay: { top: 'parapet', roundels: true } }))
  assert.ok(grows({ porch: 'round' }, { porch: 'round', keystone: true }))
})
