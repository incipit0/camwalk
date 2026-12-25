import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Wollaston Lodge, one pair of houses under one roof on two mapped outlines, and
// the wall and window parts that the other buildings round it share.

/** Work along a front from a to b: x to the right, y up and -z behind it. */
export const alongFront = (k: Kit, a: Vec2, b: Vec2, paint: () => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), paint)

/** A wall between two points, each a distance along the front and a depth behind it, left to right from outdoors. */
export const wall = (k: Kit, [x, v]: Vec2, [X, V]: Vec2, paint: (w: number) => void) =>
  k.at(x, 0, -v, Math.atan2(V - v, X - x), () => paint(Math.hypot(X - x, V - v)))

/** Upright face. Its points run anticlockwise and can all be seen from the first. */
export function fan(k: Kit, points: Vec2[], z: number, finish: string) {
  for (let i = 2; i < points.length; i++)
    k.tri([...points[0], z], [...points[i - 1], z], [...points[i], z], finish)
}
export const panel = (k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) =>
  fan(
    k,
    [
      [x, y],
      [X, y],
      [X, Y],
      [x, Y],
    ],
    z,
    finish
  )

/** Roof plane from its eaves, in either direction. Points are x, height and depth behind the front. */
export function roof(k: Kit, points: P3[], finish: string) {
  const area = points.reduce((sum, [x, , v], i) => {
    const [X, , V] = points[(i + 1) % points.length]
    return sum + x * V - X * v
  }, 0)
  const ring = points.map(([x, y, v]): P3 => [x, y, -v])
  sheet(k, area > 0 ? ring : [ring[1], ring[0], ...ring.slice(2).reverse()], finish)
}

/** Strip between two lines of equal length. The second lies to the left of the first. */
function strip(k: Kit, a: P3[], b: P3[], finish: string) {
  for (let i = 1; i < a.length; i++) {
    k.tri(a[i - 1], a[i], b[i], finish)
    k.tri(a[i - 1], b[i], b[i - 1], finish)
  }
}

type Light = { cols?: number; rows?: number; rise?: number; frame?: string; head?: string; sill?: string }
/** Window with a flat or segmental head: its middle, sill height and full size. */
export function light(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { cols = 2, rows = 2, rise = 0, frame = '#efece2', head, sill }: Light = {}
) {
  const t = 0.07,
    out = 0.055,
    n = rise ? 5 : 1
  const ring = (inset: number, z: number): P3[] => {
    const half = w / 2 - inset,
      spring = y + h - rise - inset,
      top = Array.from({ length: n + 1 }, (_, i): P3 => {
        const u = 1 - (2 * i) / n
        return [x + u * half, spring + rise * (1 - u * u), z]
      })
    return [[x - half, y + inset, z], [x + half, y + inset, z], ...top]
  }
  const close = (points: P3[]) => [...points, points[0]]
  fan(
    k,
    ring(t, 0).map(([a, b]): Vec2 => [a, b]),
    0.014,
    'glass:#434f59'
  )
  strip(k, close(ring(0, out)), close(ring(t, out)), frame)
  strip(k, close(ring(0, 0)), close(ring(0, out)), frame)
  const wide = w - 2 * t
  for (let i = 1; i < cols; i++) {
    const c = (i / cols - 0.5) * wide,
      top = y + h - t - rise * ((2 * c) / w) ** 2
    panel(k, x + c - 0.014, x + c + 0.014, y + t, top, 0.036, frame)
  }
  for (let i = 1; i < rows; i++) {
    // The two sashes of a tall window meet halfway up.
    const d = rows === 4 && i === 2 ? 0.032 : 0.014,
      c = y + (h * i) / rows
    panel(k, x - wide / 2, x + wide / 2, c - d, c + d, 0.04, frame)
  }
  if (head) {
    const edge = (by: number, up: number) =>
      ring(0, 0.01)
        .slice(2)
        .map(([a, b, z]): P3 => [x + (a - x) * (1 + (2 * by) / w), b + up, z])
    strip(k, edge(0.1, 0.23), edge(0, 0), head)
  }
  if (sill) k.box(x, y - 0.045, 0.05, w + 0.1, 0.09, 0.13, sill)
}

/** Shaft with two oversailing courses and a row of clay pots along its longer side. */
export function chimney(
  k: Kit,
  x: number,
  v: number,
  [w, d]: Vec2,
  [from, top]: Vec2,
  pots: number,
  brick: string
) {
  k.box(x, (from + top) / 2, -v, w, top - from, d, brick)
  k.box(x, top - 0.55, -v, w + 0.1, 0.16, d + 0.1, brick)
  k.box(x, top - 0.13, -v, w + 0.16, 0.26, d + 0.16, brick)
  for (let i = 0; i < pots; i++) {
    const t = (i + 0.5) / pots - 0.5
    k.cyl(x + (w > d ? t * w : 0), top + 0.3, -v - (w > d ? 0 : t * d), 0.12, 0.15, 0.6, '#c99a68', 8)
  }
}

const brick = 'stock:#a39982',
  arch = 'paintedStock:#b58252',
  tile = 'slate:#b3a68c',
  hung = 'slate:#978b76',
  white = '#efece2',
  coping = 'plaster:#cfbfa9',
  iron = '#2b2c2c'
export const lodgeFront: [Vec2, Vec2] = [
  [1021.3, 340.2],
  [1039.2, 351.2],
]
// Both halves share one level, so that their roof and strings meet.
const level = 7.81
const foot = -0.4,
  over = 0.5,
  // Outer ends of the main block along the front, its depth and that of a side wing.
  ends: Vec2 = [0.25, 21.1],
  deep = 9.8,
  wing: Vec2 = [3.35, 7.95],
  reach = 2.45,
  low = 2.3,
  middle = (ends[1] - ends[0]) / 2,
  party = 9.55 - ends[0],
  // Rear gables meet behind the middle of the pair.
  gable = middle - 4.82
/** Height of every main slope by its distance in from the wall. The tiles flatten towards the eaves. */
const rise = (d: number) => (d < 0.8 ? 8.55 + 0.7 * d : 9.11 + 1.05 * (d - 0.8))
const stops = [-over, 0.8, low, deep / 2]

const profile: Vec2[] = [
  [2.41, 7.7],
  [2.41, 8.75],
  [2.2, 9.1],
  [1.82, 9.24],
  [1.5, 9.54],
  [1.3, 9.92],
  [1.12, 10.4],
  [1.06, 10.95],
  [0.86, 11.42],
  [0.5, 11.74],
  [0, 11.86],
]

/** One of the two houses. Each measures from its own outer end to the shared wall. */
export function lodge(k: Kit, site: Feature, east: boolean) {
  const inner = east ? ends[1] - ends[0] - party : party,
    rear = east ? 12.95 : 11.35
  // Turn a distance from the outer end into one along the front.
  const at = (e: number) => (east ? ends[1] - e : ends[0] + e)
  const face = (a: Vec2, b: Vec2, paint: (w: number, x: (t: number) => number) => void) => {
    // Walls keep their order from left to right when the plan is mirrored.
    const [p, q] = east ? [b, a] : [a, b]
    wall(k, [at(p[0]), p[1]], [at(q[0]), q[1]], (w) => paint(w, (t) => (east ? w - t : t)))
  }
  const cut = (x: (t: number) => number, points: Vec2[]) => {
    const line = points.map(([t, y]): Vec2 => [x(t), y])
    fan(k, east ? line.reverse() : line, 0, brick)
  }
  const slope = (points: P3[], finish = tile) =>
    roof(
      k,
      points.map(([e, y, v]): P3 => [at(e), y, v]),
      finish
    )
  /** A slope between two edges that move with the distance in from the eaves. */
  const pitch = (
    place: (t: number, d: number) => Vec2,
    from: (d: number) => number,
    to: (d: number) => number,
    [first, last] = [0, stops.length - 1]
  ) => {
    for (let i = first; i < last; i++) {
      const [d, D] = [stops[i], stops[i + 1]]
      const point = (t: number, c: number): P3 => {
        const [e, v] = place(t, c)
        return [e, rise(c), v]
      }
      slope([point(from(d), d), point(to(d), d), point(to(D), D), point(from(D), D)])
    }
  }
  const eaves = rise(-over)
  /** Gutter and boarded soffit along a wall. */
  const gutter = (x: number, X: number, deep = over) => {
    k.box((x + X) / 2, eaves + 0.02, deep + 0.05, X - x, 0.11, 0.12, iron)
    k.box((x + X) / 2, eaves - 0.05, deep / 2, X - x, 0.05, deep, white)
  }
  const pipe = (x: number, top = eaves) => {
    k.box(x, top / 2, 0.07, 0.09, top, 0.09, iron)
    k.box(x, top - 0.35, 0.1, 0.24, 0.24, 0.17, iron)
  }
  const tall = { cols: 3, rows: 4, rise: 0.14, head: arch, sill: 'stone:#b9ab93' }

  function front() {
    face([0, 0.05], [inner, 0.05], (w, x) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      gutter(east ? 0 : -over, east ? w + over : w)
      for (const y of [2.45, 5.9]) k.box(w / 2, y, 0.03, w, 0.12, 0.06, arch)
      for (const bay of [2.75, 7.6])
        for (const s of [-0.68, 0.68]) {
          light(k, x(bay) + s, 0.35, 1.18, 1.4, { ...tall, rows: 2 })
          light(k, x(bay) + s, 3.15, 1.18, 2.2, tall)
          light(k, x(bay) + s, 6.35, 1.18, 1.62, tall)
        }
      for (const e of [0.35, 5.18]) pipe(x(e))
      if (east) pipe(x(middle))
    })
  }

  function sides() {
    // Blank end of the main block, before and behind the side wing.
    face([0, wing[0]], [0, 0.05], (w) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      gutter(0, w)
    })
    face([0, rear], [0, deep], (w, x) =>
      cut(x, [
        [0, foot],
        [w, foot],
        [w, 5.95],
        [0, 5],
      ])
    )
    face([0, deep], [0, wing[1]], (w) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      light(k, w / 2, 6.4, 0.7, 1.3, { rise: 0.08, head: arch })
    })
    const [near, far] = wing
    face([-reach, near], [0, near], (w, x) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      gutter(east ? 0 : -over, east ? w + over : w)
      entrance(x(1.28))
      for (const s of [-0.5, 0.5]) light(k, x(1.25) + s, 5.2, 0.85, 1.6, { ...tall, cols: 2 })
    })
    face([-reach, far], [-reach, near], (w) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      gutter(-over, w + over)
      light(k, w / 2, 5.2, 0.8, 1.6, { ...tall, cols: 2 })
    })
    face([0, far], [-reach, far], (w) => {
      panel(k, 0, w, foot, eaves, 0, brick)
      gutter(0, w)
      light(k, w / 2, 1.2, 0.9, 1.7, { ...tall, cols: 2 })
    })
  }

  /** Arched doorway with a spoked fanlight and a glazed strip on each side. */
  function entrance(x: number) {
    const g = 0.12,
      spring = 2.5,
      r = 0.8
    k.box(x, g - 0.12, 0.3, 2, 0.24, 0.7, 'stone:#b9ab93')
    const arc = (r: number, z: number) =>
      Array.from({ length: 9 }, (_, i): P3 => {
        const a = (Math.PI * i) / 8
        return [x + r * Math.cos(a), spring + r * Math.sin(a), z]
      })
    strip(k, arc(r + 0.26, 0.012), arc(r, 0.012), arch)
    fan(k, [[x - r, g], [x + r, g], ...arc(r, 0).map(([a, b]): Vec2 => [a, b])], 0.02, white)
    fan(
      k,
      arc(r - 0.13, 0).map(([a, b]): Vec2 => [a, b + 0.06]),
      0.032,
      'glass:#434f59'
    )
    for (let i = 1; i < 5; i++) {
      const a = (Math.PI * i) / 5
      k.box(x + 0.36 * Math.cos(a), spring + 0.06 + 0.36 * Math.sin(a), 0.04, 0.62, 0.03, 0.02, white, 0, 0, a)
    }
    k.box(x, g + 1.08, 0.05, 0.92, 2.14, 0.05, '#f4f1e8')
    for (const s of [-1, 1]) {
      panel(k, x + s * 0.61 - 0.1, x + s * 0.61 + 0.1, g + 0.7, spring - 0.12, 0.032, 'glass:#434f59')
      for (const [y, h] of [
        [0.52, 0.7],
        [1.5, 0.95],
      ])
        k.box(x + s * 0.21, g + y, 0.079, 0.32, h, 0.012, '#e2ded2')
    }
    k.box(x + 0.36, g + 1.05, 0.1, 0.05, 0.09, 0.05, 'metal:#a89868')
  }

  function back() {
    const top = 11.2
    // The two shaped gables, each wholly on one house.
    const g = 11.35,
      crest = middle - 2.41
    face([middle, g], [gable, g], (w) => {
      const c = w / 2,
        side = profile.map(([u, y]): Vec2 => [c + u, y]),
        line = [
          ...side,
          ...profile
            .slice(0, -1)
            .reverse()
            .map(([u, y]): Vec2 => [c - u, y]),
        ]
      panel(k, 0, w, foot, 7.7, 0, brick)
      fan(k, [[c, 7.7], ...line], 0, brick)
      const shift = (z: number, by = 0): P3[] => line.map(([a, b]) => [c + (a - c) * (1 - by), b - by * 1.4, z])
      strip(k, shift(0.05), shift(0.05, 0.1), coping)
      strip(k, shift(-0.3), shift(0.05), coping)
      for (const s of [-1.1, 1.1]) {
        light(k, c + s, 1, 1, 1.9, { ...tall, cols: 2 })
        light(k, c + s, 4.3, 1, 1.9, { ...tall, cols: 2 })
      }
      light(k, c, 7.4, 1, 1.7, { ...tall, cols: 2 })
    })
    for (const [e, E] of [
      [gable, crest],
      [middle, crest],
    ])
      slope([
        [e, 8.3, g - 0.1],
        [e, 8.3, deep - 0.3],
        [E, top, deep - 2.9],
        [E, top, g - 0.1],
      ])
    face([gable, g], [gable, deep], (w) => panel(k, 0, w, 5, 8.4, 0, brick))
    // Single-storey rear part beside the gable.
    face([gable, rear], [0, rear], (w) => {
      panel(k, 0, w, foot, 4.9, 0, brick)
      k.box(w / 2, 4.93, 0.1, w, 0.12, 0.22, iron)
      light(k, w * 0.28, 1, 1, 1.9, { ...tall, cols: 2 })
      light(k, w * 0.72, 1, 1, 1.9, { ...tall, cols: 2 })
    })
    if (rear > g)
      face([gable, g], [gable, rear], (w, x) =>
        cut(x, [
          [0, foot],
          [w, foot],
          [w, 5],
          [0, 5.48],
        ])
      )
    face([gable, deep], [0, deep], (w) => {
      panel(k, 0, w, 5.4, eaves, 0, brick)
      gutter(0, w)
      light(k, w / 2, 6.35, 1.1, 1.5, tall)
    })
    slope(
      [
        [0, 4.95, rear + 0.15],
        [gable, 4.95, rear + 0.15],
        [gable, 5.95, deep],
        [0, 5.95, deep],
      ],
      tile
    )
  }

  function tiles() {
    const to = inner,
      [near, far] = wing
    pitch(
      (e, d) => [e, d],
      (d) => d,
      () => to
    )
    pitch(
      (e, d) => [e, deep - d],
      (d) => d,
      () => to
    )
    // The end slope passes on both sides of the wing below its ridge.
    const end = (v: number, d: number): Vec2 => [d, v]
    pitch(
      end,
      (d) => d,
      (d) => near + d,
      [0, 2]
    )
    pitch(
      end,
      (d) => far - d,
      (d) => deep - d,
      [0, 2]
    )
    pitch(
      end,
      (d) => d,
      (d) => deep - d,
      [2, 3]
    )
    for (const v of [(d: number) => near + d, (d: number) => far - d])
      pitch(
        (e, d) => [e, v(d)],
        (d) => d - reach,
        (d) => d,
        [0, 2]
      )
    pitch(
      (v, d) => [d - reach, v],
      (d) => near + d,
      (d) => far - d,
      [0, 2]
    )
    const half = deep / 2,
      top = rise(half) + 0.02
    k.rod(at(half), top, -half, at(to), top, -half, 0.1, tile, 6)
    // Hip tiles follow the bend near the eaves.
    const hip = (from: number, v: number, inward: number, to: number) => {
      const line = [-over, 0.8, to]
      for (let i = 1; i < 3; i++) {
        const [d, D] = [line[i - 1], line[i]]
        k.rod(
          at(from + d),
          rise(d) + 0.02,
          -v - inward * d,
          at(from + D),
          rise(D) + 0.02,
          -v - inward * D,
          0.08,
          tile,
          6
        )
      }
    }
    hip(0, 0, 1, half)
    hip(0, deep, -1, half)
    const wingTop = rise(low) + 0.02,
      axis = -(near + far) / 2
    k.rod(at(low - reach), wingTop, axis, at(low), wingTop, axis, 0.09, tile, 6)
    hip(-reach, near, 1, low)
    hip(-reach, far, -1, low)
  }

  /** Sash dormer with tile-hung cheeks. Its roof runs back to the main slope at a low pitch. */
  function dormer(e: number) {
    const x = at(e),
      v = 1.12,
      half = 0.62,
      head = 11.12,
      back = 4.4
    k.at(x, 0, -v, 0, () => {
      panel(k, -half, half, rise(v) - 0.02, head, 0, white)
      light(k, 0, 9.72, 1.08, 1.26, { cols: 3, rows: 4 })
      k.box(0, 9.64, 0.07, 1.3, 0.08, 0.16, white)
      k.box(0, head + 0.03, 0.09, 1.42, 0.1, 0.24, white)
    })
    for (const s of [-1, 1])
      k.at(x + s * half, 0, -v, (s * Math.PI) / 2, () => {
        const cheek: Vec2[] = [
          [0, rise(v) - 0.05],
          [s * (back - v), rise(back)],
          [0, head],
        ]
        fan(k, s > 0 ? cheek : cheek.reverse(), 0, hung)
      })
    roof(
      k,
      [
        [x - half - 0.06, head + 0.08, v - 0.2],
        [x + half + 0.06, head + 0.08, v - 0.2],
        [x + half + 0.06, rise(back) + 0.02, back],
        [x - half - 0.06, rise(back) + 0.02, back],
      ],
      tile
    )
  }

  alongFront(k, ...lodgeFront, () =>
    k.at(0, k.scope === 'building' ? 0 : level - foundationLevel(site), 0, 0, () => {
      front()
      sides()
      back()
      tiles()
      for (const e of [3.96, 6.55, 9.13]) dormer(e)
      chimney(k, at(5.25), 3.9, [1, 2.2], [11, 15.2], 5, 'stock:#bfae8c')
      if (east) chimney(k, at(middle), 6.5, [2.45, 0.95], [11, 14.9], 6, 'stock:#bfae8c')
    })
  )
}
