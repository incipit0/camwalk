import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lid, onWall, pitch as roofFace } from '../regional/groveJudgeParts'
import { glazed, sheet, walls, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import { plainSash, sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// Grove Lodge, probably by William Custance, 1798, extended behind in 1875. Grade II.
// The list entry describes every side and gives the number of windows:
// https://britishlistedbuildings.co.uk/101126053-grove-lodge-and-outbuilding-to-south-cambridge-market-ward
// East front: https://www.cambridge2000.com/cambridge2000/html/2003/P31310653.html (13 March 2003)
// South front: https://www.cambridge2000.com/cambridge2000/html/0008/P8242175.html (24 August 2000)
// Outline: OpenStreetMap. Eaves, ridges, flat link and porch roofs: Environment
// Agency 1 m survey. Openings are scaled from the two photographs. Their sizes on
// the north and west sides, the north stack and the flat link are estimates.
const brick = 'stock:#e4d8c2',
  rubbed = 'stock:#f6e6c0',
  recess = 'stock:#cfc2ab',
  band = 'portland:#d3cab8',
  ochre = 'portland:#cdb283',
  white = '#f1eee6',
  slate = 'slate:#868b8c',
  lead = 'metal:#9aa0a3',
  dark = '#2c2d2c'
const eaves = 7.6,
  ridge = 9.15

const solid = (k: Kit, w: number, low: number, high: number, tint = brick, x = 0) =>
  k.box(x, (low + high) / 2, -0.12, w, high - low, 0.24, tint)
/** Dark boxed eaves, and the stone band between the floors. */
function trims(k: Kit, w: number, top = eaves) {
  k.box(0, top - 0.06, 0.14, w + 0.1, 0.16, 0.34, dark)
  k.box(0, 4.85, 0.02, w + 0.02, 0.2, 0.06, band)
}
function sash(k: Kit, x: number, sill: number, w: number, h: number) {
  sashWindow(k, x, sill + h / 2, 0.004, w, h, 3, white)
  k.box(x, sill + h + 0.15, 0.01, w + 0.3, 0.3, 0.03, rubbed)
  k.box(x, sill - 0.04, 0.05, w + 0.16, 0.08, 0.14, band)
}
const pitch = (k: Kit, corners: P3[], finish = slate) => roofFace(k, corners, finish)
/** Half round of a gauged arch over an opening. */
function arch(k: Kit, x: number, y: number, r: number, deep: number, tint: string, n = 11, z = 0.012) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * Math.PI) / n
    k.box(
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      z,
      deep,
      (r * Math.PI) / n + deep * 0.12,
      0.03,
      tint,
      0,
      0,
      a
    )
  }
}
function chimney(k: Kit, x: number, z: number, w: number, d: number, from: number, top: number, pots: number) {
  k.box(x, (from + top) / 2, z, w, top - from, d, brick)
  k.box(x, top - 0.12, z, w + 0.12, 0.14, d + 0.12, brick)
  for (let i = 0; i < pots; i++)
    k.cyl(x + (i - (pots - 1) / 2) * 0.36, top + 0.24, z, 0.11, 0.14, 0.5, '#cdb893', 10)
}
/** Ionic column: base, tapered shaft, then a capital with its scrolls to the front. */
function column(k: Kit, x: number, z: number, low: number, high: number, r: number) {
  k.box(x, low + 0.05, z, r * 2.7, 0.1, r * 2.7, white)
  k.cyl(x, low + 0.15, z, r * 1.12, r * 1.3, 0.1, white, 16)
  k.cyl(x, (low + high) / 2, z, r * 0.84, r, high - low - 0.36, white, 16)
  k.box(x, high - 0.03, z, r * 2.5, 0.06, r * 2.3, white)
  k.box(x, high - 0.11, z, r * 2.2, 0.12, r * 1.9, white)
  for (const s of [-1, 1]) {
    k.cyl(x + s * r * 1.12, high - 0.16, z, 0.085, 0.085, r * 2.1, white, 10, Math.PI / 2)
    k.cyl(x + s * r * 1.12, high - 0.16, z, 0.035, 0.035, r * 2.16, '#d5d1c6', 8, Math.PI / 2)
  }
}

// Main block in the frame of the portico: X north along the front, Z out to the lawn.
const front = 2.2,
  back = -12.2
type Apse = { at: (a: number) => Vec2; side: -1 | 1 }
const apses: Apse[] = [
  { side: -1, at: (a) => [-7.5 - 2.5 * Math.sin(a), -5.5 - 3.6 * Math.cos(a)] },
  { side: 1, at: (a) => [7.4 + 2.4 * Math.sin(a), -5.7 + 3.4 * Math.cos(a)] },
]
const facets = 12

function apse(k: Kit, { at, side }: Apse) {
  const apex: P3 = [side * 7.2, ridge, -4.6]
  const eave = (a: number): P3 => {
    const [x, z] = at(a),
      [cx, cz] = [side * 7.45, -5.6]
    return [x + (x - cx) * 0.13, eaves - 0.02, z + (z - cz) * 0.09]
  }
  for (let i = 0; i < facets; i++) {
    const a = (i / facets) * Math.PI,
      b = ((i + 1) / facets) * Math.PI
    onWall(k, at(a), at(b), (w) => {
      solid(k, w, -0.5, eaves)
      trims(k, w)
    })
    pitch(k, [eave(a), eave(b), apex])
  }
  // Close the cone against the hipped roof behind it.
  const [low, high] = side < 0 ? [eave(0), eave(Math.PI)] : [eave(Math.PI), eave(0)]
  pitch(k, [low, apex, [side * 6.2, ridge, -9]])
  pitch(k, [high, apex, [side * 6.2, ridge, -4.1]])
  pitch(k, [apex, [side * 6.2, ridge, -4.1], [side * 6.2, ridge, -9]], lead)
  // Three windows below. Above, one between two blind recesses.
  for (const t of [0.72, 1.57, 2.42]) {
    const [p, q, m] = [at(t - 0.01), at(t + 0.01), at(t)]
    k.at(m[0], 0, m[1], yawOf(p, q), () =>
      k.at(0, 0, 0.02, 0, () => {
        sash(k, 0, 0.95, 1.15, 2.35)
        if (t === 1.57) return sash(k, 0, 5.05, 1.15, 1.85)
        k.box(0, 5.97, -0.01, 1.05, 1.85, 0.03, recess)
        k.box(0, 7.03, 0, 1.3, 0.26, 0.03, rubbed)
      })
    )
  }
}

function mainBlock(k: Kit) {
  const wing = (s: number) => {
    // Outer bay with its ground window in a round-headed recess
    k.at(s * 5.95, 0, -front, 0, () => {
      solid(k, 3.1, -0.4, eaves)
      trims(k, 3.1)
      const x = s * 0.25
      k.box(x, 1.65, 0.004, 2.2, 3.3, 0.012, recess)
      k.cyl(x, 3.3, 0.004, 1.1, 1.1, 0.012, recess, 22, Math.PI / 2)
      arch(k, x, 3.32, 1.22, 0.25, rubbed)
      sash(k, x, 0.95, 1.25, 2.35)
      sash(k, x, 5.05, 1.25, 1.85)
    })
  }
  wing(-1)
  wing(1)
  k.at(0, 0, -front + 0.15, 0, () => {
    solid(k, 8.8, 4.5, eaves)
    trims(k, 8.8)
    for (const x of [-3, 0, 3]) sash(k, x, 5.05, 1.25, 1.85)
    // Brick pediment, its roof running back into the main slope
    sheet(
      k,
      [
        [-4.4, eaves, 0],
        [4.4, eaves, 0],
        [0, 9.3, 0],
      ],
      brick
    )
    k.box(0, eaves + 0.03, 0.16, 9.1, 0.12, 0.36, dark)
    const run = Math.hypot(4.6, 1.78),
      turn = Math.atan2(1.78, 4.6)
    for (const s of [-1, 1]) {
      k.box(s * 2.3, 8.45, 0.12, run, 0.2, 0.3, dark, 0, 0, -s * turn)
      k.box(s * 2.3, 8.33, 0.05, run - 0.5, 0.1, 0.14, 'portland:#a39a88', 0, 0, -s * turn)
      pitch(k, [
        [s * 4.75, 7.6, 0.3],
        [0, 9.44, 0.3],
        [0, 9.3, -2.3],
        [s * 4.75, 7.6, -0.6],
      ])
    }
  })
  // Portico
  const floor = 0.45
  k.box(0, 0.1, -1.03, 9.9, 0.7, 2.06, 'portland:#cfc6b4')
  for (const [i, z] of [0.18, 0.52].entries())
    k.box(0, 0.1 - i * 0.15, z, 9.97, 0.4, 0.36, i ? 'portland:#bdb3a1' : 'portland:#c6bdab')
  k.box(0, 2.35, -front + 0.12, 9.9, 3.9, 0.1, 'matte:#ece8dd')
  for (const x of [-4.55, -1.33, 1.33, 4.55]) column(k, x, -0.32, floor, 3.9, 0.19)
  k.box(0, 4.08, -1.06, 9.9, 0.36, 2.02, white)
  k.box(0, 4.33, -1.04, 9.96, 0.14, 2.1, '#e3dfd4')
  k.box(0, 4.47, -0.98, 10.26, 0.14, 2.26, white)
  k.box(0, 4.56, -0.98, 10.4, 0.05, 2.3, lead)
  k.at(0, 0, -front + 0.17, 0, () => {
    for (const x of [-3, 3])
      glazed(k, x, floor + 0.02, 1.3, 3.1, { frame: white, lights: 2, transom: 0.79, sill: '' })
    // Blind door in a round-headed niche
    k.box(0, 1.72, 0.006, 1.56, 2.54, 0.012, '#d3cfc4')
    k.cyl(0, 2.98, 0.006, 0.78, 0.78, 0.012, '#d3cfc4', 24, Math.PI / 2)
    arch(k, 0, 2.98, 0.82, 0.1, white, 11, 0.02)
    for (const s of [-1, 1]) k.box(s * 0.82, 1.72, 0.02, 0.1, 2.54, 0.05, white)
    k.box(0, 1.68, 0.025, 1.3, 2.42, 0.03, '#e6e2d8')
    for (const x of [-0.31, 0.31])
      for (const y of [0.78, 1.36, 1.94, 2.52]) k.box(x, y, 0.045, 0.48, 0.46, 0.016, white)
  })
  // Hipped roof with a lead flat between its two ridges
  const top = (x: number, z: number): P3 => [x, ridge, z]
  const low = (x: number, z: number): P3 => [x, eaves - 0.02, z]
  pitch(k, [low(-7.5, -front + 0.32), low(7.5, -front + 0.32), top(6.2, -4.1), top(-6.2, -4.1)])
  pitch(k, [low(-7.8, back - 0.3), low(7.7, back - 0.3), top(6.2, -9), top(-6.2, -9)])
  pitch(k, [top(-6.2, -4.1), top(6.2, -4.1), top(6.2, -9), top(-6.2, -9)], lead)
  for (const s of [-1, 1]) pitch(k, [low(s * 7.75, -9.1), low(s * 7.75, back - 0.3), top(s * 6.2, -9)])
  // North end behind the apse, with its stack on the outside
  onWall(k, [7.4, -8.9], [7.4, back], (w) => {
    solid(k, w, -0.6, eaves)
    trims(k, w)
  })
  k.box(7.55, 4.7, -10.85, 0.8, 10.4, 2.5, brick)
  k.at(7.6, 0, -10.85, Math.PI / 2, () => chimney(k, 0, 0, 1.5, 0.6, 9.8, 10.7, 3))
  // Back wall over the low link
  onWall(k, [7.4, back], [-1.6, back], (w) => {
    solid(k, w, 0, eaves)
    trims(k, w)
    for (const x of [-2.9, 0, 2.9]) sash(k, x, 5.05, 1.1, 1.75)
  })
  chimney(k, -4.2, -6.6, 1.1, 0.7, 8.9, 10.05, 2)
  chimney(k, 5.6, -6.6, 1.1, 0.7, 8.9, 10.3, 2)
  for (const x of [-4.62, 4.62]) k.cyl(x, 6.05, -front + 0.08, 0.045, 0.045, 3, dark, 8)
}

// Entrance and service range in the frame of the porch: X east, Z south to the court.
const face = -2.2,
  north = -11.5,
  east = -2.38,
  entry = -6

function southRange(k: Kit) {
  // Roof hipped at both ends, and the lead gutter against the main block
  const h = 9.3,
    e = eaves - 0.12
  pitch(k, [
    [-20.5, e, face + 0.3],
    [-2.1, e, face + 0.3],
    [-5, h, -6.9],
    [-17.4, h, -6.9],
  ])
  pitch(k, [
    [-20.5, e, north - 0.3],
    [-2.1, e, north - 0.3],
    [-5, h, -6.9],
    [-17.4, h, -6.9],
  ])
  pitch(k, [
    [-20.5, e, face + 0.3],
    [-20.5, e, north - 0.3],
    [-17.4, h, -6.9],
  ])
  pitch(k, [
    [-2.1, e, face + 0.3],
    [-2.1, e, north - 0.3],
    [-5, h, -6.9],
  ])
  pitch(
    k,
    [
      [-2.3, e, entry],
      [2.6, e, entry],
      [2.6, e, north],
      [-2.3, e, north],
    ],
    lead
  )
  // Hipped cap of the square bay
  pitch(k, [
    [-6.25, e, -1.1],
    [-2.1, e, -1.1],
    [-4.17, 8.5, -3],
  ])
  for (const [x, z] of [
    [-6.25, face + 0.3],
    [-2.1, face + 0.3],
  ])
    pitch(k, [
      [x, e, -1.1],
      [-4.17, 8.5, -3],
      [-4.17, 8.5, -4.7],
      [x, e, z],
    ])
  chimney(k, -10.4, -6.9, 1, 0.7, 9, 10.7, 1)
  // Walls above the porch and lobby
  onWall(k, [east, -1.4], [east, entry], (w) => {
    solid(k, w, -0.3, eaves - 0.1)
    k.box(0, eaves - 0.16, 0.14, w, 0.16, 0.34, dark)
    plainSash(k, -w / 2 + 0.75, 5.85, 0, 0.5, 2.05)
  })
  onWall(k, [east, entry], [2.4, entry], (w) => {
    solid(k, w, 4, eaves)
    k.box(0, eaves - 0.06, 0.14, w, 0.16, 0.34, dark)
    // Small arched window in a wider segmental recess
    k.box(0.1, 5.65, 0.004, 1.9, 1.3, 0.012, recess)
    k.cyl(0.1, 6.3, 0.004, 0.95, 0.95, 0.012, recess, 20, Math.PI / 2)
    arch(k, 0.1, 6.25, 1.06, 0.24, rubbed)
    k.box(0.1, 5.55, 0.03, 1.24, 1.1, 0.05, white)
    k.cyl(0.1, 6.1, 0.03, 0.62, 0.62, 0.05, white, 20, Math.PI / 2)
    k.box(0.1, 5.58, 0.05, 1.1, 1, 0.03, 'glass:#39434d')
    k.cyl(0.1, 6.08, 0.05, 0.54, 0.54, 0.03, 'glass:#39434d', 20, Math.PI / 2)
    for (const x of [-0.18, 0.18]) k.box(0.1 + x, 5.85, 0.07, 0.025, 1.45, 0.02, white)
    for (const y of [5.5, 6.08]) k.box(0.1, y, 0.07, 1.08, 0.04, 0.02, white)
  })
  // Lobby under a flat roof, with the porch before it
  onWall(k, [2.3, -1.5], [2.3, entry], (w) => solid(k, w, -0.3, 4.3))
  onWall(k, [east, -1.5], [2.3, -1.5], (w) => {
    solid(k, w, -0.3, 4)
    k.box(0, 1.75, 0.02, 2.1, 3.1, 0.06, white)
    for (const s of [-1, 1]) k.box(s * 0.92, 1.75, 0.07, 0.24, 3.1, 0.06, white)
    k.box(0, 3.2, 0.07, 2.1, 0.26, 0.08, white)
    k.box(0, 1.65, 0.06, 1.56, 2.7, 0.04, '#17181a')
    for (const s of [-1, 1]) {
      for (const [y, h] of [
        [0.85, 0.75],
        [1.75, 0.75],
        [2.6, 0.55],
      ])
        k.box(s * 0.38, y, 0.085, 0.54, h, 0.02, '#232527')
      k.ball(s * 0.08, 1.5, 0.12, 0.035, 0.035, 0.035, 'metal:#c6a65a')
    }
  })
  k.box(0, 0, -0.75, 4.4, 0.6, 1.46, 'portland:#cfc6b4')
  k.box(0, 0, 0.12, 3.1, 0.3, 0.36, 'portland:#bdb3a1')
  for (const x of [-1.95, 1.95]) column(k, x, -0.3, 0.3, 3.5, 0.17)
  k.box(0, 3.68, -0.77, 4.4, 0.36, 1.42, white)
  k.box(0, 3.95, -0.76, 4.46, 0.18, 1.48, '#e3dfd4')
  k.box(0, 4.12, -0.7, 4.76, 0.16, 1.66, white)
  k.box(0, 4.23, -2.9, 4.7, 0.06, 6.1, lead)
  k.rod(0, 3.5, -0.35, 0, 3.1, -0.35, 0.012, dark, 6)
  k.cyl(0, 3.02, -0.35, 0.05, 0.2, 0.16, dark, 6)
  k.cyl(0, 2.74, -0.35, 0.17, 0.11, 0.4, 'glass:#a9b0a8', 6)
  k.cyl(0, 2.52, -0.35, 0.12, 0.04, 0.06, dark, 6)
  // Upper part of the back wall over the link
  onWall(k, [-1, north], [-11.4, north], (w) => {
    solid(k, w, 2.9, eaves - 0.1)
    k.box(0, eaves - 0.16, 0.14, w, 0.16, 0.34, dark)
    for (const x of [-1.8, 2.4]) sash(k, x, 5, 1.05, 1.6)
  })
}

/** Plate glass in three lights with white posts, for the square bay. */
function threeLights(k: Kit, sill: number, h: number) {
  for (const [x, w] of [
    [-1.17, 0.5],
    [0, 1.3],
    [1.17, 0.5],
  ]) {
    k.box(x, sill + h / 2, 0.02, w + 0.14, h + 0.12, 0.07, white)
    k.box(x, sill + h / 2, 0.05, w - 0.06, h - 0.08, 0.03, 'glass:#39434d')
    k.box(x, sill + h * 0.56, 0.072, w, 0.055, 0.03, white)
  }
}

function edges(k: Kit, site: Feature) {
  walls(k, site, eaves, ({ w }, base, i) => {
    if (i === 0 || i >= 31) {
      solid(k, w + (i ? 0.02 : 0), base, eaves - 0.1)
      k.box(0, eaves - 0.16, 0.14, w + 0.3, 0.16, 0.34, dark)
      k.box(0, 4.85, 0.02, w, 0.14, 0.05, band)
      // Three bays to the court, one at the west end and two to the north
      const bays = [[-4.7, 0, 4.7], [-2.2, 2.2], [1.6]][i ? i - 30 : 0]
      for (const x of bays) {
        sash(k, x, 1, 1.15, 2.05)
        sash(k, x, 5.1, 1.15, 1.6)
      }
      if (i === 32) {
        k.box(-1.6, 1.45, 0.02, 1.1, 2.9, 0.06, white)
        k.box(-1.6, 1.05, 0.045, 0.92, 2.1, 0.05, '#33403a')
        k.box(-1.6, 2.5, 0.045, 0.92, 0.5, 0.04, 'glass:#39434d')
      }
      if (!i) k.cyl(-2.4, 3.7, 0.07, 0.045, 0.045, 7.5, dark, 8)
    } else if (i <= 2) {
      // Square bay with two moulded bands
      solid(k, w, base, eaves - 0.1)
      k.box(0, eaves - 0.16, 0.16, w + 0.2, 0.16, 0.38, dark)
      for (const y of [3.92, 7.2]) {
        k.box(0, y, 0.05, w + 0.1, 0.16, 0.14, ochre)
        k.box(0, y - 0.13, 0.03, w + 0.04, 0.1, 0.08, ochre)
      }
      k.box(0, 4.75, 0.04, w + 0.08, 0.12, 0.12, band)
      if (i !== 2) return
      k.box(0, 0.88, 0.04, w + 0.06, 0.1, 0.12, band)
      threeLights(k, 0.98, 2.65)
      threeLights(k, 4.85, 2.05)
    } else if (i === 29 || i === 30) {
      // Two storeys over the end of the corridor
      solid(k, w, base, eaves - 0.1)
      k.box(0, eaves - 0.16, 0.14, w + 0.2, 0.16, 0.34, dark)
      k.box(0, 4.85, 0.02, w, 0.14, 0.05, band)
      if (i === 29) sash(k, 0, 5.1, 1.15, 1.6)
    } else if (i >= 25 && i <= 28) {
      // Low link. The corridor of 1975 is glazed over a brick plinth.
      const glass = i === 26 || i === 27
      solid(k, w, base, glass ? 0.75 : 3)
      k.box(0, 3.02, 0.03, w + 0.12, 0.2, 0.3, '#4a4b49')
      if (!glass) {
        if (i !== 25) return
        // Garden door at the end of the path
        k.box(-0.95, 1.05, 0.02, 1.15, 2.3, 0.06, white)
        k.box(-0.95, 1.02, 0.05, 0.95, 2.1, 0.05, '#33403a')
        glazed(k, 0.75, 1.05, 1.3, 1.2, { frame: white, lights: 2 })
        return
      }
      k.box(0, 1.85, -0.06, w, 2.2, 0.04, 'glass:#56646a')
      const n = Math.round(w / 0.9)
      for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * (w - 0.06), 1.85, -0.02, 0.06, 2.2, 0.08, '#3a3c3b')
    }
  })
}

const model: BuildingDetail = {
  id: 'w136336453',
  name: 'Grove Lodge',
  view: [213, 512.5, 197, 518.6, 3.5],
  wall: brick,
  roof: slate,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 33) return false // A resurvey falls back to the default.
    const mid = (i: number): [number, number, number, number] => [
      (p[i][0] + p[i + 1][0]) / 2,
      0,
      (p[i][1] + p[i + 1][1]) / 2,
      yawOf(p[i], p[i + 1]),
    ]
    k.at(...mid(13), () => {
      mainBlock(k)
      for (const part of apses) apse(k, part)
      // Flat roof of the link
      const flat: Vec2[] = [
        [7.4, back],
        [-1.6, back],
        [-1.6, -18.1],
        [1.61, -18.1],
        [3.62, -15.9],
        [7.45, -15.8],
      ]
      lid(k, flat, 3.1, 'matte:#6d6f6c')
      // Side and roof of the narrow bay which rises beside it
      onWall(k, [-1.6, -18.1], [-0.14, -18.1], (w) => solid(k, w, 2.9, eaves - 0.1))
      const bay: Vec2[] = [
        [-2.2, -18],
        [0.1, -18],
        [0.3, -22.9],
        [-2, -22.9],
      ]
      lid(k, bay, eaves - 0.05, lead)
    })
    k.at(...mid(4), () => southRange(k))
    edges(k, site)
    return true
  },
}
export default model
