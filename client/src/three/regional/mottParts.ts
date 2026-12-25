import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { panel } from '../wallPanel'
import { sheet, type P3 } from './placeParts'

// Walls, towers and roof plant of the Mott Building. Everything here is in
// metres along the south wall (U, east) and away from it (V, north). The
// frame below turns that into local X and -Z.
export const origin: Vec2 = [-1832.6, -505.1],
  heading = Math.atan2(-0.1358, 0.9907)
export type Plot = [u: number, v: number, U: number, V: number]
export const concrete = 'plaster:#9e9590',
  coping = 'metal:#55504a',
  white = '#e6e5df',
  silver = 'metal:#c6cacc'
const joint = 'matte:#5f554b',
  glass = 'glass:#53626b',
  blind = 'glass:#8f9896',
  cream = 'metal:#ded6c0',
  groove = 'metal:#aaa28e',
  galvanised = 'metal:#9ba0a1'
/** The windows follow a 3.75 m grid of four lights, solved from the east front. */
const light = 0.9375

/** Work on one wall. X runs left to right from its middle and +Z faces outdoors. */
export function wall(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2, yawOf([a[0], -a[1]], [b[0], -b[1]]), () =>
    paint(Math.hypot(b[0] - a[0], b[1] - a[1]))
  )
}
export function mass(k: Kit, [u, v, U, V]: Plot, y: number, Y: number, finish: string) {
  k.box((u + U) / 2, (y + Y) / 2, -(v + V) / 2, U - u, Y - y, V - v, finish)
}
/** Exposed-stone panel across a wall. The scan is stretched to 2.7 m, so its stains do not repeat in every bay. */
export function slab(k: Kit, w: number, y: number, Y: number, z = 0) {
  const uv = (x: number, h: number): Vec2 => [x * 0.37 + w * 0.61, h * 0.37]
  const [l, r] = [-w / 2, w / 2]
  k.tri([l, y, z], [r, y, z], [r, Y, z], concrete, [uv(l, y), uv(r, y), uv(r, Y)])
  k.tri([l, y, z], [r, Y, z], [l, Y, z], concrete, [uv(l, y), uv(r, Y), uv(l, Y)])
}
/** Four concrete walls round a plot. Its roof is drawn separately. */
export function block(k: Kit, plot: Plot, y: number, Y: number) {
  corners(plot).forEach((a, i, ring) => wall(k, a, ring[(i + 1) % 4], (w) => slab(k, w, y, Y)))
}
/** Upright glazing bar without the back that the glass hides. */
function bar(k: Kit, x: number, y: number, w: number, h: number, z = 0.064) {
  const [l, r, b, t] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2]
  panel(k, x, y, z, w, h, white)
  sheet(
    k,
    [
      [l, b, 0],
      [l, b, z],
      [l, t, z],
      [l, t, 0],
    ],
    white
  )
  sheet(
    k,
    [
      [r, b, z],
      [r, b, 0],
      [r, t, 0],
      [r, t, z],
    ],
    white
  )
}
/** Level roof from corners in U and V, counter-clockwise from above. */
export function flat(k: Kit, corners: Vec2[], y: number, finish: string) {
  sheet(
    k,
    corners.map(([u, v]): P3 => [u, y, -v]),
    finish
  )
}
export const corners = ([u, v, U, V]: Plot): Vec2[] => [
  [u, v],
  [U, v],
  [U, V],
  [u, V],
]

export type Storey = {
  /** Foot and top of the wall. */
  y: number
  top: number
  /** Window runs in metres from the left end, and the foot of the glass. */
  runs?: Vec2[]
  sill?: number
  high?: number
  tint?: string
  /** First light of each pair that hangs a metre lower. */
  deep?: number[]
  /** First light and width in lights of each glazed door. */
  doors?: Vec2[]
  ground?: (x: number) => number
  /** Parts of the top edge that carry a coping. */
  cope?: Vec2[]
}
/** Precast panels with a high ribbon of white-framed lights. */
export function storey(k: Kit, w: number, s: Storey) {
  const { y, top, runs = [[0, w]], high = 0.95, tint = glass, deep = [], doors = [], cope = [[0, w]] } = s
  const sill = s.sill ?? top - 2.2,
    head = sill + high
  slab(k, w, y, top)
  for (let x = 4 * light; x < w - 0.3; x += 4 * light)
    panel(k, x - w / 2, (head + top) / 2, 0.012, 0.035, top - head, joint)
  for (let x = 2 * light; x < w - 0.3; x += 2 * light)
    panel(k, x - w / 2, (y + sill) / 2, 0.012, 0.035, sill - y, joint)
  for (const [l, r] of cope)
    k.box((l + r - w) / 2, top + 0.02, -0.1, r - l + (r - l === w ? 0.1 : 0), 0.14, 0.32, coping)
  for (const [l, r] of runs) {
    const n = Math.max(1, Math.round((r - l) / light)),
      pitch = (r - l) / n
    const at = (i: number) => l + i * pitch - w / 2
    const mid = (l + r - w) / 2
    panel(k, mid, sill + high / 2, 0.018, r - l, high, tint)
    for (const v of [0.03, high - 0.03]) k.box(mid, sill + v, 0.035, r - l, 0.07, 0.07, white)
    for (let i = 0; i <= n; i++) bar(k, at(i), sill + high / 2, i % 2 ? 0.055 : 0.1, high)
    for (let i = 0; i < n; i++)
      if ((i * 7 + Math.round(w)) % 9 < 2) panel(k, at(i + 0.5), sill + high / 2, 0.022, pitch, high, blind)
    for (const i of deep) {
      if (i + 2 > n) continue
      panel(k, at(i + 1), sill - 0.52, 0.02, 2 * pitch, 1.04, i % 3 ? glass : blind)
      k.box(at(i + 1), sill - 1.04, 0.05, 2 * pitch + 0.1, 0.07, 0.1, white)
      for (const j of [0, 1, 2]) bar(k, at(i + j), sill - 0.52, 0.08, 1.04)
    }
    for (const [i, lights] of doors) {
      const x = at(i + lights / 2),
        foot = s.ground?.(x) ?? 0,
        h = sill - foot
      panel(k, x, foot + h / 2, 0.02, lights * pitch, h, glass)
      for (let j = 0; j <= lights; j++) k.box(at(i + j), foot + h / 2, 0.034, 0.12, h, 0.068, white)
      for (let j = 0; j < lights; j++) {
        k.box(at(i + j + 0.5), foot + 0.2, 0.04, pitch, 0.4, 0.05, white)
        k.box(at(i + j + 0.82), foot + 1.05, 0.08, 0.03, 0.3, 0.05, silver)
      }
      k.box(x, foot - 0.06, 0.3, lights * pitch + 0.3, 0.12, 0.6, 'stone:#b8b0a3')
    }
  }
}

/** Galvanised guard rail along a roof edge, given in U and V. */
export function guard(k: Kit, line: Vec2[], y: number, h = 1.05) {
  line.slice(1).forEach((b, i) =>
    wall(k, line[i], b, (w) => {
      const n = Math.max(1, Math.round(w / 2.4))
      for (const v of [h * 0.52, h]) k.box(0, y + v, 0, w, 0.045, 0.045, galvanised)
      for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * w, y + h / 2, 0, 0.05, h, 0.05, galvanised)
    })
  )
}

/** Air handling unit with a dark intake at each end. */
export function unit(k: Kit, [u, v, U, V]: Plot, y: number, h: number, finish = galvanised) {
  mass(k, [u, v, U, V], y - 0.1, y + h, finish)
  const x = (u + U) / 2
  for (const s of [-1, 1])
    k.box(x, y + h * 0.55, -(v + V) / 2 + (s * (V - v)) / 2, (U - u) * 0.7, h * 0.5, 0.04, 'metal:#5b6062')
}

/** Vertical silver duct that bends over a parapet, a side step apart in U and V. */
export function riser(k: Kit, [u, v]: Vec2, [du, dv]: Vec2, y: number, Y: number, r: number) {
  k.cyl(u, (y + Y) / 2, -v, r, r, Y - y, silver, 10)
  k.rod(u, Y - 0.02, -v, u + du * 0.45, Y + r * 1.1, -(v + dv * 0.45), r, silver, 10)
  k.rod(u + du * 0.4, Y + r * 1.1, -(v + dv * 0.4), u + du * 1.6, Y + r * 1.1, -(v + dv * 1.6), r, silver, 10)
  for (let t = y + 1.6; t < Y; t += 1.6) k.cyl(u, t, -v, r + 0.03, r + 0.03, 0.06, galvanised, 10)
}

type Tower = {
  plot: Plot
  foot: number
  top: number
  flues: [u: number, v: number, h: number][]
  louvre?: boolean
}
/** Brown shaft with a ribbed cream head, extract plant and silver flues. */
export function tower(k: Kit, { plot, foot, top, flues, louvre }: Tower) {
  const [u, v, U, V] = plot,
    split = top - 3.1
  block(k, plot, foot, split)
  mass(k, [u - 0.06, v - 0.06, U + 0.06, V + 0.06], split, top, cream)
  const ring = corners([u - 0.06, v - 0.06, U + 0.06, V + 0.06])
  ring.forEach((a, i) =>
    wall(k, a, ring[(i + 1) % 4], (w) => {
      k.box(0, split, 0.02, w + 0.06, 0.1, 0.08, 'metal:#8d8674')
      k.box(0, top + 0.03, -0.06, w + 0.1, 0.14, 0.26, 'metal:#aaa595')
      const n = Math.round(w / 0.3)
      for (let j = 1; j < n; j++)
        panel(k, (j / n - 0.5) * w, (split + top) / 2, 0.01, 0.07, top - split - 0.1, groove)
      for (let x = 1.9; x < w - 0.4; x += 1.9)
        panel(k, x - w / 2, (foot + split) / 2 + 0.05, -0.048, 0.035, split - foot - 0.1, joint)
      if (louvre && i === 0) {
        k.box(w / 2 - 1.3, top - 1.15, 0.03, 1.5, 1.7, 0.06, cream)
        for (let j = 0; j < 7; j++) k.box(w / 2 - 1.3, top - 1.85 + j * 0.23, 0.07, 1.34, 0.05, 0.05, groove)
      }
    })
  )
  const x = (u + U) / 2,
    z = -(v + V) / 2
  k.box(x, top + 0.75, z, (U - u) * 0.42, 1.4, (V - v) * 0.42, 'metal:#b4b9ba')
  for (const [a, b, h] of flues) {
    k.cyl(a, top + h / 2, -b, 0.17, 0.2, h, silver, 10)
    k.cyl(a, top + h * 0.62, -b, 0.24, 0.24, 0.08, galvanised, 10)
    k.cyl(a, top + 0.45, -b, 0.32, 0.36, 0.9, galvanised, 10)
  }
  guard(k, [...ring, ring[0]], top + 0.1, 0.95)
}
