import type { Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { conduitSouthHomes } from '../conduitSouthHomes'
import { hedgeEnds } from '../madingleyRoad'
import { parkedCar, streetParking } from '../parking'
import type { Place } from '../placePainters'
import { along, lampColumn, pave, shrub } from '../placeParts'
import { thicket, tuft } from '../ruralParts'
import plan, { carOnGravel, lane, yard } from './plans/conduitSouth'

// Conduit Head Road from Madingley Road to Bradrushe Fields, and the front
// gardens of Nos 14 to 20.
// Lane, verge, set-back path, yellow lines, drive, trees and parked cars,
//   19 March 2018: https://www.geograph.org.uk/photo/5711372. Positions come
//   from the house corners in that view, within about 2 m.
// Gravel court, lawns and leaning-slat fence of No. 14, 18 March 2018:
//   https://www.geograph.org.uk/photo/5756059
// Kerbed corner with double yellow lines, 25 February 2008:
//   https://www.geograph.org.uk/photo/703830
// Widths of the verges and the height of hedges and trees: Environment Agency
//   1 m survey, about December 2019. Beech hedges, oak, ash and sycamore:
//   Conduit Head Road appraisal, January 2024.
// Yard paving, cage and cycle stands: plan in the Architects' Journal, 2025.
// Estimated: the drive of No. 20, the inner garden edges, beds and species.
const tarmac = 'asphalt:#c6c1b7',
  oldTarmac = 'asphalt:#b1ada2',
  // The same red surface as the main road path in madingley.ts.
  redPath = 'asphalt:#b99c8d',
  gravel = 'aggregate:#cbb189',
  lawn = 'grass:#7ea457',
  shade = 'grass:#6f8c4a',
  kerb = 'stone:#b3aea2',
  yellow = 'marking:#c9b061',
  white = 'marking:#d9d7c7'

const half = 2.95,
  back = half + 1.48,
  bank = 4.66
/** Metres from the median of Madingley Road to the crossing of the main road path. */
const first = 20.742
// Side roads and drives keep this road's raised walking strip down. The strip
// itself remains where the map had a pavement, so the verge rises with it.
const level: Record<number, Vec2[]> = {
  [-1]: [
    [-9, 13.2],
    [35, 40.2],
    [130.5, 999],
  ],
  1: [
    [-9, 13.5],
    [130.5, 999],
  ],
}
const rise = (side: number, s: number) =>
  Math.min(1, ...level[side].map(([a, b]) => Math.max(0, a - s, s - b) / 1.5))
const lip = (side: number, s: number) => -0.037 + 0.067 * rise(side, s)
const top = (side: number, s: number) => -0.037 + 0.103 * rise(side, s)

/** Kerbed runs of verge: side, then metres along the whole way. The rest is drives and paths. */
const verges: [side: number, from: number, to: number][] = [
  [1, 13.2, first - 1.3],
  [1, first + 1.7, first + 17.5],
  [1, first + 23, first + 70],
  [1, first + 74.2, first + 80.1],
  [1, first + 84.1, first + 105],
  [1, first + 109.4, 200],
  [-1, 13, first - 2.2],
  [-1, first + 0.8, first + 14.3],
  [-1, first + 19.5, first + 90.7],
  [-1, first + 94.9, 200],
]
/** Tarmac across the verge: side, then the span at the kerb and at the outer edge `r`. */
const crossings: [side: number, kerb: Vec2, out: Vec2, r: number, finish: string][] = [
  [1, [first - 1.4, first + 1.8], [first - 1.2, first + 1.8], 5, redPath],
  [-1, [first - 2.3, first + 0.9], [first - 2.4, first + 0.7], 5, redPath],
  [1, [first + 17.4, first + 23.1], [first + 23.2, first + 28.8], 10.4, oldTarmac],
  [1, [first + 69.9, first + 74.3], [first + 69, first + 73], 10.4, oldTarmac],
]

const ribbon: Place['ribbon'] = (k, f, index, { point, d }) => {
  const from = index ? first : 0,
    to = from + d
  const at = (s: number, r: number, y: number) => point((s - from) / d, r, y)
  function quad(s: number, u: number, l: number, r: number, y: [Vec2, Vec2] | number, finish: string) {
    const [a, b] = typeof y === 'number' ? [[y, y] as Vec2, [y, y] as Vec2] : y
    // Heights run from `s` to `u` at each offset. Keep the face upwards on both sides.
    const [p, q, c, e] = l < r ? [l, r, a, b] : [r, l, b, a]
    const o = at(s, p, c[0]),
      n = at(u, q, e[1])
    k.tri(o, at(s, q, e[0]), n, finish)
    k.tri(o, n, at(u, p, c[1]), finish)
  }
  const span = (a: number, b: number, paint: (s: number, u: number) => void) => {
    const s = Math.max(a, from),
      u = Math.min(b, to)
    if (u - s > 0.02) paint(s, u)
  }
  // The eastbound carriageway crosses the first 12.7 m. Fill below it.
  span(0, 12.9, (s, u) => quad(s, u, -half, half, -0.015, tarmac))
  span(12.7, 200, (s, u) => quad(s, u, -half, half, -0.009, tarmac))
  for (const side of [-1, 1]) {
    span(14.6, 200, (s, u) => {
      quad(s, u, side * half, side * (side > 0 ? 8.7 : 6.4), -0.042, side > 0 ? lawn : shade)
      quad(s, u, side * (half - 0.02), side * (half + 0.12), -0.005, kerb)
    })
    // Double yellow lines run from the corner to the first parked cars.
    span(12.8, first + (side > 0 ? 27.4 : 26.6), (s, u) => {
      for (const inset of [0.31, 0.47]) {
        const r = side * (half - inset)
        quad(s, u, r - 0.03, r + 0.03, -0.002, yellow)
      }
    })
  }
  for (const [side, a, b] of verges)
    span(a, b, (start, end) => {
      const knots = level[side]
        .flat()
        .flatMap((s) => [s - 1.5, s, s + 1.5])
        .filter((s) => s > start && s < end)
      const stops = [start, ...knots.sort((a, b) => a - b), end]
      stops.slice(1).forEach((u, i) => {
        const s = stops[i]
        if (u - s < 0.02) return
        const edge: Vec2 = [Math.max(0.004, lip(side, s)), Math.max(0.004, lip(side, u))],
          crest: Vec2 = [Math.max(-0.02, top(side, s)), Math.max(-0.02, top(side, u))]
        const grass = side > 0 ? lawn : shade,
          r = side * half
        // Wind the kerb face so that it is seen from the road.
        const [v, w, ev, ew] = side > 0 ? [u, s, edge[1], edge[0]] : [s, u, edge[0], edge[1]]
        k.groundWall(at(v, r, -0.05), at(v, r, ev), at(w, r, ew), at(w, r, -0.05), 'stone:#8b867b')
        quad(s, u, r, side * (half + 0.13), [edge, edge], kerb)
        quad(s, u, side * (half + 0.13), side * back, [edge, crest], grass)
        quad(s, u, side * back, side * bank, [crest, [-0.036, -0.036]], grass)
      })
    })
  for (const [side, near, far, out, finish] of crossings) {
    const rows = [half - 0.03, half + 0.03, back - 0.02, bank, out].map((r) => {
      const t = Math.max(0, (r - half) / (out - half))
      return { r, a: near[0] + (far[0] - near[0]) * t, b: near[1] + (far[1] - near[1]) * t }
    })
    const y = (s: number, i: number) =>
      i === 0 ? -0.004 : i > 2 ? -0.018 : Math.max(-0.012, (i === 1 ? lip : top)(side, s) + 0.006)
    rows.slice(1).forEach(({ r, a, b }, i) => {
      const p = rows[i]
      // Both ends of the row stay on this segment, so a joint crosses at one station.
      const cut = (s: number) => Math.min(to, Math.max(from, s))
      if (cut(b) - cut(a) < 0.02 && cut(p.b) - cut(p.a) < 0.02) return
      const c = [
        at(cut(p.a), side * p.r, y(cut(p.a), i)),
        at(cut(p.b), side * p.r, y(cut(p.b), i)),
        at(cut(b), side * r, y(cut(b), i + 1)),
        at(cut(a), side * r, y(cut(a), i + 1)),
      ]
      const [q, w] = side > 0 ? [c[3], c[1]] : [c[1], c[3]]
      k.tri(c[0], q, c[2], finish)
      k.tri(c[0], c[2], w, finish)
    })
  }
  if (index) {
    // The set-back path runs from the main road path to the drive of Nos 24 and 26.
    quad(first + 1.4, first + 105.4, 8.6, 10.2, -0.012, 'asphalt:#a9a59c')
    for (const r of [8.56, 10.24])
      quad(first + 1.9, first + 105, r - 0.04, r + 0.04, -0.008, 'aggregate:#8f8a7c')
    // Trench repairs and iron covers.
    for (const [s, u, l, r] of [
      [12, 19.5, -1.9, -1],
      [33, 34.1, -2.95, 2.95],
      [58, 66.5, 0.9, 1.7],
      [77, 78, -2.95, 0.6],
      [98, 101, -1.6, 0.2],
    ])
      quad(first + s, first + u, l, r, -0.0045, 'asphalt:#a7a39b')
    for (const s of [24.4, 62, 95]) {
      const [x, , z] = at(first + s, half - 0.22, 0)
      k.at(x, 0, z, 1.13, () => k.box(0, -0.004, 0, 0.44, 0.012, 0.34, 'grate:#77797a'))
    }
  } else {
    // Give way to the main road, with the centre line behind it.
    for (const s of [13.2, 13.65])
      for (let r = 0.2; r < 2.1; r += 0.8) quad(s, s + 0.2, r, r + 0.5, -0.002, white)
    quad(14.8, 18.8, -0.05, 0.05, -0.002, white)
  }
  streetParking(k, f.id, index)
}

/** Low fence of leaning slats with gaps, open to the lawn behind. */
function slatFence(k: Kit, line: Vec2[]) {
  const wood = 'matte:#75695a'
  along(k, line, 1.82, (size, i, last) => {
    for (const y of [0.24, 0.66]) k.box(0, y, -0.035, size, 0.08, 0.035, 'matte:#685d50')
    for (let j = 0; j < 10; j++)
      k.box(
        ((j + 0.5) / 10 - 0.5) * size,
        0.45 + ((i + j) % 3) * 0.008,
        0,
        0.085,
        0.92,
        0.022,
        wood,
        0,
        0,
        -0.42
      )
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, 0.42, -0.05, 0.1, 1.12, 0.1, 'matte:#685d50')
  })
}

const at = (points: Vec2[]) => points.map(([s, r]) => lane(s, r))

function gardens(k: Kit) {
  // Open lawns back to the houses. Tall grass is not kept here.
  pave(
    k,
    at([
      [2.4, 10.1],
      [79.8, 10.1],
      [79.8, 21],
      [73.4, 21],
      [73, 32],
      [58, 32],
      [58, 27],
      [49, 27],
      [49, 22],
      [45.5, 31],
      [38, 31],
      [27.6, 31],
      [24.6, 26],
      [12.6, 26],
      [12.6, 23],
      [5.4, 23],
    ]),
    -0.042,
    lawn
  )
}

function* courts(k: Kit) {
  // Gravel from the drive to the garages of Nos 14 and 18 and the door of No. 16.
  pave(
    k,
    at([
      [23, 10.2],
      [22.3, 12.4],
      [20.2, 14.2],
      [15.5, 15.4],
      [15.5, 21],
      [16.8, 22.6],
      [23.8, 23],
      [26.6, 24.6],
      [27, 31],
      [31.6, 31],
      [32.4, 25.4],
      [34.6, 21],
      [36.6, 19.5],
      [41.3, 19.3],
      [41.3, 12],
      [36.4, 12.5],
      [31.2, 12.4],
      [29, 10.2],
    ]),
    -0.027,
    gravel
  )
  yield
  // Garage court of No. 20 and the path to its door.
  pave(
    k,
    at([
      [69, 10.2],
      [73, 10.2],
      [73.6, 16],
      [73.4, 27.4],
      [64.1, 27.4],
      [64.1, 22],
      [67.6, 20.4],
      [68.4, 16],
    ]),
    -0.027,
    gravel
  )
  pave(
    k,
    at([
      [70, 27.2],
      [71.6, 27.2],
      [72.4, 34],
      [72.2, 37.2],
      [70.8, 37.2],
      [70.8, 34.4],
    ]),
    -0.03,
    'flags:#cbbfa9'
  )
  yield
  // Slab paths to the doors in the inner corners of Nos 14 and 18.
  pave(
    k,
    at([
      [15.6, 21],
      [15.6, 25.9],
      [14, 25.9],
      [14, 21],
    ]),
    -0.03,
    'flags:#c4b9a6'
  )
  pave(
    k,
    at([
      [51.8, 10.1],
      [51.8, 24.6],
      [48.1, 26.9],
      [46.7, 26.9],
      [46.7, 25.5],
      [50.6, 23.8],
      [50.6, 10.1],
    ]),
    -0.03,
    'flags:#c4b9a6'
  )
  yield
  const beds: [s: number, r: number, size: number, tint: string][] = [
    // Clipped mounds and gold shrubs that hide the garage door of No. 18.
    [32, 11.1, 0.95, '#6b7d3f'],
    [33.2, 11.3, 1.15, '#8f9a5a'],
    [34.5, 11.1, 1.05, '#59733c'],
    [35.8, 11.3, 1.2, '#a5a552'],
    [37.1, 11.1, 1.1, '#5f7a43'],
    [38.4, 11.2, 1, '#7a8a52'],
    // Beds against the houses
    [6.2, 19, 1.1, '#5f7a43'],
    [5.9, 21.6, 0.9, '#8b9a6a'],
    [14, 15, 1, '#6c8148'],
    [17.4, 25.2, 1, '#7a8a52'],
    [19.4, 25.3, 1.3, '#5f7a43'],
    [22, 25.2, 1.1, '#a59a4a'],
    [28.2, 30.2, 0.9, '#6c8148'],
    [35.6, 30.2, 1.2, '#5f7a43'],
    [37, 29.4, 0.9, '#8b9a6a'],
    [40.3, 20.6, 0.8, '#7a8a52'],
    [40.4, 23.4, 0.9, '#6c8148'],
    [40.2, 28.4, 1.1, '#5f7a43'],
    [49.4, 12.8, 1, '#5f7a43'],
    [49.6, 15.4, 0.8, '#a59a4a'],
    [49.7, 19.2, 1.1, '#6c8148'],
    [52.4, 26.2, 1, '#7a8a52'],
    [55.2, 26.1, 1.2, '#5f7a43'],
    [62, 21.2, 1.3, '#6c8148'],
    [60, 21.4, 1.5, '#5d7a40'],
    [65.6, 31.4, 1.1, '#7a8a52'],
    [68.4, 31.4, 1.3, '#5f7a43'],
    [66, 12, 1.2, '#6a8047'],
    [64.4, 12.6, 1, '#8b9a6a'],
  ]
  for (const [i, [s, r, size, tint]] of beds.entries()) {
    shrub(k, ...lane(s, r), size, tint)
    if (i % 10 === 9) yield
  }
  // A chimney pot stands on the lawn of No. 14 as a planter.
  terrain(k, () => {
    const [x, z] = lane(18.6, 13.4)
    k.cyl(x, 0.32, z, 0.16, 0.2, 0.66, '#a5563f', 10)
    k.cyl(x, 0.64, z, 0.2, 0.2, 0.07, '#a5563f', 10)
    k.cyl(x, 0.05, z, 0.42, 0.44, 0.1, '#7a4b38', 12)
  })
}

const place: Place = {
  at: [-1875, -1052],
  reach: 100,
  ribbon,
  *paint(k) {
    gardens(k)
    yield
    yield* courts(k)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') slatFence(k, line)
      // Beech keeps some of its brown leaves on the lane.
      else if (kind === 'hedge')
        thicket(k, line, depth, height, {
          rough: 0.045,
          core: ['#87a052', '#9a9c58', '#7b9449'],
          tints: ['#bcc58c', '#c4b284', '#a9b67c'],
          sprays: 11,
          size: 0.42,
        })
      else if (kind === 'side') thicket(k, line, depth, height, { rough: 0.1, sprays: 7, size: 0.75 })
      // Blackthorn and evergreens in the gardens opposite.
      else if (kind === 'wild') thicket(k, line, depth, height, { tints: ['#d9dcc4', '#a5ba8a', '#c3d0a4'] })
      if (/hedge|side/.test(kind)) hedgeEnds(k, line, depth, height, kind === 'hedge' ? 0.45 : 0.7)
      yield
    }
    // Rough grass at the foot of the hedge and round the verge trees.
    for (const [x, z] of plan.trees.slice(0, 15))
      for (let j = 0; j < 4; j++) {
        const a = x * 3 + z + j * 1.7
        tuft(k, x + Math.sin(a) * 0.42, z + Math.cos(a) * 0.42, 0.22 + (j % 3) * 0.05, 'grass:#86a052')
      }
    for (let s = 21; s < 90; s += 2.3)
      tuft(k, ...lane(s, -4.42 + ((s * 7) % 5) * 0.03), 0.24 + ((s * 3) % 4) * 0.03, 'grass:#7b9549')
    yield
    {
      const [x, z] = lane(75.8, 5)
      lampColumn(k, x, z, Math.atan2(-0.904, -0.4275), 6, 'metal:#9a9f9f')
    }
    yield
    parkedCar(k, { ...carOnGravel, way: 'w4195876', segment: 1, panels: [] })
    yield
    // Tarmac yard behind the Cavendish, with paving below the canopy.
    pave(k, [yard(-29, -0.1), yard(-29, -12.6), yard(16, -12.6), yard(16, -0.2)], -0.034, oldTarmac)
    yield
    pave(k, [yard(0, -0.4), yard(16, -0.4), yard(16, 7), yard(0, 7)], -0.026, 'pavers:#b9b4aa')
    yield
    for (const [e, paint] of [
      [9.32, '#355f73'],
      [11.6, '#7a2f33'],
    ] as const)
      terrain(k, () => k.at(...spread(yard(e, 5.7)), -0.25, () => bicycle(k, paint, false)))
  },
  homes: conduitSouthHomes,
}
const spread = ([x, z]: Vec2): [number, number, number] => [x, 0, z]
export default place
