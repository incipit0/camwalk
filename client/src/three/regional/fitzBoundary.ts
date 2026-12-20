import type { Kit } from '../kit'
import type { Vec2 } from '../../geo'

// OSM w136336463 along the museum side of Trumpington Street.
// The four gate centres are n1495669311, n1495669338 (private),
// n1495669346 (main) and n1495669349, south to north.
const south: Vec2 = [221.37, 477.87]
const court: Vec2 = [216.95, 472.94]
const garden: Vec2 = [182.89, 434.54]
const main: Vec2 = [157.7, 406.06]
const north: Vec2 = [134.21, 379.02]
const end: Vec2 = [130.41, 374.27]

// The heads of the two paths must meet the openings even before the
// regional building pack loads. Approximate pier widths on the centreline
// of the mapped wall. The main leaves stand partly open towards the court.
type Kind = 'balustrade' | 'pickets' | 'wicket' | 'leaf' | 'pier' | 'wreath'
function part(a: Vec2, b: Vec2, kind: Kind) {
  const [x, z] = a,
    dx = b[0] - x,
    dz = b[1] - z
  const width = Math.hypot(dx, dz),
    yaw = Math.atan2(-dz, dx)
  const pier = kind === 'wreath' || kind === 'pier'
  const r = pier ? width / 2 : kind === 'balustrade' ? 0.34 : 0.17
  const point = (t: number, side: number): Vec2 => [
    x + t * dx - (side * r * dz) / width,
    z + t * dz + (side * r * dx) / width,
  ]
  return {
    kind,
    width,
    yaw,
    centre: point(0.5, 0),
    points: [point(0, 1), point(0, -1), point(1, -1), point(1, 1)],
    tags: {},
    height: pier ? 2.49 : kind === 'balustrade' ? 2.05 : kind === 'wicket' ? 2.01 : 2.15,
  }
}

const pieces: ReturnType<typeof part>[] = []
// Local coordinates follow the wall. Positive offsets face the street.
function section(a: Vec2, b: Vec2) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const dx = (b[0] - a[0]) / d,
    dz = (b[1] - a[1]) / d
  const point = (t: number, r = 0): Vec2 => [a[0] + t * dx - r * dz, a[1] + t * dz + r * dx]
  const bay = (lo: number, hi: number, kind: Kind) => pieces.push(part(point(lo), point(hi), kind))
  function pier(t: number, w: number, wreath = false) {
    bay(t - w / 2, t + w / 2, wreath ? 'wreath' : 'pier')
  }
  return { d, point, bay, pier }
}

const entrance = section(south, court)
entrance.bay(0, entrance.d - 3.13, 'pickets')
entrance.pier(entrance.d - 2.6, 1.36)

const fence = section(court, garden)
fence.pier(2.6, 1.36)
for (let i = 0; i < 4; i++) {
  const t = 2.6 + (i * (fence.d - 4.26)) / 4
  const u = 2.6 + ((i + 1) * (fence.d - 4.26)) / 4
  fence.bay(t + 0.31, u - 0.31, 'pickets')
  fence.pier(u, i === 3 ? 1.36 : 0.81)
}
// Closed garden wicket, unlike the step-free entrance to its south.
fence.bay(fence.d - 1, fence.d + 1, 'wicket')

for (const side of [-1, 1]) {
  // Keep the facing direction towards the street on both sides.
  const { d, point, bay, pier } = side < 0 ? section(garden, main) : section(main, north)
  const at = (t: number) => (side < 0 ? d - t : t)
  const intervals = [4.18, 10.87, 19.41, 27.62, d - 1.66]
  for (const [i, t] of intervals.entries()) {
    const w = i < 2 ? 1.48 : i === 4 ? 1.36 : 0.87
    pier(at(t), w, i < 2)
    if (i) {
      const last = intervals[i - 1]
      const l = at(last + 0.38),
        r = at(t - 0.38)
      bay(Math.min(l, r), Math.max(l, r), 'balustrade')
    }
  }
  const hinge = point(at(3.49)),
    tip = point(at(1.32), -0.37)
  pieces.push(side < 0 ? part(hinge, tip, 'leaf') : part(tip, hinge, 'leaf'))
}

const corner = section(north, end)
corner.pier(1.66, 1.36)
corner.bay(2.14, corner.d, 'pickets')

export const fitzBoundary = pieces.map((piece, i) => ({ ...piece, id: 'fitz-boundary-' + i }))

// Match the back of the original w3993100 pavement to the wall. Taper
// back to the ordinary width beyond the ends of the museum gardens.
type Point = [number, number, number]
function edge([x, , z]: Point): Point | undefined {
  if (z < 370 || z > 476) return
  const [a, b] = z < 379 ? [end, north] : z < 406 ? [north, main] : z < 435 ? [main, garden] : [garden, court]
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    d = Math.hypot(dx, dz)
  const t = ((x - a[0]) * dx + (z - a[1]) * dz) / (d * d)
  // End each panel just inside the plinth to cover the shallow kinks.
  return [a[0] + dx * t - (0.12 * dz) / d, 0.004, a[1] + dz * t + (0.12 * dx) / d]
}

export function museumFlags(k: Kit, p: Point, q: Point, far: number, d: number, foot: string) {
  const u = edge(p),
    v = edge(q)
  if (!u && !v) return
  // Continue the same UVs over the pavement. The last panel turns the
  // corner of the wall beyond the courtyard entrance.
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    len = Math.hypot(dx, dz)
  function uv([x, , z]: Point): Vec2 {
    const a = x - p[0],
      b = z - p[2]
    return [0.87 * (far + (dx * b - dz * a) / len), (0.87 * d * (a * dx + b * dz)) / (len * len)]
  }
  const tip: Point = v ?? [south[0], 0.004, south[1]]
  if (u) k.tri(p, u, tip, foot, [uv(p), uv(u), uv(tip)])
  k.tri(p, tip, q, foot, [uv(p), uv(tip), uv(q)])
}
