import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { gardenWall, hedge, sheet, shrub, threshold, walls, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import { tiled } from '../stationRoadParts'
import {
  cantedBay,
  iron,
  pierced,
  pipe,
  quad,
  rearWall,
  ridgeStack,
  sash,
  sill,
  slate,
  type Hole,
} from '../stationTerrace'
import {
  bays,
  brickWall,
  cars,
  hedgeLine,
  local,
  posts,
  road,
  shrubs,
  spot,
  substation,
  tables,
} from './plans/stationCorner'

// The grounds of Kett House, the forecourt of the Flying Pig and Claremont.
// Hedge, trees, car park and wall: Environment Agency 1 m lidar, 11 December
// 2019, and photographs and the site plan for Kett House, 25/04039/FUL. The bays,
// cars, shrubs and bollard spacing are estimates.
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// Claremont, about the 1860s: bay, doorway, brackets and stacks from
// https://capturingcambridge.org/hills-road-area/hills-road/1-claremont-hills-road/
// The order of its openings, the side and the rear are estimates.
// The pub's tables and paviours: Capturing Cambridge, uploaded in 2017.
// https://capturingcambridge.org/hills-road-area/hills-road/106-hills-road-the-crown-inn-the-flying-pig/
const tar = 'asphalt:#96928e',
  grass = 'grass:#6f8a4e',
  flags = 'flags:#b9b2a5',
  white = 'marking:#d8d6cc',
  brick = 'stock:#cfb892',
  timber = 'matte:#76543d'
const turf = -0.03,
  hard = -0.012,
  paint = -0.004

function* ground(k: Kit) {
  // Grass and beds round the corner and up to the drive
  tiled(
    k,
    [
      road(0, 8.1),
      [974, 1004.6],
      [971, 1004.5],
      [968.6, 1005.7],
      [966.8, 1007.7],
      [965.9, 1010.2],
      [965.95, 1011.6],
      [973.9, 1012],
      [981.3, 1014.4],
      [981.6, 1012.8],
      road(-0.9, 13.3),
      road(46.4, 13.3),
      road(45.2, 8.1),
    ],
    turf,
    grass
  )
  tiled(k, [road(-0.9, 13.3), [981.6, 1012.8], road(46.8, 14.6), road(46.4, 13.3)], hard, flags, -0.231, 1.4)
  yield
  // Drive, then the way down to the passage beside the wall
  tiled(k, [road(45.2, 8.1), road(48.9, 8.1), road(50.8, 14.7), road(46.8, 14.6)], hard, tar)
  tiled(
    k,
    [
      road(48.9, 8.1),
      road(55.7, 8.1),
      [1036.3, 1021.2],
      [1034.3, 1028.2],
      [1032.3, 1027.6],
      [1032.9, 1024.9],
      road(50.8, 14.7),
    ],
    turf,
    grass
  )
  tiled(
    k,
    [
      [1032.3, 1027.6],
      [1034.3, 1028.2],
      [1031.8, 1037.1],
      [1030, 1037.5],
    ],
    hard,
    tar
  )
  yield
  tiled(
    k,
    [
      [965.95, 1011.6],
      [973.9, 1012],
      [981.3, 1014.4],
      [978.9, 1025.9],
      [1004.4, 1031.9],
      [999.8, 1051.9],
      [1012.3, 1055.3],
      [1017.2, 1034.9],
      [1030, 1037.5],
      [1031.8, 1037.1],
      [1028.7, 1050.9],
      [1001.1, 1066.1],
      [995.35, 1057.45],
      [986.2, 1044.5],
      [983.3, 1040.4],
      [975.6, 1029],
      [970.3, 1021],
      [967.6, 1017],
      [966, 1013.5],
    ],
    hard,
    tar
  )
  yield
  for (const [front, yaw, n] of bays)
    for (let i = 0; i <= n; i++) {
      const at = (u: number, v: number) => local(front, yaw, i * 2.4 + u, v)
      tiled(k, [at(-0.05, 0), at(0.05, 0), at(0.05, 4.8), at(-0.05, 4.8)], paint, white)
    }
  yield
  // Red paviours before the pub, with a grey band along the front, and the yard beside it
  tiled(
    k,
    [
      [973.3, 1057.6],
      [977.5, 1065.6],
      [979.1, 1068.7],
      [986.9, 1067.05],
      [982, 1059.85],
      [974.9, 1050.05],
      [970, 1052.6],
    ],
    hard,
    'flags:#b07667',
    0.5,
    2
  )
  tiled(
    k,
    [
      [973.9, 1057.3],
      [978.1, 1065.3],
      [977.5, 1065.6],
      [973.3, 1057.6],
    ],
    paint,
    'flags:#8f8a84',
    0.5,
    2
  )
  const kerbside: Vec2[] = [
    [974.9, 1050.05],
    [973.4, 1044.7],
    [967.2, 1047.9],
    [970, 1052.6],
  ]
  tiled(k, kerbside, hard, 'flags:#b7b1a6', 0.9, 1.5)
  tiled(
    k,
    [
      [973.3, 1057.6],
      [970, 1052.6],
      [956.5, 1059.7],
      [958.5, 1065.4],
    ],
    hard,
    tar
  )
  yield
}

/** Round concrete bollard with a shallow top. */
function bollard(k: Kit, [x, z]: Vec2) {
  k.cyl(x, 0.41, z, 0.115, 0.125, 0.92, 'concrete:#bdb8ac', 10)
  k.cyl(x, 0.9, z, 0.06, 0.115, 0.06, 'concrete:#c7c2b6', 10)
}

/** Brown steel cabinet with louvred doors under a shallow lid. */
function cabinet(k: Kit) {
  const steel = 'metal:#4a3d35',
    dark = 'metal:#3a302a'
  k.at(substation[0], 0, substation[1], -0.231, () => {
    k.box(0, 0.03, 0, 3.1, 0.16, 3.5, 'concrete:#aaa598')
    k.box(0, 1.12, 0, 2.8, 2.1, 3.2, steel)
    k.box(0, 2.22, 0, 2.96, 0.12, 3.36, dark)
    k.box(0, 2.3, 0, 2.3, 0.06, 2.7, dark)
    // The doors face the road.
    for (const s of [-1, 1]) {
      k.box(s * 0.64, 1.1, -1.615, 1.22, 1.96, 0.03, '#51443b')
      for (let i = 0; i < 5; i++) k.box(s * 0.64, 1.62 + i * 0.07, -1.64, 0.8, 0.03, 0.03, dark)
      k.box(s * 0.1, 1.05, -1.65, 0.03, 0.24, 0.05, 'metal:#8d8a80')
    }
    k.box(0.64, 1.35, -1.636, 0.22, 0.2, 0.01, '#e3bd2f')
  })
}

function picnicTable(k: Kit) {
  for (const u of [-0.3, -0.1, 0.1, 0.3]) k.box(0, 0.73, u, 1.8, 0.04, 0.17, timber)
  for (const s of [-1, 1]) {
    k.box(0, 0.44, s * 0.66, 1.8, 0.04, 0.24, timber)
    k.box(s * 0.6, 0.4, 0, 0.07, 0.09, 1.5, timber)
    for (const t of [-1, 1]) k.rod(s * 0.6, 0.71, t * 0.2, s * 0.6, -0.05, t * 0.62, 0.045, timber, 5)
  }
}

function* objects(k: Kit) {
  terrain(k, () => hedge(k, hedgeLine, 1.6, 0.9, '#4a6b3a'))
  yield
  terrain(k, () => gardenWall(k, brickWall, 1.74, brick, 'stock:#b39d78', 0.24))
  yield
  terrain(k, () => {
    for (const p of posts) bollard(k, p)
    cabinet(k)
    for (const [[x, z], yaw] of tables) k.at(x, 0, z, yaw, () => picnicTable(k))
  })
  yield
  for (const line of shrubs) {
    thicket(k, line, 1.4, 0.85, { rough: 0.22, sprays: 5, size: 0.6 })
    yield
  }
  for (const [s, o, size, tint] of [
    [1.5, 10.9, 1, '#6b8a48'],
    [18.2, 12.1, 0.9, '#7f8f4c'],
    [21.4, 11.6, 1.1, '#56763f'],
    [43.8, 10.3, 0.8, '#8a8f52'],
  ] as const)
    shrub(k, ...road(s, o), size, tint)
  yield
  for (const car of cars) {
    parkedCar(k, {
      way: 'w1546121633',
      segment: 0,
      centre: spot(car),
      yaw: bays[car[0]][1],
      paint: car[2],
      scale: 1 - (car[2] % 3) * 0.05,
      height: 1,
    })
    yield
  }
}

const gault = 'stock:#aea69a',
  stone = 'stone:#d9caae',
  eaves = 6.9,
  crown = 9.2
/** Round-arched doorway in stone with a carved keystone. */
function archedDoor(k: Kit, x: number, step: number) {
  const r = 0.55,
    spring = 2.05,
    n = 10
  k.at(x, step, 0, 0, () => {
    k.box(0, 1.02, -0.12, 1.02, 2.04, 0.06, '#33403a')
    for (const s of [-1, 1])
      for (const [y, h] of [
        [0.48, 0.62],
        [1.38, 0.96],
      ])
        k.box(s * 0.24, y, -0.082, 0.36, h, 0.02, '#3f4d46')
    k.box(0, 2.07, -0.1, 1.1, 0.07, 0.1, '#dcd8cb')
    k.box(0, 2.34, -0.13, 1.06, 0.52, 0.03, 'glass:#59656a')
    // Corners of the opening above the arch, then the ring
    const on = (i: number, q: number): Vec2 => [
      -Math.cos((i / n) * Math.PI) * q,
      spring + Math.sin((i / n) * Math.PI) * q,
    ]
    for (let i = 0; i < n; i++) {
      const [a, b] = [on(i, r), on(i + 1, r)]
      quad(
        k,
        [a[0], a[1], 0.004],
        [b[0], b[1], 0.004],
        [b[0], spring + r + 0.02, 0.004],
        [a[0], spring + r + 0.02, 0.004],
        gault
      )
      const [c, d] = [on(i + 0.5, r + 0.11), Math.PI / 2 - ((i + 0.5) / n) * Math.PI]
      k.box(c[0], c[1], 0.03, 0.21, 0.24, 0.09, stone, 0, 0, d)
    }
    for (const s of [-1, 1]) {
      k.box(s * (r + 0.11), spring / 2, 0.03, 0.22, spring, 0.09, stone)
      k.box(s * (r + 0.11), spring, 0.05, 0.3, 0.12, 0.13, stone)
    }
    k.box(0, spring + r + 0.14, 0.07, 0.24, 0.42, 0.14, stone)
    k.box(0, -0.06, 0.2, 1.4, 0.16, 0.5, 'stone:#b5ad9e')
  })
}

/** Claremont, the west end of a terrace of three. Its roof runs on level into the others. */
function claremont(k: Kit, site: Feature) {
  walls(k, site, eaves, (elevation, base, i) => {
    const { w } = elevation
    if (i === 0)
      rearWall(
        k,
        w,
        base,
        [-3, 1.4].flatMap((x): Hole[] => [
          [x, 1, 0.95, 1.7],
          [x, 4.2, 0.95, 1.6],
        ]),
        eaves
      )
    if (i === 2) {
      const step = threshold(k, site, elevation, 0.7),
        upper = [-2.6, 0.7, 3.5].map((x): Hole => [x, 4.15, 0.95, 1.75]),
        low: Hole = [3.5, 1, 1, 1.9]
      pierced(k, [-w / 2, w / 2], [base, eaves], [...upper, low, [0.7, step, 1.1, 2.62]], gault)
      for (const hole of [...upper, low]) {
        const [x, y, a, h] = hole
        sash(k, hole, 1)
        sill(k, hole)
        k.box(x, y + h + 0.13, 0.02, a + 0.36, 0.26, 0.06, stone)
      }
      archedDoor(k, 0.7, step)
      cantedBay(k, -2.6, {
        half: [1.1, 0.62],
        d: 0.6,
        low: base,
        sill: 0.8,
        top: 3.1,
        wall: stone,
        frame: stone,
        cap: 'stone:#a99c88',
      })
      k.box(0, 3.62, 0.02, w, 0.12, 0.05, stone)
      // Brackets under the eaves
      for (let j = 0; j < 19; j++) {
        const x = (j / 18 - 0.5) * (w - 0.3)
        k.box(x, eaves - 0.17, 0.13, 0.11, 0.2, 0.26, stone)
        k.box(x, eaves - 0.31, 0.06, 0.09, 0.12, 0.12, stone)
      }
      k.box(0, eaves - 0.02, 0.16, w, 0.1, 0.32, stone)
      k.box(0, eaves + 0.08, 0.36, w, 0.11, 0.12, iron)
      pipe(k, w / 2 - 0.12, 0.09, base, eaves)
    }
    if (i === 3) {
      const holes: Hole[] = [
        [1.4, 1, 0.9, 1.7],
        [-1.2, 4.2, 0.9, 1.6],
      ]
      pierced(k, [-w / 2, w / 2], [base, eaves], holes, gault)
      for (const hole of holes) {
        sash(k, hole, 1)
        sill(k, hole)
        k.box(hole[0], hole[1] + hole[3] + 0.12, 0.012, 1.2, 0.24, 0.03, stone)
      }
      k.tri([-w / 2, eaves, 0], [w / 2, eaves, 0], [0, crown, 0], gault)
      const run = Math.hypot(w / 2, crown - eaves)
      for (const s of [-1, 1])
        k.box(
          (s * w) / 4,
          (eaves + crown) / 2 - 0.02,
          0.05,
          run,
          0.16,
          0.1,
          stone,
          0,
          0,
          -s * Math.atan2(crown - eaves, w / 2)
        )
    }
  })
  const p = site.points
  const at = (i: number, j: number, t: number, y: number): P3 => [
    p[i][0] + (p[j][0] - p[i][0]) * t,
    y,
    p[i][1] + (p[j][1] - p[i][1]) * t,
  ]
  const out = -0.05,
    [east, west] = [at(1, 2, 0.5, crown), at(3, 0, 0.5, crown)]
  sheet(k, [at(2, 1, out, eaves + 0.02), at(3, 0, out, eaves + 0.02), west, east], slate)
  sheet(k, [at(0, 3, out / 3, eaves + 0.04), at(1, 2, out / 3, eaves + 0.04), east, west], slate)
  k.rod(...west, ...east, 0.09, 'slate:#5f6265', 6)
  const yaw = Math.atan2(p[2][1] - p[3][1], p[3][0] - p[2][0])
  for (const t of [0.07, 0.95]) {
    const x = east[0] + (west[0] - east[0]) * t,
      z = east[2] + (west[2] - east[2]) * t
    k.at(x, 0, z, yaw, () => {
      ridgeStack(k, 0.75, 1.5, crown - 1, crown + 2.1, 4)
      for (const y of [0.7, 1.2]) k.box(0, crown + y, 0, 0.81, 0.09, 1.56, stone)
    })
  }
}

const place: Place = {
  *paint(k) {
    yield* ground(k)
    yield* objects(k)
  },
  homes: { w134806816: claremont },
}
export default place
