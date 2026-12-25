import type { Kit } from '../kit'
import {
  archBand,
  band,
  black,
  casement,
  lead,
  panel,
  pierced,
  slate,
  wall,
  white,
} from '../regional/libraryParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// The former Free Library, Mill Road, 1897, by Frank Waters. Listed Grade II.
// Repaired in 2021, when the clerestory was reopened. No tenant is shown.
// Front, ramp and gable: Donald Insall Associates for CFCI, 2022,
//   https://www.cfci.org.uk/awards/awards-winners/2022-2/former-mill-road-library-cambridge/
// John Preston, 2019, https://www.designingbuildings.co.uk/wiki/Mill%20Road%20Free%20Library
// Entrance gable, clerestory and lantern square on, November 2026, and the panels
//   of the south gable: https://capturingcambridge.org/mill-road-area/mill-road/bharat-bhavan/
// North end and one bay square on, September 2023:
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
// Plan: OpenStreetMap. Roof heights and the lantern: 1 m lidar. Other heights are
// scaled from the square views, to about 0.3 m. The east side stands within a metre
// of the school and is left plain.
const brick = 'brick:#dcc0a2',
  dark = 'brick:#7c706b',
  pier = 'brick:#c4a78f',
  terracotta = 'brick:#c99a7c',
  sooty = 'brick:#5f5751',
  stone = 'stone:#c9a583',
  green = '#26372f'
const half = 16.83, // Half the length and depth
  deep = 4.13
const foot = -0.45,
  cornice = 7.12,
  bays = [4.46, 7.67, 10.88, 14.09],
  between = [2.86, 6.07, 9.28, 12.49, 15.7, 16.57]

/** Plinth, dado, strings and cornice between two points of a wall. */
function courses(k: Kit, l: number, r: number, corner = 0) {
  for (const [low, high, out, finish] of [
    [foot, 0.84, 0.14, dark],
    [0.84, 0.94, 0.1, dark],
    [0.94, 1.84, 0.06, brick],
    [1.84, 1.95, 0.12, dark],
    [1.95, 2.07, 0.19, dark],
    [6, 6.1, 0.07, dark],
    [6.64, 6.78, 0.08, pier],
    [6.78, 6.93, 0.16, dark],
    [6.93, cornice, 0.27, pier],
    [cornice, cornice + 0.06, 0.3, lead],
  ] as [number, number, number, string][])
    band(k, l, r + corner * out, low, high, out, finish)
}

function pilaster(k: Kit, x: number, top = cornice) {
  const block = (low: number, high: number, w: number, out: number, finish: string) =>
    k.box(x, (low + high) / 2, out / 2, w, high - low, out, finish)
  block(foot, 0.9, 0.68, 0.25, dark)
  block(0.9, 1.84, 0.6, 0.17, brick)
  block(1.84, 2.07, 0.74, 0.29, dark)
  block(2.07, 2.2, 0.58, 0.18, pier)
  block(2.2, 5.46, 0.48, 0.12, pier)
  block(5.46, 5.88, 0.46, 0.16, terracotta)
  for (const s of [-0.19, 0, 0.19]) k.box(x + s, 5.66, 0.17, 0.13, 0.32, 0.1, terracotta, 0.2)
  block(5.88, 6.1, 0.64, 0.24, dark)
  block(6.1, top - 0.48, 0.5, 0.13, pier)
  block(top - 0.48, top - 0.19, 0.6, 0.24, dark)
  block(top - 0.19, top + 0.02, 0.74, 0.38, pier)
}

/** Terracotta garlands on a panel. */
function garlands(k: Kit, x: number, y: number, w: number, z: number) {
  k.box(x, y, z + 0.015, w + 0.14, 0.46, 0.03, terracotta)
  const n = 3,
    size = w / n
  for (let i = 0; i < n; i++) {
    const mid = x + (i + 0.5 - n / 2) * size
    for (const [u, v, tilt] of [
      [-0.3, 0.03, -0.55],
      [0, -0.09, 0],
      [0.3, 0.03, 0.55],
    ])
      k.box(mid + u * size, y + v, z + 0.06, size * 0.4, 0.13, 0.1, pier, 0, 0, tilt)
    k.box(mid - size / 2, y + 0.04, z + 0.05, 0.07, 0.24, 0.07, terracotta)
  }
}

/** Cross window in Mansfield stone, with the brick label, dado panel and garlands of its bay. */
function light(k: Kit, x: number) {
  const across = (y: number, w: number, h: number, out: number, finish: string) =>
    k.box(x, y, (out - 0.16) / 2, w, h, out + 0.16, finish)
  across(2.17, 1.98, 0.16, 0.12, stone)
  across(5.22, 1.98, 0.36, 0.04, stone)
  across(4.26, 1.62, 0.13, 0.02, stone)
  for (const s of [-1, 1]) k.box(x + s * 0.83, 3.65, -0.065, 0.12, 2.8, 0.19, stone)
  k.box(x, 3.65, -0.07, 0.13, 2.8, 0.18, stone)
  casement(k, [x - 0.77, x + 0.77, 2.25, 5.04], { frame: white, back: -0.17, glass: 'glass:#5a6568' })
  for (const s of [-1, 1]) k.box(x + s * 0.1, 3.65, -0.14, 0.07, 2.76, 0.05, white)
  for (const y of [4.16, 4.36]) k.box(x, y, -0.14, 1.5, 0.06, 0.05, white)
  k.box(x, 5.47, 0.05, 2.24, 0.12, 0.12, dark)
  for (const s of [-1, 1]) k.box(x + s * 1.07, 5.2, 0.05, 0.11, 0.46, 0.12, dark)
  k.box(x, 1.38, 0.07, 2.1, 0.66, 0.05, 'brick:#d9b799')
  k.box(x, 1.75, 0.09, 2.2, 0.07, 0.1, pier)
  garlands(k, x, 6.36, 1.9, 0)
}
const opening = (x: number): [number, number, number, number] => [x - 0.88, x + 0.88, 2.2, 5.1]

/** The gabled bay, 0.2 m in front of the wall. */
function entrance(k: Kit) {
  const w = 2.24,
    out = 0.2,
    top = 7.9,
    floor = 0.45,
    door = { x: 0, spring: 2.85, w: 1.8, rise: 0.9 }
  k.at(0, 0, out, 0, () => {
    pierced(
      k,
      [-w, w],
      [foot, top],
      [
        [-0.9, 0.9, floor, 3.75],
        [-1.2, 1.2, 4.2, 5.35],
      ],
      brick
    )
    archBand(k, door, 0.26, 0.09, -0.2, pier, { fill: brick, n: 12 })
    for (const s of [-1, 1]) {
      k.box(s * 1.03, (floor + 2.85) / 2 - 0.15, 0.03, 0.26, 2.7, 0.12, pier)
      k.box(s * 0.89, (floor + 2.85) / 2, -0.1, 0.03, 2.4, 0.2, pier)
      band(k, s > 0 ? 1.16 : -1.6, s > 0 ? 1.6 : -1.16, 1.84, 2.07, 0.16, dark)
      band(k, s > 0 ? 1.16 : -1.6, s > 0 ? 1.6 : -1.16, foot, 0.88, 0.12, dark)
      pilaster(k, s * 1.93, top)
      // Return beside the pilaster
      k.box(s * (w - 0.01), (foot + top) / 2, -out / 2, 0.02, top - foot, out, brick)
    }
    // Panelled doors under the arch
    panel(k, -0.9, 0.9, floor, 3.75, green, -0.19)
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++)
        for (const u of [0.24, 0.63]) {
          const h = i === 5 ? (u < 0.5 ? 0.42 : 0.16) : 0.4
          k.box(s * u, 0.76 + i * 0.5 + (h - 0.4) / 2, -0.175, 0.29, h, 0.05, '#31463b')
        }
    k.box(0, 2.05, -0.165, 0.05, 3.2, 0.06, '#1f2d27')
    k.box(0.12, 1.5, -0.13, 0.04, 0.16, 0.05, 'metal:#a49260')
    k.box(0, floor - 0.06, 0.02, 1.9, 0.12, 0.5, 'stone:#9d9284')
    // Two lights in one stone frame
    k.box(0, 4.12, 0, 2.72, 0.17, 0.2, stone)
    k.box(0, 5.42, 0, 2.72, 0.17, 0.2, stone)
    for (const x of [-1.28, 0, 1.28]) k.box(x, 4.77, -0.02, 0.17, 1.14, 0.2, stone)
    casement(k, [-1.2, 1.2, 4.2, 5.34], { frame: white, back: -0.13, lights: 2, glass: 'glass:#5a6568' })
    garlands(k, 0, 6.78, 2.2, 0)
    for (const [low, high, d, finish] of [
      [6, 6.1, 0.07, dark],
      [7.42, 7.56, 0.09, pier],
      [7.56, 7.7, 0.18, dark],
      [7.7, top, 0.28, pier],
    ] as [number, number, number, string][])
      band(k, -w, w, low, high, d, finish)

    // Steep gable with a neck, a date and an urn
    const g = 1.72,
      tip = 10.15
    for (const z of [0, -0.32]) {
      k.tri([-g, top, z], [g, top, z], [0.2, tip, z], brick)
      k.tri([-g, top, z], [0.2, tip, z], [-0.2, tip, z], brick)
    }
    const run = Math.hypot(g - 0.2, tip - top),
      pitch = Math.atan2(tip - top, g - 0.2)
    for (const s of [-1, 1])
      k.box(s * (g / 2 + 0.13), (top + tip) / 2 + 0.03, -0.13, run + 0.1, 0.16, 0.48, sooty, 0, 0, -s * pitch)
    k.box(0, 10.22, -0.13, 0.42, 0.66, 0.42, brick)
    k.box(0, 10.6, -0.13, 0.6, 0.14, 0.6, dark)
    k.cyl(0, 10.76, -0.13, 0.08, 0.17, 0.18, terracotta, 8)
    k.cyl(0, 10.94, -0.13, 0.17, 0.08, 0.18, terracotta, 8)
    k.cyl(0, 11.18, -0.13, 0.02, 0.17, 0.3, terracotta, 8)
    k.cyl(0, 8.72, 0.02, 0.5, 0.5, 0.09, pier, 16, Math.PI / 2)
    k.cyl(0, 8.72, 0.05, 0.4, 0.4, 0.06, sooty, 16, Math.PI / 2)
    k.sign(0, 8.72, 0.086, 0.62, 0.3, '1897', 'transparent', '#a9694c', 0, {
      weight: 700,
      height: 0.8,
      border: false,
      raised: true,
    })
    // A seated lion on a scroll at each side
    for (const s of [-1, 1]) {
      const x = s * 1.96
      k.box(x, top + 0.09, -0.02, 0.56, 0.18, 0.56, dark)
      k.box(x, top + 0.42, -0.1, 0.27, 0.56, 0.3, sooty, 0.3)
      k.box(x, top + 0.29, -0.16, 0.34, 0.26, 0.34, sooty)
      for (const u of [-0.09, 0.09]) k.box(x + u, top + 0.32, 0.12, 0.08, 0.34, 0.1, sooty)
      k.cyl(x, top + 0.78, 0.02, 0.15, 0.19, 0.3, sooty, 7)
      k.box(x, top + 0.75, 0.17, 0.14, 0.14, 0.14, sooty)
      k.cyl(s * 2.5, cornice + 0.26, -0.1, 0.2, 0.2, 0.2, sooty, 10, Math.PI / 2)
      k.box(s * 2.36, cornice + 0.46, -0.1, 0.36, 0.2, 0.18, sooty, 0, 0, -s * 0.7)
    }
  })
  // Its slate roof runs back to the clerestory
  for (const s of [-1, 1]) {
    const ring: P3[] = [
      [s * 1.8, 7.5, -0.1],
      [s * 1.8, 7.5, -1.66],
      [0, 9.68, -1.66],
      [0, 9.68, -0.1],
    ]
    sheet(k, s > 0 ? ring : [ring[1], ring[0], ring[3], ring[2]], slate)
  }
  k.rod(0, 9.7, 0, 0, 9.7, -1.66, 0.07, 'slate:#626a72', 6)
}

/** Lean-to, clerestory and one slope of the main roof, seen from the wall below them. */
function roofs(k: Kit, detail: boolean) {
  const lean = (from: number, to: number, y: number, up: number, finish: string, lift = 0) => {
    const at = (t: number) => [cornice + 0.06 + t * 1.38 + lift, 0.06 - t * 1.67]
    const [p, q] = [at(y), at(up)]
    sheet(
      k,
      [
        [from, p[0], p[1]],
        [to, p[0], p[1]],
        [to, q[0], q[1]],
        [from, q[0], q[1]],
      ],
      finish
    )
  }
  lean(-half, half, 0, 1, slate)
  lean(-half, half, 0, 0.13, lead, 0.012)
  const z = -1.6
  panel(k, -half, half, 8.4, 9.86, white, z)
  const drop = 9.76,
    ridge = 10.78,
    over = 0.36
  // The roof oversails the north wall and stops behind the south gable.
  const [l, r] = detail ? [-half - 0.3, half - 0.8] : [0.8 - half, half + 0.3]
  sheet(
    k,
    [
      [l, drop, z + over],
      [r, drop, z + over],
      [r, ridge, -deep],
      [l, ridge, -deep],
    ],
    slate
  )
  sheet(
    k,
    [
      [l, drop - 0.03, z - 0.02],
      [r, drop - 0.03, z - 0.02],
      [r, drop - 0.03, z + over],
      [l, drop - 0.03, z + over],
    ],
    '#5b6063'
  )
  k.box((l + r) / 2, drop, z + over + 0.03, r - l, 0.11, 0.11, black)
  if (!detail) return
  for (const s of [-1, 1]) {
    const [l, r] = s > 0 ? [2.3, 15.8] : [-16.6, -2.3],
      n = 9
    panel(k, l, r, 8.75, 9.52, 'glass:#5d6a70', z + 0.012)
    for (const [y, h, d] of [
      [8.62, 0.2, 0.1],
      [8.78, 0.06, 0.06],
      [9.15, 0.03, 0.05],
      [9.5, 0.07, 0.06],
      [9.62, 0.2, 0.09],
    ])
      k.box((l + r) / 2, y, z + d / 2, r - l, h, d, white)
    for (let i = 0; i <= n; i++) {
      const x = l + ((r - l) * i) / n
      k.box(x, 9.12, z + 0.06, 0.13, 0.92, 0.12, white)
      if (i < n)
        for (const u of [1, 2, 3]) k.box(x + (u * (r - l)) / n / 4, 9.13, z + 0.03, 0.03, 0.74, 0.04, white)
    }
    // Lead beside the entrance roof, and a pipe across the glass
    panel(k, s > 0 ? 0.3 : -2.24, s > 0 ? 2.24 : -0.3, 8.4, 9.78, 'metal:#5d676e', z + 0.03)
    k.box(s * 8.98, 9.1, z + 0.17, 0.07, 1.2, 0.07, black)
  }
}

/** Two storeys towards Mill Road, with blind panels and the name in the pediment. */
function southGable(k: Kit) {
  const w = 4.145,
    e = 3.25,
    top = 11.22,
    apex = 13.45
  pierced(k, [-w, w], [foot, cornice], [opening(-1.55), opening(1.55)], brick)
  courses(k, -w, w)
  for (const x of [-3.88, -3.02, 0, 3.02, 3.88]) pilaster(k, x)
  for (const x of [-1.55, 1.55]) light(k, x)

  const blind: [number, number, number, number][] = [
    [-1.82, -0.84, 7.8, 9.66],
    [0.84, 1.82, 7.8, 9.66],
  ]
  pierced(k, [-e, e], [cornice, top], blind, brick)
  for (const [l, r, s, t] of blind) {
    panel(k, l, r, s, t, terracotta, -0.09)
    for (const x of [l, r]) k.box(x, (s + t) / 2, -0.02, 0.1, t - s + 0.1, 0.14, pier)
    for (const y of [s, t]) k.box((l + r) / 2, y, -0.02, r - l, 0.1, 0.14, pier)
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 3; j++) {
        const x = l + 0.2 + j * 0.29,
          y = s + 0.18 + i * 0.25
        if ((i + j) % 2) k.cyl(x, y, -0.06, 0.09, 0.125, 0.06, sooty, 8, Math.PI / 2)
        else k.box(x, y, -0.07, 0.23, 0.2, 0.05, sooty)
      }
  }
  for (const x of [-2.72, 0, 2.72]) {
    const block = (low: number, high: number, wide: number, out: number, finish: string) =>
      k.box(x, (low + high) / 2, out / 2, wide, high - low, out, finish)
    block(cornice, 7.36, 0.62, 0.2, dark)
    block(7.36, 10.05, 0.46, 0.11, dark)
    for (const u of [-0.15, -0.05, 0.05, 0.15]) k.box(x + u, 8.2, 0.125, 0.05, 1.6, 0.05, sooty)
    block(10.05, 10.4, 0.44, 0.15, terracotta)
    for (const u of [-0.17, 0, 0.17]) k.box(x + u, 10.24, 0.16, 0.12, 0.26, 0.09, terracotta, 0.2)
    block(10.4, 10.56, 0.6, 0.22, dark)
    block(10.56, 10.94, 0.48, 0.12, pier)
  }
  band(k, -e, e, 10.46, 10.54, 0.05, dark)
  for (const x of [-1.36, 1.36]) k.box(x, 10.68, 0.03, 1.7, 0.18, 0.06, sooty)
  band(k, -e - 0.1, e + 0.1, 10.92, 11.05, 0.12, pier)
  band(k, -e - 0.22, e + 0.22, 11.05, top, 0.24, dark)

  // Pediment
  const span = e + 0.32,
    back = -0.95
  for (const z of [0.02, back]) k.tri([-e, top, z], [e, top, z], [0, apex - 0.1, z], brick)
  panel(k, -e, e, 9.6, top, brick, back)
  for (const s of [-1, 1]) {
    const run = Math.hypot(span, apex - top) + 0.08,
      tilt = -s * Math.atan2(apex - top, span)
    const x = (s * span) / 2,
      y = (top + apex) / 2
    k.box(x, y + 0.02, (0.26 + back) / 2, run, 0.16, 0.26 - back + 0.1, dark, 0, 0, tilt)
    k.box(x * 0.98, y - 0.15, 0.08, run - 0.5, 0.2, 0.16, pier, 0, 0, tilt)
    // Side of the upper stage, above the lean-to
    k.at(s * e, 0, back / 2, (s * Math.PI) / 2, () => panel(k, back / 2, -back / 2, cornice, top, brick))
    // Corner pier, and the scroll that leans on the upper stage
    const z = -0.78
    k.box(s * 3.79, 7.78, z, 0.62, 1.3, 0.62, brick)
    k.box(s * 3.79, 8.48, z, 0.78, 0.16, 0.78, dark)
    k.box(s * 3.7, cornice + 0.09, -0.45, 0.9, 0.16, 1.1, lead)
    k.cyl(s * 3.62, 7.56, -0.24, 0.33, 0.33, 0.24, sooty, 12, Math.PI / 2)
    k.cyl(s * 3.62, 7.56, -0.1, 0.19, 0.19, 0.08, terracotta, 10, Math.PI / 2)
    k.box(s * 3.4, 7.98, -0.24, 0.2, 0.62, 0.2, sooty, 0, 0, s * 0.18)
    k.cyl(s * 3.42, 8.42, -0.24, 0.17, 0.17, 0.24, sooty, 10, Math.PI / 2)
  }
  k.tri([-1.75, 11.36, 0.045], [1.75, 11.36, 0.045], [0, 12.42, 0.045], '#2b2422')
  for (const [text, y, wide] of [
    ['FREE', 11.92, 0.86],
    ['LIBRARY', 11.58, 1.72],
  ] as [string, number, number][])
    k.sign(0, y, 0.06, wide, 0.32, text, 'transparent', '#a06a50', 0, {
      weight: 700,
      height: 0.98,
      border: false,
      raised: true,
      tracking: 0.04,
    })
}

/** White octagon with amber glass, a lead skirt and an ogee dome. */
function lantern(k: Kit) {
  const turn = Math.PI / 8,
    oct = (y: number, h: number, top: number, bottom: number, finish: string) =>
      k.cyl(0, y + h / 2, 0, top / Math.cos(turn), bottom / Math.cos(turn), h, finish, 8, 0, turn)
  oct(10.15, 1.1, 1.02, 1.3, lead)
  oct(11.22, 0.12, 1.12, 1.14, white)
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      const z = 1.05,
        w = 0.87
      panel(k, -w / 2, w / 2, 11.3, 12.9, 'glass:#a8653a', z - 0.05)
      k.at(w / 2, 0, z, turn, () => k.box(0, 12.1, -0.06, 0.17, 1.6, 0.14, white))
      for (const [y, h] of [
        [11.4, 0.14],
        [12.12, 0.06],
        [12.72, 0.32],
      ])
        k.box(0, y, z - 0.03, w, h, 0.09, white)
      k.box(0, 12.36, z - 0.03, w, 0.03, 0.05, white)
      for (const u of [-0.12, 0.12]) k.box(u, 12.35, z - 0.03, 0.03, 0.45, 0.05, white)
    })
  oct(12.86, 0.1, 1.36, 1.2, white)
  for (const [y, h, top, bottom] of [
    [12.96, 0.05, 1.42, 1.42],
    [13.01, 0.17, 1.1, 1.4],
    [13.18, 0.28, 0.9, 1.1],
    [13.46, 0.36, 0.74, 0.9],
    [13.82, 0.3, 0.48, 0.74],
    [14.12, 0.2, 0.12, 0.48],
  ])
    oct(y, h, top, bottom, lead)
  k.cyl(0, 14.42, 0, 0.05, 0.12, 0.26, lead, 8)
  k.cyl(0, 14.6, 0, 0.13, 0.13, 0.1, lead, 8)
  k.rod(0, 14.5, 0, 0, 16.05, 0, 0.022, lead, 6)
  for (const [x, z] of [
    [0.42, 0],
    [0, 0.42],
  ])
    k.rod(-x, 15.25, -z, x, 15.25, z, 0.016, lead, 6)
  k.box(0, 15.72, 0, 0.62, 0.05, 0.02, 'metal:#a9a27e', 0, 0.7)
  k.box(0.13, 15.83, -0.11, 0.24, 0.22, 0.02, 'metal:#a9a27e', 0, 0.7)
}

/**
 * Ramp along the front. It rises from its south end, level with the doors, and runs
 * north behind a green balustrade. The views of 2009 to 2023 show the wall highest
 * in its middle.
 */
function ramp(k: Kit) {
  const out = 1.24
  const stops: [x: number, deck: number][] = [
    [1.25, 0.06],
    [-0.4, 0.42],
    [-2.4, 0.5],
    [-5.2, 0.5],
    [-7.3, 0.36],
  ]
  stops.slice(1).forEach(([x, y], i) => {
    const [X, Y] = stops[i]
    const face = (z: number, low: [number, number], high: [number, number], finish: string) =>
      sheet(
        k,
        [
          [x, low[0], z],
          [X, low[1], z],
          [X, high[1], z],
          [x, high[0], z],
        ],
        finish
      )
    face(out, [foot, foot], [y + 0.06, Y + 0.06], 'brick:#bba797')
    sheet(
      k,
      [
        [x, y + 0.06, out],
        [X, Y + 0.06, out],
        [X, Y + 0.06, out - 0.22],
        [x, y + 0.06, out - 0.22],
      ],
      'stone:#8f877b'
    )
    sheet(
      k,
      [
        [x, y, out - 0.2],
        [X, Y, out - 0.2],
        [X, Y, 0.1],
        [x, y, 0.1],
      ],
      'stone:#a49c8f'
    )
    face(out - 0.1, [y + 0.16, Y + 0.16], [y + 0.98, Y + 0.98], '#2b3f34')
    k.rod(x, y + 1.02, out - 0.1, X, Y + 1.02, out - 0.1, 0.03, green, 6)
    const n = Math.ceil((X - x) / 0.7)
    for (let j = 0; j < n; j++) {
      const t = j / n,
        base = Y + (y - Y) * t
      k.box(X + (x - X) * t, base + 0.52, out - 0.1, j ? 0.035 : 0.06, 0.98, 0.05, green)
    }
  })
  const [x, y] = stops.at(-1)!
  k.at(x, 0, (out + 0.1) / 2, -Math.PI / 2, () => {
    const w = (out - 0.1) / 2
    panel(k, -w, w, foot, y + 0.06, 'brick:#bba797')
    panel(k, -w + 0.1, w, y + 0.16, y + 0.98, '#2b3f34', -0.03)
    k.box(0, y + 1.02, -0.03, 2 * w, 0.06, 0.06, green)
    k.box(w - 0.03, y + 0.52, -0.03, 0.06, 0.98, 0.06, green)
  })
}

const model: BuildingDetail = {
  id: 'w135009397',
  name: 'Old Library, Mill Road',
  view: [1522, 549.5, 1532.6, 529.8, 4.5],
  wall: brick,
  eaves: cornice,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 4) return false
    const [southEast, northEast, northWest, southWest] = points
    wall(k, northWest, southWest, () => {
      const holes = bays.flatMap((x) => [opening(-x), opening(x)])
      pierced(k, [-half, half], [foot, cornice], holes, brick)
      for (const s of [-1, 1]) {
        if (s > 0) courses(k, 2.24, half, 1)
        else courses(k, -half, -2.24)
        for (const x of between) pilaster(k, s * x)
        for (const x of bays) light(k, s * x)
      }
      entrance(k)
      roofs(k, true)
      k.at(-0.17, 0, -deep, 0, () => lantern(k))
      k.rod(-half - 0.3, 10.8, -deep, half - 0.9, 10.8, -deep, 0.08, 'slate:#626a72', 6)
      ramp(k)
    })
    wall(k, southWest, southEast, () => southGable(k))
    wall(k, southEast, northEast, () => {
      panel(k, -half, half, foot, cornice, brick)
      band(k, -half, half, cornice - 0.2, cornice, 0.12, pier)
      roofs(k, false)
    })
    wall(k, northEast, northWest, (w) => {
      const n = w / 2
      panel(k, -n, n, foot, cornice, brick)
      const rise = (l: number, low: number, r: number, high: number) =>
        sheet(
          k,
          [
            [-l, low, 0],
            [l, low, 0],
            [r, high, 0],
            [-r, high, 0],
          ],
          brick
        )
      rise(n, cornice, 2.53, 8.52)
      panel(k, -2.53, 2.53, 8.52, 9.8, brick)
      k.tri([-2.53, 9.8, 0], [2.53, 9.8, 0], [0, 10.74, 0], brick)
      for (const s of [-1, 1]) {
        k.box(s * 1.45, 10.22, 0.29, 3.06, 0.18, 0.05, '#4b4d4c', 0, 0, -s * 0.341)
        k.box(s * 2.53, 9.15, 0.02, 0.14, 1.3, 0.06, white)
      }
      for (const [low, high, out] of [
        [foot, 0.84, 0.14],
        [1.84, 2.07, 0.16],
      ])
        band(k, -n, n, low, high, out, dark)
    })
    return true
  },
}
export default model
