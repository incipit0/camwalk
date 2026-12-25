import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { length, nearest, yawOf } from '../streetPlan'
import { displayCase, type Display } from '../blocks/shopDisplays'
import { sashWindow, type SashLights } from '../blocks/sashWindow'

// Shared joinery and surfaces for Nos 21–28a Magdalene Street and the timber
// range in Benson Court. The west side of the street was photographed on
// 14 August 2022. Shop fascias keep their street numbers and no trading names.
// https://commons.wikimedia.org/wiki/File:21-22_Magdalene_Street,_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:23_Magdalene_Street,_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:24_Magdalene_Street,_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:25_Magdalene_Street,_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:27-28_Magdalene_Street,_Cambridge.jpg
export type Point = [number, number, number]
export const white = '#ece9df',
  timber = '#2b2622',
  iron = 'enamel:#20231f',
  tile = 'slate:#c9a48f',
  verge = 'slate:#b9a99b'
const both = [-1, 1]

/** A flat convex wall or roof slope, listed anticlockwise from outside. The
 * courses run level and the scan is laid in metres up the slope. */
export function facet(k: Kit, points: Point[], tint: string) {
  let nx = 0,
    ny = 0,
    nz = 0
  points.forEach(([x, y, z], i) => {
    const [u, v, w] = points[(i + 1) % points.length]
    nx += (y - v) * (z + w)
    ny += (z - w) * (x + u)
    nz += (x - u) * (y + v)
  })
  const flat = Math.hypot(nx, nz),
    size = Math.hypot(flat, ny)
  const [a, c] = flat > 1e-6 ? [nz / flat, -nx / flat] : [1, 0]
  const uv = ([x, y, z]: Point): [number, number] => [
    x * a + z * c,
    (x * ny * c + y * (nz * a - nx * c) - z * ny * a) / size,
  ]
  for (let i = 2; i < points.length; i++) {
    const t: [Point, Point, Point] = [points[0], points[i - 1], points[i]]
    k.tri(...t, tint, t.map(uv))
  }
}

/** An upright wall between two plan points, seen with the first on the left. */
export function wall(k: Kit, a: [number, number], b: [number, number], lo: number, hi: number, tint: string) {
  facet(
    k,
    [
      [a[0], lo, a[1]],
      [b[0], lo, b[1]],
      [b[0], hi, b[1]],
      [a[0], hi, a[1]],
    ],
    tint
  )
}

/** Work in the frame of a wall between two plan points, facing outdoors. */
export function on(k: Kit, a: [number, number], b: [number, number], paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

const footway = region.roads.find((f) => f.id === 'w1447831383')!.points
/** Metres from a point on the house wall out to just under the mapped footway. */
export function footwayReach(a: Vec2, b: Vec2, d: number) {
  const run = length(a, b),
    [u, v] = [(b[0] - a[0]) / run, (b[1] - a[1]) / run]
  for (let out = 0; out < 6; out += 0.1) {
    const x = a[0] + u * d - v * out,
      z = a[1] + v * d + u * out
    if (footway.some((p, i) => i > 0 && nearest(x, z, footway[i - 1], p) < 0.72 ** 2)) return out
  }
  return 0
}

/** Flags from the mapped wall between a and b out to the public pavement. The
 * strip widens towards Castle Street, where the footway leaves the houses. */
export function forecourt(k: Kit, a: Vec2, b: Vec2) {
  if (k.scope === 'building') return
  const w = length(a, b),
    n = Math.ceil(w / 1.5)
  const reach = Array.from({ length: n + 1 }, (_, i) => footwayReach(a, b, (w * i) / n))
  terrain(k, () => {
    for (let i = 1; i <= n; i++) {
      const [l, r] = [(w * (i - 1)) / n, (w * i) / n]
      k.convexGround(
        [
          [l, 0],
          [l, reach[i - 1]],
          [r, reach[i]],
          [r, 0],
        ],
        -0.036,
        'flags:#c9c3b7'
      )
    }
  })
}

/** A thin raking or level board between two points in a plane across Z. */
export function board(k: Kit, a: Point, b: Point, h: number, d: number, tint: string) {
  const run = Math.hypot(b[0] - a[0], b[1] - a[1])
  k.box(
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    run,
    h,
    d,
    tint,
    0,
    0,
    Math.atan2(b[1] - a[1], b[0] - a[0])
  )
}

/** The same for a gable seen from the side, running along Z. */
export function rake(
  k: Kit,
  x: number,
  a: [number, number],
  b: [number, number],
  h: number,
  w: number,
  tint: string
) {
  const run = Math.hypot(b[0] - a[0], b[1] - a[1])
  k.box(x, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, w, h, run, tint, -Math.atan2(b[1] - a[1], b[0] - a[0]))
}

function architrave(k: Kit, x: number, y: number, w: number, h: number, frame: string, t: number) {
  for (const s of both) {
    k.box(x + s * (w / 2 + t / 2 - 0.005), y, 0.035, t, h + 2 * t - 0.02, 0.09, frame)
    k.box(x, y + s * (h / 2 + t / 2 - 0.005), 0.035, w, t, 0.09, frame)
  }
  k.box(x, y - h / 2 - t, 0.06, w + 2.6 * t, 0.055, 0.17, frame)
}

/** A sliding sash in a painted flat surround, nearly flush with old plaster. */
export function framedSash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: string,
  lights: SashLights = 3,
  t = 0.1
) {
  sashWindow(k, x, y, 0.001, w, h, lights, white)
  architrave(k, x, y, w, h, frame, t)
}

/** Side-hung or sliding lights with small panes. */
export function casements(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: string,
  leaves: number,
  cols: number,
  rows: number,
  t = 0.09
) {
  k.box(x, y, 0.012, w, h, 0.02, 'glass:#354153')
  const leaf = w / leaves
  for (let i = 0; i < leaves; i++) {
    const c = x + (i - (leaves - 1) / 2) * leaf,
      z = 0.03 + (i % 2) * 0.012
    for (const s of both) {
      k.box(c + s * (leaf / 2 - 0.024), y, z, 0.05, h, 0.05, white)
      k.box(c, y + s * (h / 2 - 0.024), z, leaf - 0.09, 0.05, 0.05, white)
    }
    for (let j = 1; j < cols; j++)
      k.box(c + (j / cols - 0.5) * (leaf - 0.05), y, z - 0.004, 0.022, h - 0.06, 0.026, white)
    for (let j = 1; j < rows; j++)
      k.box(c, y + (j / rows - 0.5) * h, z - 0.004, leaf - 0.06, 0.022, 0.028, white)
  }
  architrave(k, x, y, w, h, frame, t)
}

export type ShopLight = {
  x: number
  w: number
  sill: number
  top: number
  /** Vertical divisions, and heights of the horizontal bars. */
  cols: number
  bars?: number[]
  foot: number
  riser: string
  ledge: string
  stock: Display
  seed: number
}

/** Fixed shop glazing in a white frame over a stall riser. Goods stand behind. */
export function shopWindow(k: Kit, s: ShopLight) {
  const { x, w, sill, top, foot } = s,
    y = (sill + top) / 2
  k.at(x, 0, -0.33, 0, () => displayCase(k, w - 0.03, top, '#e8e4d9', s.stock, s.seed))
  k.box(x, (foot - 0.35 + sill) / 2, -0.06, w, sill - foot + 0.35, 0.16, s.riser)
  k.box(x, sill - 0.02, 0.04, w + 0.05, 0.07, 0.2, s.ledge)
  for (const t of both) {
    k.box(x + t * (w / 2 - 0.03), y, 0.012, 0.06, top - sill, 0.07, white)
    k.box(x, t > 0 ? top - 0.03 : sill + 0.045, 0.012, w - 0.12, 0.06, 0.07, white)
  }
  for (let i = 1; i < s.cols; i++)
    k.box(x + (i / s.cols - 0.5) * (w - 0.06), y, 0.004, 0.03, top - sill - 0.1, 0.045, white)
  for (const b of s.bars ?? []) k.box(x, b, 0.006, w - 0.1, 0.032, 0.05, white)
}

export type Door = {
  x: number
  w: number
  foot: number
  top: number
  paint: string
  leaves?: number
  /** Height above the threshold where the glass starts. Omit for a solid leaf. */
  glass?: number
  /** Depth of the leaf. Yard doors stand proud of an uncut wall. */
  z?: number
}

/** A panelled leaf under a small fanlight, set back from the shop glazing. */
export function streetDoor(k: Kit, d: Door) {
  const { x, w, foot, top, paint } = d,
    head = Math.min(top, foot + 2.12),
    n = d.leaves ?? 1,
    z = d.z ?? -0.12
  k.box(x, foot - 0.12, z + 0.1, w + 0.1, 0.24, 0.3, 'stone:#d3ccbe')
  k.box(x, (foot + top) / 2, z - 0.03, w, top - foot, 0.05, paint)
  if (top - head > 0.18) {
    k.box(x, (head + top) / 2 + 0.03, z + 0.005, w - 0.14, top - head - 0.13, 0.03, 'glass:#3c4854')
    k.box(x, head + 0.03, z + 0.03, w, 0.09, 0.1, paint)
  }
  const leaf = w / n
  for (let i = 0; i < n; i++) {
    const c = x + (i - (n - 1) / 2) * leaf,
      inner = leaf - 0.2
    const cut = d.glass === undefined ? foot + 1.02 : foot + d.glass
    for (const s of both)
      k.box(c + s * (leaf / 2 - 0.05), (foot + head) / 2, z + 0.02, 0.1, head - foot, 0.05, paint)
    for (const y of [foot + 0.09, cut, head - 0.07])
      k.box(c, y, z + 0.02, inner, y < cut ? 0.18 : 0.13, 0.05, paint)
    if (d.glass !== undefined)
      k.box(c, (cut + head) / 2, z + 0.004, inner, head - cut - 0.2, 0.03, 'glass:#39434d')
    k.box(
      c + (n > 1 && i === 0 ? 1 : -1) * (leaf / 2 - 0.06),
      foot + 1.03,
      z + 0.06,
      0.05,
      0.09,
      0.05,
      'metal:#b89a5e'
    )
  }
}

/** A painted fascia board with its street number at the chosen ends. */
export function fascia(
  k: Kit,
  l: number,
  r: number,
  lo: number,
  hi: number,
  paint: string,
  numbers: [number, string][] = []
) {
  const y = (lo + hi) / 2,
    h = hi - lo
  k.box((l + r) / 2, y, 0.02, r - l, h, 0.14, paint)
  for (const [x, text] of numbers)
    k.sign(x, y, 0.094, 0.44, h * 0.8, text, 'transparent', '#34302b', 0, {
      border: false,
      weight: 500,
      height: 0.46,
      pixelsPerMetre: 300,
    })
}

/** A cast rainwater pipe with a hopper or swan neck left to the caller. */
export function pipe(k: Kit, x: number, z: number, lo: number, hi: number) {
  k.rod(x, lo, z, x, hi, z, 0.045, iron)
  for (let y = lo + 1.3; y < hi - 0.4; y += 1.8) k.cyl(x, y, z, 0.062, 0.062, 0.08, iron, 8)
}

/** A brick stack with an oversailing head and pots. */
export function stack(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  lo: number,
  hi: number,
  brick: string,
  pots: number
) {
  k.box(x, (lo + hi) / 2, z, w, hi - lo, d, brick)
  k.box(x, hi - 0.12, z, w + 0.1, 0.16, d + 0.1, brick)
  k.box(x, hi + 0.03, z, w + 0.02, 0.06, d + 0.02, 'stone:#6f675c')
  const long = w >= d
  for (let i = 0; i < pots; i++) {
    const t = ((i + 0.5) / pots - 0.5) * (long ? w : d)
    k.cyl(x + (long ? t : 0), hi + 0.28, z + (long ? 0 : t), 0.1, 0.125, 0.5, '#a5654c', 8)
  }
}

/** A knee brace below a jetty, from the wall face out to the bressumer. */
export function bracket(
  k: Kit,
  x: number,
  top: number,
  from: number,
  to: number,
  drop: number,
  w: number,
  tint: string
) {
  const n = 4
  for (let i = 0; i < n; i++) {
    const a = (i / n) * (Math.PI / 2),
      b = ((i + 1) / n) * (Math.PI / 2)
    const z1 = to - (to - from) * Math.sin(a),
      z2 = to - (to - from) * Math.sin(b),
      y1 = top - drop * (1 - Math.cos(a)),
      y2 = top - drop * (1 - Math.cos(b))
    k.box(x, (y1 + top) / 2, (z1 + from) / 2, w, top - y1 + 0.06, Math.abs(z1 - from) + 0.02, tint)
    k.box(
      x,
      (y1 + y2) / 2,
      (z1 + z2) / 2,
      w,
      0.09,
      Math.hypot(z1 - z2, y1 - y2) + 0.03,
      tint,
      -Math.atan2(y1 - y2, z1 - z2)
    )
  }
}
