import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, lampColumn, pave } from '../placeParts'
import { sapling, thicket } from '../ruralParts'
import { brick, paintHouse, tiles, type House, type Pair, type Range, type Spot } from '../thorntonHouse'
import { at, beds, cars, fences, gates, hedges, lamp, saplings, yaw } from './plans/thorntonSemis'

// Nos 51 to 65 Thornton Road, Girton: eight halves of interwar pairs.
// Building type: Geograph 1436633, Thornton Road, 10 August 2009, by Keith
// Edkins (CC BY-SA 2.0): two-storey bays under small boarded gables, hipped
// tiled roofs, tall stacks, side garages, low walls and flower beds.
// https://www.geograph.org.uk/photo/1436633
// The photograph does not say which numbers it shows, so no home copies it.
// Ridges, hips, side and rear ranges, hedges and drives: Environment Agency
// 1 m survey, 11 December 2019. It sits about 1 m east of the mapped homes.
// Estate begun by 1937-8: Victoria County History, Cambridgeshire vol. 9.
// Outlines and numbers: OpenStreetMap contributors, read 25 December 2026.
// Estimated for each home: brick or render, bay shape and gable, porch, window
// sizes, door colour, garage doors, paving, planting colours and rear fences.
const { red, brown, plum, orange } = brick,
  { clay, russet, umber } = tiles
const cream = 'matte:#ebe1cb',
  white = 'matte:#efece4'

/** A shared wall by its place on the road and the distance of its front. */
const spot = (s: number, front: number): Spot => ({ at: at(s, -front), yaw })
// The hall door beside the bay, or at the outer corner.
const beside = {
  bay: 2,
  door: 4.65,
  low: [[6.15, 1.05, 2]],
  high: [
    [4.65, 0.7, 1],
    [6.05, 1.25, 2],
  ],
} satisfies Partial<House>
const corner = {
  bay: 2,
  door: 5.95,
  low: [[4.45, 0.9, 2]],
  high: [
    [4.4, 0.7, 1],
    [5.85, 1.5, 3],
  ],
} satisfies Partial<House>
const rear = (u: Vec2, to: number, h = 2.9): Range => ({ u, v: [8.2, to], h })
const garage = (u: Vec2, v: Vec2, h = 2.6): Range => ({ u, v, h, front: 'garage' })

const pairs: Pair[] = [
  {
    // The other half, No. 49, lies outside this place.
    spot: spot(197.82, 13.9),
    ridge: 8.5,
    brick: brown,
    ...clay,
    bay: 'square',
    gable: true,
    panel: white,
    homes: {
      // No. 51
      w171767432: {
        ...beside,
        side: 1,
        u: [0, 7],
        walls: [brown, brown],
        porch: 'hood',
        paint: '#2f4a3d',
        ranges: [{ u: [7, 8.4], v: [1.4, 8.2], h: 2.5 }, rear([0, 4.6], 11.4, 2.8)],
      },
    },
  },
  {
    spot: spot(215.22, 13.9),
    ridge: 8.3,
    brick: red,
    ...russet,
    bay: 'square',
    gable: true,
    panel: white,
    homes: {
      // No. 53
      w1366971542: {
        ...beside,
        side: -1,
        u: [0, 5.8],
        walls: [red, red],
        porch: 'arch',
        paint: '#39506b',
        low: [],
        ranges: [garage([5.8, 8.15], [0.9, 8.2], 2.55), rear([0, 8.15], 11.7, 3)],
      },
      // No. 55
      w171767397: {
        ...beside,
        side: 1,
        u: [0, 7],
        walls: [red, cream],
        porch: 'arch',
        paint: '#6d2f2c',
        ranges: [garage([7, 9.3], [0.9, 7.7], 2.7), rear([0, 7], 11.6, 3)],
        aerial: true,
      },
    },
  },
  {
    spot: spot(233.47, 14.95),
    ridge: 8.5,
    brick: plum,
    ...umber,
    bay: 'canted',
    panel: umber.tile,
    homes: {
      // No. 57
      w1366971533: {
        ...beside,
        side: -1,
        u: [0, 7],
        walls: [plum, plum],
        porch: 'canopy',
        paint: '#e9e6dc',
        ranges: [rear([0, 6.4], 11.8, 3), { u: [6.4, 8.85], v: [9.2, 16.7], h: 2.75 }],
      },
      // No. 59
      w171767405: {
        ...corner,
        side: 1,
        u: [0, 7.6],
        walls: [plum, white],
        porch: 'canopy',
        paint: '#27303a',
        ranges: [
          garage([7.6, 9.65], [0.8, 8.2]),
          rear([0, 4.5], 11.9, 2.9),
          { u: [4.5, 9.4], v: [8.2, 17.5], h: 3.2 },
        ],
      },
    },
  },
  {
    spot: spot(253.23, 15.05),
    ridge: 8.6,
    depth: 8.8,
    brick: orange,
    ...clay,
    bay: 'bow',
    panel: cream,
    homes: {
      // No. 61
      w171767402: {
        ...corner,
        side: -1,
        u: [0, 7.8],
        walls: [orange, orange],
        porch: 'recess',
        paint: '#3c5a49',
      },
      // No. 63
      w1366971531: {
        ...beside,
        side: 1,
        u: [0, 7.9],
        walls: [orange, cream],
        porch: 'arch',
        paint: '#7a2f2a',
        ranges: [garage([7.9, 9.95], [2.6, 14.2], 2.55)],
        aerial: true,
      },
    },
  },
  {
    // No. 67 has its own painter and floor, 18 cm lower. These heights are
    // taken down by as much, so that the two roofs meet.
    spot: spot(271.95, 13.65),
    eaves: 5.12,
    ridge: 8.32,
    brick: red,
    ...clay,
    bay: 'bow',
    panel: white,
    homes: {
      // No. 65
      w171767453: {
        ...beside,
        side: -1,
        u: [0, 6.95],
        walls: [red, white],
        porch: 'arch',
        paint: '#a2352c',
        ranges: [rear([0, 6.95], 11.5)],
      },
    },
  },
]

const half = 2.95,
  verge = 0.86,
  back = 1.48,
  edge = 5.78
const tar = 'asphalt:#aaa6a0',
  slabs = 'flags:#cbc4b5',
  gravel = 'aggregate:#bcae93',
  concrete = 'asphalt:#c9c3b6',
  blocks = 'herringbone:#b99a86',
  kerb = 'asphalt:#d3d0c8'
const foliage = [
  { core: ['#aacb78', '#a0c06f', '#b2d282'], tints: ['#cfdfae', '#bcd19c', '#d6e2ab'] },
  { core: ['#9abf72', '#a4c77c'], tints: ['#b3cc9b', '#c2d5a6', '#a5c08e'] },
  { core: ['#8aad69', '#93b671'], tints: ['#a3bf92', '#b4cb9e', '#94b286'] },
]
const mown = ['#7ea457', '#86a85c', '#79a055', '#8aa65f', '#809f58']

/** Verge, footway and dropped kerbs, as beside the next homes from 222 m. */
const [first, last] = [197.8, 222]
const drops: Vec2[] = [
  [203.9, 210.5],
  [218.5, last],
]
function roadside(k: Kit) {
  const lift = (q: number) => 0.036 + (0.036 * q) / back
  const [x, z] = at(0, 0)
  const strip = (s: number, S: number, r: number, R: number, y: number, Y: number, finish: string) => {
    k.tri([s, Y, -R], [s, y, -r], [S, y, -r], finish)
    k.tri([s, Y, -R], [S, y, -r], [S, Y, -R], finish)
  }
  const lay = (s: number, S: number, q: number, Q: number, finish: string) =>
    strip(s, S, half + q, half + Q, lift(q), lift(Q), finish)
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      lay(first, last, verge, back, tar)
      strip(first, last, half + back, half + back + 0.45, lift(back), -0.004, tar)
      strip(first, last, half + back + 0.45, edge, -0.004, -0.004, tar)
      let from = first
      const foot = half - 0.17
      for (const [s, S] of drops) {
        lay(from, s, 0.17, verge, 'grass:#7fa65a')
        from = S
        lay(s, S, 0.17, verge, tar)
        lay(s, S, 0, 0.17, kerb)
        strip(s, S, foot, half, -0.003, lift(0), kerb)
        // Close the raised ends from both sides.
        for (const end of S === last ? [s] : [s, S])
          for (const [a, b] of [
            [foot, half],
            [half, foot],
          ])
            k.tri(
              [end, a === half ? lift(0) : -0.008, -a],
              [end, b === half ? lift(0) : -0.008, -b],
              [end, -0.008, -half],
              kerb
            )
      }
    })
  )
}

const lawns: [s: number, S: number, front: number][] = [
  [197.8, 206.7, 14],
  [206.7, 215.2, 14],
  [215.2, 224.6, 14],
  [224.6, 233.4, 15],
  [233.4, 244.1, 15],
  [244.1, 253.2, 15.1],
  [253.2, 263.9, 15.2],
  [263.9, 271.5, 13.8],
]
const paving: [finish: string, y: number, ...outline: Vec2[]][] = [
  // 51
  [concrete, -0.012, [204, -5.65], [206.5, -5.65], [206.5, -15.4], [204.6, -15.4], [204, -12.6]],
  [slabs, -0.006, [201.5, -12.4], [204.3, -12.4], [204.3, -14], [201.5, -14]],
  // 53
  [
    blocks,
    -0.012,
    [207.05, -5.65],
    [210.3, -5.65],
    [210.3, -10.4],
    [209.6, -12],
    [209.6, -14.9],
    [207.05, -14.9],
  ],
  [slabs, -0.006, [209.4, -12.2], [211.5, -12.2], [211.5, -14], [209.4, -14]],
  // 55
  [
    tar,
    -0.012,
    [218.7, -5.65],
    [222.4, -5.65],
    [222.6, -10.5],
    [224.4, -12.4],
    [224.4, -14.9],
    [222.2, -14.9],
    [222, -12.6],
    [218.7, -11.8],
  ],
  [slabs, -0.006, [218.9, -11.7], [222.1, -12.4], [222.1, -14], [218.9, -14]],
  // 57
  [concrete, -0.012, [226.9, -5.65], [230.2, -5.65], [230.2, -11.6], [226.9, -11.6]],
  [
    slabs,
    -0.006,
    [226.4, -11.5],
    [229.8, -11.5],
    [229.8, -15],
    [226.3, -15],
    [226.3, -24],
    [224.7, -24],
    [224.7, -14.6],
    [226.4, -13.6],
  ],
  // 59
  [
    concrete,
    -0.012,
    [240.8, -5.65],
    [243.7, -5.65],
    [243.7, -12],
    [243.2, -15.8],
    [241.1, -15.8],
    [240.8, -12.6],
  ],
  [slabs, -0.006, [238.4, -13.3], [241.2, -13.3], [241.2, -15], [238.4, -15]],
  // 61
  [gravel, -0.012, [244.4, -5.65], [250.5, -5.65], [250.5, -12.4], [249, -14.2], [244.4, -14.2]],
  [slabs, -0.006, [244.6, -13.6], [248.5, -13.6], [248.5, -15.1], [244.6, -15.1]],
  // 63
  [
    slabs,
    -0.006,
    [255.95, -5.79],
    [256.9, -5.79],
    [256.9, -12.4],
    [259, -13.4],
    [259, -15.1],
    [257, -15.1],
    [257, -14],
    [255.95, -13],
  ],
  [
    tar,
    -0.012,
    [263.5, -5.65],
    [265.3, -5.65],
    [265.1, -9.6],
    [263.6, -13],
    [263.3, -17.8],
    [261.2, -17.8],
    [261.4, -13.7],
    [262.2, -12],
    [263.4, -9.2],
  ],
  // 65
  [blocks, -0.012, [265.7, -5.65], [270.4, -5.65], [270.4, -11.4], [265.7, -11.4]],
  [
    slabs,
    -0.006,
    [265, -11.3],
    [268.4, -11.3],
    [268.4, -13.7],
    [265, -13.7],
    [265, -25],
    [263.9, -25],
    [263.9, -13.7],
  ],
  // Terraces behind the homes
  [slabs, -0.024, [198.2, -25.4], [205.8, -25.4], [205.8, -27.8], [198.2, -27.8]],
  [slabs, -0.024, [207.4, -25.6], [214.4, -25.6], [214.4, -28], [207.4, -28]],
  [blocks, -0.024, [215.9, -25.5], [222.2, -25.5], [222.2, -28.2], [215.9, -28.2]],
  [slabs, -0.024, [227.4, -26.7], [232.8, -26.7], [232.8, -28.8], [227.4, -28.8]],
  [slabs, -0.024, [234.2, -26.8], [238, -26.8], [238, -30], [234.2, -30]],
  [blocks, -0.024, [246, -23.8], [252.6, -23.8], [252.6, -26.6], [246, -26.6]],
  [slabs, -0.024, [253.9, -23.9], [260.8, -23.9], [260.8, -26.2], [253.9, -26.2]],
  [slabs, -0.024, [265.4, -25.1], [271.3, -25.1], [271.3, -27.2], [265.4, -27.2]],
]
const petals = ['#c8384a', '#e58aa5', '#f1ece1', '#e9b83c', '#8d6bb0']
/** Loose flower heads on the road side of a border. */
function bloom(k: Kit, s: number, r: number, reach: number, height: number, seed: number) {
  for (let i = 0; i < reach * 44; i++) {
    const roll = (n: number) => ((Math.sin(i * 12.9 + n * 78.2 + seed * 3.7) * 43758.5) % 1) * 0.5 + 0.5
    const [x, z] = at(s + (roll(1) * 2 - 1) * reach, r + 0.16 + roll(2) * 0.4)
    const a = 0.03 + roll(3) * 0.03,
      y = height * (0.62 + roll(4) * 0.5),
      tint = petals[(seed + (roll(5) > 0.6 ? 2 : 0)) % petals.length]
    k.at(x, 0, z, yaw + roll(6) * 1.6 - 0.8, () => {
      k.tri([-a, y, a], [a, y + 0.01, a], [a * 0.8, y + a * 1.3, -a], tint)
      k.tri([-a, y, a], [a * 0.8, y + a * 1.3, -a], [-a, y + a * 1.2, -a * 0.8], tint)
    })
  }
}

function sideGate(k: Kit, [s, S, r, gate]: (typeof gates)[number], i: number) {
  const tint = ['#8a7558', '#7b6a52', '#96835f'][i % 3]
  if (!gate) return boardFence(k, [at(s, r), at(S, r)], 1.8, tint)
  for (const [a, b] of [
    [s, gate - 0.52],
    [gate + 0.52, S],
  ])
    if (b - a > 0.12) boardFence(k, [at(a, r), at(b, r)], 1.8, tint)
  const [x, z] = at(gate, r)
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.94, 0, 0.92, 1.74, 0.04, 'matte:' + ['#5e6f5c', '#7d6446', '#3d4c56'][i % 3])
      for (let n = -3; n <= 3; n++) k.box(n * 0.13, 0.94, 0.024, 0.012, 1.7, 0.01, 'matte:#33352f')
      for (const post of [-0.51, 0.51]) k.box(post, 0.95, 0, 0.1, 2, 0.1, 'matte:' + tint)
      k.box(0.36, 1, 0.05, 0.12, 0.03, 0.04, 'metal:#2e2f2e')
    })
  )
}

const path = (line: Vec2[]) => line.map(([s, r]) => at(s, r))
const place: Place = {
  at: at(235, -14),
  reach: 60,
  *paint(k) {
    roadside(k)
    for (const [i, [s, S, front]] of lawns.entries())
      pave(
        k,
        path([
          [s, -front],
          [S, -front],
          [S, -edge],
          [s, -edge],
        ]),
        -0.04,
        'grass:' + mown[i % 5]
      )
    for (const [finish, y, ...outline] of paving) pave(k, path(outline), y, finish)
    yield
    // Most leaves grow to the right of the line, so run with the road there.
    for (const [height, depth, leaf, ...line] of hedges)
      thicket(k, path(line), depth, height, {
        ...foliage[leaf],
        rough: height > 2 ? 0.14 : 0.06,
        sprays: height > 2 ? 4.5 : 9,
        size: height > 2 ? 0.7 : 0.42,
      })
    yield
    for (const [i, [height, ...line]] of fences.entries())
      boardFence(k, path(line), height, ['#8a7558', '#96835f', '#7f6d53'][i % 3])
    gates.forEach((gate, i) => sideGate(k, gate, i))
    lampColumn(k, ...at(...lamp), yaw, 6)
    yield
    for (const [s, r, reach, height, leaf] of beds)
      thicket(
        k,
        path([
          [s - reach, r],
          [s + reach, r],
        ]),
        0.75,
        height,
        {
          ...foliage[leaf],
          rough: 0.24,
          sprays: 10,
          size: 0.42,
        }
      )
    terrain(k, () => beds.slice(0, 8).forEach(([s, r, reach, height], i) => bloom(k, s, r, reach, height, i)))
    for (const [i, [s, r, height, crown]] of saplings.entries())
      sapling(k, ...at(s, r), height, crown, foliage[i % 3].tints)
    yield
    for (const [s, r, side, paint] of cars)
      parkedCar(k, {
        way: 'w4076056',
        segment: 0,
        centre: at(s, r),
        yaw: yaw + (side > 0 ? Math.PI : 0),
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
        panels: [],
      })
  },
  homes: Object.fromEntries(
    pairs.flatMap((pair) =>
      Object.keys(pair.homes).map((id) => [id, (k, site) => paintHouse(k, site, pair)] as const)
    )
  ),
}
export default place
