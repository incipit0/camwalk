import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  course,
  eared,
  framed,
  gabled,
  georgian,
  greyed,
  ionic,
  ketton,
  lead,
  ledge,
  lightSash,
  oakDoors,
  patches,
  slate,
  stained,
  wall,
  warm,
  weathered,
  type Hole,
} from '../regional/downingEast'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Dining Hall of Downing College, by William Wilkins, 1818 to 1821. Its east
// portico answers that of the Master's Lodge across the court. The kitchens on
// its north side are of the late 1960s and stand in the place howardCourt.
// https://www.british-history.ac.uk/rchme/cambs/pp58-61
// https://britishlistedbuildings.co.uk/101125517-downing-college-east-and-west-range-including-the-hall-and-masters-lodge-cambridge
// Seen: portico and the end of the range, The wub, 7 September 2013,
//   https://commons.wikimedia.org/wiki/File:Downing_College,_Cambridge_-_Hall_and_West_Range.JPG
// Measured: eaves 9.0 m and ridge 10.2 to 10.5 m, from the Environment Agency
// 1 m height survey flown on 11 December 2019. The portico keeps the height of
// the matching one and takes the mapped width.
// Estimated: the garden side with its projection, the west end and every window there.
const foot = -0.35,
  floor = 0.45,
  capital = 7.2,
  eaves = 9,
  rise = 1.45,
  over = 0.45,
  porch = -3.4
// Stone under the portico has kept its colour out of the rain.
const sheltered = 'portland:#dccaa9'

/** Fasciae, frieze and cornice between two ends of a front in its own frame. */
function entablature(k: Kit, [l, r]: Vec2, [back, front]: Vec2) {
  for (const [low, high, out, finish] of [
    [capital, 7.48, 0, ketton],
    [7.48, 7.76, 0.02, ketton],
    [7.76, 8.02, 0.04, ketton],
    [8.02, 8.09, 0.1, greyed],
    [8.09, 8.6, 0, warm],
    [8.6, 8.72, 0.14, ketton],
  ] as [number, number, number, string][])
    block(k, [l - out, r + out], [back, front + out], [low, high], finish)
}

/** Sloping cornices over a plain field. Local Z = 0 is the face of the entablature. */
function pediment(k: Kit, half: number) {
  const reach = half + over,
    pitch = Math.atan2(rise, reach),
    run = Math.hypot(rise, reach)
  k.tri(
    [-half, eaves - 0.04, 0.02],
    [half, eaves - 0.04, 0.02],
    [0, eaves + rise - 0.12, 0.02],
    'portland:#dccfb8'
  )
  for (const s of [-1, 1]) {
    const beam = (y: number, z: number, high: number, deep: number, finish: string) =>
      k.box((s * reach) / 2, eaves + rise / 2 + y, z, run + 0.06, high, deep, finish, 0, 0, -s * pitch)
    beam(-0.02, over / 2, 0.2, over + 0.1, ketton)
    beam(0.11, over / 2 + 0.04, 0.07, over + 0.12, weathered)
    k.box((s * half) / 2, eaves + rise / 2 - 0.17, 0.08, run - 0.4, 0.09, 0.14, greyed, 0, 0, -s * pitch)
  }
}

function anta(k: Kit, [l, r]: Vec2, [back, front]: Vec2) {
  block(k, [l, r], [back, front], [floor, capital], ketton)
  block(k, [l - 0.06, r + 0.06], [back, front + 0.06], [floor, floor + 0.3], greyed)
  block(k, [l - 0.05, r + 0.05], [back, front + 0.05], [capital - 0.42, capital - 0.32], greyed)
  block(k, [l - 0.09, r + 0.09], [back, front + 0.09], [capital - 0.2, capital], ketton)
}

function portico(k: Kit, width: number) {
  const mid = width / 2
  block(k, [0, width], [porch, 0], [foot, floor], greyed)
  for (const [out, top] of [
    [0.3, 0.3],
    [0.6, 0.15],
  ])
    block(k, [-out, width + out], [porch, out], [foot, top], ketton)
  for (const x of [-6.35, -3.81, -1.27, 1.27, 3.81, 6.35])
    ionic(k, mid + x, -0.62, [floor, capital], [0.48, 0.4])
  entablature(k, [0.35, width - 0.35], [-1.08, -0.16])
  for (const [l, r] of [
    [0.35, 1.25],
    [width - 1.25, width - 0.35],
  ])
    entablature(k, [l, r], [porch, -1.08])
  sheet(
    k,
    [
      [0.35, 7.7, porch],
      [width - 0.35, 7.7, porch],
      [width - 0.35, 7.7, -1],
      [0.35, 7.7, -1],
    ],
    greyed
  )
  block(k, [-over, width + over], [porch, over - 0.16], [8.72, 8.96], ketton)
  k.at(mid, 0, -0.16, 0, () => pediment(k, mid))

  // Tall glazed doorway in the middle, and an oak door below a small window on either side
  for (const [l, r] of [
    [0.35, 1.2],
    [width - 1.2, width - 0.35],
  ] as Vec2[])
    anta(k, [l, r], [porch, -2])
  const centre: Hole = { x: mid, w: 2, sill: floor, head: 4.9, depth: 0.25 },
    doors = [mid - 4.4, mid + 4.4].map((x): Hole => ({ x, w: 1.2, sill: floor, head: 3.3, depth: 0.2 })),
    lights = doors.map(({ x }): Hole => ({ x, w: 1.05, sill: 4.95, head: 6.6 })),
    holes = [centre, ...doors, ...lights]
  k.at(0, 0, porch, 0, () =>
    wall(k, [0.3, 0], [width - 0.3, 0], [floor, 7.7], sheltered, holes, (w) => {
      k.at(-0.3, 0, 0, 0, () => {
        lightSash(k, { ...centre, sill: 2.95 }, { across: 5, up: 4, rail: false })
        k.box(mid, 2.9, -0.2, 2, 0.12, 0.14, '#efece4')
        for (const s of [-1, 1]) {
          k.box(mid + s * 0.5, (floor + 2.84) / 2, -0.21, 0.96, 2.84 - floor, 0.06, 'matte:#4b3a2c')
          k.box(mid + s * 0.5, (floor + 2.84) / 2, -0.17, 0.7, 2.1, 0.02, 'glass:#354153')
        }
        eared(k, centre, floor, 0.24)
        for (const o of doors) {
          oakDoors(k, o, 'matte:#6f4e34')
          eared(k, o, floor)
        }
        for (const o of lights) {
          georgian(k, o)
          ledge(k, o)
        }
      })
      patches(
        k,
        w,
        [0.9, 7.4],
        holes.map((o) => ({ ...o, x: o.x - 0.3 })),
        14,
        61
      )
    })
  )
  // The same wall above the ceiling, between the beams
  wall(k, [0.35, porch], [width - 0.35, porch], [7.65, 8.75], ketton)
}

/** Ashlar with tall windows of the hall, a plinth and the cornice of the portico carried on. */
function flank(k: Kit, p: Vec2, q: Vec2, at: (w: number) => number[], tall = true) {
  const holes = at(Math.hypot(q[0] - p[0], q[1] - p[1])).map(
    (x): Hole => (tall ? { x, w: 1.5, sill: 2.7, head: 6.9 } : { x, w: 1.1, sill: 1, head: 3.2 })
  )
  wall(k, p, q, [foot, 8.72], ketton, holes, (w) => {
    for (const o of holes) {
      lightSash(k, o, { across: 4, up: tall ? 8 : 4 })
      eared(k, o, o.sill, 0.17)
      ledge(k, o)
    }
    course(k, w, [foot, 0.45], 0.06, stained)
    course(k, w, [8.02, 8.1], 0.08, greyed)
    course(k, w, [8.6, 8.74], 0.14, ketton)
    course(k, w, [8.74, 8.96], over - 0.05, ketton)
    patches(k, w, [0.8, 7.8], holes, Math.round(w), Math.round(p[0] * 7 + p[1] * 3))
  })
}

const model: BuildingDetail = {
  id: 'w134800770',
  name: 'Dining Hall, Downing College',
  view: [453, 452, 435.5, 455.8, 4.8],
  wall: ketton,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    framed(k, site, 5, (ring) => {
      const [p0, p1, p2, p3, p4, , p6, p7] = ring,
        width = p6[0]
      portico(k, width)
      flank(k, [width, porch], p7, () => [])
      flank(k, p7, p0, (w) => [w * 0.2, w * 0.5, w * 0.8], false)
      flank(k, p0, p1, (w) => [w * 0.28, w * 0.74])
      flank(k, p1, p2, () => [])
      flank(k, p2, p3, (w) => [w * 0.18, w * 0.5, w * 0.82])
      flank(k, p3, p4, () => [])
      flank(k, p4, [0, porch], (w) => [w * 0.5])
      // Lead over the projection, then the long slates of the hall
      sheet(k, [p1, p2, p3, p4].map(([x, z]): P3 => [x, 8.97, z]).reverse(), lead)
      gabled(k, [-over, width + over], [p7[1] - 0.2, over - 0.2], [eaves, eaves + rise], slate, false)
      const [l, r] = [p0, p7]
      sheet(
        k,
        [
          [r[0], 8.95, r[1]],
          [l[0], 8.95, l[1]],
          [(l[0] + r[0]) / 2, eaves + rise - 0.06, (l[1] + r[1]) / 2],
        ],
        ketton
      )
    })
    return true
  },
}
export default model
