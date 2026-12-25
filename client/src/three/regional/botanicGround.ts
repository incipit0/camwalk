import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { bicycle } from '../furniture'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { arrow, bollard, column, cycle } from './madingleyFurniture'
import {
  beside,
  blisters,
  dropped,
  kerb,
  landing,
  low,
  paint,
  patch,
  road as tarLevel,
  strip,
  stripe,
  type Edge,
} from './madingleyRoad'
import { parkedCar } from './parking'
import { alongParts, cycleStand, hedge, sheet, shrub, walls, type P3 } from './placeParts'
import * as plan from './places/plans/botanicCorner'
import { local, ninety, road } from './places/plans/botanicCorner'
import { thicket } from './ruralParts'
import {
  darkTar,
  dots,
  footTar,
  granite,
  greySlabs,
  guard,
  lights,
  redBlock,
  tar,
  tiled,
  white,
  yellow,
} from './stationRoadParts'
import { light, panel, quad } from './stationTerrace'

// Ground of the Hills Road junction, the memorial corner, Botanic House and the
// garden behind them. It is painted 6 mm up, like Station Road, and shares its
// levels where the two sheets of asphalt meet at x 944.
const top = 0.001,
  hard = -0.018,
  soil = -0.036
const clay = 'pavers:#aa8c7c',
  pale = 'flags:#bdb8ad',
  apron = 'flags:#c3b9aa',
  bark = 'aggregate:#75624c',
  red = 'asphalt:#a5655a',
  parkTar = 'asphalt:#a39d98',
  buff = 'tactile:#cdbf9f'

const house = region.buildings.find((b) => b.id === 'w141329836')!.points
const south = [house[17], ...house.slice(0, 9)],
  north = house.slice(8)
/** The shop fronts, from Claremont to the corner of Station Road. */
const shops: Vec2[] = [
  [924.2, 956.1],
  [926.9, 960.9],
  [929.6, 965.8],
  [932.9, 971.9],
  [935.9, 977],
  [939.9, 981.2],
  [943.3, 983.2],
]
const crossing: Vec2 = [938.5, 1005.4]
const eastEdge = dropped(plan.eastKerb),
  westEdge = dropped(plan.westKerb, [crossing])
/** Straight kerbs of the standard road, for its lanes and lines. */
const eastSide = [road(5.6, -4), ...plan.eastKerb],
  westSide = [road(0, 4), ...plan.westKerb]

export function* surfaces(k: Kit) {
  // Meets the sheet of Station Road along x 944 and runs just over the standard road,
  // whose paler tar would show between this sheet and the one from Glisson Road.
  tiled(
    k,
    [
      road(0, -4),
      ...eastEdge.line.filter(([, z]) => z > 978.5),
      [944, 1012],
      // Station Road cuts straight across the bend of the kerb here.
      [945.12, 1013.69],
      ...westEdge.line.filter(([x, z]) => z > 982.3 && x < 943.6).reverse(),
      road(0, 4),
    ],
    tarLevel,
    tar
  )
  yield
  terrain(k, () => {
    for (const [x, z, yaw, w, d] of [
      [934.5, 990.7, 0.33, 1.3, 6],
      [939.8, 1004.2, 0.66, 1, 4],
      [937.6, 986.4, 1.2, 1.2, 3.4],
    ])
      k.at(x, 0, z, yaw, () =>
        strip(
          k,
          [
            [0, -d / 2],
            [0, d / 2],
          ],
          -w / 2,
          w / 2,
          patch,
          patch,
          darkTar
        )
      )
    // The dark channel of each kerb takes the first 0.2 m.
    strip(k, [road(0, -4), road(29.4, -4)], 0.21, 1.42, patch, patch, red)
    strip(k, [road(0, 4), road(24.2, 4)], -1.42, -0.21, patch, patch, red)
    strip(k, plan.westKerb.slice(0, 5), -1.42, -0.21, patch, patch, red)
  })
  yield
}

export function* footways(k: Kit) {
  // Red blocks from the shops to the kerb, then a short ramp to the flush apron
  tiled(k, [...eastEdge.line, [944, 983.4], shops[6], shops[5], shops[4], shops[3]], top, redBlock, -0.9, 1.5)
  const [s, S] = [22.5, 23.4]
  const near = road(s, -7.23)
  terrain(k, () => {
    const [a, b, c, d]: P3[] = [
      [road(s, -5.7)[0], -0.047, road(s, -5.7)[1]],
      [road(S, -5.7)[0], top, road(S, -5.7)[1]],
      [shops[3][0], top, shops[3][1]],
      [near[0], -0.047, near[1]],
    ]
    k.tri(a, b, c, redBlock)
    k.tri(a, c, d, redBlock)
  })
  tiled(k, [road(5.35, -5.73), road(s, -5.73), near, shops[2], shops[1], shops[0]], -0.047, apron, -0.9, 1.4)
  tiled(
    k,
    [road(3.3, -4.02), road(5.35, -4.02), shops[0], [931.4, 952.1], [931.1, 949.6], [920.5, 955.4]],
    hard,
    apron,
    -0.9,
    1.4
  )
  tiled(
    k,
    [
      [931.4, 952.1],
      [934.1, 956.8],
      [936.8, 961.6],
      [940.2, 967.8],
      [942.7, 972],
      [945.3, 974.7],
      [948.7, 975.6],
      [947.1, 954.4],
      [943.8, 948.8],
    ],
    hard,
    parkTar
  )
  yield
  // Clay pavers round the memorial, from the kerb to the railings, and asphalt inside the gate
  const [hinge, pier] = [plan.leaves[0][0], plan.leaves[1][0]]
  tiled(
    k,
    [
      ...westEdge.line.filter(([x]) => x < 943.6),
      ...plan.southRail.slice(0, 8).reverse(),
      hinge,
      road(23.4, 5.85),
    ],
    top,
    clay
  )
  tiled(
    k,
    [
      [906.9, 986],
      [909.4, 977.8],
      [912.6, 977],
      [913.5, 977.2],
      hinge,
      pier,
      [915.6, 984.6],
      [915.35, 988.6],
      [912.9, 988],
      [908.7, 989],
      [907.3, 988.9],
    ],
    hard,
    footTar
  )
  yield
  // Flags before No. 90, behind the standard raised pavement, and the drive beside it
  tiled(
    k,
    [
      road(5.4, 5.8),
      road(23.4, 5.8),
      hinge,
      [913.5, 977.2],
      [911.6, 976.75],
      ninety(-0.5, 5.4),
      ninety(14.7, 5.4),
    ],
    hard,
    pale,
    0.5,
    1.5
  )
  tiled(
    k,
    [
      road(0, 4.02),
      road(5.4, 4.02),
      road(5.4, 5.8),
      ninety(14.7, 5.4),
      ninety(14.7, 0),
      [902.9, 962.7],
      [901.9, 963.3],
      [899.7, 959.4],
      [900.1, 958.5],
      [911.3, 957.1],
    ],
    hard,
    footTar
  )
  // The rear of the drive, up to the land of Bateman House
  tiled(
    k,
    [
      [890.5, 963.8],
      [892.3, 963.4],
      [894.8, 967.9],
      [882.4, 969.5],
      [882, 968],
    ],
    hard,
    footTar
  )
  tiled(
    k,
    [ninety(0, 0), ninety(0, 1.6), ninety(6, 1.6), ninety(6, 5.4), ninety(-0.5, 5.4), [911.6, 976.75]].map(
      ([x, z]): Vec2 => [x, z]
    ),
    hard + 0.004,
    bark
  )
  yield* alongParts(k, [road(5.9, 5.94), road(23.2, 5.94)], 3, (size) =>
    k.box(0, 0, 0, size, 0.14, 0.1, granite)
  )
}

/** Pale flags in front of Botanic House and under its overhang, then the car park. */
export function* forecourt(k: Kit) {
  tiled(
    k,
    [
      [924.2, 1011.9],
      [943.5, 1011.9],
      [945.5, 1014.1],
      [950, 1021],
      [948.4, 1022.6],
      [952, 1025.9],
      [956.2, 1031.4],
      ...north.slice(0, 7),
      [930.9, 1018.5],
    ],
    top,
    pale,
    0.1,
    1.5
  )
  const at = beside(north),
    n = north.length
  tiled(
    k,
    [
      ...north,
      [908.2, 1033.42],
      ...north
        .slice(1, -1)
        .map((_, i) => at(i + 1, -1.55))
        .reverse(),
      [954.54, 1034.65],
    ].filter((p, i, all) => i < n || length(p as Vec2, all[i - 1] as Vec2) > 0.05) as Vec2[],
    top,
    pale,
    0.1,
    1.5
  )
  yield
  tiled(
    k,
    [
      ...south,
      [956.2, 1031.4],
      [962.3, 1039.8],
      [964.3, 1043],
      [964.3, 1045.8],
      [944.4, 1056.15],
      [936.65, 1075.65],
      [935.3, 1076.8],
      [922.5, 1069.6],
      [916.1, 1079.7],
      [901.5, 1079.7],
      [900.2, 1055.2],
    ],
    hard,
    parkTar
  )
  tiled(k, plan.bed, hard + 0.01, bark)
  tiled(
    k,
    [...south.slice(3, 8), [949.2, 1042.6], [945.7, 1044.35], [929.1, 1047.35], [924.6, 1046.6]],
    hard + 0.01,
    bark
  )
  yield
  terrain(k, () => {
    // Stone edging holds the beds.
    for (const line of [
      [...plan.bed, plan.bed[0]],
      [
        [949.2, 1042.6],
        [945.7, 1044.35],
        [929.1, 1047.35],
        [924.6, 1046.6],
      ],
    ] as Vec2[][])
      strip(k, line, -0.07, 0.07, 0.012, 0.012, granite)
    for (const [front, yaw, count] of plan.bays)
      for (let i = 0; i <= count; i++) {
        const at = (v: number) => local(front, yaw, i * 2.4, v)
        strip(k, [at(0), at(4.8)], -0.05, 0.05, paint, paint, white)
      }
  })
  yield
}

/** Beds inside the railings. The mapped garden already lays the grass. */
export function* garden(k: Kit) {
  tiled(
    k,
    [
      ...plan.southRail,
      [919.7, 1025.4],
      [915.5, 1027],
      [909.8, 1018],
      [911, 1006],
      [912.6, 996.5],
      [913.2, 989.3],
    ],
    soil,
    bark
  )
  yield
}

function kerbed(k: Kit, edge: Vec2[]) {
  tiled(k, edge, 0.008, greySlabs, 0.95, 1.5)
  terrain(k, () => kerb(k, { line: edge, lift: edge.map(() => 0.26) }, 1, true, granite))
}
export function* edges(k: Kit) {
  terrain(k, () => {
    for (const [edge, side] of [
      [eastEdge, -1],
      [westEdge, 1],
    ] as [Edge, 1 | -1][])
      kerb(k, low(edge, 0.42), side, false, granite)
    // Flush stones across both mouths beside Claremont
    kerb(k, { line: [road(3.3, -4), road(5.7, -4)], lift: [0, 0] }, -1, false, granite)
    kerb(k, { line: [road(0, 4), road(5.7, 4)], lift: [0, 0] }, 1, false, granite)
    landing(k, westEdge.line, crossing, 0.8, buff)
  })
  kerbed(k, plan.island)
  kerbed(k, plan.wedge)
  terrain(k, () => blisters(k, [943.2, 1003.4], [941.6, 1000.9], -0.7, buff))
  yield
}

/** Broken line that zigzags beside a crossing. */
function zigzag(k: Kit, from: number, to: number, o: number) {
  const n = Math.round((to - from) / 1.5)
  const line = Array.from({ length: n + 1 }, (_, i) =>
    road(from + ((to - from) * i) / n, o + (i % 2 ? 0.2 : -0.2))
  )
  stripe(k, line, 0, 0.1, white)
}
export function* markings(k: Kit) {
  const bar = (a: Vec2, b: Vec2, w: number) => strip(k, [a, b], -w / 2, w / 2, paint, paint, white)
  terrain(k, () => {
    for (const r of [0.25, 0.42]) {
      stripe(k, eastSide, r, 0.07, yellow)
      stripe(k, westSide.slice(1, 7), -r, 0.07, yellow)
    }
    for (const side of [-1, 1]) {
      stripe(k, [road(13.5, side * 2.52), road(29, side * 2.52)], 0, 0.1, white, 1, 1)
      zigzag(k, 0.8, 12.8, side * 3.05)
    }
    // Stop line, then the box where cyclists wait
    bar(road(29.4, -0.15), road(29.4, -4), 0.3)
    bar(road(34, -0.5), road(34, -5.2), 0.2)
    bar(road(29.4, -0.15), road(34, -0.5), 0.1)
    stripe(k, [road(29.5, 0), [933.6, 989], [937, 995]], 0, 0.12, white)
    bar([942.3, 1010.1], [945, 1008.3], 0.3)
    dots(k, [939, 1005.1], [942.2, 1002.2])
  })
  yield
  terrain(k, () => {
    cycle(k, ...road(31.8, -2.6), -2.637)
    cycle(k, ...road(17, -3.2), -2.637)
    cycle(k, ...road(19, 3.2), 0.504)
    arrow(k, ...road(23, -1.3), -2.637, 0)
    stripe(
      k,
      [
        [937.6, 987.2],
        [944, 992.3],
      ],
      0,
      0.1,
      white,
      0.6,
      0.9
    )
    for (const [s, o] of [
      [9, -3.4],
      [19, 3.38],
    ])
      strip(k, [road(s, o), road(s + 0.5, o)], -0.2, 0.2, paint, paint, 'grate:#6d6c69')
  })
  yield
}

function directions(k: Kit) {
  const style = { font: 'Arial,sans-serif', height: 0.62, border: false }
  k.cyl(0, 1.75, 0, 0.045, 0.045, 3.7, 'metal:#5b6062', 8)
  for (const [x, y, w, text] of [
    [-0.5, 3.35, 1.15, 'Station'],
    [0.62, 2.95, 1.3, 'City centre'],
  ] as const) {
    k.box(x, y, 0.05, w + 0.06, 0.36, 0.02, '#17191a')
    k.sign(x, y, 0.063, w, 0.3, text, '#f0efea', '#17191a', 0, style)
  }
}

export function* furniture(k: Kit) {
  terrain(k, () => {
    guard(k, plan.guardRail)
    for (const [[x, z], [u, v]] of plan.signals) k.at(x, 0, z, Math.atan2(u - x, v - z), () => lights(k))
    for (const [x, z] of plan.bollards) bollard(k, x, z, 0.55)
    for (const [p, yaw] of plan.lamps) column(k, ...p, yaw)
  })
  yield
  terrain(k, () => {
    k.at(plan.fingerpost[0], 0, plan.fingerpost[1], Math.PI - 0.5, () => directions(k))
    for (const [x, z] of plan.bins)
      k.at(x, 0, z, 1.4, () => {
        k.box(0, 0.5, 0, 0.56, 1.04, 0.58, 'enamel:#23282b')
        k.box(0, 1.06, 0, 0.6, 0.1, 0.62, '#1a1d1f')
        k.box(0, 0.86, 0.295, 0.36, 0.13, 0.01, '#0d0f10')
      })
    for (const [x, z] of plan.hoops) k.at(x, 0, z, -0.25, () => cycleStand(k, 0, 0))
    for (const [i, tint] of [
      [1, '#3d5f7d'],
      [3, '#7c2f33'],
    ] as const) {
      const [x, z] = plan.hoops[i]
      k.at(x + 0.16, 0, z, -0.25 + (i - 2) * 0.05, () => bicycle(k, tint, false))
    }
  })
  yield
  shelter(k)
  yield
  for (const car of plan.cars) {
    parkedCar(k, {
      way: 'w861395205',
      segment: 0,
      centre: plan.spot(car),
      yaw: plan.bays[car[0]][1],
      paint: car[2],
      scale: 1 - (car[2] % 3) * 0.04,
      height: 1,
    })
    yield
  }
}

/** Glass cycle shelter, open to the car park. */
function shelter(k: Kit) {
  const { at, yaw, w, d } = plan.shelter,
    frame = '#dfe2df',
    glass = 'plateGlass:#b7cfc9'
  terrain(k, () =>
    k.at(at[0], 0, at[1], yaw, () => {
      for (let i = 0; i <= 4; i++) {
        const x = (i / 4 - 0.5) * (w - 0.12)
        for (const [z, h] of [
          [0.12 - d / 2, 2.45],
          [d / 2 - 0.5, 2.8],
        ])
          k.box(x, h / 2, z, 0.09, h, 0.09, frame)
        k.box(x, 2.68, 0, 0.09, 0.12, d + 0.1, frame, -0.1)
      }
      k.box(0, 2.76, 0, w + 0.3, 0.03, d + 0.2, 'glass:#a9bfba', -0.1)
      k.box(0, 1.3, 0.1 - d / 2, w, 2, 0.02, glass)
      for (const s of [-1, 1]) k.box((s * w) / 2, 1.3, -0.2, 0.02, 2, d - 0.7, glass)
      for (let i = 0; i < 9; i++) cycleStand(k, (i - 4) * 1.02, -0.5)
    })
  )
}

const leafy = ['#c3d0a4', '#a5ba8a', '#d0d69c', '#93ad7f']
export function* planting(k: Kit) {
  for (const [line, depth, height] of plan.thickets) {
    thicket(k, line, depth, height, { tints: leafy, rough: 0.2, sprays: 8, size: 1.3 })
    yield
  }
  const [a, b, c, d] = plan.bed
  const mix = ([x, z]: Vec2, [u, v]: Vec2, t = 0.5): Vec2 => [x + (u - x) * t, z + (v - z) * t]
  thicket(k, [mix(mix(a, d), mix(b, c), 0.12), mix(mix(a, d), mix(b, c), 0.86)], 3.2, 1.15, {
    rough: 0.3,
    sprays: 7,
    size: 0.7,
  })
  yield
  thicket(
    k,
    [
      [946.6, 1043],
      [937.6, 1045.4],
      [928.4, 1046.2],
    ],
    0.8,
    0.8,
    { rough: 0.3, sprays: 7, size: 0.6 }
  )
  yield
  terrain(k, () => hedge(k, plan.roadHedge, 1.05, 0.8, '#5d8238'))
  terrain(k, () => hedge(k, plan.boxHedge, 0.7, 0.6, '#4e7237'))
  terrain(k, () => hedge(k, plan.parkHedge, 1.7, 0.9, '#5a7a40'))
  yield
  terrain(k, () => hedge(k, plan.yew, 5.5, 1.6, '#5f7f4a'))
  yield
  // Shrubs and flowers beside the gate, and low cover before the steps
  for (const [x, z, size, tint] of [
    [911, 978.4, 1.1, '#6b8a48'],
    [910.2, 981, 1.3, '#58763f'],
    [913.6, 985.9, 0.8, '#9a86a8'],
    [913.9, 984.8, 0.7, '#7f9b55'],
    [...ninety(4.6, 3.4), 1, '#6f8d46'],
    [...ninety(2.4, 3), 1.2, '#567a3e'],
  ] as [number, number, number, string][]) {
    shrub(k, x, z, size, tint)
    yield
  }
  for (const line of plan.yard)
    yield* alongParts(k, line, 3, (size) => {
      k.box(0, 0.75, 0, size + 0.01, 2.1, 0.23, 'stock:#c3b594')
      k.box(0, 1.82, 0, size + 0.01, 0.07, 0.28, 'stock:#a59777')
    })
  terrain(k, () => {
    for (const [x, z, tint] of [
      [939.6, 962.2, '#3f5a44'],
      [940.1, 963.1, '#2c2f31'],
      [942.6, 967.4, '#2c2f31'],
    ] as const)
      k.at(x, 0, z, 1.06, () => {
        k.box(0, 0.52, 0, 0.56, 0.94, 0.62, tint)
        k.box(0, 1.02, 0, 0.62, 0.07, 0.7, tint, 0.06)
      })
  })
  yield
}

/** Ticket kiosk by the garden gate: brown boards under a wide flat roof with a green fascia. */
export function kiosk(k: Kit, site: Feature) {
  const board = '#8a7259',
    green = 'enamel:#4e6f4c',
    h = 2.5
  walls(k, site, h, ({ w }, base, i) => {
    panel(k, -w / 2, base, w / 2, h, 0, board)
    for (let y = 0.2; y < h; y += 0.2) panel(k, -w / 2, y, w / 2, y + 0.018, 0.004, '#5f4c3b')
    k.box(0, h + 0.13, 0.55, w + 1.18, 0.3, 0.08, green)
    if (i === 1) {
      light(k, [0, 1, 2.3, 1.15], 0.012, '#e6e4da', [-0.4, 0.4], 0, 'glass:#4b5a5a')
      k.box(0, 0.96, 0.16, 2.5, 0.06, 0.34, 'matte:#8a6b50')
    }
    if (i === 0 || i === 2)
      for (const x of [-0.95, 0.75]) {
        k.box(x, 1.45, 0.02, 0.8, 1.05, 0.03, '#e9e7de')
        k.box(x + 0.05, 1.6, 0.04, 0.5, 0.45, 0.006, i ? '#8ba67a' : '#b4a0c0')
      }
    if (i === 3) k.box(0.6, 1.02, 0.02, 0.86, 2.04, 0.04, '#5a4536')
  })
  const out = beside(
      [...site.points, site.points[0]].map(([x, z]): Vec2 => [x, z]),
      false
    ),
    ring = site.points.map((_, i) => out(i, 0)),
    [cx, cz] = [0, 1].map((axis) => ring.reduce((sum, p) => sum + p[axis], 0) / 4)
  const [a, b] = site.points
  k.at(cx, 0, cz, yawOf(a, b), () => {
    k.box(0, h + 0.05, 0, length(a, b) + 1.1, 0.1, 4, '#c9c5b8')
    k.box(0, h + 0.27, 0, length(a, b) + 1.15, 0.05, 4.05, 'matte:#5f635f')
  })
}

/** Research glasshouses: a solid range on the west, then eight glazed spans in two blocks. */
export function glasshouses(k: Kit, { points: [a, b, , d] }: Feature) {
  const bars = 'metal:#d9dcda',
    clear = 'glass:#a9bcbc',
    wall = '#dcdcd5'
  const deep = length(a, d),
    long = length(a, b)
  // X runs east from the south-west corner and depth runs north.
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const face = (points: P3[], finish: string) => sheet(k, points, finish)
    k.box(3, 2.2, -deep / 2, 6, 5.6, deep, wall)
    for (const [x, X] of [
      [-0.15, 3],
      [6.15, 3],
    ]) {
      const slope: P3[] = [
        [x, 4.95, 0.15],
        [X, 6.5, 0.15],
        [X, 6.5, -deep - 0.15],
        [x, 4.95, -deep - 0.15],
      ]
      face(x < X ? slope : slope.reverse(), 'metal:#b9bdbc')
    }
    face(
      [
        [0, 5, 0.01],
        [6, 5, 0.01],
        [3, 6.5, 0.01],
      ],
      wall
    )
    face(
      [
        [6, 5, -deep - 0.01],
        [0, 5, -deep - 0.01],
        [3, 6.5, -deep - 0.01],
      ],
      wall
    )
    // Lower link between the two blocks
    k.box(16, 0.95, -deep / 2, 6, 2.9, deep - 1, 'glass:#98acac')
    const spans = 8,
      pitch = deep / spans,
      gutter = 3,
      crown = 4.8
    for (const [l, r] of [
      [6, 13],
      [19, long],
    ]) {
      const n = Math.round((r - l) / 3.2)
      for (const [z, turn] of [
        [0, 0],
        [-deep, Math.PI],
      ])
        k.at((l + r) / 2, 0, z, turn, () => {
          const w = r - l
          panel(k, -w / 2, -0.6, w / 2, 0.6, 0, 'stock:#c2b79c')
          panel(k, -w / 2, 0.6, w / 2, gutter, 0, clear)
          for (let i = 0; i <= 2 * n; i++) {
            const x = (i / (2 * n) - 0.5) * w
            panel(k, x - 0.03, 0.6, x + 0.03, gutter, 0.012, bars)
          }
          panel(k, -w / 2, gutter - 0.12, w / 2, gutter + 0.04, 0.016, bars)
        })
      for (let i = 0; i < spans; i++) {
        const z = -i * pitch,
          m = z - pitch / 2,
          e = z - pitch
        quad(k, [l, gutter, z], [r, gutter, z], [r, crown, m], [l, crown, m], clear)
        quad(k, [r, gutter, e], [l, gutter, e], [l, crown, m], [r, crown, m], clear)
        for (let j = 0; j <= n; j++) {
          const x = l + ((r - l) * j) / n
          quad(
            k,
            [x - 0.03, gutter + 0.012, z],
            [x + 0.03, gutter + 0.012, z],
            [x + 0.03, crown + 0.012, m],
            [x - 0.03, crown + 0.012, m],
            bars
          )
          quad(
            k,
            [x + 0.03, gutter + 0.012, e],
            [x - 0.03, gutter + 0.012, e],
            [x - 0.03, crown + 0.012, m],
            [x + 0.03, crown + 0.012, m],
            bars
          )
        }
        k.box((l + r) / 2, crown + 0.02, m, r - l, 0.07, 0.07, bars)
        for (const [x, turn] of [
          [l, -Math.PI / 2],
          [r, Math.PI / 2],
        ])
          k.at(x, 0, m, turn, () => {
            const w = pitch / 2
            panel(k, -w, -0.6, w, 0.6, 0, 'stock:#c2b79c')
            panel(k, -w, 0.6, w, gutter, 0, clear)
            k.tri([-w, gutter, 0], [w, gutter, 0], [0, crown, 0], clear)
            for (const u of [-w, 0]) panel(k, u - 0.03, 0.6, u + 0.03, gutter, 0.012, bars)
            panel(k, -w, gutter - 0.05, w, gutter + 0.05, 0.014, bars)
          })
      }
    }
  })
}
