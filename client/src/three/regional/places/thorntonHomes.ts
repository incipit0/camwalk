import type { Vec2 } from '../../../geo'
import { length } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, gardenWall, pave } from '../placeParts'
import { thicket } from '../ruralParts'
import { brick, paintHouse, tiles, type House, type Pair, type Range, type Spot } from '../thorntonHouse'
import plan, { car, margaret, shrubs, thornton } from './plans/thorntonHomes'

// Nos 52 to 86 and 67 to 83 Thornton Road and Nos 14 to 20 St Margaret's Road.
// Roof lengths, heights, hips, gables, dormers and rear ranges: Environment
// Agency 1 m lidar, fitted pair by pair, flight date not stated.
// Building type: Geograph 1436633, Thornton Road, 10 August 2009, and 667065,
// St Margaret's Road, 24 January 2008, both by Keith Edkins, and 3154119,
// Thornton Close, 1 September 2012, by Hugh Venables.
// Thornton estate begun by 1937-8: Victoria County History, Cambridgeshire vol. 9.
// It does not name St Margaret's Road.
// The map puts the even side about 1.7 m too close to the road. The houses keep
// the mapped fronts, so that walls and collision agree.
// Estimated for each house: brick or render, bay outline, porch, window sizes,
// door colour, side and rear openings.
// Front gardens of Nos 14 to 20: hedge lines, heights and openings from the same
// lidar. Paving, plants, the low wall and all fences are estimated.
// ./thorntonGardens.ts holds the front gardens on Thornton Road. The fences behind
// both rows are here: their lines are estimated between the measured rear boundaries.

/** Station and offset along a line. Positive offsets lie on its right. */
const street =
  ([a, b]: [Vec2, Vec2]) =>
  (s: number, t: number): Spot => {
    const d = length(a, b),
      u = (b[0] - a[0]) / d,
      v = (b[1] - a[1]) / d
    return {
      at: [a[0] + u * s - v * t, a[1] + v * s + u * t],
      yaw: t > 0 ? Math.atan2(v, -u) : Math.atan2(-v, u),
    }
  }
const road = street(thornton),
  // The two pairs on St Margaret's Road follow their mapped fronts.
  west = street([
    [-1892.4, -2588.4],
    [-1875.2, -2578.4],
  ]),
  east = street([
    [-1873.5, -2576.3],
    [-1856.9, -2564.8],
  ])

const { red, brown, plum, orange } = brick,
  { clay, russet, umber } = tiles
const warm = 'brick:#bd8570'
const cream = 'matte:#ebe1cb',
  white = 'matte:#e9e5da',
  blush = 'matte:#e9d3c6'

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
const rear = (u: Vec2, to: number, h = 2.9, falls?: 'back'): Range => ({
  u,
  v: [8.2, to],
  h,
  ...(falls && { falls, top: 3.35 }),
})
const wing = (u: Vec2, to: number): Range => ({ u, v: [8.2, to], h: 5.1, top: 6.2, hip: 'v' })
/** Lower two-storey wing beside a house on St Margaret's Road. */
const flank = (u: Vec2, v: Vec2, finish: string): Range => ({
  u,
  v,
  h: 5,
  top: 6.4,
  hip: 'u',
  front: 'window',
  finish,
})

const pairs: Pair[] = [
  {
    spot: road(233.2, 12.65),
    ridge: 8.4,
    brick: red,
    ...clay,
    bay: 'square',
    panel: clay.tile,
    homes: {
      // No. 52
      w171767417: {
        ...beside,
        side: 1,
        u: [0, 6.9],
        walls: [red, red],
        porch: 'arch',
        paint: '#2f4a3d',
        ranges: [wing([3.9, 6.9], 11.8), rear([0, 3.9], 11.6, 2.8, 'back')],
      },
      // No. 54
      w430417212: {
        ...beside,
        side: -1,
        u: [0, 6.9],
        ends: ['party', 'gable'],
        walls: [red, cream],
        porch: 'arch',
        paint: '#6d2f2c',
        dormer: [0.4, 6.5],
        ranges: [
          wing([3.9, 6.9], 11.9),
          rear([0, 3.9], 11.6, 2.8, 'back'),
          { u: [5, 7.4], v: [11.9, 16.8], h: 3 },
        ],
        aerial: true,
      },
    },
  },
  {
    spot: road(247, 12.55),
    ridge: 8.1,
    brick: brown,
    ...umber,
    bay: 'bow',
    gable: true,
    panel: white,
    homes: {
      // No. 56
      w171767430: {
        side: -1,
        u: [-3.4, 3.4],
        ends: ['hip', 'hip'],
        walls: [brown, brown],
        bay: 1.7,
        porch: 'hood',
        door: -1.4,
        paint: '#39506b',
        low: [[-2.65, 0.6, 1]],
        high: [[-1.75, 1.6, 3]],
        stack: -1.1,
        ranges: [{ u: [3.4, 5.7], v: [1.2, 8.2], h: 2.6, front: 'garage' }, rear([-1.4, 5.7], 11.6, 2.9)],
      },
    },
  },
  {
    spot: road(257.8, 12.65),
    ridge: 8.1,
    brick: plum,
    ...clay,
    bay: 'square',
    panel: white,
    homes: {
      // No. 58
      w171767395: {
        side: -1,
        u: [-3.9, 3.9],
        ends: ['hip', 'hip'],
        walls: [white, white],
        bay: -1.95,
        porch: 'canopy',
        door: 1.35,
        paint: '#27303a',
        low: [[3, 0.9, 2]],
        high: [
          [1.35, 0.7, 1],
          [2.9, 1.25, 2],
        ],
        stack: 1.2,
        gate: 5.3,
        ranges: [{ u: [3.2, 5.4], v: [8.2, 13.4], h: 2.6 }],
      },
    },
  },
  {
    spot: road(273, 12.45),
    ridge: 8.3,
    brick: brown,
    ...russet,
    bay: 'bow',
    panel: white,
    homes: {
      // No. 60
      w171767415: {
        ...corner,
        side: 1,
        u: [0, 7.1],
        walls: [brown, brown],
        porch: 'recess',
        paint: '#efece4',
        ranges: [rear([4.1, 7.1], 12, 2.6)],
      },
      // No. 62
      w430417213: {
        ...corner,
        side: -1,
        u: [0, 7.1],
        walls: [brown, brown],
        porch: 'recess',
        paint: '#7a2f2a',
        ranges: [rear([0, 7.1], 11.3, 2.8, 'back')],
        aerial: true,
      },
    },
  },
  {
    spot: road(291.9, 12.85),
    ridge: 8.4,
    brick: orange,
    ...clay,
    bay: 'canted',
    panel: cream,
    homes: {
      // No. 64
      w171767435: {
        ...beside,
        side: 1,
        u: [0, 7.1],
        walls: [orange, cream],
        porch: 'canopy',
        paint: '#2d3f57',
        ranges: [rear([5, 7.1], 13, 3)],
      },
      // No. 66
      w430417214: {
        ...beside,
        side: -1,
        u: [0, 7.1],
        walls: [orange, orange],
        porch: 'canopy',
        paint: '#3c5a49',
      },
    },
  },
  {
    spot: road(311.2, 13.5),
    ridge: 8.4,
    brick: plum,
    ...umber,
    bay: 'square',
    panel: umber.tile,
    homes: {
      // No. 68
      w171767408: {
        ...corner,
        side: 1,
        u: [0, 7.3],
        ends: ['party', 'gable'],
        walls: [plum, plum],
        porch: 'hood',
        paint: '#4a4f52',
        dormer: [1.2, 4.2],
        ranges: [rear([0, 7.3], 12.6, 2.5)],
      },
      // No. 70
      w430417215: {
        ...corner,
        side: -1,
        u: [0, 7.3],
        walls: [plum, white],
        porch: 'hood',
        paint: '#8a3b2e',
        aerial: true,
      },
    },
  },
  {
    spot: road(330.9, 12.85),
    ridge: 8.3,
    brick: red,
    ...russet,
    bay: 'bow',
    panel: white,
    homes: {
      // No. 72
      w171767406: {
        ...beside,
        side: 1,
        u: [0, 7.2],
        walls: [red, red],
        porch: 'arch',
        paint: '#5a3524',
        ranges: [rear([1.3, 5.6], 12.4, 2.9)],
      },
      // No. 74
      w430417216: {
        ...beside,
        side: -1,
        u: [0, 7.3],
        walls: [red, red],
        porch: 'arch',
        paint: '#e9e6dc',
      },
    },
  },
  {
    spot: road(350.5, 12.75),
    ridge: 8.3,
    brick: brown,
    ...clay,
    bay: 'square',
    panel: cream,
    homes: {
      // No. 76
      w171767392: {
        ...corner,
        side: 1,
        u: [0, 7.2],
        walls: [brown, cream],
        porch: 'room',
        paint: '#e9e6dc',
      },
      // No. 78
      w430417217: {
        ...corner,
        side: -1,
        u: [0, 7.2],
        walls: [brown, cream],
        porch: 'recess',
        paint: '#23384f',
        ranges: [rear([4.2, 7.1], 13.4)],
        aerial: true,
      },
    },
  },
  {
    spot: road(370.5, 12.35),
    ridge: 8.4,
    brick: orange,
    ...umber,
    bay: 'canted',
    panel: white,
    homes: {
      // No. 80
      w171767454: {
        ...beside,
        side: 1,
        u: [0, 6.8],
        walls: [white, white],
        porch: 'canopy',
        paint: '#a2352c',
        dormer: [0.6, 2.7],
        gate: 8.3,
        ranges: [rear([0, 6.8], 12.2, 2.6)],
      },
      // No. 82
      w430417219: {
        ...beside,
        side: -1,
        u: [0, 6.9],
        ends: ['party', 'gable'],
        walls: [orange, orange],
        porch: 'canopy',
        paint: '#37444c',
        dormer: [0.4, 6.5],
        ranges: [wing([2.4, 6.9], 12.2)],
      },
    },
  },
  {
    spot: road(389.9, 12.45),
    ridge: 8.5,
    brick: red,
    ...clay,
    bay: 'bow',
    panel: white,
    homes: {
      // No. 84
      w171767414: {
        ...corner,
        side: 1,
        u: [0, 7.2],
        walls: [red, red],
        porch: 'arch',
        paint: '#2f4a3d',
        gate: 9.6,
        ranges: [rear([1.7, 6], 13.6, 3)],
        aerial: true,
      },
      // No. 86
      w430417220: {
        ...corner,
        side: -1,
        u: [0, 7.3],
        ends: ['party', 'gable'],
        walls: [red, white],
        porch: 'arch',
        paint: '#2a2d30',
        dormer: [0.4, 6.9],
        ranges: [rear([0, 7.3], 14.4, 2.9)],
      },
    },
  },
  {
    // No. 67. The other half, No. 65, is in thorntonSemis.ts with the same brick.
    spot: road(271.9, -13.7),
    ridge: 8.5,
    brick: warm,
    ...clay,
    bay: 'bow',
    panel: white,
    homes: {
      w1366971545: {
        ...beside,
        side: 1,
        u: [0, 7],
        walls: [warm, warm],
        porch: 'arch',
        paint: '#31475c',
        ranges: [rear([0, 7], 11.4)],
      },
    },
  },
  {
    spot: road(287.4, -14.25),
    ridge: 8.1,
    brick: plum,
    ...umber,
    bay: 'square',
    panel: umber.tile,
    homes: {
      // No. 69. Its south-east slope runs on over a low side range.
      w171767404: {
        side: 1,
        u: [-5, 5],
        ends: ['hip', 'hip'],
        walls: [plum, plum],
        bay: -2.4,
        porch: 'canopy',
        door: 0.7,
        paint: '#3d5a45',
        low: [[3.2, 1.7, 3]],
        high: [
          [0.7, 0.75, 1],
          [3.2, 1.7, 3],
        ],
        stack: -0.9,
        ranges: [
          { u: [5, 7.3], v: [0.3, 8.2], h: 3, top: 4.8, falls: 'out', front: 'window' },
          rear([1.7, 7.3], 11.5, 2.8),
        ],
      },
    },
  },
  {
    spot: road(305.6, -14.55),
    ridge: 8.4,
    brick: brown,
    ...russet,
    bay: 'square',
    panel: russet.tile,
    homes: {
      // No. 71
      w171767455: {
        ...beside,
        side: -1,
        u: [0, 7.2],
        walls: [brown, brown],
        porch: 'hood',
        paint: '#6d2f2c',
        dormer: [0.7, 3],
      },
      // No. 73, with the hip found in the survey.
      w1368814679: {
        ...beside,
        side: 1,
        u: [0, 7.1],
        walls: [brown, cream],
        porch: 'hood',
        paint: '#efece4',
        aerial: true,
      },
    },
  },
  {
    spot: road(324.9, -14.1),
    ridge: 8.4,
    brick: orange,
    ...clay,
    bay: 'canted',
    panel: cream,
    homes: {
      // No. 75
      w171767389: {
        ...corner,
        side: -1,
        u: [0, 6.8],
        walls: [orange, orange],
        porch: 'recess',
        paint: '#27303a',
        door: 5.7,
        gate: 8.6,
      },
      // No. 77
      w1368814681: {
        ...corner,
        side: 1,
        u: [0, 6.8],
        walls: [orange, orange],
        porch: 'recess',
        door: 5.7,
        paint: '#4f6b57',
        aerial: true,
      },
    },
  },
  {
    spot: road(340.8, -14.25),
    ridge: 8.1,
    depth: 7,
    brick: brown,
    ...clay,
    bay: 'bow',
    gable: true,
    panel: white,
    homes: {
      // No. 79
      w171767442: {
        side: -1,
        u: [-3.6, 3.6],
        ends: ['hip', 'hip'],
        walls: [brown, brown],
        bay: -1.7,
        porch: 'arch',
        door: 1.55,
        paint: '#39506b',
        low: [[2.95, 0.9, 2]],
        high: [
          [0.9, 0.6, 1],
          [2.45, 1.35, 2],
        ],
        stack: 1,
        gate: 4.7,
        ranges: [{ u: [-3.6, 3.6], v: [7, 11.2], h: 5.4 }],
      },
    },
  },
  {
    spot: road(350, -14.35),
    ridge: 8,
    brick: red,
    ...umber,
    bay: 'bow',
    gable: true,
    panel: white,
    homes: {
      // No. 81
      w171767427: {
        side: -1,
        u: [-4, 4],
        ends: ['hip', 'hip'],
        walls: [red, red],
        bay: 2,
        porch: 'canopy',
        door: -0.95,
        paint: '#2f4a3d',
        low: [[-2.8, 1.2, 2]],
        high: [
          [-0.95, 0.7, 1],
          [-2.7, 1.5, 3],
        ],
        stack: 'outside',
      },
    },
  },
  {
    spot: road(362.1, -14.45),
    ridge: 8,
    brick: plum,
    ...russet,
    bay: 'square',
    gable: true,
    panel: white,
    homes: {
      // No. 83
      w171767421: {
        side: -1,
        u: [-3.8, 3.8],
        ends: ['hip', 'hip'],
        walls: [plum, white],
        bay: 1.9,
        porch: 'arch',
        door: -1.1,
        paint: '#7a2f2a',
        low: [[-2.9, 0.9, 2]],
        high: [
          [-1.1, 0.7, 1],
          [-2.65, 1.3, 2],
        ],
        stack: -1,
        ranges: [rear([-3.8, 0.1], 12.6, 2.7)],
      },
    },
  },
  {
    spot: west(10.5, -0.55),
    ridge: 8.1,
    depth: 8.1,
    brick: red,
    ...russet,
    bay: 'square',
    panel: white,
    homes: {
      // No. 14 St Margaret's Road
      w172912760: {
        ...beside,
        side: -1,
        u: [0, 7],
        walls: [cream, cream],
        porch: 'arch',
        paint: '#5a3524',
        ranges: [flank([7, 10.2], [0.5, 5.6], cream), { u: [7, 10.2], v: [5.6, 8.1], h: 2.8 }],
      },
      // No. 16
      w172912763: {
        ...beside,
        side: 1,
        u: [0, 6.2],
        walls: [white, white],
        porch: 'arch',
        paint: '#2d3f57',
        low: [],
        high: [[4.7, 0.9, 2]],
        ranges: [flank([6.2, 9.2], [0.6, 6.2], red), { u: [6.2, 9.2], v: [6.2, 8.1], h: 2.8 }],
        aerial: true,
      },
    },
  },
  {
    spot: east(10.4, -0.55),
    ridge: 8.2,
    depth: 8.2,
    brick: red,
    ...clay,
    bay: 'square',
    panel: blush,
    homes: {
      // No. 18
      w172912840: {
        ...beside,
        side: -1,
        u: [0, 6.9],
        walls: [blush, blush],
        porch: 'arch',
        paint: '#e9e6dc',
        ranges: [flank([6.9, 10.1], [0.5, 5.5], blush), { u: [6.9, 10.1], v: [5.5, 8.2], h: 5, finish: blush }],
      },
      // No. 20
      w172912826: {
        ...beside,
        side: 1,
        u: [0, 6.6],
        walls: [white, white],
        porch: 'arch',
        paint: '#3c5a49',
        low: [[6.05, 0.7, 1]],
        high: [
          [4.6, 0.7, 1],
          [5.85, 0.9, 2],
        ],
        ranges: [
          flank([6.6, 9.6], [0.5, 5.5], white),
          { u: [6.6, 9.6], v: [5.5, 8.2], h: 5, finish: white },
          rear([0, 9.6], 10.7, 2.6),
        ],
        aerial: true,
      },
    },
  },
]

// Drives, paths and planting of Nos 14 to 20 St Margaret's Road.
const patch = (s: number, S: number, n: number, N: number): Vec2[] => [
  margaret(s, n),
  margaret(S, n),
  margaret(S, N),
  margaret(s, N),
]
const flags = 'flags:#cbc4b5',
  gravel = 'aggregate:#bcae93',
  concrete = 'asphalt:#c9c3b6',
  blocks = 'pavers:#b98a72'
const paving: [outline: Vec2[], finish: string][] = [
  [patch(-17.6, -14.5, 4.4, 9.6), concrete],
  [patch(-12.35, -11.3, 4.4, 10.4), flags],
  [patch(-1.5, 1.7, 4.4, 11.2), gravel],
  [patch(-3.4, -1.5, 9.6, 11.2), flags],
  [patch(4.9, 8.1, 4.4, 10.6), concrete],
  [patch(8.1, 11.2, 9.4, 10.7), flags],
  [patch(17.2, 24.3, 4.4, 10.7), blocks],
]
const lawns = [
  patch(-14.5, -12.35, 4.85, 10.1),
  patch(-11.3, -7.9, 4.85, 10.4),
  patch(-7.9, -1.5, 4.85, 9.6),
  patch(1.7, 4.9, 4.85, 11),
  patch(8.1, 15.2, 4.85, 9.4),
  patch(15.2, 17.2, 4.85, 10.7),
]
const privet = {
  core: ['#5f7e3f', '#58763b'],
  tints: ['#a4bb8b', '#b4c698'],
  rough: 0.05,
  sprays: 10,
  size: 0.42,
}
const laurel = {
  core: ['#6b8c4f', '#749556'],
  tints: ['#a3bf92', '#b4cb9e'],
  rough: 0.09,
  sprays: 16,
  size: 0.6,
}
const gold = { ...privet, core: ['#a79a3c', '#8d8f3d'], tints: ['#ecd95f', '#b9c06a'], rough: 0.2, sprays: 14 }

const place: Place = {
  at: margaret(3, 20),
  // The back fences run past the far side of Thornton Road.
  reach: 140,
  *paint(k) {
    for (const lawn of lawns) pave(k, lawn, -0.046, 'grass:#7d9c52')
    pave(k, patch(8.5, 14.6, 5.2, 6.7), -0.04, 'aggregate:#7a6552')
    for (const [outline, finish] of paving) pave(k, outline, -0.034, finish)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'privet') thicket(k, line, depth, height, privet)
      else if (kind === 'brick') gardenWall(k, line, height - 0.06, red)
      else if (kind === 'fence') boardFence(k, line, height)
      else if (kind === 'rear')
        along(k, line, 3, (w) => {
          k.box(0, height / 2, 0, w, height, 0.03, 'matte:#8f775b')
          k.box(-w / 2, height / 2, 0, 0.1, height + 0.16, 0.1, 'matte:#75604a')
        })
      else thicket(k, line, depth, height, laurel)
      yield
    }
    for (const [s, n, size, golden] of shrubs)
      thicket(
        k,
        [margaret(s - size * 0.22, n), margaret(s + size * 0.22, n)],
        size,
        size,
        golden ? gold : laurel
      )
    parkedCar(k, {
      way: 'w4076061',
      segment: 5,
      centre: car.at,
      yaw: car.yaw,
      paint: 4,
      scale: 1,
      height: 1,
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
