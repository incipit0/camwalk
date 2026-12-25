import { terrainHeight } from '@camwalk/shared'
import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { masonry, panel, sheet, type Opening } from '../blocks/botolphMasonry'
import { foundationLevel } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Shared by Mandela House, the shops from No. 12 to No. 30 Regent Street and
// the Downing Site behind them. Sizes are metres.
export const pale = '#eef0ee',
  felt = 'matte:#5d6063',
  lead = 'metal:#70777c',
  glass = 'glass:#3b4754',
  black = '#1f2123'

/**
 * Draw a building from its street wall. X runs along that wall from its left
 * end, +Z faces the street and Y starts at the pavement, which stands above the
 * floor of the deeper plots. `ring` holds the corners in this frame and `foot`
 * lies just below the lowest of them.
 */
export function fronted(
  k: Kit,
  site: Feature,
  edge: number,
  paint: (ring: Vec2[], foot: number, lift: number) => void
) {
  const { points } = site,
    next = (edge + 1) % points.length,
    [a, b] = [points[edge], points[next]],
    w = length(a, b),
    c = (b[0] - a[0]) / w,
    s = (b[1] - a[1]) / w
  const grade = points.map(([x, z]) =>
    k.scope === 'building' ? 0 : terrainHeight(x, z) - foundationLevel(site)
  )
  const lift = (grade[edge] + grade[next]) / 2
  const ring = points.map(([x, z]): Vec2 => {
    const [u, v] = [x - a[0], z - a[1]]
    return [u * c + v * s, v * c - u * s]
  })
  k.at(a[0], lift, a[1], yawOf(a, b), () => paint(ring, Math.min(...grade) - lift - 0.2, lift))
}

/** Wall from one corner to the next, with openings by their distance from its left end. */
export function wall(
  k: Kit,
  p: Vec2,
  q: Vec2,
  [low, high]: Vec2,
  finish: string,
  { holes = [], lining, trim }: { holes?: Opening[]; lining?: string; trim?: (w: number) => void } = {}
) {
  const w = length(p, q)
  k.at(p[0], 0, p[1], yawOf(p, q), () => {
    if (holes.length || high - low > 0.7) {
      const centred = holes.map((o) => ({ ...o, x: o.x - w / 2 }))
      k.at(w / 2, 0, 0, 0, () => masonry(k, w, low, high, finish, centred, lining))
    } else panel(k, w / 2, (low + high) / 2, 0, w, high - low, finish)
    trim?.(w)
  })
}

/** Level roof over any simple ring. */
export function deck(k: Kit, ring: Vec2[], y: number, finish = felt) {
  for (const face of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = face.map((i) => ring[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = down ? [a, c, b] : [a, b, c]
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], finish)
  }
}

/** Coping along the top of a wall, over its own thickness. */
export function coping(k: Kit, p: Vec2, q: Vec2, y: number, finish: string, deep = 0.36) {
  const w = length(p, q)
  k.at(p[0], 0, p[1], yawOf(p, q), () => k.box(w / 2, y + 0.04, 0.05 - deep / 2, w + 0.08, 0.09, deep, finish))
}

type Volume = {
  ring: Vec2[]
  low: number
  top: number
  finish: string
  /** Edges against a taller or equal neighbour. */
  skip?: number[]
  /** Higher foot by edge, above a lower neighbour. */
  over?: Record<number, number>
  /** Without a cap the volume carries on in another finish. */
  cap?: string
  trim?: (edge: number, w: number) => void
}
/** Plain walls on a ring under a flat roof, 25 cm below the parapet. */
export function volume(k: Kit, { ring, low, top, finish, skip = [], over = {}, cap, trim }: Volume) {
  ring.forEach((p, i) => {
    if (skip.includes(i)) return
    const q = ring[(i + 1) % ring.length]
    wall(k, p, q, [over[i] ?? low, top], finish, { trim: (w) => trim?.(i, w) })
    if (cap) coping(k, p, q, top, cap)
  })
  if (cap) deck(k, ring, top - 0.25)
}

/** Window of small panes set back in its opening. */
export function lattice(
  k: Kit,
  { x, w, sill, head, depth }: Opening,
  across: number,
  up: number,
  frame = pale,
  tint = glass
) {
  const h = head - sill,
    y = (sill + head) / 2,
    z = -depth
  panel(k, x, y, z, w, h, tint)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.03), y, z + 0.035, 0.06, h, 0.07, frame)
    k.box(x, y + s * (h / 2 - 0.03), z + 0.035, w - 0.12, 0.06, 0.07, frame)
  }
  for (let i = 1; i < across; i++)
    k.box(x + (i / across - 0.5) * (w - 0.06), y, z + 0.028, 0.032, h - 0.12, 0.036, frame)
  for (let i = 1; i < up; i++) panel(k, x, sill + (i * h) / up, z + 0.04, w - 0.12, 0.03, frame)
}

/** The same window drawn flat on a wall that is only seen from a distance. */
export function flush(k: Kit, x: number, sill: number, w: number, h: number, across = 2, up = 2, frame = pale) {
  const y = sill + h / 2
  panel(k, x, y, 0.014, w, h, glass)
  for (const s of [-1, 1]) {
    panel(k, x + s * (w / 2 - 0.03), y, 0.03, 0.08, h, frame)
    panel(k, x, y + s * (h / 2 - 0.03), 0.03, w - 0.1, 0.08, frame)
  }
  for (let i = 1; i < across; i++) panel(k, x + (i / across - 0.5) * w, y, 0.03, 0.05, h - 0.1, frame)
  for (let i = 1; i < up; i++) panel(k, x, sill + (i * h) / up, 0.03, w - 0.1, 0.05, frame)
}

/** Repeat a flat window along a wall, on each of its floors. */
export function rows(
  k: Kit,
  w: number,
  sills: number[],
  pitch: number,
  size: Vec2,
  panes: Vec2 = [2, 2],
  frame = pale
) {
  const n = Math.floor((w - 0.6) / pitch)
  for (const sill of sills)
    for (let i = 0; i < n; i++) flush(k, w / 2 + (i - (n - 1) / 2) * pitch, sill, ...size, ...panes, frame)
}

export const ledge = (k: Kit, x: number, y: number, w: number, finish: string) =>
  k.box(x, y - 0.045, 0.045, w + 0.18, 0.09, 0.15, finish)

/** Flat arch with splayed ends. */
export function splay(k: Kit, x: number, y: number, w: number, h: number, finish: string, z = 0.014) {
  const a = w / 2,
    b = a + h * 0.35
  sheet(k, [x - a, y, z], [x + a, y, z], [x + b, y + h, z], [x - b, y + h, z], finish)
}

export const ellipse = (t: number) => Math.sqrt(Math.max(0, 1 - t * t)),
  segment = (t: number) => 1 - t * t
/** Points along an arch, from its left springing. */
export const arch = (x: number, y: number, w: number, rise: number, shape: (t: number) => number, n = 12) =>
  Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = -Math.cos((Math.PI * i) / n)
    return [x + (t * w) / 2, y + rise * shape(t)]
  })

/** Wall between an arch and a level line clear of its crown. */
export function spandrel(k: Kit, curve: Vec2[], top: number, z: number, finish: string) {
  for (let i = 1; i < curve.length; i++) {
    const [[a, b], [c, d]] = [curve[i - 1], curve[i]]
    sheet(k, [a, b, z], [c, d, z], [c, top, z], [a, top, z], finish)
  }
}

/** Moulding or arch ring on the outside of a curve, mitred at each joint. */
export function ribbon(k: Kit, curve: Vec2[], thick: number, z: number, depth: number, finish: string) {
  const last = curve.length - 1,
    [front, back] = [z + depth / 2, z - depth / 2]
  const outer = curve.map(([x, y], i): Vec2 => {
    const [a, b] = curve[Math.max(0, i - 1)],
      [c, d] = curve[Math.min(last, i + 1)],
      scale = thick / Math.hypot(c - a, d - b)
    return [x - (d - b) * scale, y + (c - a) * scale]
  })
  const level = (p: Vec2, q: Vec2, near: number, far: number) =>
    sheet(k, [...p, near], [...q, near], [...q, far], [...p, far], finish)
  for (let i = 1; i <= last; i++) {
    const [p, q, r, t] = [curve[i - 1], curve[i], outer[i], outer[i - 1]]
    sheet(k, [...p, front], [...q, front], [...r, front], [...t, front], finish)
    level(t, r, front, back)
    level(p, q, back, front)
  }
  level(outer[0], curve[0], back, front)
  level(curve[last], outer[last], back, front)
}

/** Floor of a recess or passage, draped on the ground of the pavement outside. */
export function floor(k: Kit, lift: number, [l, r]: Vec2, [front, back]: Vec2, finish: string) {
  terrain(k, () =>
    k.at(0, -lift, 0, 0, () =>
      k.convexGround(
        [
          [l, back],
          [l, front],
          [r, front],
          [r, back],
        ],
        -0.012,
        finish
      )
    )
  )
}

export function downpipe(k: Kit, x: number, low: number, high: number, finish = black) {
  k.cyl(x, (low + high) / 2, 0.07, 0.045, 0.045, high - low, finish, 6)
  k.box(x, high, 0.09, 0.2, 0.2, 0.16, finish)
}
