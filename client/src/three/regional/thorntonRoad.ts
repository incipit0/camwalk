import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { face as upward } from './eddingtonGround'
import { raisedFootway } from './footways'
import type { Place } from './placePainters'
import { road } from './places/plans/thorntonSouth'
import { clearance } from './roadSection'
import { strip } from './ruralParts'

// Carriageway, kerbs, verges and footways of Thornton Road, from the corner
// kerbs of Huntingdon Road to the bend by Thornton Way. The survey puts the
// middle of the real road 1.3 to 2.7 m south-east of the mapped line, and the
// mapped houses about 0.6 m north-west of their roofs. The road therefore lies
// 1.1 m off the line here, and joins it at both ends. A raised pavement along
// the mapped line would stand in the south-east lane, so feet stay on the
// ground. The kerbs are low to match, with the footways flat behind them.
export type Side = 1 | -1
/** A value that changes evenly between pairs of distance and value. */
const taper =
  (...flat: number[]) =>
  (s: number) => {
    let i = 2
    while (i < flat.length - 2 && s > flat[i]) i += 2
    const t = Math.max(0, Math.min(1, (s - flat[i - 2]) / (flat[i] - flat[i - 2])))
    return flat[i - 1] + (flat[i + 1] - flat[i - 1]) * t
  }
const start = 14,
  court = 194.9,
  brambles = 62,
  half = 4.43,
  near = brambles - half,
  far = brambles + half
/** Offsets of the kerb, and of both edges of the footway. The north-west side is 1. */
const lines = {
  1: {
    kerb: taper(
      start,
      2.95,
      20,
      2.1,
      56,
      2.1,
      68,
      1.6,
      133.4,
      1.6,
      135.4,
      2.93,
      149.4,
      2.93,
      151.4,
      1.6,
      322,
      1.6,
      338,
      2.95
    ),
    front: () => 2.95,
    back: taper(start, 6, 18, half, 360, half),
    knots: [18, 20, 56, 68, 133.4, 135.4, 149.4, 151.4, 322, 338],
  },
  // The gardens before The Brambles reach the edge of the mapped footway, so
  // the verge on this side begins beyond it.
  [-1]: {
    kerb: taper(start, 2.95, near, 2.95, far, 3.8, 322, 3.8, 338, 2.95),
    front: taper(start, 2.95, near, 2.95, far, 5.2, 322, 5.2, 338, 2.95),
    back: taper(start, 6.9, 22, half, near, half, far, 6.8, 322, 6.8, 338, half),
    knots: [22, near, far, 322, 338],
  },
}
/** Drives and paths across the verges. Beyond the homes drawn here they face the middle of each plot. */
export const crossings: Record<Side, Vec2[]> = {
  1: [
    [43, 46.6],
    [53.2, 59.6],
    [74.3, 79.7],
    [94, 96.2],
    [107, 117],
    [215.4, 218.6],
    [228.4, 231.6],
    [250.4, 253.6],
    [265.4, 268.6],
    [274.4, 277.6],
    [289, 292.2],
    [296.4, 299.6],
    [309.4, 312.6],
  ],
  [-1]: [
    [22.4, 26.2],
    [31.6, 35.3],
    [43.4, 54.1],
    [84.6, 89.6],
    [97, 102.2],
    [117.3, 123.3],
    [129, 134.9],
    [147, 150.2],
    [157, 160.2],
    [173.6, 176.8],
    [192, 195.2],
    [203, 206.2],
    [219, 222.2],
    [235, 238.2],
    [250.6, 253.8],
    [271, 274.2],
    [286, 289.2],
  ],
}
/** Side roads, with the radius of the corner kerb before and after each one. */
const mouths: Record<Side, [s: number, before: number, after: number][]> = {
  1: [[court, 1.35, 1.35]],
  [-1]: [
    [brambles, 0, 1.4],
    [306.2, 1.4, 1.4],
  ],
}
const tar = 'asphalt:#c0bcb3',
  path = 'asphalt:#98948d',
  turf = 'grass:#7d9d58',
  stone = 'pavement:#c9c3b6',
  face = 'pavement:#968f83',
  level = -0.012,
  // Footways and verges, a little below the ground that carries the feet
  flat = -0.007

export const thorntonRibbon: NonNullable<Place['ribbon']> = (k, f, index, section) => {
  if (f.id === 'w4076058') {
    // The Brambles. Its carriageway and footways share the tarmac of this road
    // in the laser intensity of 2023, with no verge between them.
    const { point, half } = section,
      y = -0.009
    strip(k, section, -half, half, tar, y)
    for (const side of [-1, 1]) {
      raisedFootway(f, index, side, section, {
        tri: (a, b, c, tint, uv) =>
          tint.startsWith('pavement') ? upward(k, a, b, c, path) : upward(k, a, b, c, tint, uv),
        groundWall: (...wall) => k.groundWall(...wall),
      })
      // The footway drops below the road at the junction. Close the step between them.
      const at = (end: number, y: number) => point(end, side * half, y),
        [a, b] = side > 0 ? [1, 0] : [0, 1]
      k.groundWall(at(a, -0.05), at(a, y), at(b, y), at(b, -0.05), tar)
    }
    return
  }
  const total = section.d
  /** A band between two offsets and two distances up the road. */
  const band = (
    side: Side,
    [a, b]: Vec2,
    q: (s: number) => number,
    Q: (s: number) => number,
    y: (s: number) => number,
    Y: (s: number) => number,
    finish: string
  ) =>
    strip(
      k,
      section,
      [side * q(b), side * q(a)],
      [side * Q(b), side * Q(a)],
      finish,
      [
        [y(b), y(a)],
        [Y(b), Y(a)],
      ],
      (total - b) / total,
      (total - a) / total
    )
  const along = (stops: number[], paint: (span: Vec2, middle: number) => void) =>
    [...new Set(stops)]
      .sort((a, b) => a - b)
      .forEach((b, i, all) => {
        if (i && b - all[i - 1] > 0.01) paint([all[i - 1], b], (b + all[i - 1]) / 2)
      })
  const fixed = (y: number) => () => y

  along([start - 0.2, total, ...lines[1].knots, ...lines[-1].knots], (span) =>
    band(1, span, (s) => -lines[-1].kerb(s), lines[1].kerb, fixed(level), fixed(level), tar)
  )
  for (const side of [1, -1] as Side[]) {
    const { kerb, front, back, knots } = lines[side],
      gaps = crossings[side],
      ends = mouths[side].map(([s, r, R]): Vec2 => [s - half - r, s + half + R]),
      inside = (list: Vec2[], s: number) => list.some(([a, b]) => s > a && s < b)
    // The street from the bend by Thornton Way crosses the end of the north-west pavement.
    const end = side > 0 ? total - 2.7 : total
    /** One where the kerb stands up, falling to zero at each drive and corner. */
    const drops = [...gaps, ...ends, [total - clearance, total + 1]]
    const lift = (s: number) =>
      Math.min(
        1,
        ...drops.map(([a, b]) => (s > a && s < b ? 0 : Math.min(Math.abs(s - a), Math.abs(s - b)) / 0.9))
      )
    /** Both edges of the kerbstone. Its back meets the grass or the tarmac behind. */
    const top = (s: number) => -0.004 + lift(s) * 0.034,
      rear = (s: number) => -0.004 + lift(s) * 0.022
    const stops = [
      start,
      end,
      ...knots,
      ...drops.flatMap(([a, b]) => [a - 0.9, a, b, b + 0.9]),
      ...mouths[side].flatMap(([s]) => [s - half, s + half]),
    ].filter((s) => s >= start && s <= end)
    const edge = (s: number) => kerb(s) + 0.13
    along(stops, (span, s) => {
      const corner = inside(ends, s),
        mouth = mouths[side].some(([c]) => Math.abs(s - c) < half),
        drive = inside(gaps, s)
      if (corner) {
        // Tarmac below the side road, out to the back of the footway
        band(side, span, kerb, (t) => back(t) + 0.3, fixed(level - 0.004), fixed(level - 0.006), tar)
      } else {
        band(side, span, kerb, edge, top, rear, stone)
        const [a, b] = span.map((t) => [road(t, -side * kerb(t)), top(t)] as const)
        const [p, q] = side > 0 ? [b, a] : [a, b]
        k.groundWall(
          [p[0][0], p[1], p[0][1]],
          [p[0][0], -0.04, p[0][1]],
          [q[0][0], -0.04, q[0][1]],
          [q[0][0], q[1], q[0][1]],
          face
        )
        if (front(s) - kerb(s) > 0.14)
          band(
            side,
            span,
            edge,
            (t) => Math.max(front(t), edge(t)),
            rear,
            fixed(flat + (drive ? 0 : 0.002)),
            drive ? path : turf
          )
      }
      if (mouth) return
      band(
        side,
        span,
        (t) => Math.max(front(t), edge(t)),
        back,
        (t) => (front(t) - kerb(t) > 0.14 ? flat : rear(t)),
        fixed(flat),
        path
      )
      // Fall to the lawns, or to the level of a drive.
      band(
        side,
        span,
        back,
        (t) => back(t) + (drive ? 0.45 : 0.28),
        fixed(flat),
        fixed(drive ? -0.034 : -0.1),
        drive ? path : turf
      )
    })
    for (const [c, ...radii] of mouths[side])
      for (const [i, r] of radii.entries()) {
        if (!r) continue
        const way = i ? 1 : -1
        // Rounded end of a verge, with its kerb
        const s0 = c + way * (half + r),
          arc = Array.from({ length: 5 }, (_, i) => (i * Math.PI) / 8)
        const at = (a: number, radius: number, y: number): [number, number, number] => {
          const [x, z] = road(s0 - way * radius * Math.sin(a), -side * (front(s0) - radius * Math.cos(a)))
          return [x, y, z]
        }
        const turn = way * side < 0
        const tri = (p: number[], q: number[], v: number[], finish: string) =>
          k.tri(...((turn ? [p, v, q] : [p, q, v]) as [Vec3, Vec3, Vec3]), finish)
        arc.slice(1).forEach((b, i) => {
          const a = arc[i]
          tri(at(0, 0, -0.004), at(b, r - 0.13, -0.003), at(a, r - 0.13, -0.003), turf)
          tri(at(a, r - 0.13, -0.002), at(b, r - 0.13, -0.002), at(b, r, -0.004), stone)
          tri(at(a, r - 0.13, -0.002), at(b, r, -0.004), at(a, r, -0.004), stone)
        })
      }
  }
  markings(k)
}
type Vec3 = [number, number, number]

/** Broken centre line at the mouth, and gullies along both kerbs. */
function markings(k: Kit) {
  const quad = (s: number, S: number, r: number, R: number, y: number, finish: string) => {
    const middle = (t: number) => (lines[-1].kerb(t) - lines[1].kerb(t)) / 2
    const [a, b, c, d] = [
      road(s, middle(s) + r),
      road(s, middle(s) + R),
      road(S, middle(S) + R),
      road(S, middle(S) + r),
    ]
    k.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], finish)
    k.tri([a[0], y, a[1]], [c[0], y, c[1]], [d[0], y, d[1]], finish)
  }
  for (const s of [16, 22, 28, 34]) quad(s, s + 4, -0.05, 0.05, level + 0.006, 'marking:#dcdacf')
  const gap = (s: number) => (lines[-1].kerb(s) + lines[1].kerb(s)) / 2 - 0.26
  for (const s of [40, 104, 158, 232, 290])
    for (const side of [-1, 1])
      quad(s, s + 0.5, side * gap(s) - 0.2, side * gap(s) + 0.2, level + 0.006, 'grate:#6d6c69')
}
