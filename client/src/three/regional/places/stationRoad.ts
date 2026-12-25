import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { lifted } from '../huntingdonRoad'
import { arrow, bollard, column, cycle } from '../madingleyFurniture'
import {
  bend,
  blisters,
  dropped,
  kerb,
  landing,
  low,
  paint,
  patch,
  road,
  strip,
  stripe,
  type Edge,
} from '../madingleyRoad'
import type { Place } from '../placePainters'
import {
  at,
  band,
  crown,
  darkTar,
  dots,
  footTar,
  granite,
  greySlabs,
  guard,
  lights,
  line,
  north,
  northBack,
  redBlock,
  setts,
  slabs,
  solarBin,
  south,
  southBack,
  tar,
  tiled,
  white,
  yellow,
} from '../stationRoadParts'
import * as plan from './plans/stationRoad'
import { on, roadEnd } from './plans/stationRoad'

// Station Road from Hills Road to the hotel, with the junction east of x 944.
// Kerbs, islands and lanes at the lights: site plan of October 2025 in the plans
// for Kett House, 25/04039/FUL, within about 0.5 m. Kerbs beyond: Environment
// Agency 1 m lidar, 11 December 2019. Paint, slabs, rail, signals and the
// Tenison Road refuges: photographs in the same plans and Capturing Cambridge,
// 1 October 2026. Posts, dashes, symbols and patches are placed by estimate.
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// https://capturingcambridge.org/projects/petersfield/station-road/
//
// The mapped path on the south side runs up to 0.9 m inside the real kerb, so
// kerbs and paving stay within 2 cm of the ground there.

const along = -0.231
/** Where the mapped roads beyond each side raise their pavements. */
const tenison: [west: Vec2, east: Vec2] = [
  [1160.49, 1022.56],
  [1166.23, 1023.94],
]
const northKerb = {
  west: dropped(
    [
      [944, 985.85],
      [945, 986.1],
      [957, 989.1],
      [967.3, 992],
      [975.5, 993.6],
      ...line(north, 5, 165),
      ...bend([...on(166, -3.3), 0, 1157.1, 1035.7, 5, ...tenison[0], 0]).slice(1),
    ],
    [
      [964.6, 991.2],
      [968.6, 992.3],
      [971.6, 992.9],
      [974.6, 993.4],
      ...[29.5, 31.2, 33, 54, 55.7, 57.4, 166, 168.5].map((s) => on(s, -3.3)),
      [1155.4, 1034.6],
      [1157.2, 1032.6],
      [1158.9, 1028.8],
    ]
  ),
  east: dropped(
    [
      ...bend([...tenison[1], 0, 1162.82, 1037.14, 5, ...on(192, north(192)), 0]),
      ...line(north, 192, roadEnd).slice(1),
      [1292.4, 1068.4],
    ],
    [[1165.2, 1028.4], on(210, north(210)), on(287.9, -2.95)]
  ),
}
/** The kerb round Kett's corner comes up Hills Road from the standard one. */
const southKerb = [
  dropped(
    [
      ...bend([
        982.5, 1043.6, 0, 979, 1039.8, 3, 968.3, 1022.2, 2, 963, 1013.9, 3, 962.5, 1010.2, 2, 963.8, 1006.6, 2,
        965.5, 1004.9, 1.5, 969.2, 1003.1, 2, 971.2, 1002.3, 0,
      ]),
      ...line(south, 0, 212),
      ...bend([...on(214, south(214)), 0, 1195.03, 1052.11, 1.6, 1194.53, 1054.3, 0]).slice(1),
    ],
    [
      [964.4, 1005.9],
      ...[45.9, 47.2, 48.4, 130, 133, 136.6, 187, 210].map((s) => on(s, south(s))),
      [1194.6, 1054],
    ]
  ),
  dropped(
    [
      ...bend([1200.29, 1055.6, 0, 1200.81, 1053.3, 1.6, ...on(227, 2.95), 0]),
      ...line(2.95, 227, 288).slice(1),
      ...bend([...on(288.5, 2.95), 0, 1266.7, 1068.8, 1.6, 1266.1, 1071.1, 0]).slice(1),
    ],
    [
      [1200.3, 1055.3],
      [1266.1, 1070.9],
    ]
  ),
  dropped(
    [
      ...bend([1271.8, 1072.6, 0, 1272.4, 1070.3, 1.4, ...on(300, 2.95), 0]),
      ...line(2.95, 300, roadEnd).slice(1),
      [1291.1, 1074.2],
    ],
    [
      [1271.8, 1072.4],
      [1291.1, 1074.2],
    ]
  ),
]
const westKerb = dropped(
  [
    [950, 1021],
    [953.6, 1024.3],
    [957.9, 1030],
    [964.3, 1038.2],
    [965.7, 1040],
    [965.9, 1041.2],
    [964.9, 1043],
  ],
  [[965.8, 1041.2]]
)
/** Back of the footway round the corner, then beside the car park and its wall. */
const cornerBack: Vec2[] = [
  on(0, 8.1),
  [974, 1004.6],
  [971, 1004.5],
  [968.6, 1005.7],
  [966.8, 1007.7],
  [965.9, 1010.2],
  [966, 1013.5],
  [967.6, 1017],
  [970.3, 1021],
  [975.6, 1029],
  [983.3, 1040.4],
  [986.2, 1044.5],
]
const splitter: Vec2[] = [
  [954.3, 1001],
  [954.6, 999.4],
  [955.8, 998.2],
  [957.2, 997.4],
  [959.4, 997.1],
  [963.8, 997.2],
  [967.3, 998.2],
  [967.1, 998.8],
  [964.7, 998.2],
  [962.6, 998.7],
  [959.4, 1001.1],
  [956.9, 1003.9],
  [956, 1003.8],
]
/** Two refuges beside the crossing of Tenison Road, each with its nose to the traffic. */
const refuges = [
  { x: 1162.8, z: 1026, nose: -1 },
  { x: 1161.4, z: 1031.4, nose: 1 },
].map(({ x, z, nose }) =>
  [
    [-0.65, 0.9],
    [-0.65, -0.35],
    [-0.3, -0.9],
    [0.3, -0.9],
    [0.65, -0.35],
    [0.65, 0.9],
  ].map(([u, v]): Vec2 => {
    const w = -v * nose
    return [x + (u * nose * 0.968 - w * 0.25), z + (u * nose * 0.25 + w * 0.968)]
  })
)

function* surfaces(k: Kit) {
  // One sheet over the junction, from the seam with Hills Road to its next stretch
  tiled(
    k,
    [
      ...northKerb.west.line.filter(([x]) => x < 990),
      ...[on(15, -3.3), on(15, south(15))],
      ...southKerb[0].line.filter(([x], i, all) => x < 998.5 && all[i][1] > 1000).reverse(),
      [972.9, 1043.9],
      [969.4, 1045.8],
      ...[...westKerb.line].reverse(),
      [944, 1012],
    ],
    road,
    tar
  )
  yield
  terrain(k, () => {
    // Dip below the next stretch, whose square end would leave a crack.
    strip(
      k,
      [
        [972.9, 1043.9],
        [979.3, 1039.3],
      ],
      0,
      0.9,
      road,
      -0.03,
      tar
    )
    band(k, north, south, 15, 100, road, tar)
  })
  yield
  terrain(k, () => {
    band(k, north, south, 100, roadEnd, road, tar)
    strip(k, [on(roadEnd, -2.95), on(roadEnd, 2.95)], -0.9, 0, -0.03, road, tar)
  })
  yield
  // Tenison Road, then the mouths of Warren Close and Mill Park
  tiled(
    k,
    [
      on(160, -3),
      ...northKerb.west.line.slice(northKerb.west.line.findIndex(([x]) => x > on(166, 0)[0])),
      ...northKerb.east.line.filter(([x]) => x < 1172),
      on(192, -3),
    ],
    road,
    tar
  )
  // The edge of the road bends across each mouth, so the sheet laps 0.6 m under it.
  for (const [a, b] of [
    [southKerb[0].line.slice(-9), southKerb[1].line.slice(0, 9)],
    [southKerb[1].line.slice(-9), southKerb[2].line.slice(0, 7)],
  ])
    tiled(
      k,
      [...a, ...b, ...[b[b.length - 1], a[0]].map(([x, z]): Vec2 => [x + 0.14, z - 0.58])],
      road - 0.012,
      tar
    )
  yield
  terrain(k, () => {
    // Trenches, patches and the red start of the cycle lane
    for (const [from, to, o, w] of [
      [16, 34, 4.4, 1.1],
      [38, 66, -1.2, 0.6],
      [70, 78, 3.4, 1.6],
      [84, 121, 2.2, 0.55],
      [104, 111, -1.7, 1.3],
      [126, 158, 4.3, 0.7],
      [196, 214, 1.4, 0.6],
      [232, 262, -1.2, 0.5],
    ])
      band(k, o - w / 2, o + w / 2, from, to, patch, darkTar)
    for (const [x, z, w, d] of [
      [952, 994.5, 3.4, 1.8],
      [961.5, 1015.5, 1.5, 4],
      [966, 1030, 1.6, 6],
      [957.5, 1007.5, 2.2, 1.6],
    ])
      k.at(x, 0, z, -0.35, () =>
        tiled(
          k,
          [
            [-w / 2, -d / 2],
            [w / 2, -d / 2],
            [w / 2, d / 2],
            [-w / 2, d / 2],
          ],
          patch,
          darkTar
        )
      )
    band(k, -3, -1.6, 160.5, 177.5, patch, 'asphalt:#a5655a')
    // Brown setts drain the north side.
    band(
      k,
      (s) => north(s) + 0.01,
      (s) => north(s) + 0.31,
      0,
      163,
      patch + 0.002,
      setts
    )
    band(
      k,
      (s) => north(s) + 0.01,
      (s) => north(s) + 0.31,
      193,
      285,
      patch + 0.002,
      setts
    )
    // Grey sett table in Tenison Road
    k.at(1163.7, 0.004, 1020.5, -0.236, () => {
      strip(
        k,
        [
          [-2.9, 0],
          [2.9, 0],
        ],
        -2.5,
        2.5,
        paint,
        paint,
        'setts:#b3b0aa'
      )
      for (const v of [-2.6, 2.6])
        strip(
          k,
          [
            [-2.9, v],
            [2.9, v],
          ],
          -0.12,
          0.12,
          paint,
          paint,
          'stone:#c3beb3'
        )
    })
  })
  yield
}

/** Height of the paving behind the kerbs. */
const top = 0.001
function* footways(k: Kit) {
  const west = northKerb.west.line,
    east = northKerb.east.line
  // Red blocks in front of the shops, up to the drive beside No. 7
  tiled(
    k,
    [...west.filter(([x]) => x < 967.4), [967.9, 989.5], [962.5, 988.3], [947.1, 984.3], [944, 983.4]],
    top,
    redBlock,
    -0.25,
    1.5
  )
  tiled(
    k,
    [...west.filter(([x]) => x > 967.2 && x < 975.6), [976, 988.8], [972.8, 988.9], [967.9, 989.5]],
    top,
    footTar
  )
  tiled(k, [[975.5, 993.6], on(0, north(0)), on(0, -7.42), [976, 988.8]], top, slabs, along, 1.7)
  yield
  terrain(k, () => {
    for (const [from, to] of [
      [0, 28.9],
      [33.5, 53.4],
      [57.8, 104],
    ])
      band(k, northBack, north, from, to, top, slabs, 1.7)
    for (const [from, to] of [
      [28.9, 33.5],
      [53.4, 57.8],
    ])
      band(k, northBack, north, from, to, top, footTar)
  })
  yield
  terrain(k, () => {
    band(k, northBack, north, 104, 163, top, slabs, 1.7)
    // Asphalt repairs between the slabs
    for (const [from, to, l, r] of [
      [14, 19, -7, -5.4],
      [43, 45, -5, -3.6],
      [72, 80, -5.2, -4],
      [118, 121, -7.2, -5],
      [141, 150, -4.7, -3.6],
    ])
      band(k, l, r, from, to, top + 0.004, 'asphalt:#a1978c')
  })
  // The drive leaves between two piers across the corner. A nib of slabs separates it from Tenison Road.
  const corner = west.slice(west.findIndex(([x]) => x > on(166, 0)[0]))
  const nib = corner.findIndex(([, z]) => z < 1030.2)
  tiled(
    k,
    [
      on(163, north(163)),
      on(166, -3.3),
      ...corner.slice(0, nib + 1),
      [1152.8, 1024.9],
      [1146.3, 1028.5],
      on(163, -7.42),
    ],
    top,
    footTar
  )
  tiled(
    k,
    [...corner.slice(nib), [1158, 1022.3], [1157.3, 1025.7], [1152.8, 1024.9]],
    top,
    greySlabs,
    along,
    1.5
  )
  yield
  // The corner of 21 Station Road, then the strip up to the apron of the hotel
  tiled(
    k,
    [
      ...east.filter(([x]) => x < on(191, 0)[0]),
      on(192, north(192)),
      on(192, northBack(192)),
      [1166.2, 1036.1],
      [1166.8, 1027.9],
      [1167.8, 1024],
    ],
    top,
    slabs,
    along,
    1.7
  )
  terrain(k, () => band(k, northBack, north, 192, 222.2, top, slabs, 1.7))
  tiled(
    k,
    [
      ...line(north, 222.2, roadEnd),
      [1292.4, 1068.4],
      [1291.9, 1066.6],
      [1251.2, 1057.2],
      [1205.35, 1048.4],
      [1200.6, 1047.1],
      on(222.2, -4.86),
    ],
    top - 0.003,
    slabs,
    along,
    1.7
  )
  yield
  terrain(k, () => {
    band(k, south, southBack, 0, 104, top, footTar)
    band(k, south, southBack, 104, 212, top, footTar)
  })
  yield
  // Both sides of Warren Close and Mill Park, up to the pavements beyond
  for (const outline of [
    [on(212, south(212)), ...southKerb[0].line.slice(-6), [1192.7, 1053.9], on(212, southBack(212))],
    [...southKerb[1].line.slice(0, 6), on(228, 2.95), on(228, 4.83), [1202.2, 1056]],
    [on(287, 2.95), ...southKerb[1].line.slice(-6), [1264.4, 1070.7], on(287, 4.83)],
    [...southKerb[2].line.slice(0, 5), on(300, 2.95), on(300, 4.83), [1273.6, 1073]],
  ] as Vec2[][])
    tiled(k, outline, top, footTar)
  terrain(k, () => {
    band(k, 2.95, 4.83, 228, 287, top, footTar)
    band(k, 2.95, 4.83, 300, roadEnd, top, footTar)
  })
  tiled(k, [on(roadEnd, 2.95), [1291.1, 1074.2], [1290.7, 1076.1], on(roadEnd, 4.83)], top, footTar)
  yield
  // Asphalt round Kett's corner, then slabs beside Hills Road
  const turn = southKerb[0].line.slice(
    0,
    southKerb[0].line.findIndex(([x, z]) => x > 983.5 && z < 1010)
  )
  const split = turn.findIndex(([, z]) => z < 1013)
  tiled(k, [...turn.slice(0, split + 1), ...cornerBack.slice(6)], top, greySlabs, 0.98, 1.5)
  tiled(k, [...turn.slice(split), on(0, south(0)), ...cornerBack.slice(0, 7)], top, footTar)
  // Beyond the start of the raised pavement the slabs run on behind it.
  tiled(
    k,
    [
      [982.5, 1043.6],
      [986.2, 1044.5],
      [995.35, 1057.45],
      [1000.95, 1066.4],
      [1011.2, 1082],
      [1009.3, 1083.2],
      [1003.2, 1070.6],
      [991.8, 1053.4],
    ],
    -0.018,
    greySlabs,
    0.98,
    1.5
  )
  // West side of Hills Road, up to the drive by the pub
  tiled(
    k,
    [
      ...westKerb.line.slice(0, -1),
      [964.3, 1043],
      [962.3, 1039.8],
      [956.2, 1031.4],
      [952, 1025.9],
      [948.4, 1022.6],
    ],
    top,
    greySlabs,
    0.9,
    1.5
  )
  yield
  terrain(k, () => {
    for (const [edge, side] of [
      [northKerb.west, -1],
      [northKerb.east, -1],
      [southKerb[0], 1],
      [southKerb[1], 1],
      [southKerb[2], 1],
      [westKerb, 1],
    ] as [Edge, 1 | -1][])
      kerb(k, low(edge, 0.42), side, false, granite)
  })
  yield
  terrain(k, () => {
    const buff = 'tactile:#cdbf9f'
    landing(k, northKerb.west.line, [964.6, 991.2], -0.8, buff)
    landing(k, southKerb[0].line, [964.4, 1005.9], 0.8, buff)
    landing(k, northKerb.west.line, [1159.3, 1027.8], -0.8, buff)
    landing(k, northKerb.east.line, [1165.2, 1028.4], -0.8, buff)
    landing(k, southKerb[0].line, on(210, south(210)), 0.8, buff)
    landing(k, northKerb.east.line, on(210, north(210)), -0.8, buff)
  })
  yield
}

function kerbed(k: Kit, edge: Vec2[], finish: string, yaw: number) {
  tiled(k, edge, 0.008, finish, yaw, 1.5)
  const area = edge.reduce((sum, [x, z], i) => {
    const [u, v] = edge[(i + 1) % edge.length]
    return sum + x * v - u * z
  }, 0)
  terrain(k, () => kerb(k, { line: edge, lift: edge.map(() => 0.26) }, area > 0 ? 1 : -1, true, granite))
}

function* islands(k: Kit) {
  kerbed(k, splitter, greySlabs, along)
  for (const edge of refuges) kerbed(k, edge, greySlabs, along)
  terrain(k, () => {
    // The path crosses the island from side to side.
    const buff = 'tactile:#cdbf9f'
    blisters(k, [957.8, 1002.1], [955.4, 999.4], 0.6, buff)
    blisters(k, [962.4, 997.45], [960, 997.4], 0.7, buff)
  })
  yield
}

/** Yellow pair beside a kerb. */
function yellows(k: Kit, kerbline: Vec2[], side: 1 | -1) {
  for (const r of [0.25, 0.42]) stripe(k, kerbline, r * side, 0.07, yellow)
}
/** Lane line between the two streams that wait for the lights. */
const lanes = (s: number) => (s < 30 ? 2.9 : 2.9 + (s - 30) * 0.05)
function* markings(k: Kit) {
  const between = (l: Vec2[], x: number, X: number) => l.filter((p) => p[0] > x && p[0] < X)
  terrain(k, () => {
    // The setts take up the first 30 cm on the north side.
    for (const [from, to] of [
      [2, 28],
      [34.5, 52.5],
      [58.8, 162],
      [196, 208],
      [213, 285],
      [291, roadEnd],
    ])
      yellows(
        k,
        line((s) => north(s) + 0.12, from, to),
        1
      )
    for (const [from, to] of [
      [2, 44],
      [50, 127],
      [139, 208],
      [229, 286],
      [301, roadEnd],
    ])
      yellows(k, line(south, from, to), -1)
    yellows(k, between(northKerb.west.line, 944.5, 962), 1)
    yellows(
      k,
      southKerb[0].line.filter(([x, z]) => z > 1022 && x < 980),
      -1
    )
    // The refuges stand on the line down the middle of Tenison Road.
    for (const [a, b] of [
      [tenison[0], [1159.6, 1026.4]],
      [[1165.6, 1026.8], tenison[1]],
    ] as [Vec2, Vec2][])
      yellows(k, [a, b], -1)
  })
  yield
  terrain(k, () => {
    stripe(k, line(crown, 16, 160), 0, 0.1, white, 4, 2)
    stripe(k, line(crown, 189, 209), 0, 0.1, white, 4, 2)
    stripe(k, line(crown, 226, roadEnd - 2), 0, 0.1, white, 4, 2)
    // Close to the lights the middle is one line, with two lanes to its south.
    stripe(k, line(crown, -14, 15), 0, 0.12, white)
    stripe(k, line(lanes, -10, 46), 0, 0.1, white, 2, 2)
    const bar = (a: Vec2, b: Vec2, w: number) => strip(k, [a, b], -w / 2, w / 2, paint, paint, white)
    bar([967.7, 996], [966.7, 1001.6], 0.25)
    bar(on(-12, -0.2), on(-12, 6.2), 0.2)
    bar([959.2, 1013.6], [964, 1016.4], 0.25)
    // Lanes of Hills Road, broken towards the lights
    stripe(
      k,
      [
        [956.6, 1016.6],
        [974.4, 1041.1],
      ],
      0,
      0.1,
      white,
      4,
      2
    )
    stripe(
      k,
      [
        [961.2, 1016.2],
        [977, 1039.6],
      ],
      0,
      0.1,
      white,
      2,
      2
    )
    dots(k, [946.9, 1002.2], [954.1, 1001.1])
    dots(k, [959.9, 1001.1], [964.2, 1005.3])
    dots(k, [963.5, 996.6], [964.8, 991.6])
    // Traffic leaving Tenison Road keeps east of the refuges and gives way beyond them.
    for (const v of [0, 0.3])
      stripe(
        k,
        [
          [1161 - v * 0.24, 1033.5 + v],
          [1164.2 - v * 0.24, 1034.3 + v],
        ],
        0,
        0.14,
        white,
        0.6,
        0.3
      )
    // Flush slabs between the refuges
    const gap: Vec2[] = [
      [1162.55, 1027],
      [1161.7, 1030.4],
    ]
    strip(k, gap, -0.6, 0.6, paint, paint, greySlabs)
    for (const r of [-0.6, 0.6]) stripe(k, gap, r, 0.1, white)
  })
  yield
  terrain(k, () => {
    const east = yawOf(on(20, 0), on(21, 0)) - Math.PI / 2,
      west = east + Math.PI
    for (const s of [24, 84, 143, 202, 252]) cycle(k, ...on(s, s > 190 ? -1.5 : -1.8), east)
    for (const s of [60, 118, 172, 236]) cycle(k, ...on(s, s > 190 ? 1.6 : 4.2), west)
    cycle(k, ...on(-14.5, 3.4), west)
    for (const s of [-2.5, 27]) {
      arrow(k, ...on(s, 1.2), west, 1)
      arrow(k, ...on(s, 4.5), west, -1)
    }
    arrow(k, 961.4, 1020.6, 0.63, 0)
    arrow(k, 966.4, 1027.2, 0.63, 0)
    for (const s of [36, 76, 116, 155]) gully(k, s, at(north, s) + 0.45)
    for (const s of [24, 64, 108, 150]) gully(k, s, at(south, s) - 0.6)
  })
  yield
}
function gully(k: Kit, s: number, o: number) {
  strip(k, [on(s - 0.24, o), on(s + 0.24, o)], -0.2, 0.2, paint, paint, 'grate:#6d6c69')
}

function* furniture(k: Kit) {
  terrain(k, () => {
    guard(k, plan.guardRail)
    for (const p of plan.lamps) column(k, ...p, along + Math.PI)
    for (const [[x, z], [u, v]] of plan.signals) k.at(x, 0, z, Math.atan2(u - x, v - z), () => lights(k))
    plan.bollards.forEach(([x, z], i) => bollard(k, x, z, i < 2 ? -Math.PI / 2 : -0.24))
    k.at(...([plan.bin[0], 0, plan.bin[1]] as const), along, () => solarBin(k))
  })
  yield
}

const place: Place = {
  *paint(k) {
    for (const parts of [surfaces, footways, islands, markings]) yield* lifted(k, parts(k))
    yield* furniture(k)
  },
}
export default place
