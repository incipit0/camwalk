import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { brick, pane, stained } from '../lasdunRange'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, gardenWall, pave, shrub, threshold } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import {
  bays,
  board,
  bollards,
  cars,
  drive,
  lawnWall,
  leaves,
  lifts,
  parked,
  posts,
  railings,
  redHedge,
  road,
  signWall,
} from './plans/fitzwilliamFront'

// Forecourt, drive, car park and cycle yard on the north and east sides of
// Fitzwilliam College. Drive, bay marks, lettering and the lawn wall: view of
// 8 April 2000 on cambridge2000.com. Forecourt, board, sign wall, posts, hedge and
// gates: Geograph 836614 (8 June 2008), 5151177 (3 June 2016), 6663649 and 6674901
// (24 September 2019). Extent of the tarmac and all trees: 1 m lidar, December
// 2019. Bumps, lift gates and stands: OpenStreetMap, December 2026.
// The game has level ground here, so the two or three real steps show as nosings.
// Estimates: number of bays, cars, shrubs, bollards, both lift gates, the shelter
// roof and the exact places of the board and the sign wall.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080653.html
// https://www.geograph.org.uk/photo/5151177
const tarmac = 'asphalt:#8c8a87',
  slabs = 'flags:#cbc4b4',
  blocks = 'pavers:#a9a69d',
  white = 'marking:#dcdacf',
  black = 'metal:#1d2022',
  steel = 'metal:#a9adad'
const ground = -0.012 // Tarmac, above the mapped footway and below the road.

/** Paint a frame at a map point, at ground level. */
const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  terrain(k, () => k.at(x, 0, z, yaw, paint))

/** Metres south-east along Huntingdon Road from the end of the drive, where it bends, then towards the college. */
const exit = (s: number, o: number): Vec2 => {
  const [x, z] = s < 0 ? [0.7573, 0.6531] : [0.7426, 0.6698]
  return [-789.6 + x * s - z * o, -1385.2 + z * s + x * o]
}
/**
 * Where the drive crosses the lowered pavement, from the kerb inwards. It leans
 * along the road by `lean` per metre and curves out by `flare` on each side.
 */
const mouth = (at: typeof road, s: number, lean: number, flare: number) => {
  const side = (hand: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 10,
        o = 5.97 - 2 * Math.cos(a)
      return at(s + lean * o + hand * (1.84 + flare * (1 - Math.sin(a))), o)
    })
  return [...side(-1), ...side(1).reverse()]
}

function* surfaces(k: Kit) {
  // The map leaves bare ground between its lawns and the drive and cycle yard.
  for (const lawn of [
    [
      [-800.8, -1381.2],
      [-796.1, -1377.1],
      [-806.8, -1359.4],
      [-809, -1352.8],
      [-809, -1346.8],
      [-810.6, -1347.6],
      [-817, -1350.1],
    ],
    [
      [-792.1, -1373.6],
      [-796.7, -1368.5],
      [-802.1, -1359.4],
      [-804.1, -1354.2],
      [-804.1, -1345.9],
      [-800.2, -1339],
      [-792.3, -1332.3],
      [-790.1, -1330.2],
      [-803.7, -1340.6],
      [-805, -1343.4],
      [-806, -1347.2],
      [-805.9, -1352.3],
      [-804.2, -1357.8],
      [-793.4, -1374.7],
    ],
    [
      [-693.2, -1287.4],
      [-720, -1237.7],
      [-721.2, -1238.4],
      [-704.2, -1269],
      [-704.6, -1280.1],
      [-705.3, -1280],
      [-699.3, -1289.1],
      [-698.2, -1291.3],
    ],
  ] as Vec2[][]) {
    pave(k, lawn, -0.046, 'grass:#78a556')
    yield
  }
  // One sheet of tarmac from the college wall to the far side of the car park
  const apron: Vec2[] = [
    [16.2, 17.05],
    [16, 12.35],
    [13.2, 7.6],
    [2.9, 7.5],
    [0, 1.7],
    [0, -1.85],
    [2.6, -1.85],
    [2.6, -3.3],
    [79, -3.2],
    [79, 1.8],
    [76.4, 2.4],
    [75.2, 9],
    [77, 17.1],
  ]
  pave(
    k,
    apron.map(([s, o]) => drive(s, o)),
    ground,
    tarmac
  )
  yield
  pave(k, mouth(road, 84.8, 0.0515, 1), ground, tarmac)
  pave(k, mouth(exit, 0, 0.259, 1.7), ground, tarmac)
  yield
  pave(
    k,
    [
      [-709, -1282.4],
      [-707.3, -1281.6],
      [-704.2, -1286.25],
      [-706.5, -1287.5],
      [-709.4, -1288.6],
      [-712.4, -1291.1],
      [-713.4, -1290.75],
      [-718.9, -1290.1],
      [-724.4, -1291.75],
      drive(2.7, -1.75),
      drive(2.7, -3.3),
      [-718.6, -1286.3],
      [-717.3, -1288.7],
      [-715.5, -1287.7],
      [-715, -1288.5],
      [-712.8, -1287.1],
      [-713.3, -1286.4],
      [-709.7, -1284.4],
    ],
    -0.031,
    slabs
  )
  yield
  // Cycle yard between the east range and the shelter
  pave(
    k,
    [
      [-709, -1282.4],
      [-704.6, -1280.1],
      [-704.2, -1269],
      [-707.9, -1271],
      [-722.9, -1243.5],
      [-728.5, -1246.2],
    ],
    -0.027,
    'asphalt:#a5a29d'
  )
  yield
  // Bed of the tree that stands between the drive and the loop
  const bed: Vec2[] = [drive(25.3, 2.7), drive(27.9, 2.7), drive(27.9, 5.1), drive(25.3, 5.1)]
  pave(k, bed, -0.004, 'grass:#7d9c52')
  along(k, [...bed, bed[0]], 3, (size) => k.box(0, 0.02, 0, size + 0.12, 0.16, 0.12, 'stone:#a9a397'))
  yield
}

// Strokes of the letters painted on the tarmac, in a cell 0.5 wide and 1 high.
const letters: Record<string, Vec2[][]> = {
  N: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  O: [
    [
      [0, 0],
      [0, 1],
      [0.5, 1],
      [0.5, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [0.5, 1],
      [0, 1],
      [0, 0],
      [0.5, 0],
    ],
    [
      [0, 0.5],
      [0.4, 0.5],
    ],
  ],
  X: [
    [
      [0, 0],
      [0.5, 1],
    ],
    [
      [0, 1],
      [0.5, 0],
    ],
  ],
  I: [
    [
      [0.25, 0],
      [0.25, 1],
    ],
  ],
  T: [
    [
      [0, 1],
      [0.5, 1],
    ],
    [
      [0.25, 0],
      [0.25, 1],
    ],
  ],
}

function* paintwork(k: Kit) {
  const across = Math.atan2(0.8791, 0.4768) // Local -Z points along the drive.
  terrain(k, () => {
    for (let i = 0; i <= bays.count; i++) {
      const [x, z] = drive(bays.from + i * 2.5, (bays.front + bays.back) / 2)
      k.at(x, 0, z, across, () => k.box(0, ground + 0.005, 0, bays.back - bays.front, 0.004, 0.09, white))
    }
    const [x, z] = drive(bays.from + bays.count * 1.25, bays.front)
    k.at(x, 0, z, across, () => k.box(0, ground + 0.005, 0, 0.09, 0.004, bays.count * 2.5, white))
  })
  yield
  // Speed bumps have no height, because feet follow the bare ground.
  for (const [at, to] of [
    [[-725, -1293.3], drive(4, 0)],
    [[-779.3, -1322.8], drive(75, 0)],
    [
      [-804.7, -1339.4],
      [-806.5, -1342.8],
    ],
    [
      [-805.5, -1358.5],
      [-794.5, -1375.8],
    ],
  ] as [Vec2, Vec2][])
    stand(k, at, yawOf(at, to) - Math.PI / 2, () => {
      for (const s of [-1, 1])
        for (const x of [-1.15, -0.4, 0.35, 1.1])
          k.convexGround(
            s > 0
              ? [
                  [x - 0.22, 1],
                  [x + 0.22, 1],
                  [x, 0.25],
                ]
              : [
                  [x + 0.22, -1],
                  [x - 0.22, -1],
                  [x, -0.25],
                ],
            ground + 0.006,
            white
          )
    })
  yield
  stand(k, drive(7.5, 0), across, () => {
    ;[...'NO EXIT'].forEach((c, i) => {
      for (const line of letters[c] ?? [])
        line.slice(1).forEach((b, j) => {
          const a = line[j]
          const p: Vec2 = [(i - 3.5) * 0.5 + a[0] * 0.66, -a[1] * 1.3],
            q: Vec2 = [(i - 3.5) * 0.5 + b[0] * 0.66, -b[1] * 1.3]
          k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
            k.box(0, ground + 0.005, 0, length(p, q) + 0.06, 0.004, 0.08, white)
          )
        })
    })
  })
  yield
  // A darker nosing marks each step on the way to the lodge.
  for (const [a, b] of [
    [
      [-709.8, -1285],
      [-708.7, -1284.5],
    ],
    [
      [-714.7, -1289.2],
      [-713.5, -1288.5],
    ],
    [
      [-712.3, -1287.8],
      [-711, -1287.1],
    ],
  ] as [Vec2, Vec2][])
    stand(k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yawOf(a, b), () =>
      k.box(0, -0.024, 0, 0.07, 0.004, 1.5, 'marking:#847d70')
    )
  yield
}

/** Black vertical bars between two rails, with spear heads. */
function bars(k: Kit, line: Vec2[]) {
  along(k, line, 1.4, (size) => {
    for (const s of [-1, 1]) k.box((s * (size - 0.05)) / 2, 0.96, 0, 0.06, 2, 0.06, black)
    for (const y of [0.18, 1.72]) k.box(0, y, 0, size, 0.045, 0.02, black)
    const n = Math.round(size / 0.13)
    for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, 0.98, 0, 0.02, 1.8, 0.02, black)
  })
}

function* furniture(k: Kit) {
  gardenWall(k, lawnWall, 0.34, brick, 'stock:#8b7f7b', 0.22)
  yield
  for (const line of railings) bars(k, line)
  for (const leaf of leaves) bars(k, leaf)
  yield
  // Brick sign wall between two concrete blocks
  const [a, b] = signWall
  stand(k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yawOf(a, b), () => {
    k.box(0, 0.4, 0, 2.2, 1.04, 0.24, brick)
    k.box(0, 0.96, 0, 2.24, 0.1, 0.28, 'stock:#6d6a70')
    for (const s of [-1, 1]) k.box(s * 1.28, 0.42, -0.06, 0.4, 1.1, 0.42, stained)
    k.box(0, 0.5, 0.125, 1.72, 0.68, 0.02, '#26282b')
    for (const [y, text, w] of [
      [0.65, 'FITZWILLIAM', 1.5],
      [0.37, 'COLLEGE', 1],
    ] as const)
      k.sign(0, y, 0.139, w, 0.24, text, '#26282b', '#d9a62c', 0, { weight: 500, height: 0.78, border: false })
    k.box(0, 0.9, 0.16, 0.3, 0.14, 0.12, '#e4e2d8')
  })
  yield
  // Board beside the road, seen from both directions along it
  stand(k, board, yawOf(road(98.35, 0), road(97.35, 0)), () => {
    for (const s of [-1, 1]) k.box(s * 0.68, 0.45, -0.03, 0.07, 1.3, 0.07, '#8b8778')
    k.box(0, 0.925, 0, 1.7, 0.95, 0.05, '#25282a')
    k.box(0, 1.42, 0, 1.76, 0.06, 0.09, '#b9b7ad')
    for (const y of [0.48, 1.37]) k.box(0, y, 0.027, 1.64, 0.014, 0.006, '#c9bf9c')
    for (const s of [-1, 1]) k.box(s * 0.815, 0.925, 0.027, 0.014, 0.89, 0.006, '#c9bf9c')
    for (const [y, text, w] of [
      [1.13, 'FITZWILLIAM', 1.5],
      [0.73, 'COLLEGE', 1.04],
    ] as const)
      k.sign(0, y, 0.031, w, 0.3, text, '#25282a', '#d8c78e', 0, { weight: 500, height: 0.8, border: false })
  })
  thicket(k, redHedge, 0.8, 0.75, {
    rough: 0.16,
    sprays: 9,
    size: 0.42,
    core: ['#b97f76', '#a8726b'],
    tints: ['#d98592', '#c06f80', '#cf917f', '#b0657a'],
  })
  yield
  // Advance sign for the one-way drive, two lines of timber posts and bollards
  stand(k, road(91.5, 5.2), yawOf(road(91.5, 0), road(90.5, 0)), () => {
    k.cyl(0, 1.35, 0, 0.038, 0.038, 2.9, steel, 8)
    k.box(0, 2.15, 0.045, 0.64, 0.5, 0.02, '#1f55b5')
    k.box(0, 2.62, -0.045, 0.72, 0.4, 0.02, '#8d9292')
    k.box(-0.06, 2.24, 0.057, 0.3, 0.07, 0.006, '#f3f2ec')
    for (const s of [-1, 1]) k.box(0.11, 2.24 + s * 0.045, 0.057, 0.17, 0.06, 0.006, '#f3f2ec', 0, 0, -s * 0.78)
    k.sign(0, 2.02, 0.057, 0.56, 0.14, 'ONE WAY', '#1f55b5', '#f3f2ec', 0, {
      font: 'Arial,sans-serif',
      height: 0.72,
      border: false,
    })
  })
  terrain(k, () => {
    for (const [x, z] of posts) k.box(x, 0.75, z, 0.14, 1.7, 0.14, 'matte:#b08e66')
    for (const [x, z] of bollards) {
      k.cyl(x, 0.42, z, 0.075, 0.08, 1, '#dad8ce', 10)
      k.cyl(x, 0.95, z, 0.03, 0.075, 0.07, '#dad8ce', 10)
    }
  })
  for (const [at, [u, v]] of lifts)
    stand(k, at, yawOf([0, 0], [u, v]), () => {
      k.box(0, 0.5, 0, 0.28, 1.05, 0.3, '#e9e7de')
      k.box(0, 1.05, 0, 0.32, 0.07, 0.34, '#c9382f')
      // Arm upright, 3.4 m long, with red bands
      for (let i = 0; i < 6; i++)
        k.box(
          0.06 + i * 0.06,
          1.1 + i * 0.56,
          0.2,
          0.09,
          0.57,
          0.05,
          i % 2 ? '#c9382f' : '#efede5',
          0,
          0,
          -0.107
        )
    })
  yield
}

function* planting(k: Kit) {
  // Loose shrubs in the belt between the car park and the footway
  for (const [s, o, size, tint] of [
    [50, 11, 1.1, '#55753f'],
    [44.5, 12.6, 1.3, '#4d6c3b'],
    [36, 14.4, 1, '#66824a'],
    [27, 16.3, 1.25, '#557541'],
    [21, 13.2, 1.1, '#5d7b44'],
    [15, 18.8, 1.35, '#4d6c3b'],
    [7, 16.2, 1.2, '#5a7843'],
    [2, 21.6, 1.1, '#67834b'],
    [-8, 19.5, 1.3, '#516f3d'],
    [-14, 25.5, 1.2, '#5d7b44'],
  ] as const) {
    shrub(k, ...road(s, o), size, tint)
    yield
  }
  // The small tree and ferns on the lawn in front of the lodge
  shrub(k, -706.4, -1291.4, 1.9, '#8a9a4c')
  shrub(k, -704.3, -1293.4, 0.8, '#6d8a45')
  yield
}

/** Galvanised stand and a parked bicycle drawn as flat bars, seen from both sides. */
function parkedCycle(k: Kit, tint: string) {
  const both = (points: Vec2[], finish: string) => {
    for (const z of [-0.012, 0.012])
      for (let i = 2; i < points.length; i++) {
        const p = z > 0 ? [points[0], points[i - 1], points[i]] : [points[0], points[i], points[i - 1]]
        k.tri([...p[0], z], [...p[1], z], [...p[2], z], finish)
      }
  }
  const bar = (a: Vec2, b: Vec2, r: number, finish: string) => {
    const d = length(a, b),
      n: Vec2 = [((a[1] - b[1]) / d) * r, ((b[0] - a[0]) / d) * r]
    both(
      [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ],
      finish
    )
  }
  for (const x of [-0.52, 0.52]) {
    const rim = (i: number, r: number): Vec2 => [
      x + r * Math.cos((i * Math.PI) / 5),
      0.34 + r * Math.sin((i * Math.PI) / 5),
    ]
    for (let i = 0; i < 10; i++)
      both([rim(i, 0.33), rim(i + 1, 0.33), rim(i + 1, 0.29), rim(i, 0.29)], '#1e1f20')
  }
  const crank: Vec2 = [-0.08, 0.32],
    seat: Vec2 = [-0.2, 0.82],
    head: Vec2 = [0.36, 0.8]
  for (const [a, b] of [
    [crank, seat],
    [crank, head],
    [seat, head],
    [[-0.52, 0.34], crank],
    [[-0.52, 0.34], seat],
    [
      [0.52, 0.34],
      [0.33, 0.95],
    ],
  ] as [Vec2, Vec2][])
    bar(a, b, 0.018, tint)
  k.box(-0.22, 0.9, 0, 0.24, 0.05, 0.12, '#222324')
  k.box(0.32, 0.97, 0, 0.05, 0.04, 0.5, '#2b2d2e')
}

/** Open cycle shelter on steel posts. Its shallow roof is clear, as the broken lidar returns suggest. */
function shelter(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 4) return
  terrain(k, () => k.convexGround(p, -0.02, 'asphalt:#a5a29d'))
  const w = length(p[0], p[1]),
    d = length(p[1], p[2])
  const x = (p[0][0] + p[2][0]) / 2,
    z = (p[0][1] + p[2][1]) / 2,
    yaw = yawOf(p[0], p[1])
  // Follow the slope along the shelter, which rises 0.25 m to the north.
  const ends = [-1, 1].map((s) => {
    const face = { a: p[0], b: p[1], w, h: 0, x, z, yaw }
    return threshold(k, site, face, (s * w) / 2)
  })
  const foot = (u: number) => ends[0] + (u / w + 0.5) * (ends[1] - ends[0])
  k.at(x, 0, z, yaw, () => {
    const n = 8,
      curve = [-1, -0.6, -0.2, 0.2, 0.6, 1].map((v): Vec2 => [(v * (d - 0.2)) / 2, 2.3 + 0.32 * (1 - v * v)])
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * (w - 0.3),
        y = foot(u)
      for (const s of [-1, 1]) k.box(u, y + 1.1, s * (d / 2 - 0.25), 0.07, 2.5, 0.07, black)
      k.box(u, y + 2.32, 0, 0.05, 0.08, d - 0.4, black)
    }
    curve.slice(1).forEach(([Z, Y], i) => {
      const [v, y] = curve[i],
        l = -w / 2,
        r = w / 2,
        a = foot(l),
        b = foot(r),
        sheet = 'plateGlass:#c3cdce'
      k.tri([l, Y + a, Z], [r, Y + b, Z], [r, y + b, v], sheet)
      k.tri([l, Y + a, Z], [r, y + b, v], [l, y + a, v], sheet)
    })
    // Bars along the side towards Murray Edwards College
    for (const y of [0.15, 1.1, 1.75])
      k.box(
        0,
        y + (ends[0] + ends[1]) / 2,
        d / 2 - 0.12,
        w - 0.2,
        0.04,
        0.025,
        black,
        0,
        0,
        Math.atan2(ends[1] - ends[0], w)
      )
    for (let i = 1; i < 104; i++) {
      const u = (i / 104 - 0.5) * (w - 0.3)
      k.at(u, foot(u), d / 2 - 0.12, 0, () => {
        pane(k, -0.013, 0.013, 0.1, 1.85, 0.004, black)
        k.at(0, 0, 0, Math.PI, () => pane(k, -0.013, 0.013, 0.1, 1.85, 0.004, black))
      })
    }
    const tints = ['#7b2f2c', '#2c4a63', '#3c3f42', '#d2d0c8', '#35573f', '#1f2224']
    for (let i = 0; i < 26; i++) {
      const u = -w / 2 + 1.3 + i * 1.12
      if (u > w / 2 - 0.9) break
      k.at(u, foot(u), -0.15, Math.PI / 2, () => {
        for (const s of [-1, 1]) k.box(s * 0.36, 0.38, 0.09, 0.045, 0.8, 0.045, steel)
        k.box(0, 0.78, 0.09, 0.76, 0.045, 0.045, steel)
        if ((i * 7) % 5 < 2) parkedCycle(k, tints[i % 6])
      })
    }
  })
}

const place: Place = {
  *paint(k) {
    yield* surfaces(k)
    yield* paintwork(k)
    yield* furniture(k)
    yield* planting(k)
    const facing = Math.atan2(0.4768, -0.8791)
    for (const [bay, tint, reversed] of cars) {
      parkedCar(k, {
        way: 'w100307863',
        segment: 1,
        centre: parked(bay),
        yaw: facing + (reversed ? Math.PI : 0),
        paint: tint,
        scale: 1 - (tint % 3) * 0.05,
        height: tint % 2 ? 1.05 : 0.98,
      })
      yield
    }
  },
  ribbon(k, f, index, section) {
    if (f.id === 'w4195889') {
      // Each end widens where it meets Huntingdon Road.
      strip(k, section, -1.8, 1.8, tarmac, ground, index ? 0 : 5.5 / section.d, index === 11 ? 0.46 : 1)
    } else if (f.id === 'w1532421695')
      strip(k, section, -1.45, 1.45, blocks, -0.016, 0, index ? 1 - 4.05 / section.d : 1)
    else if (f.id === 'w1240760095' && index)
      strip(k, section, -0.85, 0.85, blocks, -0.022, index === 1 ? 0.45 : 0)
  },
  homes: { w155187232: shelter },
}
export default place
