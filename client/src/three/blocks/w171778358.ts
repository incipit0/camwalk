import type { Vec2 } from '../../geo'
import { coat, flat, panel, sheet, type Coat, type Point } from '../regional/homeFinish'
import type { Hole } from '../regional/homeFronts'
import type { Plane } from '../regional/homePlan'
import { alongEdge } from '../regional/homeRoof'
import {
  archHead,
  barge,
  bay,
  crest,
  door,
  eaves,
  house,
  opening,
  roof,
  stack,
  wall,
  window,
  type House,
  type Light,
} from '../regional/perneHouses'
import { terraceGardens } from '../regional/perneGardens'
import type { BuildingDetail } from './types'

// Terrace of seven opposite the end of the walk, on the corner with Mowbray
// Road. Red brick to the road, gault to the sides and back. The east house
// turns its boarded gable to the road and has its door in the side wall.
// https://www.geograph.org.uk/photo/7694202 (23 January 2024, the front)
// https://www.geograph.org.uk/photo/7371899 (31 December 2022, east side)
// https://www.geograph.org.uk/photo/7781379 (25 May 2024, gable)
// https://www.geograph.org.uk/photo/3813523 (11 January 2014, east side)
// https://www.geograph.org.uk/photo/4942411 (19 February 2016, west end)
// The ridge, both rear dormers and the four rear wings are read from the 2022
// survey. Seven equal houses fit the window spacing in the photographs. Doors
// behind the hedges and the windows at the back are estimates.
const wide = 34.13 / 7,
  deep = 8.7
const high = 8.25,
  ridge = 4.15,
  pitch = 0.65
const front: Plane = [0, pitch, high - pitch * ridge],
  back: Plane = [0, -pitch, high + pitch * ridge]
// The gable of the east house is as high as the terrace and much steeper.
const mid = wide / 2,
  steep = 1.067,
  hip = 9.9
const gable: Plane[] = [
  [steep, 0, high - steep * mid],
  [-steep, 0, high + steep * mid],
  [0, -0.75, high + 0.75 * hip],
]
const main = [front, back]
const slates = 'slate:#7e776b',
  red = coat('brick:#9a6b57'),
  gault = coat('gault:#bfac82'),
  render = coat('render:#b8a880'),
  white = '#efeee9',
  lead = '#26282a'
const aprons = ['#8f6f5b', '#9a6250', '#966b54', '#94644b', '#9a6351', '#976050', '#96594c']
const stacks = 'gault:#a8946a'

function windowBay(h: House, home: number, from: number) {
  const { k } = h
  const w = 2.92,
    out = home ? 0.26 : 0.4
  const [x0, x1] = [from, from + w]
  bay(
    k,
    [
      [x0, 0],
      [x0, out],
      [x1, out],
      [x1, 0],
    ],
    [
      [0.66, 2.27],
      [3.47, 5.08],
    ],
    {
      base: h.foot([x0, 0], [x1, 0]),
      top: 5.36,
      lower: red,
      apron: coat('brick:' + aprons[home]),
      head: flat(white),
      frame: white,
      sill: '#dedbd0',
      lights: 4,
      glazing: 'top',
    }
  )
}

function streetFront(h: House) {
  const { k } = h
  const holes: Hole[] = []
  // Halls lie together in pairs from the second house on, and so do the rooms.
  const doors: number[] = []
  for (let i = 1; i < 7; i++) doors.push(i % 2 ? wide * (i + 1) - 0.66 : wide * i + 0.66)
  const crown = 2.4,
    clear = 0.9
  for (const x of doors) holes.push({ kind: 'arch', x, w: clear, low: 0.06, top: crown, deep: 0.36, lights: 0 })
  const base = h.foot([0, 0], [7 * wide, 0])
  // Behind the boarded gable the wall stops at its soffit.
  wall(h, [0, 0], [wide, 0], [[0, 0, 5.62]], red, [], base)
  k.at(wide, 0, 0, 0, () =>
    wall(
      { ...h, k },
      [0, 0],
      [6 * wide, 0],
      [front],
      red,
      holes.map((o) => ({ ...o, x: o.x - wide })),
      base
    )
  )
  doors.forEach((x, i) => {
    archHead(k, x, clear, crown, red, '#d3bd8d', 0.17)
    for (const s of [-1, 1]) k.box(x + s * (clear / 2 + 0.085), 0.98, 0.012, 0.17, 1.94, 0.04, '#d3bd8d')
    door(k, x, 0.06, clear, crown - 0.06, -0.35, {
      paint: ['#2c3b34', '#e6e4dc', '#5b2a2a', '#e8e6df', '#33465a', '#e6e4dc'][i],
      frame: white,
      glass: [1.05, 1.75],
      light: 0.36,
    })
    k.box(x, -0.01, 0.12, clear + 0.3, 0.14, 0.4, '#a9a397')
  })
  windowBay(h, 0, mid - 1.46)
  for (let i = 1; i < 7; i++) windowBay(h, i, i % 2 ? wide * i + 0.46 : wide * (i + 1) - 0.46 - 2.92)
  for (const x of [wide, 3 * wide, 5 * wide]) k.rod(x, 0.1, 0.07, x, 5.28, 0.07, 0.045, lead, 6)
  eaves(k, [wide + 0.1, -0.42], [7 * wide + 0.06, -0.42], 5.28, 0.42, white, lead)
}

function eastGable(h: House) {
  const { k } = h
  const reach = 0.56,
    foot = 5.56
  const [x0, x1] = [-0.1, wide + 0.1]
  const top = (x: number) => high - steep * Math.abs(x - mid) - 0.03
  // Painted weatherboards, each a little darker under the board above.
  k.at(0, 0, reach, 0, () => {
    const rows = 13,
      course = (top(mid) - foot) / rows
    for (let i = 0; i < rows; i++) {
      const y = foot + i * course,
        a = mid - (high - 0.03 - y) / steep,
        b = 2 * mid - a
      const c = Math.min(mid, a + course / steep),
        d = 2 * mid - c
      k.tri([a, y, 0], [b, y, 0], [d, y + course, 0], '#e9e8e4')
      k.tri([a, y, 0], [d, y + course, 0], [c, y + course, 0], '#e9e8e4')
      sheet(k, a + 0.04, b - 0.04, y, y + 0.022, 0.006, '#a5a49f')
    }
    k.box(mid, foot - 0.09, 0.01, x1 - x0 + 0.1, 0.2, 0.1, white)
  })
  k.box(mid, foot - 0.17, reach / 2, x1 - x0, 0.05, reach, '#d9d8d2')
  barge(k, [-0.3, -reach - 0.08], [wide + 0.1, -reach - 0.08], gable, 0.24, white)
  for (const x of [0.06, wide - 0.06])
    for (const [y, z, l, turn] of [
      [5.02, 0.09, 0.6, 0.12],
      [5.18, 0.25, 0.5, 0.75],
      [5.33, 0.43, 0.3, 1.25],
    ])
      k.box(x, y, z, 0.09, l, 0.09, white, turn)
}

function eastSide(h: House) {
  const { k, ring } = h
  const p = ring[ring.length - 1],
    q: Vec2 = [0, 0]
  const long = Math.hypot(p[0], p[1])
  // Distances along this wall run from the back to the street.
  const at = (v: number) => long - v
  const lights: Light[] = [10.35, 7.7].map((v) => ({
    x: at(v),
    low: 3.5,
    w: 0.86,
    h: 1.6,
    lights: 1,
    glazing: 'top',
    frame: white,
    sill: '#cfc4a4',
  }))
  lights.push({ x: at(12.3), low: 1.15, w: 0.62, h: 1.05, lights: 1, glazing: 'plain', frame: white })
  const entry: Hole = { kind: 'door', x: at(5.8), w: 1, low: 0.05, top: 2.25, deep: 0.12, lights: 0 }
  wall(h, p, q, gable, gault, [...lights.map(opening), entry])
  alongEdge(k, p, q, () => {
    for (const o of lights) {
      window(k, o)
      panel(k, o.x - 0.53, o.x + 0.53, o.low + o.h, o.low + o.h + 0.22, 0.012, coat('gault:#a8946a'), o.x)
    }
    door(k, entry.x, 0.05, 1, 2.2, -0.12, { paint: '#3d5a48', frame: white, glass: [1.1, 1.8] })
    // Red bricks are toothed into the gault at the street corner.
    for (let i = 0; i < 18; i++)
      panel(k, long - (i % 2 ? 0.34 : 0.22), long, i * 0.3 - 0.1, i * 0.3 + 0.2, 0.008, red, 0.1)
    k.at(entry.x, 0, 0, 0, () => {
      const half = 1.02,
        out = 1.1,
        y = 2.3,
        up = 0.95
      for (const s of [-1, 1]) {
        const plane: Plane = [(-s * up) / half, 0, y + up]
        roof(
          k,
          [plane],
          s < 0
            ? [
                [-half, -out],
                [0, -out],
                [0, 0],
                [-half, 0],
              ]
            : [
                [0, -out],
                [half, -out],
                [half, 0],
                [0, 0],
              ],
          slates,
          y
        )
        k.box(s * (half - 0.14), 1.12, out - 0.12, 0.09, 2.3, 0.09, white)
        k.box(
          (s * half) / 2,
          y + up / 2 - 0.08,
          out + 0.02,
          Math.hypot(half, up),
          0.17,
          0.05,
          white,
          0,
          0,
          -s * Math.atan(up / half)
        )
        for (const x of [0.3, 0.6, 0.9]) k.box(s * (half - 0.14), 0.95, out - 0.12 - x, 0.04, 1.8, 0.03, white)
      }
      k.tri([-0.86, y, out - 0.06], [0.86, y, out - 0.06], [0, y + 0.8, out - 0.06], '#e4e3dd')
      crest(k, [0, y + up, -out], [0, y + up, 0], '#8f4e3a', 0.06)
    })
  })
  eaves(k, [-0.28, 13.8], [-0.28, -0.6], high - steep * (mid + 0.28), 0.28, white, lead)
}

function westEnd(h: House) {
  const { k } = h
  wall(h, [7 * wide, 0], h.ring[2], main, render)
  alongEdge(k, [7 * wide, 0], h.ring[2], () => {
    // The brick front returns by one stretcher.
    panel(k, 0, 0.2, -0.1, 5.5, 0.006, red)
  })
  barge(k, [7 * wide + 0.04, -0.42], [7 * wide + 0.04, 9], main, 0.1, '#77756f')
}

type Wing = { from: number; to: number; planes: Plane[] }
function rear(h: House) {
  const { k, ring } = h
  const tops = 7.3
  const wings: Wing[] = [
    [7.24, 14.04],
    [16.29, 23.22],
    [24.99, 32.84],
  ].map(([from, to]) => {
    const c = (from + to) / 2
    return {
      from,
      to,
      planes: [
        [0.62, 0, tops - 0.62 * c],
        [-0.62, 0, tops + 0.62 * c],
        [0, -0.7, tops + 0.7 * 11.2],
      ],
    }
  })
  for (const { from, to, planes } of wings) {
    const c = (from + to) / 2,
      end = 13.45 + 0.22
    roof(
      k,
      planes,
      [
        [from - 0.2, 5.4],
        [to + 0.2, 5.4],
        [to + 0.2, end],
        [from - 0.2, end],
      ],
      slates,
      4.8
    )
    crest(k, [c, tops, 5.6], [c, tops, 11.2], '#6d5148', 0.09)
    const edge = tops - 0.7 * (end - 11.2)
    for (const s of [-1, 1]) {
      const x = c + (s * (tops - edge)) / 0.62
      crest(k, [c, tops, 11.2], [x, edge, end], '#6d5148', 0.07)
    }
    eaves(k, [to, end], [from, end], edge, 0.2, white, lead)
  }
  // The outline from the west end round the yards to the south-east corner.
  for (let i = 2; i < ring.length - 1; i++) {
    const p = ring[i],
      q = ring[i + 1]
    const x = (p[0] + q[0]) / 2,
      v = (p[1] + q[1]) / 2
    const w = Math.hypot(p[0] - q[0], p[1] - q[1])
    const wing = wings.find((r) => x > r.from - 0.4 && x < r.to + 0.4)
    const planes = v < 9.3 ? [back] : wing ? wing.planes : gable
    const lights: Light[] = []
    if (v > 12 && w > 5)
      for (const s of [0.24, 0.76])
        for (const [low, high] of [
          [0.95, 1.35],
          [3.35, 1.3],
        ])
          lights.push({ x: w * s, low, w: 1.15, h: high, lights: 2, glazing: 'plain', frame: white })
    wall(h, p, q, planes, gault, lights.map(opening))
    alongEdge(k, p, q, () => lights.forEach((o) => window(k, o)))
  }
  // Two attics were extended to the back. The survey shows both flat roofs.
  for (const [from, to, end] of [
    [6.75, 10.15, 7.5],
    [14.95, 18.85, 7.7],
  ]) {
    k.box((from + to) / 2, 6.8, -(ridge + 0.1 + end) / 2, to - from, 2.4, end - ridge - 0.1, '#6c6660')
    k.box(
      (from + to) / 2,
      8.06,
      -(ridge + 0.1 + end + 0.2) / 2,
      to - from + 0.2,
      0.14,
      end - ridge + 0.1,
      '#55585a'
    )
    for (const s of [0.28, 0.72]) {
      const x = from + s * (to - from)
      k.box(x, 7.15, -end - 0.02, 1.2, 1.05, 0.07, white)
      k.box(x, 7.15, -end - 0.04, 1.04, 0.9, 0.07, 'glass:#354153')
    }
  }
}

function skylight(h: House, x: number, v: number) {
  const { k } = h
  const lean = Math.atan(pitch) - Math.PI / 2
  k.at(x, front[1] * v + front[2], -v, 0, () => {
    k.box(0, 0.03, 0, 0.9, 1.2, 0.1, '#a7a39a', lean)
    k.box(0, 0.045, 0, 0.72, 1, 0.1, 'glass:#6f7f85', lean)
  })
}

function roofs(h: House) {
  const { k } = h
  const end = 7 * wide + 0.07
  // Both slopes run in under the east gable as far as its ridge.
  roof(
    k,
    [front],
    [
      [wide + 0.1, -0.42],
      [end, -0.42],
      [end, ridge],
      [mid - 0.1, ridge],
      [4.7, 0.3],
    ],
    slates,
    5
  )
  roof(
    k,
    [back],
    [
      [mid - 0.1, ridge],
      [end, ridge],
      [end, 9],
      [5.2, 9],
    ],
    slates,
    5
  )
  roof(
    k,
    gable,
    [
      [-0.3, -0.64],
      [wide + 0.1, -0.64],
      [wide + 0.1, 8.2],
      [-0.3, 8.2],
    ],
    slates,
    5
  )
  roof(
    k,
    gable,
    [
      [-0.3, 8.2],
      [6.2, 8.2],
      [6.2, 13.8],
      [-0.3, 13.8],
    ],
    slates,
    5
  )
  const y = high,
    red = '#94503b'
  crest(k, [mid, y, ridge], [end, y, ridge], '#6b4c42')
  crest(k, [mid, y, -0.64], [mid, y, hip], red)
  const low = high - 0.75 * (13.8 - hip)
  for (const s of [-1, 1]) {
    const x = mid + (s * (high - low)) / steep
    const p: Point = [x, low, 13.8]
    crest(k, [mid, y, hip], p, red, 0.08)
  }
  for (const [x, v] of [
    [6.9, 2.4],
    [15.9, 2.2],
    [18.1, 2.2],
  ])
    skylight(h, x, v)
  // Paired rooms share a stack on every second party wall.
  stack(k, [wide, ridge], [0.92, 1.4], [6.4, 9.5], stacks, { rows: 2, each: 4 })
  stack(k, [3 * wide, ridge], [0.92, 1.4], [6.8, 9.5], stacks, { rows: 2, each: 4 })
  stack(k, [5 * wide, ridge], [0.92, 1.4], [6.8, 9.5], stacks, { rows: 2, each: 4 })
  stack(k, [7 * wide - 0.35, ridge], [0.64, 1.45], [6.8, 9.6], stacks, { rows: 1, each: 4, tall: 1 })
  stack(k, [mid, 9.35], [0.64, 0.95], [7, 9.45], stacks, { rows: 1, each: 2 })
}

const model: BuildingDetail = {
  id: 'w171778358',
  name: 'Edwardian terrace, Cherry Hinton Road',
  view: [2369, 1896.6, 2363.3, 1921.4, 3.6],
  mass: (k, b) => {
    house(k, b, 13, 14, (h) => {
      streetFront(h)
      eastGable(h)
      eastSide(h)
      westEnd(h)
      rear(h)
      roofs(h)
      if (k.scope === 'district') terraceGardens(k)
    })
    return true
  },
}

export default model
