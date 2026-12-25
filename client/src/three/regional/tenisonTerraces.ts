import type { Vec2 } from '../../geo'
import { sashWindow, plainSash } from '../blocks/sashWindow'
import { terrain, type Kit } from '../kit'
import {
  arch,
  black,
  face,
  leaves,
  pale,
  pane,
  plane,
  reveal,
  ring,
  white,
  type Hole,
  type Point,
} from './tenisonMasonry'

// Houses at the north end of Tenison Road. The two long rows are mapped as
// single outlines, so each model lays out its own party lines along the
// front. Details come from the 2020 and 1995 photographs cited in the models.
const both = [-1, 1]

export type BayShape = {
  /** Half the width where the bay meets the wall, and across its front. */
  half: number
  front: number
  out: number
}

/** Run the same joinery around the three faces of a canted bay. */
export function bayFaces(k: Kit, x: number, shape: BayShape, paint: (w: number, side: number) => void) {
  const { half, front, out } = shape
  const line: Vec2[] = [
    [-half, 0],
    [-front, out],
    [front, out],
    [half, 0],
  ]
  for (let i = 0; i < 3; i++) {
    const [u, v] = line[i],
      [a, b] = line[i + 1]
    k.at(x + (u + a) / 2, 0, (v + b) / 2, Math.atan2(v - b, a - u), () =>
      paint(Math.hypot(a - u, b - v), i - 1)
    )
  }
}

/** Moulding which follows the bay. Projecting pieces lap over the corners. */
export function bayBand(k: Kit, w: number, low: number, high: number, z: number, tint: string) {
  k.box(0, (low + high) / 2, z / 2 - 0.06, w + Math.max(0, z) * 0.95 + 0.004, high - low, z + 0.12, tint)
}

/** One storey of a stone bay: a sash between two piers, with a shaped head. */
export function bayLight(
  k: Kit,
  w: number,
  sill: number,
  head: number,
  stone: string,
  pier: number,
  fluted = false,
  shade = '#8f7252',
  paint = white
) {
  const light = w - 2 * pier,
    h = head - sill
  for (const s of both) {
    const x = s * (w / 2 - pier / 2)
    k.box(x, sill + h / 2, -0.07, pier, h, 0.14, stone)
    // Slim attached pilaster with its own cap and foot.
    k.box(x, sill + h / 2, 0.012, pier * 0.72, h - 0.04, 0.03, stone)
    k.box(x, head - 0.09, 0.022, pier * 0.96, 0.1, 0.05, stone)
    k.box(x, sill + 0.07, 0.02, pier * 0.9, 0.12, 0.045, stone)
    if (fluted)
      for (const t of [-0.22, 0, 0.22]) k.box(x + t * pier, sill + h / 2, 0.028, 0.014, h - 0.46, 0.006, shade)
  }
  k.at(0, 0, -0.13, 0, () => sashWindow(k, 0, sill + h / 2, 0, light, h, 1, paint))
  // Shouldered corners under the head.
  for (const s of both) k.box(s * (light / 2 - 0.045), head - 0.03, -0.03, 0.09, 0.06, 0.06, stone)
}

/** Lead or slate covering between a bay and the wall behind it. */
export function bayRoof(
  k: Kit,
  x: number,
  shape: BayShape,
  y: number,
  rise: number,
  finish: string,
  lip = 0.12
) {
  const { half, front, out } = shape
  const a: Point = [x - half - lip, y, 0],
    b: Point = [x - front - lip * 0.6, y, out + lip],
    c: Point = [x + front + lip * 0.6, y, out + lip],
    d: Point = [x + half + lip, y, 0]
  const l: Point = [x - front * 0.9, y + rise, 0.01],
    r: Point = [x + front * 0.9, y + rise, 0.01]
  plane(k, [a, b, l], finish)
  plane(k, [b, c, r, l], finish)
  plane(k, [c, d, r], finish)
}

/** A plain sash in a real opening with a painted lintel and sill. */
export function houseSash(
  k: Kit,
  o: Hole,
  lining: string,
  trim: string,
  lintel = 0.22,
  motif = false,
  curtain?: string
) {
  const w = o.w,
    h = o.head - o.sill
  reveal(k, ring(o), 0, -0.13, lining)
  k.at(0, 0, -0.13, 0, () => sashWindow(k, o.x, o.sill + h / 2, 0, w, h, 1, white))
  if (curtain)
    for (const s of both)
      k.box(o.x + s * (w / 2 - 0.15), o.sill + h / 2, -0.092, 0.16, h - 0.14, 0.004, curtain)
  if (lintel) {
    k.box(o.x, o.head + lintel / 2, 0.012, w + 0.26, lintel, 0.05, trim)
    // Four petals cut in the middle of the lintel.
    if (motif)
      for (const t of [Math.PI / 2, 0])
        k.box(o.x, o.head + lintel / 2, 0.039, 0.1, 0.022, 0.006, '#85796a', 0, 0, t)
  }
  k.box(o.x, o.sill - 0.045, 0.035, w + 0.2, 0.09, 0.17, trim)
}

/** Round-headed doorway with a painted surround, keystone and glazed head. */
export function archedDoor(
  k: Kit,
  x: number,
  floor: number,
  lining: string,
  trim: string,
  paint: string,
  surround = true
): Hole {
  const o: Hole = { x, w: 0.98, sill: floor - 0.1, head: 2.62, rise: 0.49 },
    z = -0.2,
    spring = o.head - o.rise!
  reveal(k, ring(o), 0, z, surround ? trim : lining)
  face(k, ring(o), z, '#e6e0d2')
  // The glass follows the arch. It sits forward of a pale timber frame.
  face(k, ring({ x, w: 0.84, sill: spring + 0.03, head: o.head - 0.07, rise: 0.38 }), z + 0.012, pane)
  k.box(x, spring, z + 0.03, 0.98, 0.07, 0.06, white)
  for (const s of both) k.box(x + s * 0.46, (floor + spring) / 2, z + 0.03, 0.07, spring - floor, 0.07, white)
  leaves(k, x, floor + 0.05, 0.84, spring - floor - 0.09, z + 0.045, 1, paint, [
    [0.16, 0.72, false],
    [0.92, spring - floor - 0.22, false],
  ])
  k.box(x, floor + 0.86, z + 0.07, 0.24, 0.05, 0.02, 'metal:#c0a365')
  k.ball(x + 0.32, floor + 1, z + 0.09, 0.028, 0.028, 0.028, 'metal:#c0a365')
  k.box(x, floor, 0.04, 1.08, 0.11, 0.42, 'stone:#bdb4a4')
  if (!surround) return o
  arch(k, o, 0.23, trim, 0.035)
  // Beaded outer roll, and two slim shafts under each capital.
  for (let i = 0; i <= 14; i++) {
    const a = (i * Math.PI) / 14
    k.box(x + 0.66 * Math.cos(a), spring + 0.66 * Math.sin(a), 0.045, 0.06, 0.13, 0.05, trim, 0, 0, a)
  }
  for (const s of both) {
    const u = x + s * (o.w / 2 + 0.125)
    k.box(u, spring - 0.045, 0.03, 0.29, 0.1, 0.08, trim)
    k.box(u, (floor + spring) / 2, 0.006, 0.25, spring - floor, 0.02, trim)
    for (const d of both)
      k.cyl(u + d * 0.07, (floor + spring) / 2, 0.03, 0.042, 0.042, spring - floor - 0.1, trim, 7)
    k.box(u, floor + 0.09, 0.03, 0.28, 0.18, 0.08, trim)
  }
  k.box(x, o.head + 0.13, 0.035, 0.15, 0.3, 0.08, trim)
  return o
}

/** The panel of roundels cut through the parapet of the ornate bays. */
export function roundels(k: Kit, w: number, y: number, count: number, stone: string) {
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * (w - 0.24)
    k.cyl(x, y, 0.045, 0.082, 0.082, 0.02, stone, 12, Math.PI / 2)
    k.cyl(x, y, 0.052, 0.058, 0.058, 0.018, '#4a443b', 12, Math.PI / 2)
  }
}

/** Repeating corbel blocks beneath a gutter. */
export function corbels(k: Kit, l: number, r: number, y: number, tint: string, pitch = 0.3) {
  k.box((l + r) / 2, y + 0.1, 0.03, r - l, 0.07, 0.1, tint)
  const n = Math.round((r - l) / pitch)
  for (let i = 0; i < n; i++) k.box(l + ((r - l) * (i + 0.5)) / n, y, 0.03, 0.105, 0.13, 0.09, tint)
}

export function gutter(k: Kit, l: number, r: number, y: number, z = 0.17) {
  k.box((l + r) / 2, y, z, r - l, 0.1, 0.12, black)
}

/** Low garden wall along the back of the pavement with a brick-on-edge coping. */
export function gardenWall(
  k: Kit,
  l: number,
  r: number,
  line: (x: number) => number,
  h: number,
  brick: string,
  coping = 'stock:#a89c8a',
  piers: number[] = []
) {
  if (r - l < 0.2) return
  const a = line(l),
    b = line(r)
  terrain(k, () => {
    k.at((l + r) / 2, 0, (a + b) / 2, Math.atan2(a - b, r - l), () => {
      const w = Math.hypot(r - l, a - b)
      k.box(0, h / 2 - 0.08, 0, w, h + 0.16, 0.215, brick)
      k.box(0, h + 0.04, 0, w + 0.03, 0.1, 0.26, coping)
    })
    for (const x of piers) {
      const z = line(x)
      k.box(x, h / 2 + 0.05, z, 0.36, h + 0.42, 0.36, brick)
      k.box(x, h + 0.3, z, 0.44, 0.1, 0.44, coping)
    }
  })
}

/** Wheeled bins stand in many of the small front yards. */
export function bin(k: Kit, x: number, z: number, tint: string, yaw = 0) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.52, 0, 0.5, 0.92, 0.54, tint)
      k.box(0, 1, 0.01, 0.56, 0.08, 0.62, tint, 0.05)
      k.box(0, 0.86, 0.275, 0.4, 0.05, 0.02, '#1f2124')
      for (const s of both) k.cyl(s * 0.24, 0.09, -0.24, 0.09, 0.09, 0.05, '#1b1c1e', 8, 0, 0, Math.PI / 2)
    })
  )
}

/** Back walls are plain: a door, a kitchen window and two bedroom sashes. */
export function rearHouse(k: Kit, x: number, w: number, floor: number, eaves: number, seed: number) {
  const s = seed % 2 ? 1 : -1
  for (const t of both) plainSash(k, x + t * w * 0.24, eaves - 1.28, 0.005, 0.86, 1.32)
  for (const t of both) k.box(x + t * w * 0.24, eaves - 1.99, 0.04, 1.02, 0.08, 0.14, pale)
  plainSash(k, x + s * w * 0.22, 1.72, 0.005, 1.05, 1.3)
  k.box(x + s * w * 0.22, 1.03, 0.04, 1.2, 0.08, 0.14, pale)
  k.box(x - s * w * 0.24, floor + 1.03, 0.02, 0.94, 2.08, 0.06, '#e2ddd0')
  k.box(x - s * w * 0.24, floor + 1.02, 0.05, 0.8, 1.98, 0.04, ['#3a4d43', '#4b4f59', '#6a3d33'][seed % 3])
  k.box(x - s * w * 0.24, floor + 1.5, 0.074, 0.6, 0.86, 0.02, pane)
}

/** Panel of glass flush in a slate roof. The slope rises away from the street. */
export function rooflight(k: Kit, x: number, y: number, z: number, slope: number, w = 0.78, h = 1.18) {
  k.box(x, y, z, w, 0.09, h, '#3b3d40', slope)
  k.box(
    x,
    y + 0.035 * Math.cos(slope),
    z + 0.035 * Math.sin(slope),
    w - 0.14,
    0.05,
    h - 0.16,
    'glass:#8297a1',
    slope
  )
}

/** Yard, path and boundary shared by the walls in this file. */
export function path(k: Kit, x: number, from: number, to: number, w: number, tint: string) {
  terrain(k, () => {
    const a: Point = [x - w / 2, -0.036, from],
      b: Point = [x - w / 2, -0.036, to],
      c: Point = [x + w / 2, -0.036, to],
      d: Point = [x + w / 2, -0.036, from]
    k.tri(a, b, c, tint)
    k.tri(a, c, d, tint)
  })
}
