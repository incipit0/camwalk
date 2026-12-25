import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { beam } from './conduitShell'
import { sheet, type P3 } from './placeParts'

// Parts shared by the homes on the south side of Storey's Way and by the
// blocks for Pinchin Riley House and Beaufort House. Unless noted, they are
// drawn on a wall: X runs left to right as seen from outdoors, Z points
// outdoors and Y is the height above the floor of the building.

/** Upright rectangle that keeps the courses of its wall in line. */
export function quad(k: Kit, l: number, r: number, y: number, Y: number, z: number, finish: string) {
  if (r - l < 1e-3 || Y - y < 1e-3) return
  k.tri([l, y, z], [r, y, z], [r, Y, z], finish)
  k.tri([l, y, z], [r, Y, z], [l, Y, z], finish)
}

/** Six over six sash in a raised frame, centred at x and y. */
export function sixPane(k: Kit, x: number, y: number, w: number, h: number, paint: string) {
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + 0.01), y, 0.03, 0.13, h + 0.14, 0.09, paint)
    k.box(x, y + s * (h / 2 + 0.01), 0.03, w, 0.12, 0.09, paint)
    // The upper sash slides in front of the lower one.
    const z = s > 0 ? 0.056 : 0.042
    quad(k, x - w / 2, x + w / 2, s > 0 ? y : y - h / 2, s > 0 ? y + h / 2 : y, z, 'glass:#354153')
    const middle = y + (s * h) / 4
    quad(k, x - w / 2, x + w / 2, middle - 0.013, middle + 0.013, z + 0.006, paint)
    for (const t of [-1, 1]) {
      const bar = x + (t * w) / 6
      quad(k, bar - 0.013, bar + 0.013, s > 0 ? y : y - h / 2, s > 0 ? y + h / 2 : y, z + 0.006, paint)
    }
  }
  k.box(x, y, 0.03, w, 0.06, 0.05, paint)
}

/**
 * Roof planes in the frame of a house. The first edge of each is its level
 * eave, from left to right as seen from outdoors. It carries the gutter.
 */
export function planes(k: Kit, finish: string, trim: string, gutter: string, ...rings: P3[][]) {
  for (const ring of rings) {
    sheet(k, ring, finish)
    sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.06, z]).reverse(), trim)
    const [a, b] = ring,
      d = Math.hypot(b[0] - a[0], b[2] - a[2]),
      out = [-(b[2] - a[2]) / d, (b[0] - a[0]) / d]
    const moved = (p: P3, r: number, y: number): P3 => [p[0] + out[0] * r, p[1] + y, p[2] + out[1] * r]
    beam(k, moved(a, 0.01, -0.06), moved(b, 0.01, -0.06), 0.17, 0.04, trim)
    beam(k, moved(a, 0.075, -0.01), moved(b, 0.075, -0.01), 0.09, 0.1, gutter)
  }
}

type Dormer = {
  /** Width, foot and head of the front. */
  w: number
  low: number
  top: number
  /** Rise of the main roof for each metre along the plan. */
  pitch: number
  /** Finish of the sides and of the front around the window. */
  side: string
  roof: string
  over?: number
  /** Height of a tiled hat above the head, and how far its hip runs back. Zero gives a gable. */
  hat?: Vec2
  trim?: string
}
/** A dormer whose front stands on the current wall frame, with its foot on the slope behind. */
export function dormer(k: Kit, d: Dormer, paint: () => void) {
  const { w, low, top, pitch, side, roof, over = 0.18, hat, trim = side } = d
  const r = w / 2,
    back = (low - top) / pitch
  quad(k, -r, r, low, top, 0, side)
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [s * r, low, 0],
      [s * r, top, back],
      [s * r, top, 0],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), side)
  }
  const R = r + over
  if (!hat) k.box(0, top + 0.06, (over + back) / 2 - 0.05, 2 * R, 0.14, over - back + 0.1, roof)
  else {
    const [h, run] = hat,
      deep = (y: number) => (low - y) / pitch,
      peak: P3 = [0, top + h, over - run],
      end: P3 = [0, top + h, deep(top + h)]
    for (const s of [-1, 1]) {
      const plane: P3[] = [[s * R, top, over], [s * R, top, back], end, peak]
      sheet(k, s > 0 ? plane : [plane[1], plane[0], plane[3], plane[2]], roof)
      k.box(s * R, top - 0.03, (over + back) / 2, 0.04, 0.1, over - back, trim)
    }
    const face: P3[] = [[-R, top, over], [R, top, over], peak]
    if (run) sheet(k, face, roof)
    else {
      sheet(
        k,
        [
          [-r, top, 0],
          [r, top, 0],
          [0, top + (h * r) / R, 0],
        ],
        side
      )
      for (const s of [-1, 1]) beam(k, [s * R, top - 0.05, over], [0, top + h - 0.05, over], 0.14, 0.04, trim)
    }
    sheet(
      k,
      [
        [-R, top - 0.02, back],
        [R, top - 0.02, back],
        [R, top - 0.02, over],
        [-R, top - 0.02, over],
      ],
      trim
    )
    if (run) k.box(0, top - 0.03, over, 2 * R, 0.1, 0.04, trim)
    k.rod(...peak, ...end, 0.07, roof, 6)
  }
  paint()
}

type Arch = {
  /** Middle, width, springing level and depth of the recess. */
  at: number
  w: number
  spring: number
  deep: number
  floor: number
  lining: string
  step?: string
}
/** A stretch of wall with one round-headed recess. The caller fits the door at the back of it. */
export function archedWall(k: Kit, [l, r]: Vec2, [low, high]: Vec2, a: Arch, finish: string) {
  const { at, w, spring, deep, floor, lining, step = 'stone:#bdb5a6' } = a,
    R = w / 2,
    n = 10
  quad(k, l, at - R, low, high, 0, finish)
  quad(k, at + R, r, low, high, 0, finish)
  quad(k, at - R, at + R, low, floor, 0, step)
  quad(k, at - R, at + R, floor, spring + R, -deep, lining)
  const arc = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = (Math.PI * i) / n
    return [at - R * Math.cos(t), spring + R * Math.sin(t)]
  })
  arc.slice(1).forEach(([x, y], i) => {
    const [u, v] = arc[i]
    sheet(
      k,
      [
        [u, high, 0],
        [u, v, 0],
        [x, y, 0],
        [x, high, 0],
      ],
      finish
    )
    sheet(
      k,
      [
        [u, v, 0],
        [u, v, -deep],
        [x, y, -deep],
        [x, y, 0],
      ],
      lining
    )
  })
  for (const s of [-1, 1])
    k.at(at + s * R, 0, -deep / 2, (-s * Math.PI) / 2, () =>
      quad(k, -deep / 2, deep / 2, floor, spring, 0, lining)
    )
  sheet(
    k,
    [
      [at - R, floor, 0],
      [at + R, floor, 0],
      [at + R, floor, -deep],
      [at - R, floor, -deep],
    ],
    step
  )
}

/** Raised ring and jambs around a round-headed opening. */
export function archRing(
  k: Kit,
  { at, w, spring }: Pick<Arch, 'at' | 'w' | 'spring'>,
  low: number,
  wide: number,
  proud: number,
  finish: string,
  n = 10
) {
  const R = w / 2
  for (let i = 0; i < n; i++) {
    const p = (r: number, j: number): P3 => {
      const t = (Math.PI * j) / n
      return [at - r * Math.cos(t), spring + r * Math.sin(t), proud]
    }
    sheet(k, [p(R, i), p(R, i + 1), p(R + wide, i + 1), p(R + wide, i)], finish)
    const [a, b] = [p(R + wide, i), p(R + wide, i + 1)]
    sheet(k, [a, b, [b[0], b[1], 0], [a[0], a[1], 0]], finish)
  }
  for (const s of [-1, 1])
    k.box(at + s * (R + wide / 2), (low + spring) / 2, proud / 2, wide, spring - low, proud, finish)
}

/** Where a convex outline is crossed at a height. */
function across(ring: Vec2[], y: number): Vec2 | undefined {
  const xs = ring.flatMap(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b < y === d < y ? [] : [a + ((c - a) * (y - b)) / (d - b)]
  })
  return xs.length < 2 ? undefined : [Math.min(...xs), Math.max(...xs)]
}

/**
 * Lapped boards over a convex upright outline, listed anticlockwise. The lower
 * edge of each one stands proud. `wave` leaves that edge as it was sawn.
 */
export function lapped(k: Kit, ring: Vec2[], finish: string, gap = 0.2, wave = 0) {
  const ys = ring.map(([, y]) => y),
    low = Math.min(...ys),
    high = Math.max(...ys),
    n = Math.max(1, Math.round((high - low) / gap)),
    lift = (high - low) / n
  sheet(
    k,
    ring.map(([x, y]) => [x, y, 0.004]),
    finish
  )
  for (let i = 0; i < n; i++) {
    const y = low + i * lift,
      foot = across(ring, y + 0.002),
      head = across(ring, y + lift - 0.002)
    if (!foot || !head || foot[1] - foot[0] < 0.08) continue
    const parts = wave ? Math.max(1, Math.round((foot[1] - foot[0]) / 0.8)) : 1
    const at = (t: number, s: Vec2) => s[0] + (s[1] - s[0]) * t,
      dip = (j: number) => (wave && i ? wave * Math.sin(i * 5.3 + j * 2.1 + ring[0][0]) : 0)
    for (let j = 0; j < parts; j++) {
      const [t, u] = [j / parts, (j + 1) / parts]
      const a: P3 = [at(t, foot), y + dip(j), 0.05],
        b: P3 = [at(u, foot), y + dip(j + 1), 0.05]
      const c: P3 = [at(u, head), y + lift, 0.012],
        d: P3 = [at(t, head), y + lift, 0.012]
      sheet(k, [a, b, c, d], finish)
      sheet(k, [[a[0], a[1], 0.004], [b[0], b[1], 0.004], b, a], 'matte:#15130f')
    }
  }
}

/** Upright joints over a convex outline of boarding, listed anticlockwise. */
export function joints(k: Kit, ring: Vec2[], finish: string, gap = 0.28, z = 0.006) {
  const flipped = ring.map(([x, y]): Vec2 => [y, x]),
    xs = ring.map(([x]) => x),
    from = Math.min(...xs),
    n = Math.round((Math.max(...xs) - from) / gap)
  for (let i = 1; i < n; i++) {
    const x = from + ((Math.max(...xs) - from) * i) / n,
      cut = across(flipped, x)
    if (cut) quad(k, x - 0.012, x + 0.012, cut[0] + 0.01, cut[1] - 0.01, z, finish)
  }
}

/** Corner stones on the current wall, long and short in turn. `side` runs in from the corner. */
export function quoins(
  k: Kit,
  x: number,
  side: 1 | -1,
  [low, high]: Vec2,
  finishes: [string, string?],
  wide: Vec2 = [0.5, 0.3],
  z = 0.014
) {
  const n = Math.round((high - low) / 0.31),
    lift = (high - low) / n
  for (let i = 0; i < n; i++) {
    const tint = finishes[i % 2]
    if (!tint) continue
    const w = finishes[1] ? wide[0] : wide[i % 2],
      [l, r] = side > 0 ? [x, x + w] : [x - w, x]
    quad(k, l, r, low + i * lift + 0.008, low + (i + 1) * lift - 0.008, z, tint)
  }
}

/** Climbing plant over a rectangle of wall. Use it with a rigid height, because its leaves are shaded. */
export function vine(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  { seed = 1, leaves = 9, tints = ['#a9bd8b', '#93ab76', '#bccb98', '#86a070'], size = 0.42 } = {}
) {
  const rand = rng(Math.round(seed * 997) + 17)
  for (let j = Math.round((r - l) * (high - low) * leaves); j > 0; j--) {
    const t = rand(),
      // Thinner towards the top.
      s = rand() ** 1.3,
      x = l + (r - l) * t,
      y = low + (high - low) * s,
      reach = size * (0.7 + rand(0.6)),
      lean = rand(1.6) - 0.8,
      out = 0.12 + rand(0.35)
    leafCard(
      k,
      (u, v) => [
        x + (u * 0.22 + v * lean) * reach,
        y + (v * 0.8 - u * 0.14 * lean - 0.2) * reach,
        0.03 + v * out * reach,
      ],
      tints[Math.floor(rand(tints.length))],
      [0.62, 1.05]
    )
  }
}
