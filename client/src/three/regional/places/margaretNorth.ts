import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { bungalow, driveHouse, gabledHouse, whiteHouse } from '../margaretDetached'
import { bayHouse, facing, half, redBrick, type BayHouse, type Half } from '../margaretHouses'
import { bush, bushes, lowTree } from '../margaretPlants'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along as runs, gardenWall, pave } from '../placeParts'
import { strip, thicket, tuft } from '../ruralParts'
import plan, {
  at36,
  at40,
  at42,
  at44,
  at46,
  cars,
  drive,
  head,
  lane,
  laneEnd,
  road,
  saplings,
  shrubs,
} from './plans/margaretNorth'

// St Margaret's Road, Girton: Nos. 22 to 34, the turning head and Pilgrim's Way.
// Pairs, render, porches, canopies, stacks and hedges, 24 January 2008, further
// along the same row: https://www.geograph.org.uk/photo/667065
// No. 34, its paling and planting and the garage of No. 36, 5 July 2020:
// https://www.cyclestreets.net/location/142123/
// Eaves, ridges, wings, bays, low ranges, hedges and trees: Environment Agency
// 1 m lidar, undated tile. House numbers: OpenStreetMap, 25 December 2026.
// No photograph shows the fronts of Nos. 22 to 32 and 40 to 46, the bungalow or
// the lane. Their colours, windows, doors and paving are estimated, as is
// which pair has which porch.

const mown = 'grass:#7d9c52',
  soil = 'aggregate:#7a6552',
  tarmac = 'asphalt:#b1aca3',
  gravel = 'aggregate:#bba98a',
  pavers = 'pavers:#b98a72',
  concrete = 'asphalt:#dad4c8',
  flags = 'flags:#cfc6b5'

const find = (id: string) => region.buildings.find((b) => b.id === id)!
const pair = (left: string, right: string, [a, b]: [Half, Half]): NonNullable<Place['homes']> => {
  // Both halves share the front corner on the party line and its direction.
  const l = find(left),
    r = find(right)
  const [x, z] = l.points[0]
  const spot = { x, z, yaw: (facing(l, 3).yaw + facing(r, 3).yaw) / 2 }
  return {
    [left]: (k: Kit, site: Feature) => half(k, site, r, spot, -1, a),
    [right]: (k: Kit, site: Feature) => half(k, site, l, spot, 1, b),
  }
}

const no42: BayHouse = {
  main: [-5.6, 5.55, 8.25],
  bay: 0,
  out: 0.6,
  hips: [4, 3.5],
  wall: 'matte:#e9ddc0',
  panel: 'matte:#e9ddc0',
  door: [-2.95, '#294a3c'],
  front: [
    [-2.95, 3.72, 1.1, 1.1, 2, 3],
    [3.6, 0.95, 1.7, 1.3, 3, 3],
    [3.6, 3.6, 1.7, 1.2, 3, 3],
  ],
  right: [[-1.5, 3.7, 0.9, 1.1, 2, 3]],
  back: [
    [-3.4, 3.5, 1.8, 1.2, 3],
    [2.8, 3.5, 1.8, 1.2, 3],
    [-2.8, 0.15, 2.4, 2.05, 4],
    [2.8, 1, 1.5, 1.15, 2],
  ],
  left: [
    [0.8, 3.7, 0.9, 1.1, 2, 3],
    [2.2, 1.2, 0.8, 1, 1],
  ],
  stack: [-3.4, 5.2, 9.2],
}
const no44: BayHouse = {
  ...no42,
  main: [-5.72, 5.72, 8.65],
  bay: 1.4,
  out: 0.7,
  hips: [4, 4.2],
  wall: 'matte:#e6e2d7',
  lower: redBrick,
  panel: 'slate:#c08468',
  door: [-1.65, '#5b2f35'],
  front: [
    [-1.65, 3.72, 1, 1.1, 2, 3],
    [-4.1, 1, 1.5, 1.3, 2, 3],
    [-4.1, 3.6, 1.5, 1.2, 2, 3],
    [4.5, 3.6, 1.1, 1.2, 2, 3],
    [4.5, 1, 1.1, 1.3, 2, 3],
  ],
  stack: [3.9, 5.6, 9.1],
  garage: { to: -9.98, from: -5.72, front: 1.95, paint: '#e9e6dc' },
}
const no46: BayHouse = {
  ...no44,
  main: [-5.72, 5.72, 8.75],
  bay: 0.3,
  hips: [4.1, 4.1],
  wall: 'matte:#ddd4c1',
  lower: undefined,
  panel: 'matte:#e9e4d7',
  door: [-2.45, '#2d4058'],
  front: [
    [-2.45, 3.72, 0.9, 1.1, 2, 3],
    [-4.45, 1, 1.3, 1.3, 2, 3],
    [-4.45, 3.6, 1.3, 1.2, 2, 3],
    [3.8, 3.6, 1.6, 1.2, 3, 3],
    [3.8, 1, 1.6, 1.3, 3, 3],
  ],
  stack: [-3.6, 5.4, 9.3],
  garage: { to: -11.08, from: -5.72, front: 2.2, paint: '#4d6655' },
}

const homes: Place['homes'] = {
  ...pair('w172912806', 'w172912776', [
    {
      width: 9.85,
      wing: 8.5,
      wall: 'matte:#ebe2c9',
      door: '#2f4b3d',
      porch: 'canopy',
      back: 'tall',
      flank: 'brick:#b07a60',
      rear: { from: 2.7, to: 7.4, depth: 10.1, low: 2.75 },
    },
    {
      width: 9.55,
      wing: 4.85,
      wall: 'matte:#e8e4da',
      door: '#5c2b2b',
      porch: 'canopy',
      back: 'flat',
      garage: '#efece3',
    },
  ]),
  ...pair('w172912765', 'w172912814', [
    {
      width: 9.95,
      wing: 4.85,
      wall: 'matte:#e6cbbd',
      door: '#3b2f2b',
      porch: 'arch',
      back: 'lean',
    },
    {
      width: 9.75,
      wing: 8.5,
      wall: 'matte:#eae6dd',
      door: '#254a5e',
      porch: 'arch',
      quoins: true,
      back: 'tall',
      rear: { from: 0.1, to: 7.4, depth: 12.15, low: 2.65, high: 3.8 },
    },
  ]),
  ...pair('w172912825', 'w172912756', [
    {
      width: 10.1,
      wing: 4.85,
      wall: 'matte:#eadcb1',
      door: '#6a3527',
      porch: 'arch',
      back: 'lean',
      quoins: true,
      garage: '#6d4a3a',
    },
    {
      width: 9.5,
      wing: 4.85,
      wall: 'matte:#e4ded2',
      door: '#34523c',
      porch: 'arch',
      back: 'lean',
    },
  ]),
  w172912823: whiteHouse,
  w172912824: driveHouse,
  w172912762: gabledHouse,
  w172912811: (k, site) => bayHouse(k, site, 2, no42),
  w172912780: (k, site) => bayHouse(k, site, 4, no44),
  w172912753: (k, site) => bayHouse(k, site, 4, no46),
  w172912775: bungalow,
}

// Drives and paths. Each starts under the back of the public footway.
type At = (s: number, n: number) => Vec2
const patch = (at: At, s: number, t: number, n: number, m: number): Vec2[] => [
  at(s, n),
  at(t, n),
  at(t, m),
  at(s, m),
]
const paving: [outline: Vec2[], finish: string][] = [
  [patch(road, 26.9, 30.3, 4.4, 11.7), concrete],
  [patch(road, 30.3, 33, 9.2, 11.2), flags],
  [patch(road, 42.7, 46.9, 4.4, 11.6), pavers],
  [patch(road, 40.6, 42.7, 9.3, 11), pavers],
  [patch(road, 52.1, 55.9, 4.4, 10.8), pavers],
  [patch(road, 59.4, 62.4, 4.4, 9.9), gravel],
  [patch(road, 62.4, 64.4, 8.6, 10.5), flags],
  [patch(road, 70.6, 74.3, 4.4, 10.9), concrete],
  [patch(road, 74.3, 76.4, 8.9, 10.4), flags],
  [patch(road, 85.4, 90.4, 4.4, 11), gravel],
  [patch(road, 84.4, 86.6, 8.9, 10.4), flags],
  [
    [road(94.4, 4.4), road(103, 4.4), road(103, 10.2), road(97.5, 10.2), road(97.5, 9.2), road(94.4, 9.2)],
    pavers,
  ],
  [[drive(29.6, -1.6), drive(29.6, 3.4), at36(-5.3, 3.6), at36(-9, 3.6)], tarmac],
  [patch(at36, -5.2, -0.4, 1.2, 0), flags],
  [patch(at36, -5.2, -4.2, 3.6, 1.2), flags],
  [[drive(17.2, 1.7), at40(-5.3, -5.9), at40(-8.9, -5.9), drive(20.8, 1.7)].reverse(), tarmac],
  [[at40(-5.4, 1.4), at40(-0.6, 1.4), at40(-0.6, 0), at40(-5.4, 0)], flags],
  [[head(20.2, 4.3), drive(4.1, 3.2), at42(-4.6, 0.1), at42(-1.5, 0.1)].reverse(), gravel],
  [[head(14.2, 4.3), head(17.7, 4.3), at44(-9.8, -1.9), at44(-6, -1.9)], concrete],
  [patch(at44, -5.8, -0.9, 1.3, 0), concrete],
  [[head(-1.6, 0.2), head(3.3, 4.4), at46(-10.9, -2.1), at46(-5.9, -2.1)], tarmac],
  [patch(at46, -5.8, -1.6, 1.3, 0), flags],
]
const lawns: Vec2[][] = [
  patch(road, 30.3, 36.6, 4.85, 10.5),
  patch(road, 36.8, 42.7, 4.85, 10.5),
  patch(road, 47.6, 52.1, 4.85, 11),
  patch(road, 55.9, 59.4, 4.85, 9.8),
  patch(road, 62.4, 69.3, 4.85, 10.5),
  patch(road, 74.3, 85.4, 4.85, 9.6),
  patch(road, 91.2, 94.4, 4.85, 9.6),
  patch(road, 103, 105.8, 5.1, 10.9),
  [drive(9.3, 3.6), drive(17.1, 3.6), at40(-5.4, 0), at40(4.6, 0)],
  [head(18.2, 4.7), at42(5.2, 0), at42(-1.5, 0), head(20.3, 4.4)],
  [head(3.5, 4.9), head(14.2, 4.9), at44(-5.9, 0), at44(5.7, 0)],
  [head(-1.7, -6.8), head(-1.7, 0.2), at46(-5.8, 0), at46(5.7, 0), [-1799.6, -2487.4]],
  patch(at36, -5.1, 6.6, 6.2, 0),
]
const beds: Vec2[][] = [
  patch(road, 33, 36.6, 9.5, 10.6),
  patch(road, 56, 58.6, 8.2, 9.9),
  patch(road, 76.4, 84.4, 8.7, 9.7),
  patch(road, 97.4, 99, 4.9, 7),
  patch(at42, 1.6, 5.4, 0.9, 0),
  patch(at44, 3, 5.6, 0.9, 0),
  patch(at46, 1.9, 5.6, 0.9, 0),
  patch(at40, 0.4, 4.4, 0.9, 0),
  patch(at36, 0.9, 5, 0.9, 0),
]

const hedges = {
  privet: { rough: 0.05, core: ['#7b9b54', '#73914d'], tints: ['#a4bb8b', '#b4c698'], sprays: 19, size: 0.38 },
  beech: {
    rough: 0.05,
    core: ['#8c9654', '#838f4e'],
    tints: ['#c2c48c', '#aeb97e', '#cfc58a'],
    sprays: 19,
    size: 0.4,
  },
  wild: { rough: 0.14, core: ['#77964f', '#6f8c49'], sprays: 15, size: 0.68 },
}
const tints = {
  green: { core: ['#5f7f42', '#567539'], tints: ['#a9bf8c', '#92ab79'] },
  gold: { core: ['#8f9f42', '#86963f'], tints: ['#f0dc5c', '#e8d455', '#c3cb70'] },
  purple: { core: ['#5c7a4b', '#547044'], tints: ['#9db386', '#a9bd92', '#8ea678'], bloom: '#9c86c4' },
  grey: { core: ['#7c8a68', '#71805f'], tints: ['#bcc6a5', '#c9b9c4'] },
}

/** Close-boarded gate or fence between two houses, with a ledge and posts. */
function gate(k: Kit, line: Vec2[], height: number) {
  runs(k, line, 1.1, (w, _, last) => {
    k.box(0, height / 2 + 0.04, 0, w - 0.06, height - 0.08, 0.04, 'matte:#8b6f52')
    for (const y of [0.35, height - 0.35]) k.box(0, y, 0.035, w - 0.08, 0.1, 0.03, 'matte:#7a6148')
    for (const x of last ? [-w / 2, w / 2] : [-w / 2])
      k.box(x, height / 2, 0, 0.1, height + 0.24, 0.1, 'matte:#6e5842')
  })
}
/** Blue timber paling of the corner garden. */
function paling(k: Kit, line: Vec2[], height: number) {
  const blue = 'matte:#2f5fa8'
  runs(k, line, 1.8, (w, _, last) => {
    for (const y of [0.24, height - 0.2]) k.box(0, y, -0.03, w, 0.08, 0.035, blue)
    const n = Math.round(w / 0.17)
    for (let i = 0; i < n; i++)
      k.box(((i + 0.5) / n - 0.5) * w, height / 2 + 0.02, 0, 0.085, height - 0.04, 0.025, blue)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, height / 2, -0.03, 0.1, height + 0.2, 0.1, blue)
  })
}
/** Plain panels between back gardens. */
function panels(k: Kit, line: Vec2[], height: number) {
  runs(k, line, 3, (w) => {
    k.box(0, height / 2, 0, w, height, 0.03, 'matte:#8f775b')
    k.box(-w / 2, height / 2, 0, 0.1, height + 0.16, 0.1, 'matte:#75604a')
  })
}
/** Brick piers at the ends of a low wall. */
function piers(k: Kit, line: Vec2[], height: number) {
  terrain(k, () => {
    for (const [x, z] of [line[0], line.at(-1)!]) {
      k.box(x, height / 2, z, 0.36, height + 0.5, 0.36, redBrick, 0, 0.62)
      k.box(x, height + 0.28, z, 0.44, 0.07, 0.44, 'stone:#c9c0b0', 0, 0.62)
    }
  })
}

const place: Place = {
  at: [-1806, -2520],
  reach: 78,
  // One worn width of tarmac, close to the garden hedge on its west side.
  ribbon(k, _f, i, s) {
    const t = i ? 0 : 6.5 / s.d,
      west = i ? 1.9 : 1.28
    if (!i) strip(k, s, [-3.8, -2], [2.9, west], tarmac, -0.014, 0, t)
    strip(k, s, -2, i === 1 ? [1.28, 1.9] : west, tarmac, -0.014, t)
    for (const r of [-1.3, 0.35]) strip(k, s, r, r + 0.5, 'asphalt:#aaa59c', -0.008, t)
    if (i === 2) return
    strip(k, s, -2.45, -1.95, 'aggregate:#9d927c', -0.024, t)
    if (!i) strip(k, s, west, west + 0.15, 'aggregate:#9d927c', -0.024, t)
  },
  *paint(k) {
    for (const lawn of lawns) pave(k, lawn, -0.046, mown)
    for (const bed of beds) pave(k, bed, -0.04, soil)
    yield
    for (const [outline, finish] of paving) pave(k, outline, finish === flags ? -0.03 : -0.034, finish)
    yield
    // Gravel in front of the bungalow, with grass towards the west hedge.
    pave(
      k,
      [
        lane(23, 1.3),
        [-1812.9, -2491.2],
        [-1819.8, -2488.2],
        [-1826.6, -2488],
        [-1829.8, -2482.6],
        [-1830.4, -2474.3],
        [-1826.9, -2472.7],
        [-1822.8, -2472.6],
        laneEnd(14, -2.2),
        laneEnd(1, -2.2),
      ],
      -0.034,
      gravel
    )
    pave(
      k,
      [
        [-1826.6, -2488.2],
        [-1833, -2483.6],
        [-1839, -2471.4],
        [-1834, -2469.6],
        [-1831.5, -2474.7],
        [-1830.4, -2474.3],
        [-1829.8, -2482.6],
      ],
      -0.046,
      mown
    )
    pave(k, [lane(7, -2.1), lane(21, -2.1), lane(21, -3.4), lane(7, -3.4)], -0.046, 'grass:#718350')
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'gate') gate(k, line, height)
      else if (kind === 'fence') gate(k, line, height)
      else if (kind === 'pale') paling(k, line, height)
      else if (kind === 'rear') panels(k, line, height)
      else if (kind === 'shrubs') bushes(k, line, depth, height, tints.green)
      else if (kind === 'brick') {
        gardenWall(k, line, height - 0.06, redBrick)
        piers(k, line, height)
      } else thicket(k, line, depth, height, hedges[kind as keyof typeof hedges])
      yield
    }
    for (const [[x, z], size, kind] of shrubs) bush(k, x, z, size, size * 1.06, tints[kind])
    yield
    for (const tree of saplings) lowTree(k, ...tree, ['#b7c996', '#a3bb84', '#c6d2a0'])
    // Long grass at the foot of the belt beside the lane.
    for (let s = 11; s < 22; s += 0.8) tuft(k, ...lane(s, -2.5 + ((s * 7) % 3) * 0.12), 0.32, 'matte:#6e7f43')
    for (let s = 2; s < 14; s += 0.9) tuft(k, ...laneEnd(s, -1.95 - ((s * 5) % 3) * 0.1), 0.3, 'matte:#6a7b40')
    yield
    for (const [, centre, yaw, paint] of cars)
      parkedCar(k, {
        way: 'w4076061',
        segment: 5,
        centre,
        yaw,
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: 1,
        panels: [],
      })
  },
  homes,
}
export default place
