import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { sheet, type P3 } from './placeParts'

// Parts shared by the blocks and grounds at Wychfield, Trinity Hall, and at
// Paula Browne House beside them. Wall parts use the frame of a wall: X runs
// left to right as seen from outdoors, and Z points outdoors.

export const white = '#ebe8df'

/** Upright face that keeps the courses of its wall in line. */
export function quad(k: Kit, l: number, r: number, y: number, Y: number, z: number, finish: string) {
  if (r - l < 1e-4 || Y - y < 1e-4) return
  if (finish.startsWith('slate'))
    return sheet(
      k,
      [
        [l, y, z],
        [r, y, z],
        [r, Y, z],
        [l, Y, z],
      ],
      finish
    )
  k.tri([l, y, z], [r, y, z], [r, Y, z], finish)
  k.tri([l, y, z], [r, Y, z], [l, Y, z], finish)
}

export type Hole = { l: number; r: number; y: number; Y: number; deep?: number }
/** A hole centred at x. */
export const hole = (x: number, w: number, y: number, h: number, deep?: number): Hole => ({
  l: x - w / 2,
  r: x + w / 2,
  y,
  Y: y + h,
  deep,
})

/** Wall face with real openings, and the four sides of each. Openings in one column must not overlap. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, holes: Hole[], finish: string, deep = 0.18) {
  const cuts = [...new Set([l, r, ...holes.flatMap((h) => [h.l, h.r])])].sort((a, b) => a - b)
  cuts.slice(1).forEach((b, i) => {
    const a = cuts[i],
      mid = (a + b) / 2
    let y = low
    for (const h of holes.filter((h) => h.l < mid && h.r > mid).sort((p, q) => p.y - q.y)) {
      quad(k, a, b, y, h.y, 0, finish)
      y = h.Y
    }
    quad(k, a, b, y, high, 0, finish)
  })
  for (const h of holes) {
    const d = h.deep ?? deep
    k.at(h.l, 0, -d / 2, Math.PI / 2, () => quad(k, -d / 2, d / 2, h.y, h.Y, 0, finish))
    k.at(h.r, 0, -d / 2, -Math.PI / 2, () => quad(k, -d / 2, d / 2, h.y, h.Y, 0, finish))
    k.tri([h.l, h.Y, -d], [h.r, h.Y, -d], [h.r, h.Y, 0], finish)
    k.tri([h.l, h.Y, -d], [h.r, h.Y, 0], [h.l, h.Y, 0], finish)
    k.tri([h.l, h.y, 0], [h.r, h.y, 0], [h.r, h.y, -d], finish)
    k.tri([h.l, h.y, 0], [h.r, h.y, -d], [h.l, h.y, -d], finish)
  }
}

/** Glass and frame at a depth behind the wall. `bars` are heights within the opening, from 0 to 1. */
export function glass(
  k: Kit,
  { l, r, y, Y }: Hole,
  z: number,
  { tint = 'glass:#4d5f66', frame = '#d6d9d6', lights = 1, bars = [] as number[], bar = 0.06 } = {}
) {
  quad(k, l, r, y, Y, z, tint)
  for (let i = 0; i <= lights; i++) {
    const x = l + ((r - l) * i) / lights + (i ? (i === lights ? -bar / 2 : 0) : bar / 2)
    k.box(x, (y + Y) / 2, z + 0.025, bar, Y - y, 0.05, frame)
  }
  for (const v of [bar / 2 / (Y - y), ...bars, 1 - bar / 2 / (Y - y)])
    k.box((l + r) / 2, y + (Y - y) * v, z + 0.028, r - l, bar, 0.05, frame)
}

/** Level face over any simple outline in map coordinates, seen from above, or from below when `down`. */
export function level(k: Kit, outline: Vec2[], y: number, finish: string, down = false) {
  for (const face of ShapeUtils.triangulateShape(
    outline.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = face.map((i) => outline[i])
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = (turn !== down ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, y, z])
    k.tri(p, q, r, finish)
  }
}

const greens = ['#a9bd8b', '#93ab76', '#bccb98', '#86a070']
/**
 * Creeper on the current wall. Its edges are uneven, and the leaves stand off
 * a thin core. A rooted one starts level with the ground. Use a rigid or an absolute height, because the leaves are shaded.
 */
export function climber(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  { seed = 1, thick = 0.12, leaves = 7, tints = greens, size = 0.5, rooted = false } = {}
) {
  const rand = rng(Math.round(Math.abs(seed * 997)) + 17),
    n = Math.max(1, Math.round((r - l) / 0.9)),
    step = (r - l) / n,
    tall = high - low
  const edge = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const end = i % n ? 1 : 0.55
    return [
      rooted ? low : low + tall * (0.12 + rand(0.22)) * (2 - end),
      high - tall * (0.04 + rand(0.2)) * (2 - end),
    ]
  })
  for (let i = 0; i < n; i++) {
    const [a, b] = [l + i * step, l + (i + 1) * step],
      [p, q] = [edge[i], edge[i + 1]]
    k.tri([a, p[0], thick], [b, q[0], thick], [b, q[1], thick * 0.6], 'foliage:#7d9858')
    k.tri([a, p[0], thick], [b, q[1], thick * 0.6], [a, p[1], thick * 0.6], 'foliage:#7d9858')
    for (let j = Math.round(step * tall * leaves); j > 0; j--) {
      const t = rand(),
        s = rand(1.1) - 0.05,
        x = a + step * t,
        foot = p[0] + (q[0] - p[0]) * t,
        head = p[1] + (q[1] - p[1]) * t,
        y = foot + (head - foot) * s,
        reach = size * (0.7 + rand(0.6)),
        lean = rand(1.6) - 0.8,
        out = 0.1 + rand(0.3)
      leafCard(
        k,
        (u, v) => [
          x + (u * 0.2 + v * lean) * reach,
          y + (v * 0.8 - u * 0.14 * lean - 0.4) * reach,
          thick + (v * out - 0.02) * reach,
        ],
        tints[Math.floor(rand(tints.length))],
        [0.62, 1.05]
      )
    }
  }
}

/** Timber garden bench facing local +Z. */
export function bench(k: Kit, w = 1.6, wood = 'matte:#7d6448') {
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.05), 0.3, 0.2, 0.07, 0.62, 0.07, wood)
    k.box(s * (w / 2 - 0.05), 0.43, -0.2, 0.07, 0.9, 0.07, wood)
    k.box(s * (w / 2 - 0.05), 0.62, 0, 0.08, 0.05, 0.48, wood)
  }
  for (const z of [-0.12, 0.02, 0.16]) k.box(0, 0.43, z, w, 0.03, 0.12, wood)
  for (const y of [0.58, 0.7, 0.84]) k.box(0, y, -0.2, w - 0.1, 0.08, 0.03, wood)
}
