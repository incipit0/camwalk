import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { pavementEdge } from '../pavementEdge'
import { footWidth, profiles } from './roadSection'
import { raisedFootway } from './footways'
import type { Place } from './placePainters'
import { strip } from './ruralParts'

// One side of an estate road: half the carriageway, a kerb, a grass verge cut
// by the drives, and an asphalt footway behind it.
export const road = 'asphalt:#c6c1b7',
  walk = 'asphalt:#aeaaa2',
  crossing = 'asphalt:#b9b4aa',
  mown = 'grass:#7d9c52',
  kerb = 'stone:#b2ada3'
const face = 'stone:#807a6f'

type Line = [s: number, kerb: number, inner: number, outer: number][]
export type Kerbside = {
  /** Offsets of the kerb and of both edges of the footway, from the start of the way. */
  line: Line
  /** Drives across the verge, from one distance to another. */
  drives: Vec2[]
  /** Where a side road leaves no kerb. */
  open?: Vec2[]
}
type Ribbon = NonNullable<Place['ribbon']>

const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Offsets at a distance along the way. */
function edges(line: Line, s: number) {
  const i = Math.max(
      1,
      line.findIndex((p) => p[0] >= s)
    ),
    [a, b] = [line[i - 1], line[i]],
    t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])))
  return [1, 2, 3].map((j) => mix(a[j], b[j], t))
}

export function kerbside(
  k: Kit,
  f: Parameters<Ribbon>[1],
  index: number,
  section: Parameters<Ribbon>[3],
  side: 1 | -1,
  plan: Kerbside
) {
  const { point, d, half } = section,
    from = profiles.get(f)!.stations[index],
    end = from + d
  // Walkers rise from 30 mm at the mapped edge of the road to 66 mm at the
  // back of its raised footway, and stand on the ground beyond. Give the verge
  // or footway there the same profile.
  const width = footWidth(f),
    crown = half + width,
    toe = crown + 0.43
  const lift = (r: number) =>
    r < half
      ? 0.018
      : r <= crown
        ? 0.03 + (0.036 * (r - half)) / width
        : r < toe
          ? (0.066 * (toe - r)) / (toe - crown)
          : 0
  // Height of the walking surface at each station, from 0 at a junction to 1.
  const a = point(0, side * half, 0),
    b = point(1, side * half, 0),
    run = Math.hypot(b[0] - a[0], b[2] - a[2])
  const rises: [t: number, u: number, from: number, to: number][] = []
  raisedFootway(f, index, side, section, undefined, (p, _q, _r, v) => {
    const at = (q: number[]) => Math.hypot(q[0] - a[0], q[2] - a[2]) / run
    rises.push([at(p), at(v), (p[1] + 0.037) / 0.067, (v[1] + 0.037) / 0.067])
  })
  const rise = (t: number, mid: number) => {
    const r = rises.find(([p, q]) => mid > p && mid < q)
    return r ? mix(r[2], r[3], (t - r[0]) / (r[1] - r[0])) : 0
  }
  const inside = (list: Vec2[] | undefined, s: number) => list?.some(([p, q]) => s > p && s < q)
  const cuts = [
    0,
    1,
    ...rises.flatMap(([p, q]) => [p, q]),
    ...[...plan.drives, ...(plan.open ?? [])]
      .flat()
      .concat(plan.line.map((p) => p[0]))
      .filter((s) => s > from && s < end)
      .map((s) => (s - from) / d),
  ].sort((p, q) => p - q)
  cuts.slice(1).forEach((u, i) => {
    const t = cuts[i],
      mid = (t + u) / 2
    if (u - t < 1e-4) return
    const s = from + mid * d
    const [A, B] = [t, u].map((v) => edges(plan.line, from + v * d)),
      up = [rise(t, mid), rise(u, mid)]
    const drive = inside(plan.drives, s),
      open = inside(plan.open, s)
    strip(k, section, 0, [side * A[0], side * B[0]], road, -0.009, t, u)
    const heightAt = (r: number, e: number, low: number) => mix(low, lift(r) || -0.008, up[e])
    /** A surface between two offsets. `low` is its height across a junction. A ramp starts at the kerb. */
    const surface = (from: Vec2, to: Vec2, finish: string, low: number, ramp = false) => {
      const breaks = [0, 1]
      if (ramp) breaks.push(Math.min(0.9, 0.45 / (to[0] - from[0])))
      for (const r of [half, crown, toe])
        if (r > Math.min(...from) + 0.02 && r < Math.max(...to) - 0.02)
          breaks.push(Math.max(0.01, Math.min(0.99, (r - from[0]) / (to[0] - from[0]))))
      const stops = [...new Set(breaks)].sort((p, q) => p - q)
      stops.slice(1).forEach((q, j) => {
        const p = stops[j],
          at = (v: number): Vec2 => [mix(from[0], to[0], v), mix(from[1], to[1], v)]
        const height = (v: number) => at(v).map((r, e) => (ramp && !v ? -0.001 : heightAt(r, e, low))) as Vec2
        const [l, r] = [at(p), at(q)].map((v) => v.map((w) => side * w) as Vec2)
        strip(k, section, l, r, finish, [height(p), height(q)], t, u)
      })
    }
    const lip: Vec2 = [A[0], B[0]],
      back: Vec2 = [A[0] + 0.13, B[0] + 0.13]
    if (!open) {
      // Dropped at each drive, and close to level with the road at a junction
      const top = up.map((v) => (drive ? 0 : 0.004 + v * Math.max(0.014, lift(A[0]) - 0.004))) as Vec2
      strip(
        k,
        section,
        lip.map((r) => side * r) as Vec2,
        back.map((r) => side * r) as Vec2,
        kerb,
        [top, top],
        t,
        u
      )
      const p = (v: number, e: 0 | 1, h: number) => point(v, side * lip[e], h)
      const ring = [p(t, 0, -0.012), p(t, 0, top[0]), p(u, 1, top[1]), p(u, 1, -0.012)] as const
      if (side > 0) k.groundWall(...ring, face)
      else k.groundWall(ring[3], ring[2], ring[1], ring[0], face)
    }
    const inner: Vec2 = [Math.max(back[0], A[1]), Math.max(back[1], B[1])],
      outer: Vec2 = [A[2], B[2]]
    const verge = inner[0] - back[0] + inner[1] - back[1] > 0.1
    // The corners of a side road have their own kerbs and grass
    if (verge && !open) surface(back, inner, drive ? crossing : mown, drive ? -0.024 : -0.036, drive)
    surface(inner, outer, walk, -0.028, drive && !verge)
    // A footway that is raised to its back edge falls to each drive, and
    // stands above the gardens between them.
    if (open || Math.min(...outer) > crown + 0.02) return
    if (drive) surface(outer, [outer[0] + 0.45, outer[1] + 0.45], crossing, -0.028)
    else {
      const [p, q] = [t, u].map((v, e) => point(v, side * outer[e], heightAt(outer[e], e, -0.028)))
      if (side > 0) pavementEdge(k, p, q)
      else pavementEdge(k, q, p)
    }
  })
}
