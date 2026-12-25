import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { level } from '../regional/newnhamFawcett'
import { course, plan, wall, type Wall } from '../regional/newnhamGarrod'
import { lodgeGrounds } from '../regional/newnhamGrounds'
import { yawOf } from '../streetPlan'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// Principal's Lodge, Newnham College, by Louis Osman. Under construction in
// 1956. A stone colonnade runs along Newnham Walk below a brick upper floor.
// Openings on the north and east fronts are scaled from N Chadwick's 2014
// photograph. The south and west fronts were not seen and are estimates.
// https://www.geograph.org.uk/photo/4055311
// https://ukmoho.co.uk/html/building/6515.html
// https://www.british-history.ac.uk/vch/cambs/vol3/pp493-495
const corner: Vec2 = [-548.7, 494.1]
export const lodgePlan = plan(corner, yawOf([-568.4, 493], corner))
export const lodgeRing: Vec2[] = [
  [1.14, 22.17],
  [1.15, 15.16],
  [0.05, 15.2],
  [0, 0],
  [-19.73, 0],
  [-19.79, 15.13],
  [-21.29, 15.12],
  [-21.3, 22.13],
]
// The courses are thin and even, closer to the stock scan than the red one.
const brick = 'stock:#d3a08a',
  quoin = 'stock:#c4917c',
  stone = 'portland:#ebe8e0',
  ledge = 'portland:#dcd9d0',
  cream = '#e6dcc4',
  oak = '#94663c',
  lead = 'metal:#8f9799',
  eave = '#565a5b',
  white = '#ecebe4'
const soffit = 3.05,
  band = 3.72,
  top = 6.56,
  crown = 7.4,
  depth = 1.95,
  set = 0.2
const width = 19.75
type Opening = { d: number; w: number; y0: number; y1: number }

// Brick with sash windows. Distances run from the left end of the wall.
function brickwork(k: Kit, { w, base }: Wall, high: number, openings: Opening[], from = base) {
  const groups = new Map<number, Opening[]>()
  for (const o of openings) groups.set(o.d, [...(groups.get(o.d) ?? []), o])
  let left = -w / 2 + 0.004
  for (const [d, stack] of [...groups].sort((a, b) => a[0] - b[0])) {
    const x = d - w / 2,
      half = stack[0].w / 2
    course(k, left, x - half, from, high, brick)
    let y = from
    for (const o of stack.sort((a, b) => a.y0 - b.y0)) {
      course(k, x - half, x + half, y, o.y0, brick)
      k.box(x, (o.y0 + o.y1) / 2, -0.2, o.w + 0.02, o.y1 - o.y0 + 0.02, 0.08, white)
      sashWindow(k, x, (o.y0 + o.y1) / 2, -0.16, o.w - 0.03, o.y1 - o.y0 - 0.03, 1, white)
      k.box(x, o.y0 - 0.035, 0.0, o.w + 0.16, 0.07, 0.17, ledge)
      k.box(x, o.y1 + 0.056, -0.05, 0.11, o.w + 0.12, 0.108, quoin, 0, 0, Math.PI / 2)
      y = o.y1
    }
    course(k, x - half, x + half, y, high, brick)
    left = x + half
  }
  course(k, left, w / 2 - 0.004, from, high, brick)
}

// Alternate raised strips at the corners, as in the photograph.
function quoins(k: Kit, x: number, y0: number, y1: number) {
  const n = Math.round((y1 - y0) / 0.29),
    dy = (y1 - y0) / n
  for (let i = 0; i < n; i++) k.box(x, y0 + (i + 0.5) * dy, 0.0, 1.06, dy - 0.035, 0.05, quoin)
}

// Rendered panel between two projecting stone shelves.
function blank(k: Kit, x: number, w: number, y0: number, y1: number) {
  k.box(x, (y0 + y1) / 2, 0.012, w, y1 - y0, 0.05, 'portland:#d9d1c1')
  for (const y of [y0 - 0.07, y1 + 0.07]) k.box(x, y, 0.1, w + 0.2, 0.15, 0.26, ledge)
}

function door(k: Kit, x: number, foot: number, w: number, step: number) {
  const low = foot + step,
    head = low + 2.2
  k.box(x, (low + head) / 2 + 0.07, 0.02, w + 0.56, head - low + 0.32, 0.08, stone)
  k.box(x, (low + head) / 2, 0.05, w + 0.04, head - low, 0.05, '#6b4a2c')
  for (let i = 0; i < 4; i++) {
    const h = (head - low) / 4
    k.box(x, low + (i + 0.5) * h, 0.08, w - 0.02, h - 0.02, 0.03, oak)
    k.box(x, low + (i + 0.5) * h, 0.1, w - 0.28, h - 0.17, 0.02, '#a57646')
  }
  k.box(x - w * 0.38, low + 1.02, 0.125, 0.04, 0.16, 0.04, '#3a332b')
  for (let i = 0; i < 2 && step > 0.05; i++)
    k.box(x, foot + (step * (2 - i)) / 2 - 0.15, 0.2 + i * 0.14, w + 0.9 + i * 0.5, 0.3, 0.4 + i * 0.28, stone)
}

// Hipped sheet metal with a level crown. The slope is nearly flat.
function hip(k: Kit, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, inset: number) {
  type Point = [number, number, number]
  const eaves: Point[] = [
      [u0, y0, v0],
      [u0, y0, v1],
      [u1, y0, v1],
      [u1, y0, v0],
    ],
    flat: Point[] = [
      [u0 + inset, y1, v0 + inset],
      [u0 + inset, y1, v1 - inset],
      [u1 - inset, y1, v1 - inset],
      [u1 - inset, y1, v0 + inset],
    ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    k.tri(eaves[i], eaves[j], flat[j], lead)
    k.tri(eaves[i], flat[j], flat[i], lead)
    k.rod(...eaves[i], ...flat[i], 0.035, '#8b9294', 5)
    // Standing seams up the slope.
    const run = Math.hypot(eaves[j][0] - eaves[i][0], eaves[j][2] - eaves[i][2])
    const inner = run - 2 * inset,
      n = Math.round(inner / 1.4)
    for (let s = 0; s <= n && inner > 0.5; s++) {
      const t = (inset + (inner * s) / n) / run,
        f = n ? s / n : 0
      const mix = (a: Point, b: Point, t: number): Point => [
        a[0] + (b[0] - a[0]) * t,
        a[1],
        a[2] + (b[2] - a[2]) * t,
      ]
      k.rod(...mix(eaves[i], eaves[j], t), ...mix(flat[i], flat[j], f), 0.022, '#8b9294', 4)
    }
  }
  k.tri(flat[0], flat[1], flat[2], lead)
  k.tri(flat[0], flat[2], flat[3], lead)
}

const model: BuildingDetail = {
  id: 'w119609782',
  name: 'Newnham Principal’s Lodge',
  partOf: 'w628604790',
  view: [-541.6, 484.6, -553.4, 494.3, 3.6],
  eaves: top,
  roofRise: crown - top,
  mass(k, site) {
    const { x, z, yaw } = lodgePlan
    const face = (a: Vec2, b: Vec2, paint: (face: Wall) => void, from?: number) =>
      wall(k, site, lodgePlan, a, b, top, paint, from)
    const upper = (d: number): Opening => ({ d, w: 0.92, y0: 4.32, y1: 6.04 })
    const small = (d: number): Opening => ({ d, w: 0.92, y0: 1.72, y1: 2.66 })
    k.at(x, 0, z, yaw, () => {
      // Upper storey over the colonnade, seen from the Walk.
      face(
        [0, set],
        [-width, set],
        (f) => {
          brickwork(
            k,
            f,
            top,
            [
              { d: 8.3, w: 0.84, y0: 4.5, y1: 5.72 },
              { d: 11.05, w: 0.84, y0: 4.5, y1: 5.72 },
            ],
            soffit + 0.1
          )
          blank(k, 2.9 - f.w / 2, 3.3, 4.6, 5.88)
          blank(k, 16.4 - f.w / 2, 2.9, 4.55, 5.62)
          for (const s of [-1, 1]) quoins(k, s * (f.w / 2 - 0.54), band + 0.22, top - 0.26)
        },
        soffit
      )
      // Rendered wall behind the columns.
      face([0, depth], [-width, depth], ({ w, base, foot }) => {
        const l = -w / 2
        k.box(0, (base + soffit) / 2, -0.12, w - 0.02, soffit - base, 0.24, cream)
        k.box(0, (base + 0.46 + foot) / 2, 0.012, w - 0.02, 0.46 + foot - base, 0.05, stone)
        door(k, l + 1.75, foot, 1.12, 0.3)
        door(k, l + 9.9, foot, 1.12, 0.04)
        for (const d of [7.55, 12.4]) {
          k.box(l + d, 1.72, 0.01, 0.8, 1.06, 0.06, stone)
          k.box(l + d, 1.72, 0.035, 0.58, 0.84, 0.04, 'glass:#354153')
        }
      })
      // Square stone columns, seven bays wide and returned at each end.
      const foot = -0.16
      const column = (u: number, v: number, s = 0.27) =>
        k.box(u, (foot + soffit) / 2, v, s, soffit - foot, s, stone)
      for (let i = 0; i < 8; i++) column(-0.14 - (i * (width - 0.28)) / 7, 0.14)
      for (const u of [-0.14, -width + 0.14]) {
        column(u, 1.02, 0.26)
        column(u, depth - 0.16, 0.3)
      }
      k.box(-width / 2, soffit + 0.045, depth / 2 + 0.1, width - 0.1, 0.09, depth, cream)
      // Entablature with a shallow moulding and a lead weathering. The
      // incised Latin lettering is not legible enough to repeat.
      const beam = (v0: number, v1: number, u0: number, u1: number) => {
        const u = (u0 + u1) / 2,
          v = (v0 + v1) / 2,
          a = u1 - u0,
          b = v1 - v0
        k.box(u, soffit + 0.09, v, a, 0.18, b, stone)
        k.box(u, soffit + 0.35, v, a - 0.04, 0.36, b - 0.04, stone)
        k.box(u, band - 0.08, v, a + 0.22, 0.13, b + 0.22, ledge)
        k.box(u, band + 0.02, v, a + 0.34, 0.07, b + 0.34, lead)
      }
      beam(-0.04, 0.34, -width - 0.04, 0.04)
      beam(0.3, depth + 0.16, -0.32, 0.04)
      beam(0.3, depth + 0.16, -width - 0.04, -width + 0.32)
      k.box(-width / 2, band + 0.1, 0.11, width + 0.06, 0.13, 0.32, lead, -0.35)

      // East front. The lower wall starts behind the last column.
      const row = [1.5, 3.8, 6.1, 8.4, 10.7, 13]
      face(
        [0, 15.2],
        [0, set],
        (f) => {
          brickwork(
            k,
            f,
            top,
            row.map((d) => upper(f.w - d)),
            soffit + 0.1
          )
          quoins(k, f.w / 2 - 0.54, band + 0.22, top - 0.26)
        },
        soffit
      )
      face([0, 15.2], [0, depth], (f) =>
        brickwork(
          k,
          f,
          soffit + 0.1,
          row.slice(1).map((d) => small(f.w + depth - set - d))
        )
      )
      face(
        [-width, set],
        [-width, 15.15],
        (f) => {
          brickwork(k, f, top, [3.5, 6.6, 9.7, 12.8].map(upper), soffit + 0.1)
          quoins(k, -f.w / 2 + 0.54, band + 0.22, top - 0.26)
        },
        soffit
      )
      face([-width, depth], [-width, 15.15], (f) =>
        brickwork(k, f, soffit + 0.1, [1.75, 4.85, 7.95, 11.05].map(small))
      )

      // Garden wing. Plain sashes, estimated.
      const tallLight = (d: number): Opening => ({ d, w: 1.1, y0: 0.72, y1: 2.72 })
      face([-21.3, 22.15], [1.15, 22.15], (f) => {
        const list = [2, 5.7, 9.4, 13.1, 16.8, 20.5]
        brickwork(
          k,
          f,
          top,
          [...list.map(upper), ...list.map(tallLight)].map((o) => ({ ...o, w: 1.1 }))
        )
      })
      face([1.15, 22.15], [1.15, 15.18], (f) =>
        brickwork(k, f, top, [
          { ...upper(f.w / 2), w: 0.92 },
          { ...small(f.w / 2), w: 0.92 },
        ])
      )
      face([1.15, 15.18], [0, 15.18], (f) => brickwork(k, f, top, []))
      face([-21.3, 15.12], [-21.3, 22.15], (f) =>
        brickwork(k, f, top, [
          { ...upper(f.w / 2), w: 0.92 },
          { ...small(f.w / 2), w: 0.92 },
        ])
      )
      face([-width, 15.12], [-21.3, 15.12], (f) => brickwork(k, f, top, []))

      // A stone fillet, dark eaves and the metal roof above.
      const o = 0.34
      const trim = (u0: number, u1: number, v0: number, v1: number) => {
        const u = (u0 + u1) / 2,
          v = (v0 + v1) / 2
        k.box(u, top - 0.11, v, u1 - u0 + 0.1, 0.2, v1 - v0 + 0.1, ledge)
        k.box(u, top + 0.04, v, u1 - u0 + 2 * o, 0.1, v1 - v0 + 2 * o, eave)
      }
      trim(-width, 0, set, 15.4)
      trim(-21.3, 1.15, 15.18, 22.15)
      const y = top + 0.09
      hip(k, -width - o, o, set - o, 18.8, y, crown, 4.2)
      hip(k, -21.3 - o, 1.15 + o, 15.18 - o, 22.15 + o, y, y + 0.66, 3.4)
    })
    // The pavement runs on between the columns to the rendered wall.
    if (k.scope === 'district')
      terrain(k, () => {
        const { map } = lodgePlan
        const back: Vec2[] = [
          [-548.55, 491.78],
          [-568.5, 490.68],
        ]
        level(k, [...back, map(-width, depth + 0.05), map(0.02, depth + 0.05)], -0.036, 'pavement:#cbc5b9')
      })
    lodgeGrounds(k)
    return true
  },
}
export default model
