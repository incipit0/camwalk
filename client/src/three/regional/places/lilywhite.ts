import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { homePlans } from '../homePlan'
import { apron, brown, forwardHalf, terraceRail } from '../lilywhiteParts'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, hedge, lampColumn, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import {
  arm,
  brickwork,
  canopy,
  canopyPosts,
  cubes,
  drive,
  fences,
  hedges,
  lamps,
  posts,
  seat,
} from './plans/lilywhite'

// Streets, gardens and lawn of Lilywhite Drive.
// Paving, path with dark bands, parking, hedges, brick garden wall, lawn with its white posts and the
// metal roof at the southern flats: photographs from the air, Rightmove 174002846, 2026.
// Railings, forked rainwater pipes and the brick courses which stand out on the forward halves of the
// houses: sales particulars of number 26, June 2019,
//   https://media.onthemarket.com/properties/7054044/992934314/document-0.pdf
// The mapped ways come from OpenStreetMap. Estimated from the photographs, to a metre or two: every
// other position here, the size of the back gardens, and the heights of trees, posts and hedges.
const blocks = 'setts:#dcf2ff',
  pale = 'pavement:#cfcac0',
  dark = 'setts:#8494a4',
  slab = 'flags:#d6d1c6',
  line = 'matte:#d9d8d2',
  bronze = 'matte:#7f7466',
  white = 'matte:#e9e8e3',
  oak = 'matte:#a87443'

const narrow = {
  low: [
    ...['w485473672', 'w579402783', 'w579402782', 'w579402781', 'w579402780', 'w579402779'],
    ...['w579402778', 'w579402777', 'w579402776', 'w579402775', 'w579402774'],
    ...['w579402769', 'w579402770', 'w579402771', 'w579402772', 'w579402773', 'w485473674'],
  ],
  numbered: ['w485473673', 'w579402788', 'w579402787', 'w579402786', 'w579402785', 'w579402784'],
  lawn: ['w439764411', 'w579402793', 'w579402792', 'w579402791', 'w579402790', 'w579402789'],
  pair: ['w439764408', 'w439764409'],
}

/** Lines across a row of parking spaces. */
function bays(k: Kit, at: (s: number, r: number) => Vec2, [from, to]: Vec2, [near, far]: Vec2, step: number) {
  const n = Math.round((to - from) / step)
  for (let i = 0; i <= n; i++) {
    const s = from + ((to - from) * i) / n
    pave(k, [at(s - 0.05, near), at(s + 0.05, near), at(s + 0.05, far), at(s - 0.05, far)], 0.006, line)
  }
}
const quad = (at: (s: number, r: number) => Vec2, [s, S]: Vec2, [r, R]: Vec2): Vec2[] => [
  at(s, r),
  at(S, r),
  at(S, R),
  at(s, R),
]

function* fronts(k: Kit) {
  // Each from the walls of a row to the kerb or to the back of the pavement.
  for (const [near, far] of [
    [
      [289.4, -1375.6, 312.1, -1396.8],
      [294.4, -1375.5, 309.9, -1387.6],
    ],
    [
      [312.1, -1396.8, 328.3, -1411.9],
      [309.9, -1387.6, 330.9, -1406.8],
    ],
    [
      [330.8, -1356, 309.4, -1377.5],
      [333.3, -1360.9, 311, -1382.1],
    ],
    [
      [321.4, -1389.5, 342.9, -1367.7],
      [315.6, -1386.3, 337.6, -1365.3],
    ],
  ] as const)
    yield* apron(
      k,
      [
        [near[0], near[1]],
        [near[2], near[3]],
      ],
      [
        [far[0], far[1]],
        [far[2], far[3]],
      ],
      -0.004,
      blocks
    )
  // Drives beside the lawn end at the back of the pavement.
  yield* apron(
    k,
    [
      [336.3, -1431.8],
      [378.2, -1474.3],
    ],
    [
      [343.7, -1432.8],
      [374.1, -1464.9],
    ],
    -0.004,
    blocks
  )
  yield* apron(
    k,
    [
      [378.9, -1471.5],
      [401.1, -1450.5],
    ],
    [
      [380.7, -1465],
      [402.8, -1445.2],
    ],
    -0.004,
    blocks
  )
  yield* apron(
    k,
    [
      [348.8, -1417.4],
      [368.6, -1398],
    ],
    [
      [353.6, -1417.4],
      [374.3, -1400.1],
    ],
    -0.004,
    blocks
  )
  yield* apron(
    k,
    [
      [337.7, -1427.3],
      [345.8, -1420.1],
    ],
    [
      [342.4, -1427],
      [350.6, -1420.2],
    ],
    -0.004,
    blocks
  )
  // In front of the neighbours on the south-west side
  yield* apron(k, [arm(29.6, 3.12), arm(0, 3.12)], [arm(29.6, 4.72), arm(0, 4.72)], -0.004, blocks)
}

function* driveSides(k: Kit) {
  // Path with dark bands from the lawn to the southern arm
  yield* apron(k, [drive(3.3, -8.4), drive(52.4, -8.4)], [drive(3.3, -6.4), drive(52.4, -6.4)], -0.006, pale)
  for (let s = 4.2; s < 52; s += 1.35) pave(k, quad(drive, [s, s + 0.16], [-8.4, -6.4]), 0.006, dark)
  yield
  // Parking along both sides, then in front of the way in to the flats
  yield* apron(k, [drive(10, -5.7), drive(20.4, -5.7)], [drive(10, -3.12), drive(20.4, -3.12)], -0.005, blocks)
  yield* apron(k, [drive(24, -5.7), drive(34, -5.7)], [drive(24, -3.12), drive(34, -3.12)], -0.005, blocks)
  yield* apron(k, [drive(9.6, 3.12), drive(40.6, 3.12)], [drive(9.6, 8.4), drive(40.6, 8.4)], -0.005, blocks)
  bays(k, drive, [10, 20.4], [-5.6, -3.2], 5.2)
  bays(k, drive, [24, 34], [-5.6, -3.2], 5)
  bays(k, drive, [16, 23.2], [3.6, 8.2], 2.4)
  bays(k, drive, [26.2, 32.4], [3.6, 8.2], 3.1)
  bays(k, drive, [35.4, 40.4], [3.6, 8.2], 2.5)
  yield
  yield* apron(k, [arm(9.6, -3.12), arm(29.6, -3.12)], [arm(9.6, -10.2), arm(29.6, -10.2)], -0.005, blocks)
  bays(k, arm, [15, 29.4], [-8, -3.6], 2.4)
  pave(k, canopy, -0.003, blocks)
  yield
}

function* planting(k: Kit) {
  for (const [path, depth, height] of hedges) {
    hedge(k, path, height, depth, '#6d8a45')
    yield
  }
  // Mixed shrubs below the garden wall and in the beds between the spaces
  for (const [s, r, size, tint] of [
    [12, -9.9, 0.9, '#6b8546'],
    [15.5, -10.2, 1.1, '#55753a'],
    [19, -10.4, 0.8, '#87924f'],
    [22.6, -10.6, 1.2, '#5f7f45'],
    [29.4, -11.3, 1, '#74884f'],
    [33, -11.8, 1.2, '#55753a'],
    [37, -12.2, 0.9, '#8a9a5a'],
    [44, -11.6, 1, '#5f7f45'],
    [21.6, -4.2, 0.6, '#7d9150'],
    [23, -5, 0.7, '#6b8546'],
    [15.4, 10.6, 0.9, '#5a7a42'],
    [21, 10.5, 1, '#74884f'],
    [30, 10.4, 0.9, '#5f7f45'],
    [37, 10.2, 1, '#6b8546'],
  ] as [number, number, number, string][])
    shrub(k, ...drive(s, r), size, tint)
  yield
}

function* lawn(k: Kit) {
  // Slabs across the lower path and at the north entrance, then stepping stones towards the drive
  for (const [x, z, yaw, w] of [
    [371.4, -1432.6, 1.9, 3.2],
    [373.7, -1432.3, 1.2, 2.8],
    [376.2, -1431.9, 1.9, 3.2],
    [379.7, -1430.9, 1.1, 3],
    [382.2, -1429.8, 1.8, 3.3],
    [377.7, -1451.4, 0.1, 5],
    ...Array.from({ length: 8 }, (_, i): [number, number, number, number] => {
      const a = 0.3 + i * 0.16
      return [389 + 6.5 * Math.cos(a) - 4, -1424 + 8 * Math.sin(a), 0.4 - a, 1.1]
    }),
  ] as [number, number, number, number][]) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const at = (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c]
    pave(k, quad(at, [-w / 2, w / 2], [-0.2, 0.2]), -0.002, slab)
  }
  yield
  terrain(k, () => {
    for (const [x, z, height] of posts) k.cyl(x, height / 2 - 0.1, z, 0.05, 0.05, height + 0.2, white, 8)
    for (const [i, [x, z]] of cubes.entries())
      k.at(x, 0, z, 0.3 + i * 0.7, () => k.box(0, 0.2, 0, 0.46, 0.5, 0.46, 'matte:#6f6b66'))
    // Broad timber seat without a back
    k.at(seat.at[0], 0, seat.at[1], seat.yaw, () => {
      for (const x of [-0.62, 0.62]) k.box(x, 0.18, 0, 0.12, 0.44, 0.6, 'matte:#6f6b66')
      for (let i = 0; i < 5; i++) k.box(0, 0.43, -0.28 + i * 0.14, 1.7, 0.06, 0.12, oak)
    })
  })
  yield
}

/** Metal roof on slim posts over the way in to the southern flats. */
function shelter(k: Kit) {
  const [a, b, , d] = canopy
  const yaw = Math.atan2(-(a[1] - b[1]), a[0] - b[0])
  const wide = Math.hypot(a[0] - b[0], a[1] - b[1]),
    deep = Math.hypot(a[0] - d[0], a[1] - d[1])
  const x = (b[0] + d[0]) / 2,
    z = (b[1] + d[1]) / 2
  rigid(k, k.ground(x, z), () => {
    k.at(x, 0, z, yaw, () => {
      k.box(0, 2.83, 0, wide - 0.04, 0.3, deep - 0.04, bronze)
      k.box(0, 2.66, 0, wide - 0.3, 0.04, deep - 0.3, 'matte:#d8d4ca')
    })
    for (const [u, w] of canopyPosts) k.cyl(u, 1.3, w, 0.05, 0.05, 2.75, bronze, 10)
  })
}

const place: Place = {
  ribbon(k, f, _, s) {
    if (f.id !== 'w397118956') {
      // Asphalt between level pavements. The parking and forecourts lie over these.
      const { half } = s
      strip(k, s, -half, half, 'asphalt:#c6c1b7', -0.009)
      for (const side of [-1, 1]) {
        strip(k, s, side * half, side * (half + 1.5), 'pavement:#cbc5b9', -0.02)
        strip(k, s, side * half, side * (half + 0.16), dark, -0.014)
      }
      return
    }
    // The blocks run from house to house. A flush line of darker ones marks the lane.
    strip(k, s, -3.2, 3.2, blocks, -0.012)
    for (const side of [-1, 1]) strip(k, s, side * 2.92, side * 3.14, dark, -0.001)
  },
  *paint(k) {
    yield* fronts(k)
    yield* driveSides(k)
    yield* lawn(k)
    yield* planting(k)
    for (const fence of fences) {
      boardFence(k, fence, 1.8, '#7b6a53')
      yield
    }
    gardenWall(k, brickwork, 1.95, brown, 'matte:#6a635d')
    for (const lamp of lamps) lampColumn(k, ...lamp, 5, 'metal:#7d8284')
    shelter(k)
    yield
    for (const [ids, top] of [
      [narrow.low, 6.4],
      [[...narrow.lawn, ...narrow.pair, ...narrow.numbered], 9.6],
    ] as const)
      for (const id of ids) {
        for (const plan of homePlans.get(id) ?? []) forwardHalf(k, plan, top)
        yield
      }
    for (const [ids, from, back] of [
      [narrow.numbered, 4.9, 8.2],
      [narrow.lawn, 3.95, 6.75],
      [narrow.pair, 3.95, 5.75],
    ] as const)
      for (const id of ids) {
        for (const plan of homePlans.get(id) ?? []) terraceRail(k, plan, from, back)
        yield
      }
  },
}
export default place
