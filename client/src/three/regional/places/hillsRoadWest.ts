import { cycleStand, gardenWall, hedge, shrub } from '../placeParts'
import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { board, arrow } from '../madingleyFurniture'
import { beside, part, strip } from '../madingleyRoad'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along } from '../placeParts'
import { carriageway, footways, furniture, pavers, slabs, tiled } from '../hillsRoadStreet'
import { endHouse, gabledShops, terrace, villa } from '../hillsWestHomes'
import {
  backs,
  beds,
  cars,
  forecourt,
  lawn,
  on,
  planter,
  plots,
  privet,
  railed,
  railings,
  yardWall,
} from './plans/hillsRoadWest'

// Hills Road from Glisson Road to the parade, the homes at its west side and the
// ends of Norwich Street and Bateman Street.
// Kerbs, walls, trees and roof heights: Environment Agency 1 m lidar of 2022.
// Street: Geograph 6493127, 31 May 2020, 6020915, 29 August 2018, and 7646239,
// 3 March 2023. Mouths: 6020914 (2018), 7061622 (2021), 6017373 (2018).
// Nos 56 to 60: 7646239 and 6950044, 4 October 2020. Villas: 5511510, 2016.
// Norwich Street: 7061622, 5 June 2021, and 974295, 30 July 2008.
// Estimated: the exact places of lamps, signals, shelter and signs, the paint
// away from the crossings, all rear walls and gardens, and the colours of doors.
// Every shop board is blank, since the tenants seen may have changed.
const black = 'metal:#202325',
  lawnGreen = 'grass:#7f9a5c',
  old = 'stock:#cdb78f',
  coping = 'stone:#bdb3a0'

/** Black bar railings on a low kerb. */
function railing(k: Kit, line: Vec2[], height = 1.1, foot = 'stone:#a9a396') {
  along(k, line, 2.4, (size, _, last) => {
    k.box(0, 0.04, 0, size, 0.18, 0.2, foot)
    for (const y of [0.22, height - 0.05]) k.box(0, y, 0, size, 0.045, 0.045, black)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.06, height + 0.1, 0.06, black)
    const n = Math.round(size / 0.14)
    for (let i = 1; i < n; i++)
      k.box((i / n - 0.5) * size, height / 2 + 0.06, 0, 0.018, height - 0.3, 0.018, black)
  })
}

/** Raised lawn of Charter House in its brick wall. */
function charterLawn(k: Kit) {
  gardenWall(k, lawn.slice(0, 5), 0.55, old, 'stock:#94795a', 0.25)
  tiled(k, lawn, 0.3, lawnGreen)
  // Kerb towards the shop windows
  gardenWall(k, [lawn[4], lawn[5], lawn[6], lawn[0]], 0.28, 'stone:#b7b1a5', 'stone:#b7b1a5', 0.16)
  hedge(
    k,
    [
      [844.6, 877.3],
      [841.4, 877.8],
    ],
    1.1,
    0.7,
    '#6f7d45'
  )
  // Slate board on steel posts. The names on it are not kept up to date here.
  terrain(k, () =>
    k.at(854.5, 0, 867.6, Math.atan2(0.93, 0.36), () => {
      for (const x of [-0.62, 0.62]) k.box(x, 1.5, 0, 0.1, 2.9, 0.16, 'metal:#a5a9a8')
      k.box(0, 1.8, 0, 1.16, 2.1, 0.12, 'stone:#7d8285')
    })
  )
}

/** Grass behind the railings of Three Crowns House, and its planter. */
function crowns(k: Kit) {
  const green = 0.012
  tiled(
    k,
    [
      [861.5, 886.8],
      [867.2, 886.1],
      on(54.5, 9.35),
      on(73.4, 9.35),
      on(73.4, 14.3),
      [861.9, 888.1],
      [860.6, 888.7],
    ],
    green,
    lawnGreen
  )
  tiled(
    k,
    [on(77.2, 14.2), on(77.2, 8.15), on(90.6, 8.15), [878.6, 924], [877.7, 921.9], [880.1, 920.7]],
    green,
    lawnGreen
  )
  for (const line of railings) railing(k, line)
  const [a, b] = planter,
    at = beside(planter)
  gardenWall(
    k,
    [at(0, -0.7), at(0, 0.7), at(1, 0.7), at(1, -0.7)],
    0.55,
    'stock:#c2b49d',
    'stone:#c9c0b0',
    0.22
  )
  hedge(k, [a, b], 1.25, 1.15, '#8a5a44')
  for (let x = 865.2; x < 869; x += 1.2) terrain(k, () => cycleStand(k, x, 924.3))
  // Low planting along the glass
  for (const s of [57, 60.5, 79.5, 83]) shrub(k, ...on(s, 13.4), 0.9, '#5f7d48')
}

function batemanHouse(k: Kit) {
  const [first, second] = beds
  for (const line of [first, second]) hedge(k, line, 0.95, 1.1, '#56703f')
  hedge(k, forecourt, 0.9, 0.9, '#56703f')
  for (const [s, o] of [
    [121, 10.4],
    [126.5, 10.8],
    [131, 9.6],
  ])
    shrub(k, ...on(s, o), 1, '#5d7745')
  const [x, z] = on(119.6, 8.7)
  terrain(k, () =>
    k.at(x, 0, z, Math.atan2(-0.483, -0.8755), () => {
      k.box(0, 1.1, 0, 0.7, 2.2, 0.2, 'metal:#4d5458')
      k.box(0, 1.5, 0.105, 0.6, 1.1, 0.01, 'metal:#c9cccb')
    })
  )
}

/** Paint on Bateman Street, 6 mm above its standard surface. */
function batemanPaint(k: Kit) {
  const line: Vec2[] = [
    [890, 928.4],
    [844.2, 933.2],
  ]
  const red = part(line, 1.5, 46)
  strip(k, red, 1.35, 2.75, -0.003, -0.003, 'asphalt:#bb7d70')
  const dash = (from: number, to: number, r: number, on: number, gap: number, finish = 'marking:#dcdacf') => {
    for (let s = from; s + on <= to; s += on + gap)
      strip(k, part(line, s, s + on), r - 0.05, r + 0.05, 0.003, 0.003, finish)
  }
  dash(1.5, 45, 1.3, 2, 1)
  dash(1.5, 45, 0, 1, 1.4)
  dash(26, 45, -0.9, 0.9, 0.6)
  for (const r of [2.62, 2.78]) dash(1.5, 45, r, 14.4, 0, 'marking:#d7b653')
  arrow(k, 871, 931.1, yawOf([890, 928.4], [844.2, 933.2]) + Math.PI / 2 + Math.PI, 0)
}

const place: Place = {
  *paint(k) {
    yield* carriageway(k)
    yield* footways(k)
    yield* furniture(k)
    charterLawn(k)
    yield
    crowns(k)
    yield
    // Flags between the footway of Bateman Street and Three Crowns House
    tiled(
      k,
      [
        [889.3, 923.9],
        [878.6, 924.1],
        [877.7, 922],
        [872.2, 924.5],
        [869.9, 920.1],
        [862.7, 923.9],
        [834.8, 927.3],
        [834.9, 929.9],
        [845.4, 928.8],
        [889.4, 924.2],
      ],
      0.004,
      slabs,
      [0.9945, -0.1042]
    )
    // Setts and flags beside Norwich Street
    tiled(
      k,
      [
        [862.3, 884],
        [867.2, 886],
        [861.5, 886.7],
        [860.6, 888.7],
        [855.7, 891.3],
        [853.1, 886.6],
        [845.6, 890.7],
        [845.4, 889.6],
        [834.5, 891],
        [828.4, 891.9],
        [797.3, 896.7],
        [796.8, 895.1],
        [814.7, 892],
      ],
      0.004,
      slabs,
      [0.9861, -0.1663]
    )
    yield
    // Forecourt of Bateman House, and the ground along its street front
    tiled(
      k,
      [
        on(112, 8),
        [907.9, 957.5],
        [900.1, 958.5],
        [896, 949.1],
        [897.4, 948.6],
        [890.8, 933.8],
        [892.5, 932.2],
      ],
      0.004,
      pavers
    )
    tiled(
      k,
      [
        [892.5, 932.2],
        [890.8, 933.8],
        [888.1, 935.3],
        [887.4, 934.2],
        [876.7, 939.8],
        [868.4, 941.2],
        [867.6, 935.1],
        [889.4, 932.8],
      ],
      0.004,
      slabs,
      [0.9945, -0.1042]
    )
    tiled(
      k,
      [
        [868.4, 941.2],
        [860.6, 942.5],
        [859.7, 935.9],
        [867.6, 935.1],
      ],
      0.004,
      pavers,
      [0.9865, -0.1636]
    )
    tiled(
      k,
      [
        [860.6, 942.5],
        [856.8, 943.1],
        [855.9, 936.3],
        [859.7, 935.9],
      ],
      0.004,
      slabs,
      [0.9945, -0.1042]
    )
    batemanHouse(k)
    yield
    terrain(k, () => batemanPaint(k))
    for (const [centre, paint] of cars)
      parkedCar(k, {
        way: 'w3244947',
        segment: 1,
        centre,
        yaw: Math.atan2(-0.9945, 0.1042),
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
      })
    yield
    // Gardens of the villas: gravel, a flagged path to each door and privet
    tiled(
      k,
      [
        [855.9, 936.4],
        [844.5, 937.6],
        [812, 942.4],
        [813.1, 951.1],
        [842.1, 946.9],
        [855.4, 945],
      ],
      -0.004,
      'aggregate:#bdb09a'
    )
    for (const [x, z, X, Z] of [
      [848.5, 945.9, 847.4, 937.4],
      [833.5, 948.1, 832.3, 939.5],
      [819.3, 950.1, 818.1, 941.6],
    ])
      terrain(k, () =>
        strip(
          k,
          [
            [x, z],
            [X, Z],
          ],
          -0.75,
          0.75,
          0.004,
          0.004,
          slabs
        )
      )
    for (const line of privet) {
      gardenWall(k, line, 0.16, old, old, 0.72)
      hedge(k, line, 1, 0.66, '#b3bf55')
    }
    for (const line of plots) hedge(k, line, 0.9, 0.5, '#6f8447')
    yield
    for (const [x, z, size] of [
      [852.6, 943.2, 1],
      [845.2, 944.6, 1.3],
      [838.8, 945.6, 1.1],
      [830.4, 946.6, 0.8],
      [824.8, 947.7, 1.2],
      [815.4, 949.2, 0.9],
    ])
      shrub(k, x, z, size, '#5c7a44')
    yield
    for (const line of backs) gardenWall(k, line, 1.8, old, coping)
    yield
    // Yard wall and railings in Norwich Street
    gardenWall(k, yardWall, 1.85, old, 'stock:#94795a', 0.25)
    for (const line of railed) railing(k, line, 1, 'stock:#8d7a5e')
    shrub(k, 815.8, 893.1, 1.3, '#5c7a44')
    shrub(k, 805, 895, 1.1, '#6b8748')
    // Asphalt yard behind Three Crowns House and the terrace
    tiled(
      k,
      [
        [836.4, 903],
        [834.6, 891.3],
        [845.6, 890.8],
        [857.6, 913.8],
        [846, 915.1],
        [833.3, 916],
        [820, 917.5],
        [818.6, 910],
      ],
      -0.03,
      'asphalt:#a19d97'
    )
    terrain(k, () =>
      board(k, [846.9, 888.4], yawOf([845.4, 889.6], [834.5, 891]), {
        w: 0.36,
        h: 0.5,
        foot: 1.95,
        back: 'metal:#d9dad5',
        lines: [],
      })
    )
    yield
  },
  homes: {
    w169855813: gabledShops,
    w172026952: endHouse,
    w172026856: terrace,
    w172026855: villa('#24483a', true),
    w172026871: villa('#2b3f66', false),
    w172026943: villa('#1f1f1f', true),
  },
}
export default place
