import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// The two rows use different brick dressings and roof types. The 2011
// appraisal shows 15–17 straight on, including the strip of front garden.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=46
export const slate = 'slate:#a09798',
  cream = 'portland:#eee3cf',
  iron = 'metal:#393634',
  red = 'brick:#c78363'
const frame = '#eee7d9',
  shadow = '#463f37'
type Point = [number, number, number]

export function sash(k: Kit, x: number, y: number, w: number, h: number, stone = cream) {
  k.box(x, y, 0.026, w + 0.09, h + 0.11, 0.078, shadow)
  k.box(x, y, 0.063, w, h, 0.064, 'sash:#dfdacc')
  k.box(x, y, 0.103, w, 0.058, 0.04, frame)
  k.box(x, y - h / 2 - 0.073, 0.085, w + 0.26, 0.134, 0.235, stone)
  k.box(x, y + h / 2 + 0.115, 0.05, w + 0.31, 0.18, 0.148, stone)
}

export function stack(k: Kit, x: number, y: number, z: number, tint: string, count: number) {
  const span = count * 0.27 + 0.16
  k.box(x, y - 0.26, z, 0.7, 2.84, span, tint)
  k.box(x, y + 0.81, z, 0.83, 0.13, span + 0.13, red)
  k.box(x, y + 1.1, z, 0.91, 0.17, span + 0.21, tint)
  for (let i = 0; i < count; i++) {
    const pot = z + (i - (count - 1) / 2) * 0.27
    k.cyl(x, y + 1.42, pot, 0.094, 0.112, 0.53, '#ab6951', 8)
    k.cyl(x, y + 1.68, pot, 0.119, 0.119, 0.066, '#915a42', 8)
  }
}

// A straight ridge joins the midpoints of the two surveyed gables, even on
// the slightly skew west end. 'stacks' is a distance along the Mill Road wall.
export function rowRoof(
  k: Kit,
  b: Feature,
  h: number,
  wall: string,
  rise: number,
  stacks: number[],
  pots: number
) {
  const [right, backRight, backLeft, left] = b.points
  const end = (a: typeof left, c: typeof left): Point => [(a[0] + c[0]) / 2, h + rise, (a[1] + c[1]) / 2]
  const l = end(left, backLeft),
    r = end(right, backRight)
  const [a, c, d, e] = b.points.map(([x, z]): Point => [x, h, z])
  k.tri(e, a, r, slate)
  k.tri(e, r, l, slate)
  k.tri(c, d, l, slate)
  k.tri(c, l, r, slate)
  for (const [p, q, top] of [
    [a, c, r],
    [d, e, l],
  ]) {
    k.tri(p, q, top, wall, [
      [0, 0],
      [Math.hypot(q[0] - p[0], q[2] - p[2]), 0],
      [Math.hypot(top[0] - p[0], top[2] - p[2]), rise],
    ])
    for (const corner of [p, q]) k.rod(...corner, ...top, 0.083, slate)
  }
  k.rod(...l, ...r, 0.095, '#945e48')
  k.at(left[0], 0, left[1], yawOf(left, right), () => {
    for (const x of stacks) stack(k, x, h + rise, -length(left, backLeft) / 2, wall, pots)
  })
}

// Stone arch over a recessed fanlight. The two halves meet at a central key.
export function fanlight(k: Kit, x: number, y: number, r: number, stone: string, pointed = false) {
  for (const s of [-1, 1]) {
    let u = x + s * r,
      v = y
    for (let i = 1; i <= 5; i++) {
      const angle = (i * Math.PI) / 10,
        X = x + s * r * Math.cos(angle),
        Y = y + r * Math.sin(angle) + (pointed ? 0.24 * (1 - Math.cos(angle)) : 0)
      k.tri([x, y, 0.061], [u, v, 0.061], [X, Y, 0.061], shadow)
      k.box(
        (X + u) / 2,
        (Y + v) / 2,
        0.091,
        Math.hypot(X - u, Y - v) + 0.027,
        0.13,
        0.15,
        stone,
        0,
        0,
        Math.atan2(Y - v, X - u)
      )
      u = X
      v = Y
    }
    k.box(x + s * r, y, 0.108, 0.236, 0.092, 0.207, stone)
  }
  k.box(x, y + r + (pointed ? 0.24 : 0), 0.112, 0.18, 0.241, 0.182, stone)
}

// Chamfered panes, a continuous swept sill and a solid masonry spandrel.
// Each cheek has its own wall frame, so from the side street the sashes
// follow the splay instead of lying across a rectangular projection.
export function stoneBay(
  k: Kit,
  x: number,
  depth: number,
  trim: string,
  band: string,
  h: number,
  castellated = false
) {
  const half = 0.891,
    run = 0.704
  function panel(w: number, centre: boolean) {
    k.box(0, h / 2 - 0.073, -0.067, w + 0.047, h - 0.13, 0.159, trim)
    k.box(0, 3.248, 0.023, w + 0.014, 0.757, 0.068, band)
    if (centre) {
      k.box(0, 3.248, 0.071, castellated ? 0.413 : 1.35, 0.458, 0.064, trim)
      k.box(0, 3.248, 0.113, castellated ? 0.235 : 1.157, 0.311, 0.048, castellated ? band : 'portland:#d9cbb4')
    }
    for (const y of [1.786, 4.82]) {
      const span = w - (centre ? 0.397 : 0.239)
      k.box(0, y, 0.031, span + 0.128, 2.086, 0.063, shadow)
      k.box(0, y, 0.067, span, 1.983, 0.043, 'sash:#e9dfca')
      k.box(0, y, 0.098, span, 0.064, 0.046, frame)
      k.box(0, y - 1.075, 0.069, w + 0.061, 0.121, 0.17, trim)
      k.box(0, y + 1.064, 0.054, w + 0.04, 0.109, 0.134, trim)
      if (centre) for (const s of [-1, 1]) k.box(s * 0.705, y - 1.184, 0.086, 0.122, 0.159, 0.114, trim)
    }
    k.box(0, h - 0.258, 0.041, w + 0.042, 0.168, 0.167, castellated ? trim : red)
    k.box(0, h - 0.11, 0.047, w + 0.1, 0.127, 0.217, iron)
    if (castellated) for (const s of [-1, 1]) k.box(w * s * 0.284, h + 0.093, 0.033, 0.235, 0.271, 0.204, trim)
  }
  k.at(x, 0, depth, 0, () => panel(half * 2, true))
  for (const s of [-1, 1])
    k.at(x + s * (half + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () =>
      panel(Math.hypot(depth, run), false)
    )
  // Close the shallow ledge under the attic light.
  const a: Point = [x - half - run, h - 0.06, 0],
    b: Point = [x + half + run, h - 0.06, 0],
    c: Point = [x + half, h - 0.06, depth],
    d: Point = [x - half, h - 0.06, depth]
  k.tri(a, d, c, iron)
  k.tri(a, c, b, iron)
}

// A full-height cross gable at Willis Road, a small slate-clad dormer
// with its own cheeks and finial towards Petersfield.
export function attic(k: Kit, x: number, h: number, trim: string, wall: string, dormer: boolean) {
  const half = dormer ? 1.05 : 1.984,
    bottom = h + (dormer ? 1.51 : 0),
    rise = dormer ? 0.887 : 2.59,
    depth = dormer ? 3.54 : 3.8,
    z = dormer ? -0.341 : 0.023
  k.at(x, 0, z, 0, () => {
    if (dormer) k.box(0, h + 0.77, -1.196, half * 2, 1.48, 2.399, slate)
    const apex: Point = [0, bottom + rise, 0],
      rear: Point = [0, bottom + rise, -depth]
    k.tri([-half, bottom, 0], [half, bottom, 0], apex, wall)
    for (const s of [-1, 1]) {
      const end: Point = [half * s, bottom, 0]
      k.tri(end, apex, rear, slate)
      if (dormer) k.tri(end, rear, [half * s, bottom, -2.3], slate)
      const angle = -s * Math.atan2(rise, half)
      k.box(
        (s * half) / 2,
        bottom + rise / 2,
        0.039,
        Math.hypot(half, rise) + 0.16,
        0.164,
        0.184,
        dormer ? iron : red,
        0,
        0,
        angle
      )
      k.box(
        (s * half) / 2,
        bottom + rise / 2 + 0.078,
        0.131,
        Math.hypot(half, rise) + 0.19,
        0.058,
        0.052,
        dormer ? trim : '#824c32',
        0,
        0,
        angle
      )
    }
    k.rod(...apex, ...rear, 0.07, '#855744')
    if (dormer) k.ball(0, bottom + rise + 0.084, 0.061, 0.077, 0.131, 0.077, '#8e6145')
    sash(k, 0, h + (dormer ? 0.904 : 0.759), dormer ? 1.508 : 1.251, dormer ? 1.19 : 0.953, trim)
    k.box(0, h + 0.832, 0.135, 0.061, dormer ? 1.199 : 0.938, 0.066, frame)
  })
}

type House = {
  number: string
  doorSide: 1 | -1
  paint: string
  trim: string
  hedge: number
  glazed?: boolean
}

function entrance(k: Kit, house: House, dormer: boolean) {
  const { number, paint, trim, glazed } = house
  k.box(0, 1.31, 0.025, 1.377, 2.639, 0.057, shadow)
  k.box(0, 1.167, 0.058, 1.044, 2.156, 0.046, paint)
  for (const side of [-1, 1]) {
    const x = side * 0.224
    k.box(x, 0.566, 0.084, 0.367, 0.724, 0.024, '#28262a')
    k.box(x, 0.566, 0.099, 0.329, 0.687, 0.034, paint)
    if (!glazed) {
      k.box(x, 1.592, 0.084, 0.383, 0.976, 0.024, '#28262a')
      k.box(x, 1.592, 0.095, 0.344, 0.929, 0.04, paint)
    }
    k.box(side * 0.642, 1.277, 0.086, 0.109, 2.555, 0.128, dormer ? red : trim)
  }
  if (glazed) k.box(0, 1.592, 0.092, 0.789, 0.962, 0.04, 'glass:#455551')
  k.box(0, 2.233, 0.096, 1.106, 0.084, 0.084, paint)
  if (dormer) fanlight(k, 0, 2.51, 0.634, trim, true)
  else k.box(0, 2.811, 0.094, 1.801, 0.287, 0.193, trim)
  k.sign(0, 2.448, 0.085, 0.698, 0.237, number, 'transparent', frame, 0, { font: 'Georgia', height: 0.93 })
  k.box(0, 0.998, 0.107, 0.34, 0.085, 0.046, 'metal:#c3a16a')
  k.ball(0.377, 1.097, 0.155, 0.054, 0.054, 0.068, 'metal:#cfb17b')
  k.box(0, 0.049, 0.131, 1.319, 0.112, 0.335, 'stone:#ccbda3')
  sash(k, 0, 4.771, 1.107, 1.966, trim)
}

// Keep a full-width opening opposite each threshold. The actual gardens
// are deeper than the map allows behind the continuous public pavement.
export function foregarden(k: Kit, w: number, side: number, depth: number, hedge: number) {
  const span = w - 2.408,
    x = -side * 1.204,
    z = depth - 0.145
  k.box(x, 0.324, z, span, 0.728, 0.169, 'stock:#b69476')
  k.box(x, 0.695, z, span + 0.007, 0.117, 0.218, 'brick:#ae8064')
  const end = side * (w / 2 - 0.095)
  k.box(end, 0.313, z / 2, 0.171, 0.702, z + 0.205, 'stock:#b99d7a')
  k.box(end, 0.683, z / 2, 0.182, 0.104, z + 0.225, 'brick:#b38269')
  if (!hedge) return
  k.box(x, 0.686 + hedge / 2, z - 0.074, span - 0.07, hedge, 0.303, 'grass:#56703d')
  for (let j = 0; j < 12; j++) {
    const y = 0.683 + hedge + 0.033 * Math.sin(j * 2.3 + hedge * 5)
    k.ball(
      x + span * ((j + 0.5) / 12 - 0.5),
      y - 0.086,
      z - 0.072,
      span / 14,
      0.126,
      0.171,
      j % 3 ? 'grass:#58703f' : 'grass:#617a41'
    )
  }
}

export function houses(k: Kit, w: number, h: number, wall: string, row: House[], dormer: boolean) {
  const width = w / row.length
  k.box(0, h - 0.174, 0.046, w, 0.214, 0.156, red)
  k.box(0, h - 0.025, 0.078, w + 0.079, 0.106, 0.243, iron)
  for (const [i, house] of row.entries()) {
    const x = width * (i + 0.5) - w / 2,
      side = house.doorSide,
      door = side * (width / 2 - 1.216),
      bay = -side * 1.058
    k.at(x, 0, 0, 0, () => {
      k.at(door, 0, 0, 0, () => entrance(k, house, dormer))
      stoneBay(
        k,
        bay,
        dormer ? 0.823 : 0.481,
        house.trim,
        dormer ? wall : house.trim,
        h,
        dormer && (i === 0 || i === 3)
      )
      attic(k, bay, h, house.trim, wall, dormer)
      foregarden(k, width, side, dormer ? 1.4 : 0.84 + 0.023 * i, house.hedge)
    })
    // Shared rainwater pipes run between the paired doors.
    if (side === 1 || !i) k.cyl(x + (side * width) / 2, h / 2 - 0.032, 0.112, 0.063, 0.063, h, iron, 8)
  }
  for (const side of [-1, 1]) k.box(side * (w / 2 - 0.116), h / 2, 0.017, 0.232, h, 0.08, red)
}

export function rearWindows(k: Kit, w: number, count: number) {
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    sash(k, x, 4.72, 1.044, 1.686)
    sash(k, x, 1.79, 1.255, 1.812)
  }
}
