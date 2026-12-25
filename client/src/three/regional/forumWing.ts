import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  balustrade,
  band,
  concrete,
  corner,
  dark,
  floor,
  footOf,
  gabion,
  lid,
  side,
  steel,
  white,
} from './forumFrame'
import { course, courseTop, forumTints, forumWall } from './hauserCladding'

// Two-storey south wing of the Entrepreneurship Centre: panelled walls, white
// sun louvres over the pond, and a roof terrace under an open steel frame.
export type Wing = {
  /** Outer corners, then the two points where the hall and the main range meet it. */
  sw: Vec2
  se: Vec2
  inner: Vec2
  range: Vec2
  ne: Vec2
  nw: Vec2
}
const top = 19.436, // The sills line up with the main range
  hem = 11.3,
  storeys = 2,
  louvreDepth = 0.75,
  grate = 'metal:#4d5254'

/** White blades and tilted slats that shade the south wall. */
function louvres(k: Kit, w: number) {
  const low = hem - 0.22,
    high = top + 0.12
  for (let i = 0; i <= 4; i++) {
    const x = (i / 4 - 0.5) * (w - 0.12)
    k.box(x, (low + high) / 2, louvreDepth, i % 4 ? 0.09 : 0.14, high - low, 0.28, white)
    k.box(x, top + 0.45, louvreDepth, 0.05, 0.72, 0.05, white)
  }
  for (const y of [0.45, 0.78]) k.box(0, top + y, louvreDepth, w - 0.1, 0.035, 0.035, white)
  for (const y of [hem + 0.05, top - course * 9, top - 0.06]) {
    k.box(0, y, louvreDepth / 2 - 0.03, w - 0.2, 0.05, louvreDepth - 0.18, grate)
    k.box(0, y, louvreDepth - 0.06, w - 0.1, 0.13, 0.05, white)
  }
  // The slats close up over the panels and open out across the windows.
  for (let s = 0; s < storeys; s++) {
    const ceiling = top - s * course * 9 - 0.3,
      sill = courseTop(top, s * 8 + 7)
    const slat = (y: number) => k.box(0, y, louvreDepth, w - 0.1, 0.035, 0.19, white, 0.32)
    for (let i = 0; i < 6; i++) slat(ceiling - i * 0.31)
    for (let y = sill + 0.18; y > (s ? hem : top - course * 9) + 0.15; y -= 0.31) slat(y)
  }
}

/** Painted beams and thin bars that wrap the corner of the main range above the terrace. */
function pergola(k: Kit, w: number) {
  const y = 22.76,
    l = -w / 2 - 6,
    r = w / 2 - 0.8,
    out = 4.2,
    back = -9.6,
    step = 0.6
  const beam = (x: number, z: number, X: number, Z: number) => {
    const wide = X - x || 0.14,
      deep = Z - z || 0.14
    k.box((x + X) / 2, y, (z + Z) / 2, wide, 0.3, deep, steel)
    for (const s of [-1, 1])
      k.box(
        (x + X) / 2,
        y + s * 0.14,
        (z + Z) / 2,
        wide + (X === x ? 0.1 : 0),
        0.03,
        deep + (Z === z ? 0.1 : 0),
        steel
      )
  }
  beam(l, out, r, out)
  beam(l, back, l, out)
  beam(l, back, -w / 2 - 0.1, back)
  beam(r, 0.1, r, out)
  for (const x of [-w / 2 - 0.12, -w / 2 + 4.4, -w / 2 + 9]) beam(x, x < -w / 2 ? back : 0.1, x, out)
  for (const z of [-4.8, 0.05]) beam(l, z, -w / 2 - 0.12, z)
  for (let z = 0.5; z < out - 0.2; z += step) k.box((l + r) / 2, y + 0.06, z, r - l, 0.13, 0.05, white)
  for (let z = back + 0.4; z < 0; z += step) k.box(-w / 2 - 3.06, y + 0.06, z, 5.88, 0.13, 0.05, white)
  for (const [x, z] of [
    [l, out],
    [l + 5.2, out],
    [l + 10.6, out],
    [l + 16, out],
    [r, out],
    [l, 0.05],
    [l, -4.8],
    [l, back],
  ])
    k.cyl(x, (y + 19.2) / 2, z, 0.065, 0.065, y - 19.2, steel, 8)
}

export function paintWing(k: Kit, p: Wing) {
  const { orange } = forumTints,
    ring = [p.sw, p.se, p.inner, p.range, p.ne, p.nw],
    common = { top, storeys, accent: orange, transoms: true }
  const vent = (storey: number, column: number) => (storey * 5 + column * 3) % 7 < 3
  side(k, p.sw, p.se, (w) => {
    forumWall(k, { ...common, w, base: hem, bays: 11, ends: [0.5, 0], seed: 811, lines: (s) => s === 0, vent })
    louvres(k, w)
  })
  side(k, p.nw, p.sw, (w) =>
    forumWall(k, {
      ...common,
      w,
      base: hem,
      bays: 9,
      ends: [0, 0.5],
      seed: 822,
      lines: (s, c) => s === 0 && c > 4,
      spots: [[4, 9]],
      solid: (s, c) => c < 2 || (c > 3 && c < 7 + s),
      vent,
    })
  )
  const foot = k.scope === 'building' ? hem : footOf([p.ne, p.nw])
  side(k, p.ne, p.nw, (w) =>
    forumWall(k, {
      ...common,
      w,
      base: foot,
      bays: 9,
      ends: [0, 0],
      seed: 833,
      spots: [[3, 9]],
      solid: (s, c) => c === 0 || c > 6 || (s === 1 && c < 3),
      vent,
    })
  )
  // Door to the yard behind. The ground here lies 0.5 m below the floor, so the door follows it.
  side(k, p.ne, p.nw, (w) => {
    const x = 2 - w / 2,
      sill = k.scope === 'building' ? floor : k.ground(x, 0.5) + 0.04
    k.box(x, sill + 1.1, 0.02, 1.7, 2.3, 0.05, dark)
    for (const s of [-1, 1]) k.box(x + s * 0.4, sill + 1.08, 0.05, 0.74, 2.14, 0.03, 'metal:#7d8284')
    k.box(x, sill - 0.11, 0.45, 2, 0.24, 0.9, concrete)
  })
  lid(k, ring, hem, 'metal:#5c6265', true)
  // The basement wall stands back below the cladding.
  const back = [
    corner(p.nw, p.sw, p.se, -0.35, -0.35),
    corner(p.sw, p.se, p.inner, -0.35, 0),
    p.inner,
    p.range,
    p.ne,
  ]
  back.push(corner(p.ne, p.nw, p.sw, -0.14, -0.35))
  band(k, back, k.scope === 'building' ? hem - 0.4 : footOf(ring), hem + 0.02, gabion, [1, 2, 3])
  // Roof terrace, reached from the top floor of the main range.
  lid(k, ring, top - 0.02, 'matte:#a3a19b')
  balustrade(
    k,
    [
      corner(p.range, p.ne, p.nw, 0, -0.2),
      corner(p.ne, p.nw, p.sw, -0.2, -0.2),
      corner(p.nw, p.sw, p.se, -0.2, -0.05),
    ],
    top,
    false,
    0.95
  )
}

/** The frame follows the south end of the main range, from its west corner to its east corner. */
export const paintPergola = (k: Kit, west: Vec2, east: Vec2) => side(k, west, east, (w) => pergola(k, w))
