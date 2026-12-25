import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import {
  boxDormer,
  brick,
  brickwork,
  capping,
  clump,
  flank,
  joint,
  metal,
  pane,
  roof,
  stone,
  storeyWall,
  zinc,
  type Pane,
  type Volume,
} from '../regional/camFoundry'
import { alongEdge } from '../regional/homeRoof'
import { bar, block, framed, onPlot, opening, plain, wall, type Plot } from '../regional/millRoadWork'
import { apron, frontage } from '../regional/tenisonMasonry'
import type { Kit } from '../kit'
import { rigid, terrain } from '../kit'
import type { BuildingDetail } from './types'

// The Cam Foundry, block A, student housing east of the mosque. Four joined
// volumes step up from the west. Their slate roofs end in brick points with a
// sunk metal panel between them. The name of the block stands on the entrance
// canopy in white letters.
// John Sutton, 21 September 2018, https://www.geograph.org.uk/photo/5914320
// John Sutton, 5 June 2018, https://www.geograph.org.uk/photo/5797608
// N Chadwick, 3 October 2020, https://www.geograph.org.uk/photo/6923012
// Entrance, 31 August 2021, https://capturingcambridge.org/mill-road-area/mill-road/the-cam-foundry/
// Planning report 14/1496/FUL, March 2015.
// https://democracy.cambridge.gov.uk/documents/s28148/141496FUL%20-%20Report.pdf
// Windows were scaled along each wall from the 2018 view. Roof heights follow
// the 2022 surface.
const west: Volume = { u0: -17.36, u1: -11, front: 1.17, rear: 10.56, eaves: 5.45, peak: [5.87, 5.87, 7.9] }
const mid: Volume = {
  u0: -11,
  u1: 0,
  front: 0.87,
  rear: 17.3,
  eaves: 6.5,
  peak: [6.95, 11.25, 10.25],
  well: 9.85,
}
// Dormers of the tall volume, two alone and three over the entrance.
const high = [1.66, 13.6],
  trio = [5.52, 7.7, 9.88]
const dormers = [
  ...high.map((u) => ({ u, w: 1.32, top: 8.8 })),
  ...trio.map((u) => ({ u, w: 1.28, top: 8.84 })),
].sort((a, b) => a.u - b.u)
const tall: Volume = {
  breaks: dormers.map(({ u, w }): Vec2 => [u - w / 2, u + w / 2]),
  u0: 0,
  u1: 15.43,
  front: 0,
  rear: 17.37,
  eaves: 7.9,
  peak: [6.2, 11.1, 11.45],
  well: 11.05,
}
const east: Volume = { u0: 15.43, u1: 20.6, front: 0.4, rear: 9.11, eaves: 6.2, peak: [4.75, 4.75, 8.75] }

const single = (x: number, w: number, low: number, top: number, seed?: number): Pane => ({
  x,
  w,
  low,
  top,
  seed,
})
const lights = (x: number, w: number, low: number, top: number, n: number[]): Pane => ({
  x,
  w,
  low,
  top,
  lights: n,
})

const canopy = { from: 5.4, to: 9.22, y: 3.12 }
const entrance = { from: 4.95, to: 10.45, top: 2.66 }

/** Frosted screen with a sliding pair in the middle. */
function doors(k: Kit, floor: number) {
  const { from, to, top } = entrance
  const parts: [w: number, solid: boolean][] = [
    [1.04, true],
    [0.78, false],
    [1.5, false],
    [0.9, false],
    [1.28, true],
  ]
  const frost = 'glass:#a3adb0'
  k.box((from + to) / 2, (floor + top) / 2, -0.24, to - from, top - floor, 0.03, frost)
  k.box((from + to) / 2, top - 0.09, -0.16, to - from, 0.18, 0.16, metal)
  k.box((from + to) / 2, floor + 0.03, -0.16, to - from, 0.07, 0.16, metal)
  let x = from
  parts.forEach(([w, low], i) => {
    const mid = x + w / 2
    if (i) k.box(x, (floor + top) / 2, -0.16, 0.1, top - floor, 0.16, metal)
    if (low) {
      k.box(mid, floor + 0.09, -0.08, w, 0.18, 0.14, 'stock:#e6dccb')
      k.box(mid, floor + 0.76, -0.16, w, 0.12, 0.13, metal)
      k.box(mid, floor + 0.21, -0.16, w, 0.09, 0.14, metal)
    } else {
      // Faint etched lines of the old works, without their lettering.
      for (const y of [0.55, 0.62, 1.05, 1.32, 1.7])
        k.box(mid, floor + y, -0.223, w * 0.7, 0.008, 0.004, '#c6cfd0')
      for (let j = -2; j <= 2; j++)
        k.box(mid + j * w * 0.14, floor + 1.18, -0.223, 0.008, 0.28, 0.004, '#c6cfd0')
    }
    x += w
  })
  for (const s of [-1, 1])
    k.box(from + 2.57 + s * 0.05, (floor + top) / 2, -0.15, 0.07, top - floor - 0.1, 0.1, metal)
  for (const s of [-1, 1])
    k.box(from + 2.57 + s * 0.69, (floor + top) / 2, -0.15, 0.07, top - floor - 0.1, 0.1, metal)
  k.box(from + 2.6, top - 0.05, 0.02, 0.4, 0.07, 0.12, '#dedfdd')
  for (const x of [from, to]) k.box(x, (floor + top) / 2, -0.12, 0.06, top - floor, 0.25, stone)
  k.box((from + to) / 2, top + 0.01, -0.12, to - from, 0.05, 0.25, stone)
}

function letters(k: Kit) {
  const { from, to, y } = canopy
  const mid = (from + to) / 2
  // Shallow steel tray on tapering brackets.
  k.box(mid, y + 0.03, 0.55, to - from, 0.045, 1.1, 'metal:#7f8486')
  k.box(mid, y, 1.08, to - from, 0.12, 0.05, 'metal:#9da1a3')
  for (const x of [from, to]) k.box(x, y, 0.55, 0.04, 0.12, 1.1, 'metal:#9da1a3')
  for (let i = 0; i < 4; i++) {
    const x = from + 0.3 + (i * (to - from - 0.6)) / 3
    for (const [z, h] of [
      [0.15, 0.24],
      [0.4, 0.2],
      [0.65, 0.15],
      [0.9, 0.1],
    ])
      k.box(x, y - h / 2, z, 0.07, h, 0.27, 'metal:#8b9092')
  }
  // Block letters on two dark rails.
  const [l, r] = [from + 0.02, from + 3.42]
  for (const x of [l + 0.06, r + 0.03]) k.box(x, y + 0.34, 0.98, 0.04, 0.6, 0.03, '#303335')
  for (const h of [0.3, 0.5]) k.box((l + r) / 2, y + h, 0.98, r - l, 0.03, 0.02, '#303335')
  const style = {
    font: 'Arial,sans-serif',
    weight: 800,
    height: 0.86,
    border: false,
    pixelsPerMetre: 260,
  }
  for (const [z, tint] of [
    [1.0, '#8f9294'],
    [1.02, '#a9acac'],
    [1.04, '#c6c8c6'],
    [1.06, '#f4f4ef'],
  ] as const)
    k.sign((l + r) / 2, y + 0.4, z, r - l, 0.5, 'The Cam Foundry', 'transparent', tint, 0, style)
}

function fronts(plot: Plot) {
  const { k } = plot
  storeyWall(plot, [west.u0, west.front], [west.u1, west.front], west.eaves, [
    single(2.48, 1.12, 3.62, 5.22),
    single(4.9, 1.08, 3.62, 5.22),
    lights(3.7, 3.5, 0.78, 2.62, [1, 1.1, 1]),
  ])
  storeyWall(
    plot,
    [mid.u0, mid.front],
    [mid.u1, mid.front],
    mid.eaves,
    [1.82, 4.06, 7.42, 9.6].flatMap((x, i) => [
      single(x, 1.02, 0.75, 2.5, i),
      single(x, 1.02, 3.6, 5.2, i + 3),
    ]),
    () => joint(k, 5.53, 0.2, 6.4)
  )
  const floor = plot.floor(7.7, -0.3)
  alongEdge(k, [tall.u0, 0], [tall.u1, 0], (w) => {
    const holes: Pane[] = [
      ...high.flatMap((x, i): Pane[] => [
        { ...single(x, 1.2, 0.85, 2.68, i), bars: [0.45] },
        { ...single(x, 1.2, 3.6, 5.75, i + 2), bars: [0.45] },
        single(x, 1.2, 6.78, 8.68, i + 1),
      ]),
      ...trio.map(
        (x, i): Pane => ({
          x,
          w: 1.14,
          low: 3.63,
          top: 8.72,
          bars: [0.45],
          solid: [{ from: 2.13, to: 2.97, tint: '#65696c' }],
          seed: i,
        })
      ),
    ]
    const door = {
      x: (entrance.from + entrance.to) / 2,
      w: entrance.to - entrance.from,
      low: -9,
      top: entrance.top,
    }
    brickwork(k, w, plot.foot([0, 0], [w, 0]), tall.eaves, [...holes, door])
    for (const each of holes) pane(k, each)
    doors(k, floor)
    letters(k)
    for (const x of [3.4, 11.98]) joint(k, x, 0.2, 7.8)
    // Keypad and bell beside the doors.
    k.box(3.95, 1.4, 0.03, 0.14, 0.32, 0.06, '#2b2d2f')
    k.box(11.1, 1.45, 0.02, 0.2, 0.26, 0.04, '#d7d8d5')
  })
  storeyWall(plot, [east.u0, east.front], [east.u1, east.front], east.eaves, [
    single(1.32, 1.05, 3.6, 5.3, 1),
    single(3.82, 1.05, 3.6, 5.3, 4),
    lights(2.57, 3.55, 0.8, 2.62, [1, 1.1, 1]),
  ])
}

function rears(plot: Plot) {
  // Garden side, not visible in the views. Regular windows are an estimate.
  const rows = (xs: number[], floors: [number, number][]) =>
    xs.flatMap((x, i) => floors.map(([a, b], j) => single(x, 1.1, a, b, i + j)))
  const two: [number, number][] = [
      [0.8, 2.5],
      [3.6, 5.2],
    ],
    three: [number, number][] = [...two, [6.0, 7.5]]
  storeyWall(plot, [mid.u1, mid.rear], [mid.u0, mid.rear], mid.eaves, rows([1.7, 4.2, 6.9, 9.4], two))
  storeyWall(
    plot,
    [tall.u1, tall.rear],
    [tall.u0, tall.rear],
    tall.eaves,
    rows([1.6, 4.7, 7.7, 10.7, 13.8], three)
  )
  storeyWall(plot, [west.u1, west.rear], [west.u0, west.rear], west.eaves, rows([1.7, 4.7], two))
  storeyWall(plot, [east.u1, east.rear], [east.u0, east.rear], east.eaves, rows([2.6], two))
}

/** Glazed west end facing the car park. */
function westEnd(plot: Plot) {
  const { k } = plot
  const { u0, front, rear, eaves, peak } = west
  const p: Vec2 = [u0, rear],
    q: Vec2 = [u0, front]
  const w = rear - front
  // Distances were read from the front corner, so turn them round.
  const at = (s: number) => w - s
  const floor = Math.max(0, plot.floor(u0 - 0.3, 5))
  const door = opening(at(1.33), 1.02, floor, 2.7, 0.12),
    glass = opening(at(4.76), 3.4, floor, 2.72, 0.14),
    side = opening(at(8.2), 0.92, floor, 2.7, 0.12)
  wall(plot, {
    p,
    q,
    tops: [
      [0, eaves],
      [rear - peak[0], peak[2]],
      [w, eaves],
    ],
    paint: brick,
    holes: [door, glass, side],
    dress: () => {
      framed(k, glass, {
        paint: metal,
        lights: [1, 1, 1],
        bar: 0.08,
        lining: stone,
        seed: 1,
        glass: 'glass:#5f6b72',
      })
      for (const o of [door, side])
        framed(k, o, {
          paint: metal,
          bar: 0.08,
          lining: stone,
          solid: [{ from: 0, to: 2.6 - floor, tint: '#6c7073' }],
        })
      k.box(door.x + 0.32, floor + 1.05, -0.05, 0.04, 0.2, 0.05, 'metal:#b9bbbb')
      // Lamp over the glazing.
      k.box(at(6.2), 3.4, 0.16, 0.3, 0.07, 0.22, '#3a3d3f', -0.4)
      k.box(at(6.2), 3.36, 0.05, 0.08, 0.08, 0.12, '#3a3d3f')
    },
  })
  bar(k, [[u0 - 0.03, front - 0.04], eaves], [[u0 - 0.03, peak[0]], peak[2]], 0.18, 0.3, capping, 0)
  bar(k, [[u0 - 0.03, peak[0]], peak[2]], [[u0 - 0.03, rear + 0.04], eaves], 0.18, 0.3, capping, 0)
}

const millRoad = region.roads.find((f) => f.id === 'w143755556')!

/** Paving, planting and hoops between the building and the pavement. */
function forecourt(k: Kit, plot: Plot, site: Parameters<typeof frontage>[0]) {
  if (k.scope === 'building') return
  const { w, reach } = frontage(site, 3, millRoad, 2.95 + 1.55)
  const far = (u: number) => reach(u)
  k.at(w / 2, 0, 0, 0, () => {
    apron(k, -w / 2, w / 2, -0.05, far, 'pavement:#c9c6bf')
    apron(k, -w / 2 - 17.3, -w / 2, -0.8, far, 'pavement:#c9c6bf')
  })
  terrain(k, () => {
    // Low planting along the two western volumes.
    const random = rng(41)
    for (let i = 0; i < 46; i++) {
      const u = -16.6 + i * 0.355
      const v = (u < -11 ? west.front : mid.front) - 0.5
      rigid(k, k.ground(u, -v), () => {
        k.box(u, 0, -v, 0.37, 0.1, 0.86, '#4d4336')
        for (const s of [-0.2, 0.18]) clump(k, random, u, 0.03, -v + s, 0.24 + random(0.16))
      })
    }
    const hoop = (u: number, v: number) =>
      rigid(k, k.ground(u, -v), () => {
        for (const s of [-1, 1]) k.cyl(u + s * 0.3, 0.38, -v, 0.025, 0.025, 0.76, 'metal:#5c6062', 8)
        k.rod(u - 0.3, 0.76, -v, u + 0.3, 0.76, -v, 0.025, 'metal:#5c6062', 8)
      })
    for (const u of [0.9, 1.9, 2.9, 3.9]) hoop(u, -1.05)
    for (const u of [12.6, 13.6, 14.6]) hoop(u, -1.05)
    // Bollards at the corner of the car park entrance.
    for (const [u, v] of [
      [-18.1, 1.0],
      [-18.1, 2.3],
    ] as Vec2[])
      rigid(k, k.ground(u, -v), () => k.cyl(u, 0.5, -v, 0.07, 0.07, 1.05, '#6e7375', 10))
  })
}

const model: BuildingDetail = {
  id: 'w651715770',
  name: 'The Cam Foundry',
  aliases: ['Cam Foundry'],
  view: [2425.5, 829.5, 2430.2, 814.9, 4.4],
  wall: 'stock:#e0d6c6',
  roof: 'slate:#595c5f',
  eaves: 7.9,
  mass(k, site) {
    const [, , , a, b] = site.points
    onPlot(k, site, a, b, (plot) => {
      fronts(plot)
      rears(plot)
      westEnd(plot)
      for (const v of [west, east]) roof(plot, v)
      const rise = roof(plot, mid),
        steep = roof(plot, tall)
      flank(plot, mid, false)
      flank(plot, tall, false)
      flank(plot, tall, true)
      flank(plot, mid, true, 6)
      // Plain east gable with a door and a small window near the back.
      const { u1, front, rear, eaves, peak } = east
      const step = Math.max(0, plot.floor(u1 + 0.3, 7))
      const gate = opening(6.7, 1, step, 2.3, 0.12),
        small = opening(7.9, 0.6, 1.2, 2.2, 0.12)
      wall(plot, {
        p: [u1, front],
        q: [u1, rear],
        tops: [
          [0, eaves],
          [peak[0] - front, peak[2]],
          [rear - front, eaves],
        ],
        paint: brick,
        holes: [gate, small],
        dress: () => {
          framed(k, gate, {
            paint: metal,
            lining: stone,
            solid: [{ from: 0, to: 2.2 - step, tint: '#6c7073' }],
          })
          framed(k, small, { paint: metal, lining: stone })
        },
      })
      bar(k, [[u1 + 0.03, front - 0.03], eaves], [[u1 + 0.03, peak[0]], peak[2]], 0.16, 0.22, capping)
      bar(k, [[u1 + 0.03, peak[0]], peak[2]], [[u1 + 0.03, rear + 0.03], eaves], 0.16, 0.22, capping)
      for (const d of dormers) boxDormer(plot, steep, { ...d, v: -0.02, low: 7.9 })
      for (const s of [2.76, 8.3]) {
        const u = mid.u0 + s,
          v = 2.35,
          low = rise[1] * v + rise[2]
        boxDormer(plot, rise, { u, w: 1.4, v, low, top: low + 1.32, sill: low + 0.12 })
      }
      // Raised metal rib over the joint in the middle volume.
      bar(k, [[mid.u0 + 5.53, mid.front], mid.eaves], [[mid.u0 + 5.53, 6.95], 10.25], 0.14, 0.12, capping, 0.07)
      // Plant and vents on the two sunk roofs.
      block(k, [-7.6, -4.2, 8, 10.4], 9.85, 10.5, plain('metal:#8b9092'), zinc)
      block(k, [5, 9.6, 7.4, 9.8], 11.05, 11.6, plain('metal:#8b9092'), zinc)
      forecourt(k, plot, site)
    })
    return true
  },
}
export default model
