import * as T from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, colourOf, dim, face, flat, panel, shaded, type Coat, type Point } from './homeFinish'
import { aroundGables, paintCrest, paintSpikes } from './homeVilla'
import { gableCuts } from './homeVillaPlan'
import {
  area,
  bayRing,
  bounds,
  clip,
  heightAt,
  roofHeight,
  frontBays,
  toLocal,
  toWorld,
  type Block,
  type Edge,
  type HomePlan,
  type PlacedBay,
  type Plane,
} from './homePlan'
import { terraceStack } from './homeTerrace'

// Roofs are the lowest of their slopes at every point, so hips, ridges and
// gables always close, on a stepped outline too. A home cuts its own share
// out of the common roof along the party walls.

/** Height of a wall under a roof as points along the edge, in metres from its start. */
export function wallTop(planes: Plane[], { p, q }: Pick<Edge, 'p' | 'q'>): Vec2[] {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1])
  const at = (t: number): Vec2 => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]
  const stops = [0, 1]
  for (let i = 0; i < planes.length; i++)
    for (let j = 0; j < i; j++) {
      const s = heightAt(planes[i], p) - heightAt(planes[j], p),
        e = heightAt(planes[i], q) - heightAt(planes[j], q)
      if (s * e < 0) {
        const t = s / (s - e)
        // Keep the crossings on the lowest slope only.
        if (Math.abs(roofHeight(planes, at(t)) - heightAt(planes[i], at(t))) < 1e-6) stops.push(t)
      }
    }
  return stops.sort((a, b) => a - b).map((t): Vec2 => [t * d, roofHeight(planes, at(t))])
}

export const joinedEdge = (edge: Edge) => {
  const d = Math.hypot(edge.q[0] - edge.p[0], edge.q[1] - edge.p[1])
  const shared = edge.covers.filter((c) => c.joined).reduce((s, c) => s + c.to - c.from, 0)
  return shared > d * 0.55
}
const level = (planes: Plane[], edge: Edge) => {
  const tops = wallTop(planes, edge)
  return Math.max(...tops.map((t) => t[1])) - Math.min(...tops.map((t) => t[1])) < 0.12
}
/** A roof of the next home which runs on from this one at the same height, from a wall to its party line. */
function runsOver(plan: HomePlan, block: Block, { p, q, face }: Edge) {
  const next = plan.joined[face === 'left' ? 0 : 1]
  if (typeof next === 'boolean') return false
  if (block === plan.main && next.roof === plan.roof) return true
  const there = [p, q].map((c) => toLocal(next.frame, toWorld(plan.frame, c)))
  return next.wings.some(({ ring, planes, place }) => {
    if (place !== block.place || !ring.length) return false
    const { u0, u1, v0, v1 } = bounds(ring)
    return there.every(
      ([u, v], i) =>
        u > u0 - 0.4 &&
        u < u1 + 0.4 &&
        v > v0 - 0.4 &&
        v < v1 + 0.4 &&
        Math.abs(next.datum + roofHeight(planes, [u, v]) - plan.datum - roofHeight(block.planes, i ? q : p)) <
          0.04
    )
  })
}
/** Projection of the roof over each wall, at the start and the end of the wall. */
export function overhangs(plan: HomePlan, block: Block): Vec2[] {
  const { overhang = 0.24 } = plan.options
  const wing = block !== plan.main
  const even = (out: number): Vec2 => [out, out]
  return block.edges.map((edge) => {
    if (joinedEdge(edge)) {
      const [s, e] = edge.seam ?? [0, 0]
      // Meet a roof of the same height halfway and cover the wall beside any other.
      return runsOver(plan, block, edge) ? [s / 2 + 0.002, e / 2 + 0.002] : even(0.02)
    }
    if (!wing && plan.options.parapet) return even(-0.01)
    // Only a part as high as this one takes the place of its eaves.
    const eaves = block.wing?.eaves ?? plan.eaves
    if (wing && edge.covers.some((c) => !c.joined && c.to - c.from > 0.4 && c.top > eaves - 0.3)) return even(0)
    if (!level(block.planes, edge)) return even(0.09)
    if (edge.covers.some((c) => c.joined && c.to - c.from > 0.4)) return even(0.04)
    return even(wing ? Math.min(0.17, overhang) : overhang)
  })
}
type RoofEdge = { p: Vec2; q: Vec2; edge: Edge; out: number }
/** Outline of the roof with the wall under each of its edges. */
export function eavesLine(block: Block, outs: Vec2[]): RoofEdge[] {
  const { edges } = block,
    n = edges.length
  const line = (i: number) => {
    const { p, q } = edges[i]
    const long = Math.hypot(q[0] - p[0], q[1] - p[1])
    const x = (q[1] - p[1]) / long,
      y = (p[0] - q[0]) / long
    const [s, e] = outs[i]
    const from: Vec2 = [p[0] + x * s, p[1] + y * s],
      to: Vec2 = [q[0] + x * e, q[1] + y * e]
    const d = Math.hypot(to[0] - from[0], to[1] - from[1])
    return { p: from, u: (to[0] - from[0]) / d, v: (to[1] - from[1]) / d, d }
  }
  const corners: { end: Vec2; start: Vec2 }[] = []
  for (let i = 0; i < n; i++) {
    const a = line(i),
      b = line((i + 1) % n)
    const turn = a.u * b.v - a.v * b.u
    if (Math.abs(turn) < 0.12) corners.push({ end: [a.p[0] + a.u * a.d, a.p[1] + a.v * a.d], start: b.p })
    else {
      const t = ((b.p[0] - a.p[0]) * b.v - (b.p[1] - a.p[1]) * b.u) / turn
      const c: Vec2 = [a.p[0] + a.u * t, a.p[1] + a.v * t]
      corners.push({ end: c, start: c })
    }
  }
  return edges.map((edge, i) => ({
    p: corners[(i + n - 1) % n].start,
    q: corners[i].end,
    edge,
    out: (outs[i][0] + outs[i][1]) / 2,
  }))
}
function outlineOf(line: RoofEdge[]) {
  const ring: Vec2[] = []
  for (const { p, q } of line)
    for (const c of [p, q]) {
      const last = ring.at(-1)
      if (!last || Math.hypot(last[0] - c[0], last[1] - c[1]) > 0.002) ring.push(c)
    }
  const [a, b] = [ring[0], ring.at(-1)!]
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.002) ring.pop()
  return ring
}
export function convexParts(ring: Vec2[]): Vec2[][] {
  const bent = ring.some((p, i) => {
    const q = ring[(i + 1) % ring.length],
      r = ring[(i + 2) % ring.length]
    return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) < -1e-6
  })
  if (!bent) return [ring]
  const points = ring.map(([x, y]) => new T.Vector2(x, y))
  return T.ShapeUtils.triangulateShape(points, []).map((t) => {
    const part = t.map((i) => ring[i])
    return area(part) < 0 ? part.reverse() : part
  })
}
export type Slope = { ring: Vec2[]; plane: Plane }
/** Every visible slope of one block as flat convex pieces. */
export function slopes(plan: HomePlan, block: Block): Slope[] {
  const { planes, over } = block
  const outline = outlineOf(eavesLine(block, overhangs(plan, block)))
  const result: Slope[] = []
  const share = (ring: Vec2[], floor?: Plane) => {
    for (const part of convexParts(ring))
      planes.forEach((plane, i) => {
        let piece = part
        planes.forEach((other, j) => {
          if (i !== j && piece.length)
            piece = clip(piece, [
              other[0] - plane[0],
              other[1] - plane[1],
              other[2] - plane[2] + (j < i ? -2e-7 : 0),
            ])
        })
        if (floor && piece.length)
          piece = clip(piece, [plane[0] - floor[0], plane[1] - floor[1], plane[2] - floor[2]])
        if (piece.length) result.push({ ring: piece, plane })
      })
  }
  share(outline)
  if (over) {
    // Carry the side eaves of the wing up on to the main slope.
    const us = outline.map((p) => p[0]),
      vs = over.ring.map((p) => p[1])
    const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)]
    share(
      [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ],
      over.against
    )
  }
  return result
}
/** Lines where two slopes meet, along the ridge and down the hips. */
export function creases(parts: Slope[]) {
  const lines = new Map<string, { p: Point; q: Point }>()
  const planes = [...new Set(parts.map((s) => s.plane))]
  for (const { ring, plane } of parts)
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length]
      for (const other of planes) {
        if (planes.indexOf(other) <= planes.indexOf(plane)) continue
        if (Math.abs(heightAt(plane, p) - heightAt(other, p)) > 2e-3) continue
        if (Math.abs(heightAt(plane, q) - heightAt(other, q)) > 2e-3) continue
        const a: Point = [p[0], heightAt(plane, p), -p[1]],
          b: Point = [q[0], heightAt(plane, q), -q[1]]
        const key = planes.indexOf(plane) + ':' + planes.indexOf(other)
        const known = lines.get(key)
        if (!known) lines.set(key, { p: a, q: b })
        else {
          // Pieces of a stepped outline continue the same line.
          const ends = [known.p, known.q, a, b]
          let best: [Point, Point] = [a, b],
            long = 0
          for (const s of ends)
            for (const t of ends) {
              const d = Math.hypot(s[0] - t[0], s[1] - t[1], s[2] - t[2])
              if (d > long) [best, long] = [[s, t], d]
            }
          lines.set(key, { p: best[0], q: best[1] })
        }
      }
    })
  return [...lines.values()].filter(({ p, q }) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 0.05)
}

// The top row of the scan is a ridge. Start again below it. Multiply only: see
// the note at the arches in homeFronts.ts.
const courses = 2.79
export function tiles(k: Kit, plan: HomePlan, { ring, plane }: Slope, cover: string, lift = 0) {
  const [a, b] = plane
  const steep = Math.hypot(a, b)
  // The flat top over a deep plan is sheeted, whatever covers the slopes.
  const paint = coat(steep < 0.02 && !cover.startsWith('felt') ? 'felt' : cover)
  const point = (p: Vec2): Point => [p[0], heightAt(plane, p) + lift, -p[1]]
  if (steep < 0.02 || cover.startsWith('felt')) {
    face(k, ring.map(point), paint, ring)
    return
  }
  const { dx, dz } = plan.frame
  if (cover.startsWith('zinc')) {
    face(k, ring.map(point), paint, ring)
    if (!plan.far) paintSeams(k, { ring, plane }, cover, lift)
    return
  }
  // Right and up as seen from outside, fixed to the map so that the courses
  // and joints run on over a party wall.
  const r: Vec2 = [(b * dx - a * dz) / steep, (b * dz + a * dx) / steep]
  const climb = steep / Math.hypot(1, steep)
  const along = (p: Vec2) => {
    const [x, z] = toWorld(plan.frame, p)
    return x * r[0] + z * r[1]
  }
  const start = plan.eaves - 1.3 * climb
  const up = (p: Vec2) => (heightAt(plane, p) - start) / climb
  const band = (1 / paint.scale) * courses
  const heights = ring.map(up)
  const [low, top] = [Math.min(...heights), Math.max(...heights)]
  for (let n = Math.floor(low / band); n * band < top - 1e-4; n++) {
    let piece = ring
    if (n * band > low) piece = clip(piece, [a, b, plane[2] - start - n * band * climb])
    if (piece.length && (n + 1) * band < top)
      piece = clip(piece, [-a, -b, start + (n + 1) * band * climb - plane[2]])
    if (piece.length)
      face(
        k,
        piece.map(point),
        paint,
        piece.map((p) => [along(p), up(p) - n * band])
      )
  }
}

/** Standing seams of a metal roof, straight up the slope. */
function paintSeams(k: Kit, { ring, plane: [a, b, c] }: Slope, cover: string, lift: number) {
  const steep = Math.hypot(a, b)
  const [ru, rv] = [b / steep, -a / steep]
  const along = ring.map(([u, v]) => u * ru + v * rv)
  const [from, to] = [Math.min(...along), Math.max(...along)]
  const count = Math.max(1, Math.round((to - from) / 0.55))
  const tint = dim(colourOf(cover), 1.4)
  for (let i = 1; i < count; i++) {
    const at = from + ((to - from) * i) / count
    // A narrow strip of the slope itself.
    const strip = clip(clip(ring, [ru, rv, 0.016 - at]), [-ru, -rv, at + 0.016])
    for (let j = 2; j < strip.length; j++)
      k.tri(
        ...([strip[0], strip[j - 1], strip[j]].map(
          ([u, v]): Point => [u, a * u + b * v + c + lift + 0.02, -v]
        ) as [Point, Point, Point]),
        tint
      )
  }
}

/** Paint something along an edge: X runs from P to Q, +Z faces out. */
export function alongEdge(k: Kit, p: Vec2, q: Vec2, paint: (length: number) => void) {
  k.at(p[0], 0, -p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), () => paint(Math.hypot(q[0] - p[0], q[1] - p[1])))
}
/** Parts of an edge without a wing or a neighbour as high as `above`. */
export function openRuns(edge: Edge, above: number, any = true): Vec2[] {
  const d = Math.hypot(edge.q[0] - edge.p[0], edge.q[1] - edge.p[1])
  let runs: Vec2[] = [[0, d]]
  for (const c of edge.covers) {
    if (c.top < above || (!any && !c.joined)) continue
    runs = runs.flatMap(([a, b]): Vec2[] =>
      c.to <= a || c.from >= b
        ? [[a, b]]
        : (
            [
              [a, c.from],
              [c.to, b],
            ] as Vec2[]
          ).filter(([s, t]) => t - s > 0.12)
    )
  }
  return runs
}
/** Stretches of a line inside a ring, in metres from the start of the line. */
function stretchesIn(ring: Vec2[], p: Vec2, q: Vec2): Vec2[] {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1])
  return convexParts(ring).flatMap((part): Vec2[] => {
    let [from, to] = [0, d]
    part.forEach((a, i) => {
      const b = part[(i + 1) % part.length]
      const side = (c: Vec2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      const [s, e] = [side(p), side(q)]
      if (s < 0 && e < 0) to = from
      else if (s < 0) from = Math.max(from, (d * s) / (s - e))
      else if (e < 0) to = Math.min(to, (d * s) / (s - e))
    })
    return to - from > 0.02 ? [[from, to]] : []
  })
}

/** An added part carries the main roof on from this end wall, so there is no verge between the two. */
const runsOn = ({ main, wings }: HomePlan, edge: Edge) =>
  wings.some((wing) =>
    wing.edges.some(({ p, q }) => {
      const near = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.15
      const middle: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      return (
        near(p, edge.q) &&
        near(q, edge.p) &&
        [p, middle, q].every((at) => Math.abs(roofHeight(wing.planes, at) - roofHeight(main.planes, at)) < 0.05)
      )
    })
  )

/** A thin flat part is a garden wall, unless its long side stands against the house. */
const gardenWall = ({ ring, edges }: Block) => {
  const { u0, u1, v0, v1 } = bounds(ring)
  const thin = 0.4
  const leans = edges.some((e) => e.covers.some((c) => !c.joined && c.to - c.from > thin))
  return Math.min(u1 - u0, v1 - v0) < thin && !leans
}
/** Coping a finger's breadth proud of the wall, in its own brick or in the colour named as trim or cover. */
function paintCoping(k: Kit, plan: HomePlan, { ring, planes, wing }: Block) {
  const { u0, u1, v0, v1 } = bounds(ring)
  const hex = wing!.cover?.split(':')[1]
  const tint = wing!.trim ?? coat(hex ? 'brick:' + hex : (wing!.wall ?? plan.options.wall ?? 'brick')).tint
  k.box((u0 + u1) / 2, planes[0][2] + 0.01, -(v0 + v1) / 2, u1 - u0 + 0.05, 0.075, v1 - v0 + 0.05, tint)
}

/** How far the tiles and the gutter over a bay stand out from its windows. */
const drip = 0.14
/**
 * Main slope carried down over a tall bay, with a hip over each splay. Two bays which meet at a party
 * wall have one roof and one front between them, without a splay.
 */
export function bayRoof(plan: HomePlan, bay: PlacedBay, inStreet = true) {
  const { overhang = 0.24 } = plan.options
  const main = plan.main.planes.find((p) => p[1] > 0.05) ?? ([0, 0, plan.eaves] as Plane)
  const front = -bay.out - drip,
    slope = Math.hypot(main[0], main[1])
  const near = (p: HomePlan, b: PlacedBay, end: number) =>
    (end ? p.wide - b.centre : b.centre) - b.wide / 2 < 0.8
  const shared = ([0, 1] as const).map((end) => {
    const next = plan.joined[end]
    if (!inStreet || typeof next === 'boolean' || next.roof !== plan.roof || !near(plan, bay, end)) return false
    const other = next.bay
    return !!other && other.top === 'roof' && other.out === bay.out && near(next, other, 1 - end)
  })
  const corners = bayRing(bay, bay.centre)
  const planes = [main],
    ring: Vec2[] = [],
    crests: [Vec2, Vec2][] = [],
    cut: number[] = []
  for (const end of [0, 1] as const) {
    if (shared[end]) {
      const u = end ? plan.wide + 0.002 : -0.002
      ring.push([u, 0], [u, front])
      cut.push(end ? plan.wide + 1 : -1)
      continue
    }
    const [[u, w], [s, out]] = end ? [corners[3], corners[2]] : corners
    const long = Math.hypot(s - u, out - w)
    // Outward from the splay, then the line of its gutter.
    const n: Vec2 = [((end ? 1 : -1) * (out - w)) / long, -Math.abs(s - u) / long]
    const at = (v: number): Vec2 => [(n[0] * u + drip - n[1] * v) / n[0], v]
    const corner = at(front)
    const side: Plane = [
      -slope * n[0],
      -slope * n[1],
      heightAt(main, corner) + slope * (n[0] * corner[0] + n[1] * corner[1]),
    ]
    planes.push(side)
    ring.push(at(0), corner)
    // The hip runs up to the main eaves, where the gutter of the house begins.
    const [a, b, c] = [main[0] - side[0], main[1] - side[1], main[2] - side[2]]
    const top: Vec2 = [(b * overhang - c) / a, -overhang]
    crests.push([corner, top])
    cut.push(top[0])
  }
  const [l0, l1, r0, r1] = ring
  const outline = [l0, l1, r1, r0]
  const parts: Slope[] = []
  planes.forEach((plane, i) => {
    // Behind the eaves the main slope is there already.
    let piece = i ? [l1, r1, r0, l0] : clip([l1, r1, r0, l0], [0, -1, -overhang])
    planes.forEach((other, j) => {
      if (i !== j && piece.length)
        piece = clip(piece, [other[0] - plane[0], other[1] - plane[1], other[2] - plane[2]])
    })
    if (piece.length) parts.push({ ring: piece, plane })
  })
  return {
    parts,
    crests,
    outline,
    shared,
    cut,
    height: (p: Vec2) => heightAt(main, p),
    level: heightAt(main, l1),
  }
}

export function paintRoof(k: Kit, plan: HomePlan, block: Block) {
  const { options, far } = plan
  const wing = block.wing
  const trim = wing?.trim ?? options.trim ?? '#e9e8e1',
    gutter = wing?.trim ?? options.gutter ?? '#dedcd5'
  const flatRoof = block.planes.length === 1 && Math.hypot(block.planes[0][0], block.planes[0][1]) < 0.02
  if (wing && flatRoof && gardenWall(block)) return paintCoping(k, plan, block)
  const cover = wing?.cover ?? (flatRoof && !wing?.glazed ? 'felt' : (options.cover ?? 'plain'))
  const whole = slopes(plan, block)
  const parts = options.gables && !wing ? aroundGables(plan, whole) : whole
  if (wing?.glazed)
    for (const { ring, plane } of parts) {
      const at = (p: Vec2): Point => [p[0], heightAt(plane, p), -p[1]]
      for (let i = 2; i < ring.length; i++) k.tri(at(ring[0]), at(ring[i - 1]), at(ring[i]), 'glass:#6d7f86')
    }
  else for (const part of parts) tiles(k, plan, part, cover)
  if (!flatRoof && !wing?.glazed) {
    const kind = cover.split(':')[0]
    const crest =
      options.crest ?? (kind === 'plain' ? '#7d4c3b' : kind === 'slate' ? '#5e5f62' : colourOf(cover))
    const lines = creases(parts)
    for (const { p, q } of lines) {
      const radius = far ? 0.12 : 0.1
      k.rod(p[0], p[1] + 0.025, p[2], q[0], q[1] + 0.025, q[2], radius, crest, far ? 4 : 6)
      if (options.crested && !wing && !far && Math.abs(p[1] - q[1]) < 0.02) paintCrest(k, p, q, crest)
    }
    if (!wing) paintSpikes(k, plan, lines)
  }
  for (const { p, q, edge, out } of eavesLine(block, overhangs(plan, block))) {
    if (block === plan.main && options.parapet && flatRoof) {
      // Between two homes with one roof there is no wall to finish.
      if (!joinedEdge(edge) || !runsOver(plan, block, edge))
        alongEdge(k, p, q, (w) => parapetTop(k, w, plan.eaves, options.parapet!, plan, edge))
      continue
    }
    if (joinedEdge(edge)) {
      if (edge.bare && !far) bareVerge(k, block, edge, edge.bare, trim)
      continue
    }
    if (block !== plan.main && out === 0) continue
    const tops = wallTop(block.planes, { p, q })
    alongEdge(k, p, q, (length) => {
      if (length < 0.15) return
      const isLevel = Math.max(...tops.map((t) => t[1])) - Math.min(...tops.map((t) => t[1])) < 0.12
      if (isLevel) {
        const y = (tops[0][1] + tops.at(-1)![1]) / 2
        // Leave out the stretch inside a taller wing.
        const { u, v } = { u: q[0] - p[0], v: q[1] - p[1] }
        const shift = ((edge.p[0] - p[0]) * u + (edge.p[1] - p[1]) * v) / length
        const above = wing ? wing.eaves + 0.3 : plan.eaves - 0.45
        const runs = openRuns(edge, above).map(
          ([a, b], i, all): Vec2 => [
            i || a > 0.13 ? a + shift : 0,
            i < all.length - 1 || b < length - 2 * Math.abs(shift) - 0.13 ? b + shift : length,
          ]
        )
        // A small gable or the roof over a bay breaks the gutter.
        if (block === plan.main && edge.face === 'front')
          for (const bay of frontBays(plan)) {
            if (!/gable|roof/.test(bay.top) || bay.storeys !== 2) continue
            const half = bay.wide / 2 + 0.06 + gabletOut
            const [from, to] =
              bay.top === 'roof'
                ? bayRoof(plan, bay, k.scope === 'district').cut
                : [bay.centre - half, bay.centre + half]
            const [l, r] = [from - p[0], to - p[0]]
            runs.splice(
              0,
              runs.length,
              ...runs.flatMap(([a, b]): Vec2[] => [
                [a, Math.min(b, l)],
                [Math.max(a, r), b],
              ])
            )
          }
        if (block === plan.main && edge.face === 'front')
          for (const [from, to] of gableCuts(plan))
            runs.splice(
              0,
              runs.length,
              ...runs.flatMap(([a, b]): Vec2[] => [
                [a, Math.min(b, from - p[0])],
                [Math.max(a, to - p[0]), b],
              ])
            )
        // A lower part may also end inside a taller one which stands a little farther back.
        if (wing)
          for (const taller of plan.wings) {
            if (taller === block || taller.wing!.eaves < above) continue
            for (const [from, to] of stretchesIn(taller.ring, edge.p, edge.q))
              runs.splice(
                0,
                runs.length,
                ...runs.flatMap(([a, b]): Vec2[] => [
                  [a, Math.min(b, from + shift)],
                  [Math.max(a, to + shift), b],
                ])
              )
          }
        for (const [a, b] of runs) {
          const w = b - a,
            x = (a + b) / 2
          if (w < 0.1) continue
          const deep = Math.max(0.05, out)
          k.box(x, y - 0.075 + (flatRoof ? 0.05 : 0), -deep / 2, w, 0.17, deep, trim)
          if (!far && !(options.mono === edge.face && block === plan.main))
            k.box(x, y - 0.028, 0.046, w, 0.078, 0.092, gutter)
        }
        return
      }
      if (block === plan.main && runsOn(plan, edge)) return
      // Barge boards or a mortared verge up each slope of the gable.
      vergeBoards(k, tops, -0.035, trim)
    })
  }
}
/** Side walls and gutters of a tall wing between its wall and the slope which it runs up to. */
export function paintCheeks(k: Kit, plan: HomePlan, block: Block, wall: (edge: Edge) => Coat) {
  const { over, planes, wing, edges } = block
  if (!over || wing?.glazed) return
  const { u0, u1, v0, v1 } = bounds(over.ring)
  const outs = overhangs(plan, block)
  const rear = block.place === 'rear'
  const below = (p: Vec2) => roofHeight(plan.main.planes, p)
  edges.forEach((edge, i) => {
    if (edge.face !== 'left' && edge.face !== 'right') return
    // The same roof runs on over the next home.
    if (joinedEdge(edge) && runsOver(plan, block, edge)) return
    const u = (edge.p[0] + edge.q[0]) / 2,
      line = rear ? v1 : v0
    // Follow the roof up to the main slope.
    const above = (v: number) => roofHeight(planes, [u, v]) - heightAt(over.against, [u, v])
    if (above(line) < 0.02) return
    // A side wall farther out belongs to a part behind this one.
    if (Math.min(Math.abs(edge.p[1] - line), Math.abs(edge.q[1] - line)) > 0.8) return
    const far = root(above, line, rear ? v0 : v1)
    const [p, q]: Vec2[] =
      (edge.face === 'right') === rear
        ? [
            [u, far],
            [u, line],
          ]
        : [
            [u, line],
            [u, far],
          ]
    alongEdge(k, p, q, () =>
      wallBetween(k, wallTop(plan.main.planes, { p, q }), wallTop(planes, { p, q }), wall(edge))
    )
    // Beside a hip the roof stands clear of both slopes. A wall closes it along the line where it ends.
    const top = roofHeight(planes, [u, far])
    if (top - below([u, far]) > 0.03) {
      const end = (x: number): Vec2 => [
        x,
        root((v) => roofHeight(planes, [x, v]) - heightAt(over.against, [x, v]), line, rear ? v0 : v1),
      ]
      const inner = end(
        root((x) => roofHeight(planes, end(x)) - below(end(x)), u, edge.face === 'left' ? u1 : u0)
      )
      const [a, b]: Vec2[] = (edge.face === 'left') === rear ? [[u, far], inner] : [inner, [u, far]]
      alongEdge(k, a, b, () =>
        wallBetween(k, wallTop(plan.main.planes, { p: a, q: b }), wallTop(planes, { p: a, q: b }), wall(edge))
      )
    }
    const out = (outs[i][0] + outs[i][1]) / 2
    if (out < 0.03 || Math.abs(roofHeight(planes, [u, line]) - top) > 0.05) return
    const w = Math.abs(line - far)
    const y = roofHeight(planes, [u + (edge.face === 'left' ? -out : out), line])
    alongEdge(k, p, q, () => {
      k.box(w / 2, y - 0.075, out / 2, w, 0.17, out, wing?.trim ?? plan.options.trim ?? '#e9e8e1')
      if (!plan.far)
        k.box(w / 2, y - 0.028, out + 0.046, w, 0.078, 0.092, wing?.trim ?? plan.options.gutter ?? '#dedcd5')
    })
  })
}
/** Where a height falls to nothing between A, where it is above, and B. */
function root(above: (t: number) => number, a: number, b: number) {
  if (above(b) > 0) return b
  for (let n = 0; n < 24; n++) {
    const middle = (a + b) / 2
    if (above(middle) > 0) a = middle
    else b = middle
  }
  return b
}
/** Wall from one line of heights up to another. */
function wallBetween(k: Kit, low: Vec2[], high: Vec2[], paint: Coat) {
  const at = (line: Vec2[], x: number) => {
    const n = Math.max(
      1,
      line.findIndex((p) => p[0] >= x - 1e-6)
    )
    const [[a, y], [b, h]] = [line[n - 1], line[n]]
    return y + ((x - a) / (b - a || 1)) * (h - y)
  }
  const xs = [...new Set([...low, ...high].map((p) => p[0]))].sort((a, b) => a - b)
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]]
    if (b - a < 1e-3) continue
    const ring = [
      [a, at(low, a)],
      [b, at(low, b)],
      [b, Math.max(at(low, b), at(high, b))],
      [a, Math.max(at(low, a), at(high, a))],
    ].filter(([x, y], n, all) => Math.hypot(x - all[(n + 1) % 4][0], y - all[(n + 1) % 4][1]) > 2e-3)
    if (ring.length > 2)
      face(
        k,
        ring.map(([x, y]): Point => [x, y, 0]),
        paint,
        ring.map(([x, y]): Vec2 => [x, y])
      )
  }
}
/** Inner side and coping of a parapet along one edge. */
function parapetTop(k: Kit, w: number, roof: number, high: number, { options }: HomePlan, { face }: Edge) {
  const { wall = 'brick', upper = wall, sides, trim = '#e9e8e1' } = options
  const paint = shaded(coat(face !== 'front' && sides ? sides : upper), 0.85)
  k.at(w / 2, 0, -0.24, Math.PI, () => panel(k, -w / 2, w / 2, roof - 0.02, roof + high, 0, paint))
  k.box(w / 2, roof + high + 0.025, -0.115, w + 0.03, 0.05, 0.3, trim)
}
function vergeBoards(k: Kit, tops: Vec2[], z: number, trim: string) {
  for (let i = 1; i < tops.length; i++) {
    const [x0, y0] = tops[i - 1],
      [x1, y1] = tops[i]
    const d = Math.hypot(x1 - x0, y1 - y0)
    if (d < 0.1) continue
    k.box((x0 + x1) / 2, (y0 + y1) / 2 - 0.085, z, d, 0.17, 0.07, trim, 0, 0, Math.atan2(y1 - y0, x1 - x0))
  }
}
/** Verge over the stretch of a party wall which stands free in front of the next house. */
function bareVerge(k: Kit, block: Block, { p, q }: Edge, [from, to]: Vec2, trim: string) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1])
  const at = (t: number): Vec2 => [p[0] + ((q[0] - p[0]) * t) / long, p[1] + ((q[1] - p[1]) * t) / long]
  const [a, b] = [at(from), at(to)]
  alongEdge(k, a, b, () => vergeBoards(k, wallTop(block.planes, { p: a, q: b }), 0.055, trim))
}
/** Brick stack from below the roof to its pots, with its long side along V. */
export function paintStack(k: Kit, plan: HomePlan, u: number, v: number, top: number, pots: number) {
  const { options, far, seed } = plan
  const wall = coat(options.stackWall ?? options.wall ?? 'brick')
  const wide = 0.56,
    long = options.stackLong ?? Math.max(0.62, Math.min(1.75, 0.34 + pots * 0.26))
  // Reach below the lowest slope around the stack, in a valley too.
  const around = [-1, 1].flatMap((s) =>
    [-1, 1].map((t) => roofHeight(plan.main.planes, [u + (s * wide) / 2, v + (t * long) / 2]))
  )
  const low = Math.min(...around) - 0.35
  if (options.thrift && !far) return terraceStack(k, plan, u, v, low, top, pots)
  k.at(u, 0, -v, 0, () => {
    for (let i = 0; i < 4; i++) {
      const w = i % 2 ? long : wide,
        out = i % 2 ? wide / 2 : long / 2
      k.at(0, 0, 0, (i * Math.PI) / 2, () =>
        panel(k, -w / 2, w / 2, low, top, out, i % 2 ? shaded(wall, 0.94) : wall)
      )
    }
    const band = options.stackBand ? coat(options.stackBand) : wall
    // Two oversailing courses under a mortar cap.
    const collar = (y: number, h: number, out: number, paint: Coat) => {
      for (let i = 0; i < 4; i++) {
        const w = (i % 2 ? long : wide) + 2 * out,
          z = (i % 2 ? wide : long) / 2 + out
        k.at(0, 0, 0, (i * Math.PI) / 2, () => panel(k, -w / 2, w / 2, y, y + h, z, paint))
      }
      const a = wide / 2 + out,
        b = long / 2 + out
      for (const level of [y, y + h])
        face(
          k,
          [
            [-a, level, b],
            [a, level, b],
            [a, level, -b],
            [-a, level, -b],
          ],
          shaded(paint, level === y ? 0.5 : 0.9),
          [
            [-a, 0],
            [a, 0],
            [a, long],
            [-a, long],
          ]
        )
    }
    if (far) collar(top - 0.2, 0.2, 0.05, band)
    else if (options.stackHead === 'corbel') {
      // Three courses, each a little farther out, and a brick on edge above them.
      ;[0.04, 0.085, 0.13].forEach((out, i) => collar(top - 0.46 + i * 0.1, 0.1, out, i % 2 ? wall : band))
      collar(top - 0.16, 0.16, 0.06, wall)
      k.box(0, top + 0.02, 0, wide + 0.04, 0.06, long + 0.04, '#a39c90')
    } else {
      collar(top - 0.32, 0.1, 0.045, band)
      collar(top - 0.15, 0.15, 0.045, band)
      k.box(0, top + 0.02, 0, wide - 0.02, 0.06, long - 0.02, '#a39c90')
    }
    const colour = seed % 5 === 0 ? '#c0a27c' : '#a5553c'
    if (far) k.box(0, top + 0.17, 0, 0.2, 0.34, long - 0.3, colour)
    else
      for (let i = 0; i < pots; i++) {
        const z = (i - (pots - 1) / 2) * ((long - 0.3) / Math.max(1, pots - 1 || 1))
        const high = 0.36 + ((seed + i * 7) % 4 === 0 ? 0.09 : 0)
        k.cyl(0, top + 0.04 + high / 2, z, 0.1, 0.118, high, colour, 8)
      }
  })
}
export const ridgeLine = (plan: HomePlan) => {
  if (plan.options.ridges === 'across' || plan.options.ridges === 'each') return plan.depth / 2
  // Highest part of a cut through the middle of the home. Below a hip or a flat
  // top it is a stretch, so take its centre.
  const vs = Array.from({ length: 41 }, (_, i) => (i * plan.depth) / 40)
  const heights = vs.map((v) => roofHeight(plan.main.planes, [plan.wide / 2, v]))
  const top = vs.filter((_, i) => heights[i] > Math.max(...heights) - 0.06)
  return (top[0] + top.at(-1)!) / 2
}
/** Stretch of one slope at a distance from the front, clear of the hips, valleys and the ridge. */
export function slopeAt(plan: HomePlan, plane: Plane, v: number): Vec2 | undefined {
  const on = (u: number) => (heightAt(plane, [u, v]) < roofHeight(plan.main.planes, [u, v]) + 1e-3 ? 1 : 0)
  const us = Array.from({ length: Math.ceil(plan.wide / 0.1) + 1 }, (_, i) =>
    Math.min(plan.wide, i * 0.1)
  ).filter(on)
  return us.length ? [us[0], us.at(-1)!] : undefined
}

const gabletOut = 0.13
/** Small roof with its own gable in front of the main slope, for a bay or a dormer. */
export function gablet(
  k: Kit,
  plan: HomePlan,
  about: { u0: number; u1: number; front: number; eaves: number; apex: number; wall: string; from: number }
) {
  const { u0, u1, front, eaves, apex, wall, from } = about
  const slope = (apex - eaves) / ((u1 - u0) / 2)
  const out = gabletOut
  const planes: Plane[] = [
    [slope, 0, eaves - slope * u0],
    [-slope, 0, eaves + slope * u1],
  ]
  const main = plan.main.planes.find((p) => p[1] > 0.05)
  const back = main ? Math.min(plan.depth, (apex - heightAt(main, [(u0 + u1) / 2, 0])) / main[1] + 0.05) : 1.2
  const rect: Vec2[] = [
    [u0 - out, front - 0.16],
    [u1 + out, front - 0.16],
    [u1 + out, back],
    [u0 - out, back],
  ]
  const { options, far } = plan
  const parts: Slope[] = []
  planes.forEach((plane, i) => {
    const other = planes[1 - i]
    let ring = clip(rect, [other[0] - plane[0], other[1] - plane[1], other[2] - plane[2]])
    if (main && ring.length) ring = clip(ring, [plane[0] - main[0], plane[1] - main[1], plane[2] - main[2]])
    if (ring.length) parts.push({ ring, plane })
  })
  for (const part of parts) tiles(k, plan, part, options.cover ?? 'plain', 0.004)
  for (const { p, q } of creases(parts))
    k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], 0.085, options.crest ?? '#7d4c3b', far ? 4 : 6)
  k.at(0, 0, -front, 0, () => {
    const paint = coat(wall)
    const mid = (u0 + u1) / 2
    face(
      k,
      [
        [u0, from, 0],
        [u1, from, 0],
        [u1, eaves, 0],
        [mid, apex, 0],
        [u0, eaves, 0],
      ],
      paint,
      [
        [u0, from],
        [u1, from],
        [u1, eaves],
        [mid, apex],
        [u0, eaves],
      ]
    )
    const reach = (u1 - u0) / 2 + out
    const d = reach * Math.hypot(1, slope),
      turn = Math.atan(slope)
    for (const s of [-1, 1])
      k.box(
        mid + (s * reach) / 2,
        apex - (slope * reach) / 2 - 0.09,
        0.15,
        d,
        0.19,
        0.045,
        options.trim ?? '#e9e8e1',
        0,
        0,
        -s * turn
      )
  })
  if (front > -0.05) return
  // Boxed eaves back to the wall on both sides of the bay.
  const low = Math.min(eaves - slope * out, from) - 0.02
  const [l, r] = [u0 - out, u1 + out]
  const deep = 0.16 - front
  for (const [a, b] of [
    [l, (l + r) / 2],
    [(l + r) / 2, r],
  ]) {
    k.tri([a, low, 0], [b, low, 0], [b, low, deep], options.trim ?? '#e9e8e1')
    k.tri([a, low, 0], [b, low, deep], [a, low, deep], options.trim ?? '#e9e8e1')
  }
  for (const u of [l + 0.015, r - 0.015])
    k.box(u, low + 0.05, deep / 2, 0.03, 0.12, deep, options.trim ?? '#e9e8e1')
}

/** Flat-roofed room across the back slope, roof lights and solar panels. */
export function paintLoft(k: Kit, plan: HomePlan) {
  const { options, wide, depth, ridge, eaves, seed } = plan
  const { loft = [] } = options
  if (!loft.length) return
  const top = ridgeLine(plan)
  const rising = plan.main.planes.filter((p) => p[1] > 0.05)
  const front = (options.knee ? rising.at(-1) : rising[0]) as Plane | undefined
  if (loft.includes('box')) {
    const v1 = depth - 0.45,
      v0 = top + 0.05,
      high = ridge - 0.08
    // Within the walls, also where those stand in from the ends of the home.
    const ends = [v0, v1].map((v) => {
      const us = plan.main.edges.flatMap(({ p, q }) =>
        p[1] > v !== q[1] > v ? [p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0])] : []
      )
      return us.length > 1 ? [Math.min(...us), Math.max(...us)] : [0, wide]
    })
    const inward = (u: number) => (u > 0.25 ? u : 0)
    const u0 = inward(Math.max(ends[0][0], ends[1][0])) + (plan.joined[0] ? 0.35 : 0.5),
      u1 = wide - inward(wide - Math.min(ends[0][1], ends[1][1])) - (plan.joined[1] ? 0.35 : 0.5)
    const hung = { ...coat(seed % 3 ? 'tile:#5f463b' : 'tile:#53565b'), drop: eaves }
    const at = (a: Vec2, b: Vec2, paint: (w: number) => void) => alongEdge(k, a, b, paint)
    at([u1, v1], [u0, v1], (w) => {
      panel(k, 0, w, eaves, high, 0, hung)
      for (const f of [0.27, 0.73]) {
        const x = f * w,
          half = Math.min(0.75, w * 0.17)
        k.box(x, high - 0.82, 0.02, 2 * half, 1.05, 0.05, options.frame ?? '#f0efea')
        for (const s of [-1, 1])
          k.box(x + s * (half / 2 - 0.01), high - 0.82, 0.036, half - 0.09, 0.93, 0.04, 'glass:#354153')
      }
    })
    // Beside a hip the front of the room stands clear of the tiles.
    const hip = Math.min(...[u0, u1].map((u) => roofHeight(plan.main.planes, [u, v0])))
    if (hip < high - 0.03) at([u0, v0], [u1, v0], (w) => panel(k, 0, w, hip - 0.05, high, 0, hung))
    at([u1, v0], [u1, v1], (w) => panel(k, 0, w, eaves, high, 0, shaded(hung, 0.95)))
    at([u0, v1], [u0, v0], (w) => panel(k, 0, w, eaves, high, 0, shaded(hung, 0.95)))
    k.box((u0 + u1) / 2, high + 0.04, -(v0 + v1 + 0.12) / 2, u1 - u0 + 0.22, 0.16, v1 - v0 + 0.12, '#5d5f61')
    k.box((u0 + u1) / 2, high + 0.02, -v1 - 0.13, u1 - u0 + 0.24, 0.2, 0.035, options.trim ?? '#e9e8e1')
  }
  if (!front) return
  // Work on the front slope: X to the right, Y up the tiles, +Z off the roof.
  const pitch = Math.atan(front[1])
  const slope = (u: number, f: number, paint: () => void) => {
    const v = f * top
    const y = roofHeight(plan.main.planes, [u, v])
    k.at(u, y, -v, 0, paint)
  }
  const lean = pitch - Math.PI / 2
  // Keep everything on the front slope, clear of a hip and of the party walls.
  const room = (low: number, high: number, half: number, wish: number) => {
    const spans = [low, high].map((v) => slopeAt(plan, front, v))
    if (!spans[0] || !spans[1]) return
    const l = Math.max(spans[0][0], spans[1][0]) + 0.2 + half,
      r = Math.min(spans[0][1], spans[1][1]) - 0.2 - half
    return l > r ? undefined : Math.max(l, Math.min(r, wish))
  }
  const usual = loft.includes('lights')
    ? [0.17, 0.83]
    : loft.includes('light')
      ? [plan.side > 0 ? 0.36 : 0.64]
      : []
  const lights = options.roofLights ?? usual
  for (const f of lights) {
    const at = 0.62 * top,
      half = 0.57 * Math.cos(pitch)
    const u = room(at - half, at + half, 0.42, wide * f)
    if (u !== undefined)
      slope(u, 0.62, () => {
        k.box(0, 0.03, 0, 0.84, 1.14, 0.09, '#4a4643', lean)
        k.box(0, 0.05, 0, 0.68, 0.98, 0.09, 'glass:#4a5b69', lean)
      })
  }
  if (loft.includes('solar')) {
    // Whole columns first. A short slope beside a hip takes one row.
    const long = Math.min(1.62, (top / Math.cos(pitch)) * 0.33),
      half = (long / 2) * Math.cos(pitch)
    for (const rows of [[0.26, 0.6], [0.26]]) {
      const spans = [
        slopeAt(plan, front, rows[0] * top - half),
        slopeAt(plan, front, rows.at(-1)! * top + half),
      ]
      if (!spans[0] || !spans[1]) continue
      const l = Math.max(spans[0][0], spans[1][0]) + 0.25,
        r = Math.min(spans[0][1], spans[1][1]) - 0.25
      const cols = Math.min(5, Math.floor((r - l) / 1.02))
      if (cols < 2) continue
      for (const f of rows)
        for (let i = 0; i < cols; i++)
          slope((l + r) / 2 + (i - (cols - 1) / 2) * 1.02, f, () => {
            k.box(0, 0.08, 0, 1, long, 0.04, 'glass:#1d2a44', lean)
          })
      break
    }
  }
  if (loft.includes('dormer')) {
    const half = 0.72
    const u = room(top * 0.3, top * 0.75, half, wide / 2)
    if (u === undefined) return
    const from = roofHeight(plan.main.planes, [u, top * 0.3])
    gablet(k, plan, {
      u0: u - half,
      u1: u + half,
      front: top * 0.3,
      eaves: Math.min(ridge - 0.75, from + 1.15),
      apex: Math.min(ridge - 0.1, from + 1.75),
      wall: options.upper ?? options.wall ?? 'brick',
      from: from - 0.1,
    })
    k.at(u, 0, -top * 0.3, 0, () => {
      k.box(0, from + 0.6, 0.02, 1.08, 0.94, 0.05, options.frame ?? '#f0efea')
      for (const s of [-1, 1]) k.box(s * 0.265, from + 0.6, 0.034, 0.44, 0.82, 0.04, 'glass:#354153')
    })
    for (const s of [-1, 1]) {
      const a: Vec2 = s < 0 ? [u - half, top * 0.95] : [u + half, top * 0.3]
      const b: Vec2 = s < 0 ? [u - half, top * 0.3] : [u + half, top * 0.95]
      alongEdge(k, a, b, (w) =>
        panel(k, 0, w, from - 0.2, Math.min(ridge - 0.75, from + 1.15), 0, flat('slate:#8d8f92', 1.5))
      )
    }
  }
}
