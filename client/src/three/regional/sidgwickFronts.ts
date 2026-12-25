import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Shared parts for the four-storey fronts beside the West Road entrance to
// the Sidgwick Site. Openings are cut out of flat cladding, so the reveals
// have a real depth. Each wall is drawn from its left end seen from outside.
export type Point = [number, number, number]
/** Left edge and foot of an opening, then its width and height in metres. */
export type Hole = { x: number; y: number; w: number; h: number }
export const hole = (x: number, y: number, w: number, h: number): Hole => ({ x, y, w, h })

export function along(a: Vec2, b: Vec2, t: number): Vec2 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/** Paint in wall space with the origin at the left end and +Z outdoors. */
export function front(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** Lowest cladding course, following the ground along this wall. */
export function footing(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  return k.scope === 'building' ? -0.12 : wallProfile(a, b, foundationLevel(site), -0.12).base
}

type UV = [number, number]
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string, uv?: UV[]) {
  k.tri(a, b, c, tint, uv && [uv[0], uv[1], uv[2]])
  k.tri(a, c, d, tint, uv && [uv[0], uv[2], uv[3]])
}

/** An upright sheet facing +Z, placed by its left foot. */
export function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  quad(k, [x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], tint)
}

/** Sort the solid stretches between the openings on one level line. */
export function solids(w: number, y: number, holes: Hole[], from = 0): [number, number][] {
  const runs: [number, number][] = []
  let left = from
  for (const o of holes.filter((o) => o.y < y && o.y + o.h > y).sort((a, b) => a.x - b.x)) {
    if (o.x > left + 1e-4) runs.push([left, o.x])
    left = Math.max(left, o.x + o.w)
  }
  if (w > left + 1e-4) runs.push([left, w])
  return runs
}

// Overlap the strips by a millimetre. Shared edges with different
// vertices otherwise leave bright pinholes in the wall.
export function cutWall(
  k: Kit,
  w: number,
  low: number,
  high: number,
  holes: Hole[],
  tint: string,
  z = 0,
  from = 0
) {
  const levels = [low, high]
  for (const o of holes) for (const y of [o.y, o.y + o.h]) if (y > low && y < high) levels.push(y)
  levels.sort((a, b) => a - b)
  for (let i = 1; i < levels.length; i++) {
    const a = levels[i - 1],
      b = levels[i]
    if (b - a < 1e-4) continue
    const lap = i > 1 ? 0.001 : 0
    for (const [l, r] of solids(w, (a + b) / 2, holes, from)) pane(k, l, a - lap, z, r - l, b - a + lap, tint)
  }
}

/** The four sides of an opening, `depth` metres back from the wall face. */
export function lining(k: Kit, o: Hole, depth: number, tints: [string, string, string, string], z = 0) {
  const { x, y, w, h } = o,
    r = x + w,
    t = y + h,
    b = z - depth
  const upright: UV[] = [
    [0, y],
    [depth, y],
    [depth, t],
    [0, t],
  ]
  const level: UV[] = [
    [x, 0],
    [x, depth],
    [r, depth],
    [r, 0],
  ]
  const [left, right, head, foot] = tints
  quad(k, [x, y, z], [x, y, b], [x, t, b], [x, t, z], left, upright)
  quad(k, [r, y, b], [r, y, z], [r, t, z], [r, t, b], right, upright)
  quad(k, [x, t, z], [x, t, b], [r, t, b], [r, t, z], head, level)
  quad(k, [x, y, b], [x, y, z], [r, y, z], [r, y, b], foot, level)
}

/** Pale blades over a dark box. Two triangles each, so a shutter stays cheap. */
export function louvre(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  pitch: number,
  blade: string,
  dark: string
) {
  pane(k, x, y, z, w, h, dark)
  const n = Math.max(1, Math.round(h / pitch)),
    step = h / n
  for (let i = 0; i < n; i++) {
    const b = y + i * step
    // Tip each blade outwards at its foot, like the weathered side of a louvre.
    quad(
      k,
      [x, b + step * 0.14, z + 0.045],
      [x + w, b + step * 0.14, z + 0.045],
      [x + w, b + step * 0.76, z + 0.012],
      [x, b + step * 0.76, z + 0.012],
      blade
    )
  }
}

/** A glazed screen. Posts and rails run the full height and width at the given lines. */
export function screen(
  k: Kit,
  o: Hole,
  z: number,
  posts: number[],
  rails: number[],
  frame: string,
  glass: string,
  bar = 0.06
) {
  const { x, y, w, h } = o
  const lines = [0, ...posts, w]
  const cx = x + w / 2,
    cy = y + h / 2
  for (let i = 1; i < lines.length; i++)
    k.box(x + (lines[i - 1] + lines[i]) / 2, cy, z - 0.02, lines[i] - lines[i - 1], h, 0.03, glass)
  for (const p of lines) {
    const u = Math.min(w - bar / 2, Math.max(bar / 2, p))
    k.box(x + u, cy, z + 0.03, bar, h, 0.1, frame)
  }
  for (const r of [0, ...rails, h]) {
    const v = Math.min(h - bar / 2, Math.max(bar / 2, r))
    k.box(cx, y + v, z + 0.027, w, bar, 0.09, frame)
  }
}

/** A flat roof or floor facing up, over any simple outline. */
export function cover(k: Kit, ring: Vec2[], y: number, tint: string) {
  const at = (i: number): Point => [ring[i][0], y, ring[i][1]]
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(...p)),
    []
  )) {
    const up =
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]) -
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1])
    if (up > 0) k.tri(at(a), at(b), at(c), tint)
    else k.tri(at(a), at(c), at(b), tint)
  }
}

// A strip of the surrounding paving against the foot of the wall. It lies
// over the lawns and just under the mapped paths, so either may cross it.
export function apron(k: Kit, l: number, r: number, depth: number, tint: string, near = 0) {
  if (k.scope === 'building') return
  const y = -0.034
  terrain(k, () => {
    const uv = (x: number, z: number): UV => [x, z]
    k.tri([l, y, near], [l, y, depth], [r, y, depth], tint, [uv(l, near), uv(l, depth), uv(r, depth)])
    k.tri([l, y, near], [r, y, depth], [r, y, near], tint, [uv(l, near), uv(r, depth), uv(r, near)])
  })
}

/** Upright bars under a flat handrail, from the left foot. */
export function balusters(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  pitch: number,
  tint: string
) {
  const n = Math.max(2, Math.round(w / pitch))
  // Flat bars read the same from both sides, at two triangles each.
  for (let i = 0; i <= n; i++) pane(k, x + (w * i) / n - 0.013, y, z, 0.026, h, tint)
  k.box(x + w / 2, y + h, z, w + 0.03, 0.04, 0.05, tint)
  k.box(x + w / 2, y + 0.05, z, w, 0.03, 0.03, tint)
}
