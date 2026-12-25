import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import type { Kit } from '../kit'
import { beside } from '../regional/madingleyRoad'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import {
  eaves,
  gaps,
  iron,
  light,
  panel,
  pierced,
  pipe,
  rearWall,
  ridge,
  ridgeStack,
  slate,
  upperFront,
  type Hole,
} from '../regional/stationTerrace'
import type { BuildingDetail, Elevation } from './types'

// 1 to 5 Station Road, the former Great Northern Hotel, about 1870.
// Heights, ridge and stacks: Environment Agency 1 m lidar, 11 December 2019.
// Upper floors, render and openings: Capturing Cambridge, uploaded in 2017, and
// a view of 1 October 2026. The rear and the bays west of the bend are estimates.
// https://capturingcambridge.org/petersfield/station-road/1-station-road-great-northern-hotel/
// The Fat Lounge: CAMRA, 17 August 2026, https://camra.org.uk/pubs/fat-lounge-cambridge-131497
const render = 'matte:#736d6b',
  trim = '#686260',
  red = '#8f3b35',
  dark = '#2e2c2c'
const id = 'w134808009'
const site = region.buildings.find((b) => b.id === id)!
/** Top of the painted ground floor. */
const deck = 3.7,
  face = 0.05

/** Dark window with a mullion and a transom, under a fluted lintel. */
function crossWindow(k: Kit, hole: Hole) {
  const [x, y, w, h] = hole
  light(k, hole, face - 0.13, dark, [0], 0.67)
  k.box(x, y - 0.05, face + 0.05, w + 0.2, 0.1, 0.16, trim)
  for (let i = 0; i < 9; i++) {
    const u = x + ((i + 0.5) / 9 - 0.5) * w
    panel(k, u - 0.028, y + h + 0.06, u + 0.028, y + h + 0.34, face + 0.004, '#4b4645')
  }
}

/** Painted render in shallow bands with a red line in each joint. */
function groundFloor(k: Kit, w: number, base: number, windows: Hole[], holes: Hole[] = windows, end = w / 2) {
  pierced(k, [-w / 2, w / 2], [base, deck], holes, render, { z: face })
  for (let y = 0.7; y < 3.5; y += 0.45)
    for (const [a, b] of gaps(holes, [-w / 2, end], y)) panel(k, a, y - 0.014, b, y + 0.014, face + 0.006, red)
  for (const hole of windows) crossWindow(k, hole)
  k.box(0, deck + 0.02, 0.07, w + 0.06, 0.16, 0.22, trim)
  k.box(0, deck - 0.14, 0.06, w + 0.04, 0.1, 0.12, trim)
}

function doorway(k: Kit, x: number, step: number) {
  const w = 1.1,
    h = 2.5
  k.at(x, step, face, 0, () => {
    k.box(0, 0.98, -0.3, w - 0.08, 1.96, 0.06, '#232425')
    for (const s of [-1, 1]) for (const y of [0.5, 1.4]) k.box(s * 0.25, y, -0.262, 0.36, 0.72, 0.02, '#303133')
    k.box(0, 2.24, -0.3, w - 0.08, 0.44, 0.04, 'glass:#4a5356')
    k.box(0, 2, -0.28, w, 0.08, 0.1, dark)
    k.box(0.4, 1, -0.23, 0.04, 0.3, 0.05, 'metal:#a9a394')
    for (const s of [-1, 1]) k.box(s * (w / 2 + 0.11), h / 2, 0.03, 0.22, h, 0.08, trim)
    k.box(0, h + 0.2, 0.03, w + 0.44, 0.4, 0.08, trim)
    k.box(0, h + 0.47, 0.12, w + 0.7, 0.1, 0.28, '#57514f')
    k.sign(0, h + 0.2, 0.076, 1.24, 0.22, 'SLINGERS', '#686260', '#e0692f', 0, {
      font: 'Arial,sans-serif',
      height: 0.72,
      border: false,
      tracking: 0.12,
    })
    k.box(0, -0.06, 0.02, w, 0.14, 0.4, 'stone:#a59d90')
  })
}

function shopfront(k: Kit, a: number, b: number, base: number) {
  const x = (a + b) / 2,
    w = b - a
  light(k, [x, 0.95, w - 0.6, 1.9], face - 0.13, dark, [-0.95, 0.95], 0.7, 'glass:#3d3a36')
  for (const y of [0.25, 0.55]) k.box(x, y, face + 0.02, w - 0.7, 0.03, 0.04, red)
  // Pale metal board with the name in dark letters.
  k.box(x, 3.16, face + 0.09, w - 0.36, 0.5, 0.2, 'metal:#a9aaa8')
  k.sign(x, 3.16, face + 0.195, w - 0.6, 0.42, 'THE FAT LOUNGE', '#a9aaa8', '#231f20', 0, {
    font: 'Arial,sans-serif',
    height: 0.72,
    border: false,
  })
  k.box(x, 3.46, face + 0.14, w - 0.1, 0.08, 0.32, trim)
  for (const u of [a + 0.13, b - 0.13]) {
    k.box(u, (3.42 + base) / 2, face + 0.06, 0.26, 3.42 - base, 0.14, trim)
    k.box(u, 3.2, face + 0.17, 0.2, 0.42, 0.3, trim)
    k.box(u, 2.92, face + 0.13, 0.16, 0.18, 0.2, trim)
  }
}

function gate(k: Kit, x: number, w: number, step: number) {
  for (let i = 0; i <= 6; i++) {
    const u = x + (i / 6 - 0.5) * (w - 0.06)
    k.rod(u, step + 0.04, -0.02, u, step + 2.62 - Math.abs(i - 3) * 0.05, -0.02, 0.012, white, 5)
  }
  for (const y of [0.12, 1.15, 2.4]) k.box(x, step + y, -0.02, w, 0.035, 0.02, white)
}
const white = '#e7e6e0'

function street(k: Kit, elevation: Elevation, base: number) {
  const { w } = elevation
  const step = (x: number) => threshold(k, site, elevation, x)
  const door = -2.15,
    way = 7.44
  const low = step(door),
    foot = step(way)
  const windows: Hole[] = [-6.95, -4.7, -0.3, 1.55].map((x) => [x, 0.95, 1.12, 1.95])
  groundFloor(
    k,
    w,
    base,
    windows,
    [...windows, [door, low, 1.1, 2.5], [4.85, 0.95, 3.6, 1.9], [way, foot, 0.84, 2.7]],
    2.72
  )
  doorway(k, door, low)
  shopfront(k, 2.75, 6.95, base)
  gate(k, way, 0.84, foot)
  upperFront(k, w, [-6.97, -4.75, -2.25, -0.4, 1.45, 3.65, 5.25, 6.85])
  pipe(k, -w / 2 + 0.12, 0.13, base, eaves)
  for (const [y, text] of [
    [4.7, 'STATION'],
    [4.5, 'ROAD'],
  ] as const)
    k.sign(-3.5, y, 0.024, text === 'ROAD' ? 0.56 : 0.76, 0.19, text, '#efeee9', '#17191a', 0, {
      font: 'Arial,sans-serif',
      height: 0.74,
    })
  k.box(-3.5, 4.6, 0.01, 0.7, 0.36, 0.02, '#efeee9')
}

/** One slope each way, with the ridge half way back and no hips. */
function roof(k: Kit, { points: p }: Feature) {
  const front = [[935.9, 977] as Vec2, p[6], p[0], p[1], p[2], [967.8, 989.6] as Vec2]
  const top: Vec2[] = [
    [942.6, 977.95],
    [944.98, 979.35],
    [947.94, 980.31],
    [963.4, 983.8],
  ]
  // The front slope runs 34 cm past the wall, over the cornice.
  const over = beside(front)
  const f = [1, 2, 3, 4].map((i): P3 => {
      const [x, z] = over(i, 0.34)
      return [x, eaves + 0.02, z]
    }),
    r = top.map(([x, z]): P3 => [x, ridge, z]),
    [b0, b1, b2] = [5, 4, 3].map((i): P3 => [p[i][0], eaves + 0.06, p[i][1]])
  for (let i = 0; i < 3; i++) sheet(k, [f[i], f[i + 1], r[i + 1], r[i]], slate)
  sheet(k, [b2, b1, r[2], r[3]], slate)
  sheet(k, [b1, b0, r[1], r[2]], slate)
  sheet(k, [b0, r[0], r[1]], slate)
  for (let i = 1; i < 4; i++) k.rod(...r[i - 1], ...r[i], 0.1, 'slate:#5d6063', 6)
  for (const x of [952, 958.8]) {
    const t = (x - 947.94) / 15.46
    k.at(x, 0, 980.31 + 3.49 * t, -0.23, () => ridgeStack(k, 1, 2.2, 11.6, 14.7, 6))
  }
}

const model: BuildingDetail = {
  id,
  name: 'The Fat Lounge, 1 to 5 Station Road',
  aliases: ['Great Northern Hotel'],
  view: [951, 999.5, 953.5, 986.1, 4.5],
  eaves,
  roofRise: 0,
  mass(k, building) {
    if (building.points.length !== 7) return false
    walls(k, building, eaves, (elevation, base, i) => {
      const { w } = elevation
      if (i === 1) return street(k, elevation, base)
      if (i === 0 || i === 6) {
        const x = i ? 0 : 0.6
        groundFloor(k, w, base, [[x, 0.95, 1.12, 1.95]])
        return upperFront(k, w, i ? [-0.95, 0.95] : [-1.15, 0.85])
      }
      // Both ends are party walls below one continuous roof.
      if (i === 2 || i === 5) return
      const xs = i === 3 ? [-3.6, 0, 3.6] : [-1.9, 1.9]
      rearWall(
        k,
        w,
        base,
        xs.flatMap((x): Hole[] => [
          [x, 1.1, 0.95, 1.7],
          [x, 4.75, 0.95, 1.8],
          [x, 8, 0.9, 1.4],
        ])
      )
      pipe(k, xs[0] + 1.6, 0.06, base, eaves, iron)
    })
    roof(k, building)
    return true
  },
}
export default model
