import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import * as T from 'three'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { foundationLevel } from '../../client/src/three/foundations'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import {
  area,
  endBays,
  frontBays,
  homePieces,
  homePlans,
  homeSolids,
  jamb,
  porchBox,
  quoin,
  roofHeight,
  toLocal,
  toWorld,
  type Edge,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import { joinedEdge, paintLoft, ridgeLine, slopes, wallTop } from '../../client/src/three/regional/homeRoof'
import { stepsOf } from '../../client/src/three/regional/homeTerracePlan'
import { footWidth, streets } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { openings, paintHome, threshold } from '../../client/src/three/regional/suburbanHome'
import { nearest, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

// What every home of the house kit has to keep to. regionalSuburbs.test.ts asks this of each
// type on test outlines, and the regionalHomes files share out the homes of the street files.

const tints = new Set<string>()
// Collect what a painter draws as plain triangles over the ground at the home.
export class Faces {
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
    if (tints.has(tint)) return
    assert.match(tint, /^([\w-]+:)?#[0-9a-f]{6}$/i)
    tints.add(tint)
  }
  tri(a: number[], b: number[], c: number[], tint: string, uv: number[][] = [], shade: number[] = []) {
    this.count++
    this.tint(tint)
    assert.ok(
      uv.every((at) => Number.isFinite(at[0] + at[1])) && shade.every((n) => n >= 0),
      'a face has a broken scan or shade'
    )
    // The export with material colours has nowhere to store a gradient.
    if (this.scope === 'building') assert.ok(new Set(shade).size < 2, 'a face changes colour')
    for (const p of [a, b, c]) this.push(this.base.elements, p[0], p[1], p[2])
  }
  solid(geometry: T.BufferGeometry, m: T.Matrix4) {
    const p = geometry.attributes.position.array,
      order = geometry.index!.array
    const e = m.premultiply(this.base).elements
    this.count += order.length / 3
    for (const n of order) this.push(e, p[n * 3], p[n * 3 + 1], p[n * 3 + 2])
  }
  private push(e: number[], x: number, y: number, z: number) {
    for (let i = 0; i < 3; i++) this.points.push(e[i] * x + e[i + 4] * y + e[i + 8] * z + e[i + 12])
  }
  private box3?: { size: number; bounds: Float64Array }
  /** Least and greatest coordinates of everything drawn so far. */
  get bounds() {
    if (this.box3?.size !== this.points.length) {
      const bounds = new Float64Array([Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity])
      this.points.forEach((n, i) => {
        bounds[i % 3] = Math.min(bounds[i % 3], n)
        bounds[(i % 3) + 3] = Math.max(bounds[(i % 3) + 3], n)
      })
      this.box3 = { size: this.points.length, bounds }
    }
    return this.box3.bounds
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, a = 0, b = 0, c = 0) {
    this.tint(tint)
    assert.ok(w > 0 && h > 0 && d > 0, [x, y, z, w, h, d].join(' '))
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(cube, new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d)))
  }
  cyl(
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    tint: string,
    sides = 12,
    a = 0,
    b = 0,
    c = 0
  ) {
    this.tint(tint)
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(
      new T.CylinderGeometry(top, bottom, h, sides),
      new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(1, 1, 1))
    )
  }
  ball(x: number, y: number, z: number, a: number, b: number, c: number, tint: string) {
    this.tint(tint)
    this.solid(new T.SphereGeometry(1, 8, 6), new T.Matrix4().makeScale(a, b, c).setPosition(x, y, z))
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
const cube = new T.BoxGeometry()
export const paint = (plans: HomePlan[], scope?: Faces['scope']) => {
  const k = new Faces(scope)
  // The walk places each building on its own foundation.
  for (const p of plans) k.at(0, foundationLevel(p.site), 0, 0, () => paintHome(k as unknown as Kit, p))
  assert.ok(k.points.every(Number.isFinite), plans[0].id + ' has a point nowhere')
  return k
}
export const corners = ({ points: p }: Faces) =>
  Array.from({ length: p.length / 3 }, (_, i): Point => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
export type Point = [x: number, y: number, z: number]
// A ray can run right along the line between two faces.
const slack = 1e-5
/** First face along a ray and whether it looks back at the viewer. */
export function look(k: Faces | Faces[], from: T.Vector3, ray: T.Vector3) {
  const first = { distance: Infinity, front: false }
  for (const { points, bounds } of [k].flat())
    if (meetsBox(bounds, from, ray)) nearestFace(points, from, ray, first)
  return first
}
function meetsBox(box: Float64Array, from: T.Vector3, ray: T.Vector3) {
  let near = 0,
    far = Infinity
  for (const [i, axis] of (['x', 'y', 'z'] as const).entries()) {
    const [low, high] = [box[i] - 0.01 - from[axis], box[i + 3] + 0.01 - from[axis]]
    if (Math.abs(ray[axis]) < 1e-9) {
      if (low > 0 || high < 0) return false
      continue
    }
    const [s, t] = [low / ray[axis], high / ray[axis]]
    near = Math.max(near, Math.min(s, t))
    far = Math.min(far, Math.max(s, t))
  }
  return near <= far
}
function nearestFace(
  p: number[],
  from: T.Vector3,
  ray: T.Vector3,
  first: { distance: number; front: boolean }
) {
  let { distance: best, front } = first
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
    // Of two pieces which touch, the one that looks at the viewer shows.
    if (t > 0 && (det > 0 ? t < best + 1e-6 : t < best - 1e-6)) [best, front] = [t, det > 0]
  }
  first.distance = best
  first.front = front
}
export const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax) ? !odd : odd
  }, false)

export const long = ({ p, q }: Pick<Edge, 'p' | 'q'>) => Math.hypot(q[0] - p[0], q[1] - p[1])
export const bare = (p: HomePlan): HomePlan => ({ ...p, garden: undefined })
// Look down on the roof and at the walls from every side. The first face on the
// way has to look back.
export function closed(
  plans: HomePlan[],
  name: string,
  rays: number,
  grid: number,
  k = plans.map((p) => paint([bare(p)]))
) {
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
        const ray = new T.Vector3(Math.cos(angle), 0, Math.sin(angle)),
          away = 200
        // A ray can graze a round ridge tile, but not twice.
        const shut = [0, 0.03].some((more) => {
          const hit = look(k, new T.Vector3(x, p.datum + y + more, z).addScaledVector(ray, -away), ray)
          // Uphill the ray can pass under the ground and meet a wall from below.
          const [u, v] = [x + ray.x * (hit.distance - away), z + ray.z * (hit.distance - away)]
          return hit.distance < away && (hit.front || p.datum + y + more < walkHeight(u, v))
        })
        // Daylight shows through an open passage.
        const through = p.options.passage && y < 2.5
        const about = [name, p.id, 'from', angle, 'at height', y].join(' ')
        assert.ok(shut || through, about + ': the wall is open or inside out')
      }
    }
  }
}

/** Homes under one roof meet at the party wall. Returns whether there is such a neighbour. */
export function meets(p: HomePlan) {
  const next = p.joined[1]
  if (typeof next === 'boolean') return false
  // A much taller neighbour, or one round a corner, keeps its own free end. Then each has its own roof.
  if (next.roof !== p.roof) return false
  assert.equal(next.joined[0], p, p.id)
  for (let v = 0.2; v < p.depth; v += 0.4) {
    const [x, z] = toWorld(p.frame, [p.wide, v])
    const { x: ox, z: oz, dx, dz } = next.frame
    const there: Vec2 = [(x - ox) * dx + (z - oz) * dz, (x - ox) * dz - (z - oz) * dx]
    const a = roofHeight(p.main.planes, [p.wide, v]),
      b = roofHeight(next.main.planes, there)
    assert.ok(Math.abs(a - b) < 0.02, p.id + ' and ' + next.id + ' part at ' + v)
  }
  return true
}

/** Joined homes with the same eaves and ridge stand under one roof. */
function sharesRoof(p: HomePlan) {
  const next = p.joined[1]
  if (typeof next === 'boolean' || next.roof === p.roof || next.type !== p.type) return
  if (Math.abs(next.eaves - p.eaves) > 0.02 || Math.abs(next.ridge - p.ridge) > 0.02) return
  const [, back] = toLocal(p.frame, [next.frame.x, next.frame.z])
  if (Math.abs(back) > 0.38 || Math.abs(next.datum - p.datum) > 0.4) return
  const named = [p, next].some(({ options: o }) => o.ridges === 'each' || o.ridgeAt || o.crown || o.rearEaves)
  assert.ok(
    named,
    [p.id, 'and', next.id, 'part at the ridge. Name one `depth` for both:', p.depth, next.depth].join(' ')
  )
}

/** The main roof meets its walls at the eaves and hips every free end which asks for one. Returns the hips. */
export function hips(p: HomePlan) {
  let hips = 0
  const { roof = 'gable', ridges, rearEaves } = p.options
  if (rearEaves === undefined)
    for (const at of p.main.ring)
      assert.ok(
        roofHeight(p.main.planes, at) > p.eaves - 0.35,
        [p.id, p.type, at, 'lies under low eaves'].join(' ')
      )
  if (ridges !== 'along' || p.ridge - p.eaves < 0.5) return hips
  for (const end of [0, 1] as const) {
    // The slope over a splayed corner runs up into the gable beside it.
    if (p.joined[end] || p.main.edges.some((e) => e.splay)) continue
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
  return hips
}

/** Doors and windows stay inside their walls and each home opens at the ground. */
export function opensWell(p: HomePlan) {
  let doors = 0,
    ahead = 0
  for (const block of [p.main, ...p.wings])
    for (const edge of block.edges) {
      const w = long(edge)
      const holes = openings(p, block, edge)
      if (joinedEdge(edge)) assert.equal(holes.length, 0, p.id)
      const tops = wallTop(block.planes, edge)
      // The wall of a gable rises between its corners, with a window up there.
      const above = (x: number) => {
        const i = Math.max(
            1,
            tops.findIndex((t) => t[0] >= x)
          ),
          [[s, low], [e, high]] = [tops[i - 1], tops[i]]
        return low + ((x - s) / (e - s)) * (high - low)
      }
      holes.forEach((o, i) => {
        const roof = Math.min(above(o.x - o.w / 2), above(o.x + o.w / 2))
        const about = [p.id, p.type, edge.face, o.kind, o.x].join(' ')
        // A passage runs along the party wall and a shopfront fills the whole front.
        const beside = o.kind === 'passage' ? jamb - 0.001 : o.kind === 'shop' ? 0.049 : 0.05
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
        (o) => !/window|shop/.test(o.kind) && o.style !== 'plank' && (o.style as string) !== 'garage'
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
  assert.ok(step > 0.02 && step < 0.24 + (p.options.raise ?? 0), p.id + ' doorstep ' + step)
}

/** Doors stand at their end, clear of the corner bricks, with their windows and bays drawn in place. */
export function drawsOpenings(p: HomePlan, k = paint([bare(p)])) {
  if (p.far) return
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

/** Chimneys, roof lights and panels sit on the roof. Returns the chimneys. */
export function roofThings(p: HomePlan, faces = (home: HomePlan) => paint([bare(home)])) {
  let stacks = 0
  const { stack = 'none', loft = [] } = p.options
  const row = [p, ...p.joined.filter((n) => typeof n !== 'boolean')]
  if (stack !== 'none') {
    const far = p.side > 0 ? 0 : 1
    const ends = { none: [], middle: [0.5], far: [far], door: [1 - far], both: [0, 1] }[stack]
    const k = row.map(faces)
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
  return stacks
}

/** The garden on its own, on level ground. */
function gardenOf(p: HomePlan) {
  const k = new Faces()
  if (p.garden)
    k.at(p.frame.x, 0, p.frame.z, Math.atan2(-p.frame.dz, p.frame.dx), () =>
      paintGarden(k as unknown as Kit, p)
    )
  return k
}

/** Everything a walker can touch outside the outline is solid, and nothing invisible is. */
export function isSolid(p: HomePlan, k = paint([bare(p)]), garden = gardenOf(p)) {
  if (p.far) return
  const solids = homeSolids(p)
  const [bays, ends] = [frontBays(p), endBays(p)].map((list) => list.length)
  assert.equal(new Set(solids.map((f) => f.id)).size, solids.length, p.id)
  const parts = solids.filter((f) => /-(bay|porch|wing)/.test(f.id)).length
  // Walkers pass below a bridge or a canopy.
  const added = (p.options.add ?? []).filter(
    ({ wing }) => typeof wing === 'number' || !('open' in wing && wing.open)
  ).length
  assert.equal(parts, bays + ends + added + (p.options.porch === 'glazed' ? 1 : 0), p.id + ' solids')
  // Heights count from the ground at each place, because a long row on a slope has one datum for
  // all its roofs. The corners of the boxes meet at far fewer places than there are triangles.
  const drawn = new Map<number, Vec2>(),
    grounds = new Map<number, number>(),
    low = new Map<number, Point>()
  for (const { points } of [k, garden])
    for (let i = 0; i < points.length; i += 3) {
      const [x, z] = [points[i], points[i + 2]]
      const place = Math.round(x * 1000) * 1e7 + Math.round(z * 1000)
      if (!drawn.has(place)) drawn.set(place, [x, z])
      let ground = points === garden.points ? 0 : grounds.get(place)
      if (ground === undefined) grounds.set(place, (ground = walkHeight(x, z)))
      const y = points[i + 1] - ground
      if (y > 0.35 && y < 1.5 && !low.has(place)) low.set(place, [x, y, z])
    }
  const near = (x: number, z: number, ring: Vec2[]) => {
    for (let i = 0; i < ring.length; i++)
      if (nearest(x, z, ring[i], ring[(i + 1) % ring.length]) < 0.16 ** 2) return true
    return inside([x, z], ring)
  }
  const rings = [p.site, ...solids].map((f) => f.points)
  for (const [x, y, z] of low.values())
    assert.ok(
      rings.some((ring) => near(x, z, ring)),
      [p.id, p.type, 'draws something at', toLocal(p.frame, [x, z]), y, 'which walkers pass through'].join(' ')
    )
  const places = [...drawn.values()]
  for (const f of solids)
    for (const [i, corner] of f.points.entries())
      assert.ok(
        f.id.includes('-main') || places.some(([x, z]) => Math.hypot(x - corner[0], z - corner[1]) < 0.35),
        f.id + ' corner ' + i + ' has nothing drawn at it'
      )
}

const letters = new Map(
  [...studies.values()].flatMap(({ homes }) =>
    (homes ?? []).flatMap((row) => row.homes.map(([id, doors = 'L']) => [id, doors] as const))
  )
)
function keepsDoorEnd(p: HomePlan) {
  const letter = letters.get(p.site.id)![Number(p.id.split('-')[1] ?? 0)]
  if (letter === 'C' || p.options.door !== undefined) return
  assert.equal(p.door < p.wide / 2, letter === 'L', p.id + ' has its door at the wrong end')
}

const tile = 64
type Span = { f: (typeof region.roads)[number]; a: Vec2; b: Vec2 }
const spans = new Map<string, Span[]>()
for (const f of [...region.roads, ...city.roads])
  if (f.tags.tunnel !== 'yes')
    for (const [i, b] of f.points.slice(1).entries()) {
      const a = f.points[i]
      for (let u = Math.floor((Math.min(a[0], b[0]) - 45) / tile); u * tile <= Math.max(a[0], b[0]) + 45; u++)
        for (
          let v = Math.floor((Math.min(a[1], b[1]) - 45) / tile);
          v * tile <= Math.max(a[1], b[1]) + 45;
          v++
        ) {
          const key = u + ' ' + v
          if (!spans.has(key)) spans.set(key, [])
          spans.get(key)!.push({ f, a, b })
        }
    }
const spansNear = ({ x, z }: HomePlan['frame']) =>
  (spans.get(Math.floor(x / tile) + ' ' + Math.floor(z / tile)) ?? []).filter(
    ({ a, b }) => nearest(x, z, a, b) < 45 ** 2
  )

/** Garden pieces are solid for walkers and leave paths, doors, drives and mapped ways open. */
function keepsGardenOpen(p: HomePlan) {
  const own = homeSolids(p)
  const pieces = new Map(own.map((f) => [f.id, f]))
  assert.equal(pieces.size, own.length)
  // A question about any place finds the pieces there, however far from the house they stand.
  if (!p.far)
    for (const f of own) {
      assert.ok(f.id.startsWith(p.id + '-'), f.id)
      for (const [x, z] of f.points)
        assert.ok(
          homePieces({ west: x, east: x, north: z, south: z }).some((piece) => piece.id === f.id),
          f.id + ' is not found at its place'
        )
    }
  if (p.far) assert.equal(p.garden, undefined, p.id)
  const { garden } = p
  if (!garden) return
  const near = spansNear(p.frame)
  const { x: px, z: pz } = p.frame
  const others = homePlans.near({ west: px - 60, east: px + 60, north: pz - 60, south: pz + 60 })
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
      for (const other of others) {
        const { x, z, dx, dz } = other.frame
        if (!other.garden || Math.hypot(x - at[0], z - at[1]) > 25) continue
        const local: Vec2 = [(at[0] - x) * dx + (at[1] - z) * dz, (at[0] - x) * dz - (at[1] - z) * dx]
        if (item.kind === 'screen') continue
        for (const ring of other.garden.paving)
          assert.ok(!inside(local, ring), solid.id + ' blocks ' + other.id)
      }
    }
  })
  if (p.options.doorStyle === 'none') return
  // Walk from the footway to the doorstep. A glazed porch can stand right on the pavement.
  const paved = p.options.garden === 'paved'
  const doorstep: Vec2 = [p.door, -(p.options.porch === 'glazed' && !paved ? porchBox.out + 0.1 : 0.4)]
  assert.ok(
    garden.paving.some((ring) => inside(doorstep, ring)),
    p.id + ' has no path to its door'
  )
  const out = Math.max(...garden.paving.map((r) => -Math.min(...r.map((q) => q[1]))))
  // The mapped outline of a home which really stands back is solid as well.
  // The steps up to a raised door are solid too.
  const { setBack = 0, porch } = p.options
  const first = setBack + (porch === 'glazed' ? 1.85 : 0.6) + stepsOf(p.options).out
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

const names = new Map(region.roads.map((f) => [f.id, f.tags.name ?? f.tags.highway]))
/** Homes of the street files, or only those named by way or building. */
function listed(chosen?: string[]) {
  const all = [...studies].flatMap(([id, { homes = [] }]) => {
    const ids = homes.flatMap((row) => row.homes.map(([home]) => home))
    const some = !chosen || chosen.includes(id) ? ids : ids.filter((home) => chosen.includes(home))
    return some.length ? [{ id, name: names.get(id), ids: some }] : []
  })
  return all.sort((a, b) => b.ids.length - a.ids.length || (a.id < b.id ? -1 : 1))
}

/** One share of all homes of the street files. The longest streets go first, each to the share with the fewest homes. */
export function checkShare(share: number, shares: number) {
  // Homes chosen by name are checked in regionalSuburbs.test.ts.
  if (process.env.HOMES) return
  const load = new Array<number>(shares).fill(0)
  checkStreets(
    listed().filter(({ ids }) => {
      const least = load.indexOf(Math.min(...load))
      load[least] += ids.length
      return least === share
    })
  )
}

/** The homes named in HOMES. In a run by hand without it, those of the street files with unpublished changes. */
export function checkChosen() {
  const chosen = process.env.HOMES?.split(/[\s,]+/).filter(Boolean)
  if (chosen) {
    const streets = listed(chosen)
    assert.ok(streets.length, 'No street file lists ' + chosen)
    checkStreets(streets)
  } else if (process.env.npm_lifecycle_event !== 'test') checkStreets(listed(changedStreets()))
}
function changedStreets() {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim().split('\n')
  try {
    const [branch] = git('rev-parse', '--abbrev-ref', 'HEAD')
    const own = git('rev-list', 'HEAD', '--not', '--exclude=' + branch, '--branches', '--remotes').filter(
      Boolean
    )
    const folder = ':/client/src/three/regional/streets'
    const files = [
      ...git('diff', '--name-only', own.length ? own.at(-1) + '^' : 'HEAD', '--', folder),
      ...git('ls-files', '--others', '--exclude-standard', '--full-name', '--', folder),
    ]
    return files.map((file) => path.basename(file, '.ts'))
  } catch {
    return []
  }
}

/** Garden doors, garages and front doors stand on the ground before them. */
function standsOnGround(p: HomePlan) {
  for (const block of [p.main, ...p.wings])
    for (const edge of block.edges)
      for (const o of openings(p, block, edge)) {
        const door = o.kind !== 'window'
        // Glass down to the floor is a garden door.
        if (!door && (o.low > 0.6 || o.top - o.low < 1.9)) continue
        // A front door may have a step, or a flight up to `raise`. A hatch above the ground is no door.
        const front = block === p.main && edge.face === 'front' && o.kind !== 'passage' && o.style !== 'garage'
        if (o.low > 1.2) continue
        const w = long(edge)
        const [du, dv] = [(edge.q[0] - edge.p[0]) / w, (edge.q[1] - edge.p[1]) / w]
        const grounds = [-0.5, -0.25, 0, 0.25, 0.5].map((s) => {
          const x = o.x + s * o.w
          const at: Vec2 = [edge.p[0] + x * du + 0.3 * dv, edge.p[1] + x * dv - 0.3 * du]
          return walkHeight(...toWorld(p.frame, at)) - p.datum
        })
        const above = o.low - Math.max(...grounds)
        const flight = front && stepsOf(p.options).count ? p.options.raise! : 0
        if (flight)
          assert.ok(above > flight - 0.1, `${p.id} buries its steps by ${(flight - above).toFixed(2)}`)
        assert.ok(
          above > -0.03 && above < (flight ? flight + 0.1 : front ? 0.4 : 0.14),
          [p.id, edge.face, o.kind, above.toFixed(2), 'over the ground'].join(' ')
        )
      }
}

/** The garden round a corner keeps off the pavement of the side street. */
function keepsOffSideStreets(p: HomePlan) {
  const near = spansNear(p.frame).filter(
    ({ f: { tags } }) =>
      tags.name && tags.name !== p.way.tags.name && /residential|tertiary|primary/.test(tags.highway)
  )
  for (const { kind, a, b } of p.garden?.items ?? [])
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const at: Vec2 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      if (at[0] > -0.1 && at[0] < p.wide + 0.1) continue
      const [x, z] = toWorld(p.frame, at)
      for (const { f, a, b } of near) {
        const gap = Math.sqrt(nearest(x, z, a, b)) - roadWidth(f) / 2 - footWidth(f)
        assert.ok(gap > -0.1, `${p.id} ${kind} stands ${gap.toFixed(2)} m in the pavement of ${f.tags.name}`)
      }
    }
}

const hub: Vec2 = [2359.4, 965.1] // Hobart Road
/**
 * Leads a route from the hub along the streets, from each home to the next, and from the street in
 * front of every home to its door and back. So each door has a way to and from every other place.
 */
function leadsHome(streets: ReturnType<typeof listed>) {
  const lost: string[] = []
  // Most routes share their way along the streets. Look at each leg once.
  const seen = new Set<string>()
  function follow(id: string, from: Vec2, to: Vec2, reach: number) {
    const route = walkingRoute(from, to)
    if (!route.length || distance(route.at(-1)!, to) > reach)
      return lost.push(`${id} has no way from ${from.map(Math.round)} to ${to.map(Math.round)}`)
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
  let last = hub
  const stops = streets.map(({ ids }) =>
    ids.flatMap((id) =>
      homePlans.get(id)!.flatMap((p) => {
        if (p.far || !p.garden || /none|garage/.test(p.options.doorStyle ?? '')) return []
        // In front of the porch, or at the foot of the steps.
        const before = (p.options.porch === 'glazed' ? 1.85 : 0.6) + stepsOf(p.options).out
        const door = toWorld(p.frame, [p.door, -before])
        return withinCity(...door) ? [{ id: p.id, door, street: onStreet(p.way.points, door) }] : []
      })
    )
  )
  // Go on to the street which is nearest, and along each one from end to end.
  const left = new Set(stops.filter((list) => list.length))
  while (left.size) {
    const next = [...left].reduce((a, b) =>
      distance(a[0].street, last) <= distance(b[0].street, last) ? a : b
    )
    left.delete(next)
    for (const { id, door, street } of next) {
      if (distance(last, street) > 1) {
        follow(id, last, street, 6)
        follow(id, street, last, 6)
      }
      follow(id, street, door, 1.7)
      follow(id, door, street, 6)
      last = street
    }
  }
  assert.deepEqual(lost, [])
}
/** The middle of the street in front of a door, or its pavement where the street is the edge of the walk. */
function onStreet(line: Vec2[], [x, z]: Vec2): Vec2 {
  const middle = line
    .slice(1)
    .map((b, i): Vec2 => {
      const [ax, az] = line[i]
      const [dx, dz] = [b[0] - ax, b[1] - az]
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
      return [ax + t * dx, az + t * dz]
    })
    .reduce((a, b) => (distance(a, [x, z]) <= distance(b, [x, z]) ? a : b))
  for (let t = 0; t < 1; t += 0.02) {
    const at: Vec2 = [middle[0] + t * (x - middle[0]), middle[1] + t * (z - middle[1])]
    if (streetClear(...at, 0.4)) return at
  }
  return middle
}

// Every fault of a street is reported at once.
function checkStreets(streets: ReturnType<typeof listed>) {
  if (streets.length)
    test('A planned route leads to every front door and back to the street', () => leadsHome(streets))
  for (const { id, name, ids } of streets)
    test(`${ids.length} homes of ${name} (${id}) are closed, solid, open at their doors and light`, () => {
      const homes = ids.flatMap((home) => homePlans.get(home)!)
      const wrong: string[] = []
      const attempt = (check: () => void) => {
        try {
          check()
        } catch (error) {
          if (!(error instanceof assert.AssertionError)) throw error
          wrong.push(error.message)
        }
      }
      const drawn = new Map<HomePlan, Faces>()
      const faces = (p: HomePlan) => {
        let k = drawn.get(p)
        if (!k) drawn.set(p, (k = paint([bare(p)])))
        return k
      }
      const left = new Set(homes)
      for (const first of left) {
        const row = new Set([first])
        for (const p of row) {
          left.delete(p)
          for (const next of [...p.joined, ...homePlans.get(p.site.id)!])
            if (typeof next !== 'boolean') row.add(next)
        }
        attempt(() => closed([...row], first.type, 6, 3, [...row].map(faces)))
      }
      for (const p of homes) {
        attempt(() => {
          assert.equal(homePlans.get(p.site.id)!.length, letters.get(p.site.id)!.length, p.site.id)
          assert.ok(p.wide > (p.type === 'shed' ? 1.9 : 2.4) && p.depth > 2 && p.eaves <= p.ridge, p.id)
        })
        attempt(() => meets(p))
        attempt(() => sharesRoof(p))
        attempt(() => hips(p))
        attempt(() => opensWell(p))
        attempt(() => keepsDoorEnd(p))
        attempt(() => drawsOpenings(p, faces(p)))
        attempt(() => roofThings(p, faces))
        const garden = gardenOf(p)
        attempt(() => isSolid(p, faces(p), garden))
        attempt(() => keepsGardenOpen(p))
        if (!p.far) {
          attempt(() => standsOnGround(p))
          attempt(() => keepsOffSideStreets(p))
        }
        attempt(() => {
          const count = faces(p).count + garden.count
          // A block of flats counts as several homes.
          if (!p.far) assert.ok(count < 2700 * Math.max(1, p.wide / 8), [p.id, p.type, count].join(' '))
        })
      }
      assert.deepEqual(wrong, [])
    })
}
