import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import {
  balustrade,
  band,
  chalk,
  clear,
  concrete,
  corner,
  dark,
  floor,
  footOf,
  gabion,
  lid,
  red,
  side,
  steel,
  white,
} from './forumFrame'

// Glazed double-height hall of the Entrepreneurship Centre with its cafe deck.
// The raised walk outside the east glass belongs to places/hauserSquare.ts.
// Corners follow the mapped outline, which matches the glass line.
export type Hall = {
  /** Glass corners: north end of the west side, south-west, south-east, bend, north-east. */
  nw: Vec2
  sw: Vec2
  se: Vec2
  bend: Vec2
  ne: Vec2
  /** Where the hall meets the main range: north, south-east corner, and the wing's inner wall. */
  link: Vec2
  range: Vec2
  inner: Vec2
}
export const soffit = 18.95
const roof = 19.36,
  under = 11.12,
  lime = 'matte:#b4cc2f'

const between = (a: Vec2, b: Vec2, d: number): Vec2 => {
  const t = d / length(a, b)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

type Curtain = {
  bays: number
  /** Rails across the whole wall, in metres above the floor. */
  rails: number[]
  /** Extra rails in the narrow end bays. */
  fine?: number[]
  doors?: number[]
  /** Deep pale posts behind the glass, as on the square. */
  posts?: boolean
}
/** Dark framed glass from the floor to the soffit, on the current wall. */
function curtain(k: Kit, w: number, { bays, rails, fine = [], doors = [], posts }: Curtain) {
  const h = soffit - floor,
    mid = (soffit + floor) / 2,
    at = (i: number) => (i / bays - 0.5) * w,
    size = w / bays
  k.box(0, mid, -0.06, w - 0.1, h, 0.012, clear)
  for (let i = 1; i < bays; i++) {
    k.box(at(i), mid, -0.02, 0.065, h, 0.15, dark)
    if (posts) k.box(at(i), mid, -0.21, 0.1, h, 0.22, 'matte:#bcc2c2')
  }
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.05), mid, -0.03, 0.1, h, 0.13, dark)
  for (const y of [0.05, ...rails, h - 0.05]) k.box(0, floor + y, -0.025, w, 0.07, 0.13, dark)
  for (const y of fine)
    for (const s of [-1, 1]) k.box(s * (w / 2 - size / 2), floor + y, -0.025, size, 0.06, 0.12, dark)
  for (const i of doors) {
    const x = at(i + 0.5),
      high = 2.36
    k.box(x, floor + high + 0.1, 0.03, size, 0.2, 0.2, 'metal:#a9aeaf')
    for (const s of [-1, 1])
      k.box(x + s * (size / 2 - 0.05), floor + high / 2, 0.03, 0.09, high, 0.18, 'metal:#a9aeaf')
    k.box(x, floor + high / 2, -0.03, size - 0.18, high, 0.05, 'glass:#4a585c')
    k.box(x + size * 0.3, floor + 1.05, 0.02, 0.03, 0.7, 0.05, 'metal:#d5d8d7')
  }
}

/** Moulded cafe chair facing +Z. */
function chair(k: Kit, x: number, z: number, yaw: number, tint: string) {
  k.at(x, floor, z, yaw, () => {
    k.box(0, 0.45, 0, 0.42, 0.04, 0.42, tint)
    k.box(0, 0.64, -0.21, 0.4, 0.34, 0.035, tint, -0.12)
    for (const u of [-0.19, 0.19]) for (const v of [-0.17, 0.17]) k.box(u, 0.22, v, 0.03, 0.44, 0.03, tint)
  })
}
function table(k: Kit, x: number, z: number, top: string) {
  k.cyl(x, floor + 0.73, z, 0.38, 0.38, 0.03, top, 12)
  k.cyl(x, floor + 0.36, z, 0.03, 0.03, 0.72, 'metal:#a9aeaf', 6)
  k.cyl(x, floor + 0.02, z, 0.22, 0.22, 0.03, 'metal:#a9aeaf', 10)
}

/** Rooms seen through the glass: red walls, counter, offices above and slanting ties. */
function interior(k: Kit, p: Hall) {
  const h = soffit - floor,
    mid = (soffit + floor) / 2
  side(k, p.range, p.link, (w) => {
    k.box(0, mid, 0.05, w, h, 0.08, chalk)
    k.box(w / 2 - 6.9, floor + 5.1, 0.12, 13, 3.9, 0.06, red)
    k.box(w / 2 - 6.5, floor + 1.4, 0.12, 9.4, 2.4, 0.06, 'matte:#5a4c42')
    k.box(w / 2 - 6.5, floor + 0.55, 1.1, 8.4, 1.1, 0.7, 'matte:#d98c2c')
    k.box(w / 2 - 6.5, floor + 1.12, 1.1, 8.6, 0.05, 0.85, chalk)
    k.box(w / 2 - 6.5, floor + 2.55, 0.3, 9, 0.08, 0.3, '!#ffe3b0')
    k.box(-6.8, floor + 5.2, 0.1, 10, 1.9, 0.06, 'glass:#58686c')
    k.box(-6.8, floor + 1.4, 0.1, 9, 2.4, 0.05, 'matte:#b4774a')
    for (let i = -3; i < 4; i++) k.box(i * 1.6 - 6.8, floor + 5.2, 0.14, 0.06, 1.9, 0.06, white)
  })
  side(k, p.inner, p.range, (w) => {
    k.box(0, mid, 0.05, w, h, 0.08, chalk)
    k.box(-1.6, floor + 1.35, 0.11, w - 3.6, 2.6, 0.06, 'matte:#b4774a')
    k.box(-1.6, floor + 3.35, 0.5, w - 3.4, 1.3, 0.8, 'matte:#e6e3dc')
    k.box(-1.6, floor + 5.05, 0.11, w - 3.6, 1.9, 0.06, 'glass:#58686c')
    for (let i = 0; i <= 6; i++)
      k.box(-1.6 + (i / 6 - 0.5) * (w - 3.7), floor + 5.05, 0.15, 0.06, 1.9, 0.06, white)
    k.box(w / 2 - 1.8, mid, 0.13, 3.2, h - 0.1, 0.06, red)
  })
  side(k, p.nw, p.inner, (w) => k.box(0, mid, 0.05, w, h, 0.08, chalk))
  // Round posts stand just inside the glass.
  const post = (a: Vec2, b: Vec2, d: number, depth: number) =>
    side(k, a, b, (w) => k.cyl(d - w / 2, mid, -depth, 0.17, 0.17, h, white, 12))
  for (const d of [0.95, 7.2, 13.6]) post(p.sw, p.se, d + (d > 13 ? 1.7 : 0), 0.95)
  for (const d of [3.4, 10.4, 17.4, 24.4, 29.4]) post(p.bend, p.ne, d, 1.05)
  // White ties hold the south end, which reaches out over the water.
  side(k, p.sw, p.se, (w) => {
    for (const s of [-1, 1])
      k.rod(s * (w / 2 - 1), soffit - 0.4, -0.8, s * (w / 2 - 5.6), floor + 0.1, -0.8, 0.055, white, 6)
    for (let i = 0; i < 5; i++) k.box((i - 2) * 3, soffit - 1.1, -4.6, 0.07, 0.05, 6.4, '!#fff2d8')
  })
  side(k, p.nw, p.sw, (w) =>
    k.rod(w / 2 - 1, soffit - 0.4, -0.8, -w / 2 + 2, floor + 0.1, -0.8, 0.055, white, 6)
  )
  side(k, p.bend, p.ne, (w) => {
    for (let i = 0; i < 4; i++) k.box(i * 6.6 - w / 2 + 5, soffit - 1.1, -3, 4.4, 0.05, 0.07, '!#fff2d8')
    // A few of the red and yellow chairs beside the glass.
    for (const [i, d] of [6, 10, 14.4, 21, 25].entries()) {
      table(k, d - w / 2, -2.4, 'matte:#e9e7e1')
      for (const s of [-1, 1])
        chair(k, d - w / 2 + s * 0.72, -2.4, (-s * Math.PI) / 2, (i + s) % 3 ? '#b8321f' : '#dba23a')
    }
  })
}

/** Steel deck round the west and south sides, with its glass balustrade and chairs. */
function deck(k: Kit, p: Hall, out: Vec2, start: Vec2) {
  const outer = corner(out, p.sw, p.se, 3, 2.2),
    end = corner(p.sw, p.se, p.bend, 2.2, 0.08),
    ring = [out, outer, end, p.se, p.sw, start]
  lid(k, ring, floor - 0.03, 'matte:#8b8378')
  lid(k, ring, floor - 0.12, 'metal:#4b545a', true)
  const beams: [Vec2, Vec2, number][] = [
    [out, outer, 4],
    [outer, end, 8],
    [end, p.se, 1],
  ]
  for (const [a, b, count] of beams)
    side(k, a, b, (w) => {
      k.box(0, floor - 0.2, -0.05, w, 0.34, 0.08, steel)
      for (const y of [-0.04, -0.37]) k.box(0, floor + y, -0.03, w + 0.04, 0.03, 0.16, steel)
      if (count > 1)
        // Brackets taper from the hall floor to the edge beam.
        for (let i = 0; i < count; i++)
          for (const s of [-1, 1]) {
            const x = ((i + 0.5) / count - 0.5) * w + s * 0.04
            k.tri([x, floor - 0.14, -0.1], [x, floor - 0.3, -0.1], [x, under + 0.06, -2.6], steel, [
              [0, 0],
              [0, 0.2],
              [2.5, 0.6],
            ])
            k.tri([x, floor - 0.14, -0.1], [x, under + 0.06, -2.6], [x, floor - 0.14, -2.6], steel, [
              [0, 0],
              [2.5, 0.6],
              [2.5, 0],
            ])
          }
    })
  const inset = (a: Vec2, b: Vec2, c: Vec2) => corner(a, b, c, -0.08, -0.08)
  balustrade(
    k,
    [out, inset(out, outer, end), inset(outer, end, p.se), between(p.se, end, 0.12)],
    floor - 0.03,
    true
  )
  side(k, p.sw, p.se, (w) => {
    for (const [i, u] of [-6.6, -3.5, -0.4, 2.7, 5.8].entries()) {
      table(k, u, 1.15, i % 2 ? white : 'matte:#c9d77a')
      for (const s of [-1, 1])
        chair(k, u + s * 0.68, 1.1 + s * 0.12, (-s * Math.PI) / 2, (i + s) % 3 ? lime : '#eceeea')
      chair(k, u + 0.2, 1.72, Math.PI + 0.3, i % 2 ? '#eceeea' : lime)
    }
    for (const [x, z, yaw] of [
      [-w / 2 - 1.5, -2.4, 0.8],
      [-w / 2 - 1.2, -5.4, 2.4],
    ]) {
      table(k, x, z, 'matte:#c9d77a')
      chair(k, x - 0.6, z + 0.35, yaw + 1, lime)
      chair(k, x + 0.5, z - 0.5, yaw - 2, '#eceeea')
    }
  })
}

/** Paint the whole hall. `out` and `start` close the deck and roof against the wing's louvres. */
export function paintHall(k: Kit, p: Hall, out: Vec2, start: Vec2) {
  const plan = [p.nw, p.sw, p.se, p.bend, p.ne, p.link, p.range, p.inner]
  lid(k, plan, floor, 'matte:#a5835f')
  // The floor beam is a pale box. The wall beneath stands well back from it.
  band(k, plan, under, floor - 0.02, white, [3, 4, 5, 6, 7])
  lid(k, plan, under, 'matte:#9b9d9b', true)
  const back = [
    p.nw,
    corner(p.nw, p.sw, p.se, -0.9, -0.9),
    corner(p.sw, p.se, p.bend, -0.9, -0.9),
    between(p.bend, p.ne, 0.05),
    p.ne,
    p.link,
    p.range,
    p.inner,
  ]
  band(k, back, k.scope === 'building' ? under - 0.4 : footOf(back), under + 0.02, gabion, [5, 6, 7])
  // Wires of the stone baskets, matching those at the water's edge.
  back.slice(0, 3).forEach((a, i) =>
    side(k, a, back[i + 1], (w) => {
      for (const y of [0.35, 0.85, 1.35]) k.box(0, under - y, 0.005, w, 0.014, 0.02, 'metal:#6b665a')
    })
  )
  for (const [a, b] of [
    [p.bend, p.ne],
    [p.ne, p.link],
  ])
    side(k, a, b, (w) => {
      k.box(0, (floor + under) / 2 - 0.4, -0.04, w, floor - under + 0.8, 0.12, concrete)
      // A sill closes the narrow gap to the raised walk.
      k.box(0, floor - 0.04, 0.07, w, 0.06, 0.16, concrete)
    })

  const rails = [2.4, 4.8]
  side(k, p.nw, p.sw, (w) => curtain(k, w, { bays: 5, rails, fine: [1.2, 3.6, 6] }))
  side(k, p.sw, p.se, (w) =>
    curtain(k, w, { bays: 11, rails: [...rails, 6.4], fine: [1.2, 3.6, 5.6], doors: [2, 7] })
  )
  side(k, p.se, p.bend, (w) => curtain(k, w, { bays: 6, rails, fine: [1.2, 3.6], posts: true }))
  side(k, p.bend, p.ne, (w) => curtain(k, w, { bays: 21, rails, doors: [7], posts: true }))
  side(k, p.ne, p.link, (w) => {
    curtain(k, w, { bays: 7, rails, doors: [2, 3, 6] })
    k.box(-0.7, floor - 0.13, 0.55, 3.2, 0.16, 1.1, 'matte:#aeada7')
    k.box(w / 2 - 0.75, floor - 0.13, 0.45, 1.6, 0.16, 0.9, 'matte:#aeada7')
  })
  interior(k, p)

  // One flat roof, sailing 3 m west and 2.3 m south of the glass.
  const north = corner(p.bend, p.ne, p.link, 0.22, 0.28)
  const eaves = [
    out,
    corner(out, p.sw, p.se, 3, 2.3),
    corner(p.sw, p.se, p.bend, 2.3, 0.22),
    corner(p.se, p.bend, p.ne, 0.22, 0.22),
    north,
    p.link,
    p.range,
    p.inner,
    p.nw,
    start,
  ]
  lid(k, eaves, soffit, 'matte:#f3f6fb', true)
  band(k, eaves, soffit, roof, 'metal:#434b50', [5, 6, 7, 8])
  lid(k, eaves, roof, 'metal:#8b9092')
  for (const i of [0, 1, 2, 3, 4])
    side(k, eaves[i], eaves[i + 1], (w) => k.box(0, soffit + 0.03, 0.02, w + 0.04, 0.05, 0.07, 'metal:#a9afb1'))
  // Joints between the soffit boards outside the glass.
  side(k, p.sw, p.se, (w) => {
    for (let i = 0; i < 13; i++)
      k.box((i - 1.5) * 1.5 - w / 2, soffit - 0.004, 1.15, 0.02, 0.006, 2.2, 'matte:#8f8f89')
    k.box(-1.5, soffit - 0.004, 1.15, w + 2.8, 0.006, 0.02, 'matte:#8f8f89')
    for (let i = 1; i < 6; i++) k.box(-w / 2 - 1.5, soffit - 0.004, -i * 1.5, 2.9, 0.006, 0.02, 'matte:#8f8f89')
  })
  deck(k, p, out, start)
}
