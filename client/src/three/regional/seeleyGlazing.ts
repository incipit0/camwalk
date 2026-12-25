import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Patent glazing for the History Faculty. The office floors are thin glass
// sheets between close aluminium bars. The reading room steps down from the
// inside corner of the L in tiers of clerestory and sloping glass.
// Bar counts and levels are read from the 2008 and 2010 photographs cited
// with the model, scaled to the 2022 surface survey.
export type Point = [number, number, number]
export const bar = 'enamel:#c6cac7',
  dull = 'metal:#878b89',
  zinc = 'matte:#61676b',
  white = 'enamel:#f1f0ea'
const slot = 'glass:#39434a',
  slab = 'glass:#a39d8d',
  blind = 'glass:#aab8b8'
const panes = ['glass:#6f8288', 'glass:#5d7178', 'glass:#7f9297', blind, 'glass:#687c84']

/** Straight member between two points. Its width stays level. */
export function beam(k: Kit, [x, y, z]: Point, [X, Y, Z]: Point, width: number, depth: number, finish: string) {
  const run = Math.hypot(X - x, Z - z)
  k.at((x + X) / 2, (y + Y) / 2, (z + Z) / 2, run > 1e-4 ? yawOf([x, z], [X, Z]) : 0, () =>
    k.box(0, 0, 0, Math.hypot(run, Y - y), depth, width, finish, 0, 0, Math.atan2(Y - y, run))
  )
}

/** Corners anticlockwise from outside, starting at the lower left. */
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, finish: string, coords?: Vec2[]) {
  k.tri(a, b, c, finish, coords && [coords[0], coords[1], coords[2]])
  k.tri(a, c, d, finish, coords && [coords[0], coords[2], coords[3]])
}

/** Paint in wall space, with +Z facing outdoors to the left of a → b. */
export function face(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

/** Upright rectangle in wall space. */
export function sheet(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, finish: string) {
  if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return
  quad(k, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], finish)
}

export type Zone = [from: number, to: number, kind: 'window' | 'spandrel' | 'sill' | 'slot']
export type Curtain = {
  zones: Zone[]
  pitch?: number
  seed: number
  /** Local X ranges hidden behind a tower or roof. */
  hidden?: [number, number][]
  /** Foot of the bars where a lower roof meets the wall. */
  foot?: (x: number) => number
  casements?: boolean
}

const noise = (n: number) => {
  const s = Math.sin(n * 91.7) * 4375.85
  return s - Math.floor(s)
}

/** One plane of an office wall. Every zone ends on a pair of rails. */
export function curtain(
  k: Kit,
  w: number,
  { zones, pitch = 0.72, seed, hidden = [], foot, casements }: Curtain
) {
  const bays = Math.round(w / pitch),
    step = w / bays
  const low = zones[0][0],
    high = zones[zones.length - 1][1]
  const covered = (x: number) => hidden.some(([a, b]) => x > a && x < b)
  zones.forEach(([y0, y1, kind], n) => {
    if (kind === 'window') {
      // Blinds are drawn room by room, usually over three or four panes.
      let from = 0,
        tint = ''
      for (let i = 0; i <= bays; i++) {
        const room = Math.floor((i + seed) / 3) * 7 + n * 31 + seed
        const next = i < bays ? panes[Math.floor(noise(room) * panes.length)] : ''
        if (next === tint) continue
        if (tint) sheet(k, from * step - w / 2, i * step - w / 2, y0, y1, 0, tint)
        from = i
        tint = next
      }
      if (casements)
        for (let i = 0; i < bays; i++) {
          const x = (i + 0.5) * step - w / 2
          if (noise(i * 3.7 + n * 17 + seed) > 0.42 || covered(x)) continue
          const h = Math.min(1.5, y1 - y0 - 0.16)
          for (const s of [-1, 1])
            k.box(x + s * 0.25, y0 + 0.08 + h / 2, 0.012, 0.055, h, 0.03, 'enamel:#e3e6e2')
          for (const y of [y0 + 0.1, y0 + 0.06 + h]) k.box(x, y, 0.012, 0.5, 0.055, 0.03, 'enamel:#e3e6e2')
        }
    } else if (kind === 'spandrel') {
      // A dark louvred slot sits over the edge of each concrete floor.
      const mid = y0 + (y1 - y0) * 0.55
      sheet(k, -w / 2, w / 2, y0, mid, 0, slab)
      sheet(k, -w / 2, w / 2, mid, y1, 0, slot)
      k.box(0, mid, 0.045, w, 0.05, 0.11, bar)
    } else sheet(k, -w / 2, w / 2, y0, y1, 0, kind === 'sill' ? slab : slot)
    if (n) k.box(0, y0, 0.05, w, 0.055, 0.12, bar)
  })
  for (const y of [low, high]) k.box(0, y, 0.045, w, 0.07, 0.15, bar)
  for (let i = 0; i <= bays; i++) {
    const x = i * step - w / 2
    if (covered(x)) continue
    const y = Math.max(low, foot?.(x) ?? low)
    if (high - y < 0.1) continue
    k.box(x, (y + high) / 2, 0.06, 0.05, high - y, 0.13, bar)
  }
}

// Each tier is a chamfered quarter of a fan. The two flanks are square to
// the inside walls and the middle is parallel to the cut corner outside.
// Width of one pane, then the panes in a flank and across the middle.
const pane = 0.807
type Tier = { flank: number; middle: number; top: number; foot: number }
export const tiers: Tier[] = [
  { flank: 1, middle: 2, top: 17.4, foot: 16.6 },
  { flank: 3, middle: 6, top: 14.5, foot: 13.75 },
  { flank: 5, middle: 10, top: 11.7, foot: 10.95 },
  { flank: 7, middle: 14, top: 8.85, foot: 8.1 },
  { flank: 10, middle: 20, top: 5.05, foot: 4 },
]
const apex = 18.04
export const reach = ({ flank, middle }: Tier) => (flank + middle / Math.SQRT2) * pane

/** Plan of one tier from the west wall round to the north wall. */
export function ring(t: Tier, y: number, out = 0): Point[] {
  const r = reach(t) + out,
    f = t.flank * pane + out * Math.tan(Math.PI / 8)
  return [
    [0, y, r],
    [f, y, r],
    [r, y, f],
    [r, y, 0],
  ]
}

/** Height of the glass where it meets either inside wall. */
export function slopeAt(d: number) {
  if (d <= reach(tiers[0])) return tiers[0].top
  for (let i = 1; i < tiers.length; i++) {
    const a = reach(tiers[i - 1]),
      b = reach(tiers[i])
    if (d <= b) return tiers[i - 1].foot + ((tiers[i].top - tiers[i - 1].foot) * (d - a)) / (b - a)
  }
  return -Infinity
}

const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const slopes = ['metal:#8ca6ac', 'metal:#7f9ba3', 'metal:#97aeb0', 'metal:#869fa7']

/** Origin at the inside corner of the L, with X east and Z south. */
export function cascade(k: Kit) {
  const cap = ring(tiers[0], tiers[0].top, 0.12)
  for (let s = 0; s < 3; s++) {
    k.tri(cap[s], cap[s + 1], [0, apex, 0], 'metal:#aab0af')
    beam(k, cap[s], [0, apex, 0], 0.06, 0.06, bar)
  }
  tiers.forEach((t, i) => {
    const eaves = ring(t, t.top),
      sill = ring(t, t.foot)
    const last = i === tiers.length - 1
    for (let s = 0; s < 3; s++) {
      const a = sill[s],
        b = sill[s + 1]
      const count = s === 1 ? t.middle : t.flank
      face(k, [a[0], a[2]], [b[0], b[2]], (w) => {
        if (last) return sheet(k, -w / 2, w / 2, t.foot, t.top, 0, 'metal:#a4a8a6')
        // Louvred lights with the steel lattice showing behind them.
        const h = t.top - t.foot
        sheet(k, -w / 2, w / 2, t.foot, t.top, 0, 'glass:#566a70')
        for (let j = 0; j < count; j++) {
          const x = ((j + 0.5) / count - 0.5) * w,
            lean = j % 2 ? 1 : -1
          k.box(x, t.foot + h / 2, 0.008, 0.045, h * 1.1, 0.02, 'enamel:#c5cccb', 0, 0, lean * 0.72)
        }
        for (const y of [t.foot + 0.04, t.foot + h * 0.52]) k.box(0, y, 0.035, w, 0.055, 0.08, bar)
        for (let j = 0; j <= count; j++) {
          const end = j === 0 || j === count
          k.box((j / count - 0.5) * w, t.foot + h / 2, 0.04, end ? 0.13 : 0.085, h, 0.1, 'enamel:#e2e4df')
        }
      })
      const lip = ring(t, t.top, 0.08)
      beam(k, lip[s], lip[s + 1], 0.2, 0.09, bar)
    }
    if (last) return
    const next = tiers[i + 1],
      lower = ring(next, next.top)
    const drop = reach(next) - reach(t)
    for (let s = 0; s < 3; s++) {
      const [l, r, R, L] = [lower[s], lower[s + 1], sill[s + 1], sill[s]]
      const m = mix(l, L, 0.5),
        n = mix(r, R, 0.5)
      quad(k, l, r, n, m, slopes[(i + s) % 4])
      quad(k, m, n, R, L, slopes[(i + s + 1) % 4])
      const up = (p: Point): Point => [p[0], p[1] + 0.035, p[2]]
      beam(k, up(m), up(n), 0.06, 0.05, dull)
      if (s) beam(k, up(l), up(L), 0.1, 0.09, bar)
      // The bars run straight up the slope and stop at the hips.
      const count = s === 1 ? next.middle : next.flank,
        side = s === 1 ? (next.middle - t.middle) / 2 : next.flank - t.flank
      const dx = (r[0] - l[0]) / count,
        dz = (r[2] - l[2]) / count,
        width = Math.hypot(dx, dz)
      for (let j = 1; j < count; j++) {
        const left = s ? j / side : 1,
          right = s < 2 ? (count - j) / side : 1
        const t = Math.min(1, left, right)
        const from: Point = [l[0] + dx * j, l[1], l[2] + dz * j]
        const to: Point = [
          from[0] + (dz / width) * drop * t,
          l[1] + (L[1] - l[1]) * t,
          from[2] - (dx / width) * drop * t,
        ]
        beam(k, up(from), up(to), 0.05, 0.05, bar)
      }
    }
  })
}
