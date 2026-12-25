import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  ashlar,
  circle,
  course,
  doubleDoor,
  flight,
  fill,
  gable,
  grey,
  iron,
  lead,
  pale,
  panes,
  pierced,
  plinth,
  prism,
  slates,
  weathered,
  type Hole,
} from '../regional/downingNorth'
import { sheet, walls, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Downing College Chapel, by A. T. Scott, 1950 to 1953.
// Portico, porch and their stone: ECetc Church Photos, 29 July 2026, CC BY 4.0, and
// The wub, 14 March 2024, CC BY-SA 4.0, both on Wikimedia Commons, and
// https://www.cambridge2000.com photo P6271560, 27 June 2000.
// Dates: https://www.dow.cam.ac.uk/about/downing-college-history/downing-college-timeline
// Heights: Environment Agency 1 m lidar. The surveyed portico is 14 m wide and the
// mapped front 10.75 m, so the columns stand closer together at their full height.
// The sides and the apse are estimated. No photograph of them was found.
const id = 'w134800768'
const middle: Vec2 = [403.25, 319.9],
  turn = 0.526
const landing = 0.42,
  back = -4.6,
  /** Front of the ranges on both sides. */
  wing = -2.83,
  half = 5.36
const axes = [1.43, 3.55, 5.69]
const field = 'portland:#ddd2c3',
  shade = 'portland:#9f9686'

/** Scroll of an Ionic capital, facing +Z. It winds inwards from the top. */
function volute(k: Kit, x: number, y: number, z: number, side: number) {
  const r = 0.215
  k.cyl(x, y, z - 0.37, r, r, 0.74, ashlar, 12, Math.PI / 2)
  fill(k, circle(x, y, r * 0.94), z + 0.004, shade)
  const n = 16,
    ribbon = (i: number, inner: number): Vec2 => {
      const a = Math.PI / 2 - (side * i * 3.5 * Math.PI) / n,
        s = r * (1 - (0.74 * i) / n) - inner * 0.052 * (1 - (0.4 * i) / n)
      return [x + s * Math.cos(a), y + s * Math.sin(a)]
    }
  for (let i = 0; i < n; i++)
    fill(k, [ribbon(i, 0), ribbon(i + 1, 0), ribbon(i + 1, 1), ribbon(i, 1)], z + 0.022, field)
  fill(k, circle(x, y, 0.05, 8), z + 0.03, field)
}

function column(k: Kit, x: number) {
  const z = -0.95
  k.box(x, 0.7, z, 0.95, 0.6, 0.95, grey)
  for (const [y, r, h] of [
    [1.05, 0.56, 0.1],
    [1.13, 0.5, 0.07],
    [1.2, 0.53, 0.08],
    [1.27, 0.47, 0.06],
  ])
    k.cyl(x, y, z, r, r, h, weathered, 20)
  // Three drums, each a little different in colour.
  const taper = (y: number) => 0.44 - (0.07 * (y - 1.3)) / 5.35
  ;[1.3, 3.1, 4.95, 6.65].forEach((y, i, joints) => {
    if (!i) return
    const from = joints[i - 1]
    k.cyl(x, (from + y) / 2, z, taper(y), taper(from), y - from, [ashlar, field, ashlar][i - 1], 20)
  })
  k.cyl(x, 6.68, z, 0.41, 0.41, 0.06, weathered, 20)
  k.cyl(x, 6.78, z, 0.47, 0.38, 0.14, ashlar, 16)
  for (const s of [-1, 1]) volute(k, x + s * 0.36, 6.78, z + 0.39, s)
  k.box(x, 6.93, z, 0.8, 0.14, 0.76, ashlar)
  k.box(x, 7.05, z, 0.98, 0.1, 0.84, ashlar)
}

/** The entablature runs round three sides of the porch, with a ceiling above it. */
function entablature(k: Kit) {
  for (const [y, top, front, finish] of [
    [7.1, 7.44, -0.5, ashlar],
    [7.44, 7.86, -0.46, ashlar],
    [7.86, 7.95, -0.38, weathered],
    [7.95, 8.55, -0.48, ashlar],
  ] as const) {
    const wide = 6.55 + front
    k.box(0, (y + top) / 2, (front - 1.42) / 2, 2 * wide, top - y, front + 1.42, finish)
    for (const s of [-1, 1])
      k.box(s * (wide - 0.46), (y + top) / 2, (wing - 1.42) / 2, 0.92, top - y, -1.42 - wing, finish)
  }
  k.box(0, 7.82, (back - 1.4) / 2, 2 * half, 0.1, -1.4 - back, pale)
  k.box(0, 8.6, (wing - 0.26) / 2, 12.36, 0.1, -0.26 - wing, weathered)
  k.box(0, 8.74, (wing + 0.02) / 2, 12.6, 0.2, 0.02 - wing, ashlar)
  k.box(0, 8.86, (wing + 0.06) / 2, 12.68, 0.04, 0.06 - wing, weathered)
}

/** Hexagonal lantern on a chain. */
function lantern(k: Kit) {
  const z = -3
  k.rod(0, 7.77, z, 0, 5.72, z, 0.014, iron, 4)
  k.cyl(0, 5.62, z, 0.05, 0.27, 0.2, iron, 6)
  k.cyl(0, 5.22, z, 0.25, 0.19, 0.6, 'glass:#59605c', 6)
  k.cyl(0, 4.9, z, 0.2, 0.12, 0.06, iron, 6)
  for (let i = 0; i < 6; i++) {
    const [s, c] = [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]
    k.rod(s * 0.255, 5.52, z + c * 0.255, s * 0.195, 4.92, z + c * 0.195, 0.014, iron, 4)
  }
}

function porch(k: Kit) {
  // The bottom steps reach down to lower ground at both ends.
  const steps = [
    { top: 0.14, wide: 6.5, front: 0.3 },
    { top: 0.28, wide: 6.35, front: 0 },
    { top: landing, wide: 6.2, front: -0.3 },
  ]
  for (const { top, wide, front } of steps) {
    const tint = top === landing ? grey : weathered
    k.box(0, (top - 0.35) / 2, (front + wing) / 2, 2 * wide, top + 0.35, front - wing, tint)
  }
  k.box(0, landing - 0.1, (back + wing) / 2, 2 * half, 0.2, wing - back, grey)
  for (const x of axes) for (const s of [-1, 1]) column(k, s * x)
  entablature(k)
  gable(k, 6.3, 8.88, 1.72, -0.5, 0.52, field)
  for (const s of [-1, 1]) {
    const eave: P3 = [s * 6.42, 8.86, 0.04],
      top: P3 = [0, 10.7, 0.04]
    const [low, high]: P3[] = [
      [s * 6.42, 8.86, wing - 0.1],
      [0, 10.7, wing - 0.1],
    ]
    sheet(k, s > 0 ? [eave, low, high, top] : [low, eave, top, high], lead)
  }

  // Back wall, set in the depth of the ranges
  const sill = landing + 0.28,
    door: Hole = { x: 0, y: sill, w: 1.55, h: 2.62 },
    arch: Hole = { x: 0, y: 4.3, w: 1.45, h: 2.95, arch: true }
  const low = [-4.5, -2.72, 2.72, 4.5].map((x): Hole => ({ x, y: 1.67, w: 0.95, h: 1.6 })),
    high = [-4.5, 4.5].map((x): Hole => ({ x, y: 4.4, w: 1.05, h: 2.1 }))
  k.at(0, 0, back, 0, () => {
    pierced(k, [-half, half], [landing, 7.8], ashlar, [door, arch, ...low, ...high], {
      depth: 0.3,
      seed: 5,
      blocks: 16,
    })
    // The base course stops at the door, which has two steps of its own.
    plinth(k, 2 * half, [landing, 1.02], 0.06, ashlar, [-1.28, 1.28])
    k.at(0, landing, 0, 0, () => flight(k, 0, 2.6, 2, grey, 0.32, 0.14))
    for (const s of [-1, 1])
      k.at(s * 3.15, 0, 0, 0, () => course(k, 2 * half - 6.3, [3.72, 3.92], 0.07, ashlar))
    for (const hole of low) panes(k, hole, 3, 4)
    for (const hole of high) {
      panes(k, hole, 3, 4)
      k.box(hole.x, 4.34, 0.06, 1.4, 0.11, 0.2, weathered)
      for (const s of [-1, 1]) k.box(hole.x + s * 0.62, 5.5, 0.015, 0.18, 2.3, 0.05, ashlar)
      k.box(hole.x, 6.59, 0.015, 1.5, 0.18, 0.05, ashlar)
    }
    doubleDoor(k, door, 'matte:#4b2a22', [0.7, 1, 1, 0.7], -0.22)
    for (const s of [-1, 1]) {
      k.box(s * 0.93, 1.96, 0.05, 0.3, 3.08, 0.14, ashlar)
      k.box(s * 1.18, 1.9, 0.03, 0.2, 2.96, 0.08, ashlar)
      k.box(s * 1.1, 3.72, 0.13, 0.2, 0.3, 0.26, ashlar)
    }
    k.box(0, 3.46, 0.05, 2.16, 0.28, 0.14, ashlar)
    k.box(0, 3.72, 0.04, 1.98, 0.24, 0.1, ashlar)
    k.box(0, 3.93, 0.19, 2.75, 0.13, 0.44, weathered)
    // Small leaded panes with white bars, under a moulded arch with a keystone
    panes(k, { x: 0, y: 4.3, w: 1.45, h: 2.24 }, 4, 5, 'fixed', 0)
    const spring = 6.525,
      r = 0.725
    const fan = (radius: number, from = 0, to = Math.PI, n = 12) =>
      Array.from({ length: n + 1 }, (_, i): Vec2 => {
        const a = from + ((to - from) * i) / n
        return [radius * Math.cos(a), spring + radius * Math.sin(a)]
      })
    fill(k, fan(r), -0.11, 'glass:#354153')
    fill(k, [...fan(r), ...fan(r - 0.06).reverse()], -0.07, '#efece4')
    fill(k, [...fan(0.36), ...fan(0.325).reverse()], -0.095, '#efece4')
    for (const a of [0.25, 0.5, 0.75].map((t) => t * Math.PI))
      k.box(0.52 * Math.cos(a), spring + 0.52 * Math.sin(a), -0.1, 0.34, 0.03, 0.02, '#efece4', 0, 0, a)
    prism(k, [...fan(r + 0.2), ...fan(r).reverse()], 0, 0.09, ashlar)
    prism(k, [...fan(r + 0.27), ...fan(r + 0.2).reverse()], 0, 0.13, weathered)
    for (const s of [-1, 1]) {
      k.box(s * (r + 0.1), 5.4, 0.045, 0.2, 2.1, 0.09, ashlar)
      k.box(s * (r + 0.12), 6.5, 0.07, 0.34, 0.1, 0.14, weathered)
    }
    prism(
      k,
      [
        [-0.1, 7.2],
        [0.1, 7.2],
        [0.15, 7.62],
        [-0.15, 7.62],
      ],
      0,
      0.17,
      ashlar
    )
    k.box(0, 4.24, 0.07, 1.95, 0.1, 0.24, weathered)
  })
  // Returns beside the porch, with a flat pilaster at both ends of each
  for (const s of [-1, 1]) {
    k.at(s * half, 0, (back + wing) / 2, -s * (Math.PI / 2), () =>
      fill(
        k,
        [
          [-0.9, landing],
          [0.9, landing],
          [0.9, 7.8],
          [-0.9, 7.8],
        ],
        0,
        ashlar
      )
    )
    for (const [x, z] of [
      [half - 0.2, back + 0.05],
      [half - 0.02, wing - 0.18],
    ]) {
      k.box(s * x, 3.76, z, 0.5, 6.68, 0.5, ashlar)
      k.box(s * x, 0.72, z, 0.6, 0.6, 0.6, ashlar)
      k.box(s * x, 6.95, z, 0.62, 0.3, 0.62, ashlar)
    }
  }
  lantern(k)
  // Plain raised block behind the pediment
  k.box(0, 10.2, -3.5, 11.76, 2.7, 1.2, pale)
  k.box(0, 11.6, -3.5, 11.98, 0.12, 1.42, weathered)
}

/** Nave and apse behind the cross range. */
function nave(k: Kit, site: Feature, lift: number) {
  const eaves = 9.86
  walls(k, site, eaves, ({ w }, foot, i) => {
    if (i >= 3 && i <= 5) return // The front and the two party walls
    const base = foot - lift,
      flank = i === 1 || i === 7,
      cross = i === 2 || i === 6
    const lights = flank
      ? [-0.32, 0, 0.32].map((t): Hole => ({ x: t * w, y: 4.2, w: 1.4, h: 3.6, arch: true }))
      : []
    pierced(k, [-w / 2, w / 2], [base, eaves], ashlar, lights, {
      depth: 0.22,
      seed: i + 3,
      blocks: flank ? 14 : 0,
    })
    const ends: Vec2 = cross || flank ? [0, 0] : [0.25, 0.25]
    course(k, w, [base, 0.8], 0.08, ashlar, ends)
    course(k, w, [3.66, 3.86], 0.07, ashlar, ends)
    course(k, w, [9.02, 9.2], 0.36, ashlar, ends)
    course(k, w, [9.2, 9.24], 0.39, weathered, ends)
    for (const { x, y, w: wide, h } of lights) {
      const spring = y + h - wide / 2
      panes(k, { x, y, w: wide, h: h - wide / 2 }, 4, 7, 'fixed', 0)
      const head = Array.from({ length: 11 }, (_, j): Vec2 => {
        const a = (j * Math.PI) / 10
        return [x + (wide / 2) * Math.cos(a), spring + (wide / 2) * Math.sin(a)]
      })
      fill(k, head, -0.11, 'glass:#354153')
      k.box(x, y - 0.06, 0.05, wide + 0.3, 0.12, 0.24, weathered)
    }
  })
  // The ridge starts inside the roof of the cross range and ends over the apse.
  const start: P3 = [397.9, 11.6, 310.75],
    end: P3 = [390.75, 11.6, 299.6]
  const ring = site.points
  for (const i of [1, 7]) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
    const inner = i === 1 ? b : a,
      outer = i === 1 ? a : b
    // Carry the eaves on below the slates of the cross range.
    const past: P3 = [inner[0] + 2.6, eaves, inner[1] + 4.1],
      edge: P3 = [outer[0], eaves, outer[1]]
    sheet(k, i === 1 ? [edge, past, start, end] : [past, edge, end, start], 'slate:#7f8692')
  }
  for (const i of [8, 9, 10, 11, 12, 13, 0]) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
    sheet(k, [[a[0], eaves, a[1]], [b[0], eaves, b[1]], end], 'slate:#7f8692')
  }
  k.rod(...start, ...end, 0.075, lead, 6)
}

const model: BuildingDetail = {
  id,
  name: 'Downing College Chapel',
  view: [414.6, 338.4, 403.4, 319.5, 5],
  wall: ashlar,
  eaves: 9.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 14) return false
    const level = foundationLevel(site),
      ground = k.scope === 'building' ? 0 : terrainHeight(402, 321.6) - level - 0.04
    k.at(middle[0], ground, middle[1], turn, () => porch(k))
    // The ranges stand 15 cm higher than the lowest walls of the chapel. Match their courses.
    const lift = 0.15
    k.at(0, lift, 0, 0, () => {
      nave(k, site, lift)
      k.at(middle[0], 0, middle[1], turn, () => {
        slates(k, [-5.44, 5.34], [-15.05, -3.1], [9.95, 12])
        // End of the roof above the lower neighbour to the west
        k.at(-5.42, 0, -9.07, -Math.PI / 2, () =>
          fill(
            k,
            [
              [-6.1, 8.6],
              [6.1, 8.6],
              [6.1, 9.92],
              [0, 12],
              [-6.1, 9.92],
            ],
            0,
            ashlar
          )
        )
      })
    })
    return true
  },
}
export default model
