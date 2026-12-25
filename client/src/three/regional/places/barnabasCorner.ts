import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { ironLight } from '../../blocks/ironLights'
import { plainSash, sashWindow } from '../../blocks/sashWindow'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { face, masonry, slope } from '../barnabasChurch'
import { forecourt } from '../gwydirShopParts'
import { lamp } from '../millStreet'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  alongParts,
  cycleStand,
  gardenWall,
  glazed,
  hedge,
  houseDoor,
  pave,
  pitched,
  shrub,
  stack,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import {
  cars,
  churchWalls,
  cornerHedge,
  ditchburnHedges,
  ditchburnRails,
  mill,
  planters,
  playRails,
  shrubs,
  stands,
  street,
  yardWalls,
} from './plans/barnabasCorner'

// The corner of Mill Road, Gwydir Street and St Barnabas Road.
// Churchyard wall, hedge, signals and lamps: photograph of 27 December 2000 on
// https://www.cambridge2000.com/cambridge2000/html/0012/PC272964.html
// and a sketch of 28 June 2021.
// Square, toilets, planters, cycle stands, post box, playground and car park:
// 5 September 2015, Mill Road History Project report on the Bath House.
// https://capturingcambridge.org/wp-content/uploads/2014/05/Bath_House_1st_edn_2015-10-14.pdf
// Heights, roofs and tree crowns: Environment Agency 1 m lidar.
// No photograph shows the community hall, 103 and 105 Mill Road or the yard
// behind the brewery, so their openings and finishes are estimated. So are
// object positions within about a metre, the car park bays and the forecourts.
const iron = 'metal:#24282a',
  steel = 'metal:#9aa0a0',
  green = 'enamel:#2f5b43',
  white = '#ebe8df',
  stone = 'stone:#dccfb4'
const rect = (w: number, from: number, to: number): Vec2[] => [
  [-w / 2, from],
  [w / 2, from],
  [w / 2, to],
  [-w / 2, to],
]
/** Stand on the ground at a map point, facing the given way. */
const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  terrain(k, () => k.at(x, 0, z, yaw, paint))
// Towards Mill Road from its south side, then from its north side.
const facing = { north: Math.atan2(0.5336, -0.8457), south: Math.atan2(-0.5336, 0.8457) }

function* rails(k: Kit, line: Vec2[], height: number, paint: string, gap = 0.14) {
  yield* alongParts(k, line, 2.4, (size, _, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.05, height + 0.12, 0.05, paint)
    for (const y of [0.14, height - 0.06]) k.box(0, y, 0, size, 0.04, 0.03, paint)
    const n = Math.round(size / gap)
    for (let i = 1; i < n; i++)
      k.box((i / n - 0.5) * size, height / 2 + 0.03, 0, 0.018, height - 0.12, 0.018, paint)
  })
}

/** Signal head on a black pole, with its push button. Lamps face local +Z. */
function signal(k: Kit, stop: boolean) {
  k.cyl(0, 1.75, 0, 0.055, 0.06, 3.6, iron, 8)
  k.box(0, 2.9, 0.12, 0.3, 0.96, 0.16, '#17191a')
  for (let i = 0; i < 3; i++) {
    const y = 3.2 - i * 0.3
    k.cyl(
      0,
      y,
      0.21,
      0.1,
      0.1,
      0.03,
      [stop ? '!#e0483c' : '#5d2222', '#5d4522', stop ? '#1f4a35' : '!#58cf90'][i],
      12,
      Math.PI / 2
    )
    k.box(0, y + 0.11, 0.27, 0.23, 0.02, 0.15, '#17191a')
  }
  k.box(0, 1.1, 0.1, 0.12, 0.26, 0.09, '#caa22f')
  k.box(0, 1.1, 0.15, 0.09, 0.2, 0.02, '#17191a')
}

function postBox(k: Kit) {
  // A wall box set into its own brick pier.
  k.box(0, 0.75, -0.05, 0.78, 1.7, 0.5, 'brick:#f3c4a6')
  k.box(0, 1.63, -0.05, 0.86, 0.1, 0.58, 'stone:#a69c8d')
  k.box(0, 0.98, 0.22, 0.46, 1.1, 0.12, 'enamel:#b3201f')
  k.box(0, 1.55, 0.23, 0.52, 0.07, 0.18, 'enamel:#b3201f')
  k.box(0, 1.33, 0.285, 0.26, 0.04, 0.02, '#1c1a19')
  k.box(0, 1.12, 0.285, 0.2, 0.22, 0.012, '#ece8da')
  k.box(0, 0.35, 0.21, 0.5, 0.2, 0.16, '#1f2122')
}

function telephone(k: Kit) {
  for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) k.box(x, 1.15, z, 0.07, 2.4, 0.07, iron)
  k.box(0, 2.33, 0, 0.95, 0.12, 0.95, iron)
  k.box(0, 0.08, 0, 0.95, 0.12, 0.95, iron)
  k.box(0, 1.2, -0.42, 0.78, 2.1, 0.03, 'glass:#59676c')
  for (const x of [-0.42, 0.42]) k.box(x, 1.2, 0, 0.02, 2.1, 0.78, 'plateGlass:#a1b7be')
  k.box(0, 1.3, -0.3, 0.4, 0.62, 0.16, '#2f3538')
}

function noEntry(k: Kit) {
  k.cyl(0, 1.3, 0, 0.038, 0.038, 2.8, steel, 8)
  k.cyl(0, 2.4, 0.05, 0.3, 0.3, 0.02, 'enamel:#b3202b', 20, Math.PI / 2)
  k.box(0, 2.4, 0.064, 0.44, 0.1, 0.01, 'enamel:#efeee8')
}

function fingerpost(k: Kit) {
  k.cyl(0, 1.4, 0, 0.05, 0.06, 2.9, iron, 8)
  k.cyl(0, 2.95, 0, 0.02, 0.07, 0.16, iron, 8)
  for (const [y, s] of [
    [2.55, 1],
    [2.3, -1],
  ])
    k.box(s * 0.42, y, 0, 0.72, 0.19, 0.03, 'enamel:#1f5a9a')
}

function bench(k: Kit) {
  for (const x of [-0.75, 0.75]) {
    k.box(x, 0.22, 0, 0.05, 0.46, 0.4, steel)
    k.box(x, 0.65, -0.22, 0.05, 0.45, 0.05, steel, -0.2)
  }
  for (const z of [-0.14, -0.02, 0.1]) k.box(0, 0.45, z, 1.7, 0.03, 0.09, steel)
  for (const y of [0.62, 0.78]) k.box(0, y, -0.2 - (y - 0.6) * 0.2, 1.7, 0.09, 0.03, steel, -0.2)
}

/** Steel frame with two swings, as in the playground behind the Bath House. */
function swings(k: Kit) {
  const blue = 'enamel:#2b6fb0'
  for (const s of [-1, 1])
    for (const z of [-0.8, 0.8]) k.rod(s * 1.75, -0.1, z, s * 1.6, 2.35, 0, 0.05, blue, 8)
  k.rod(-1.65, 2.35, 0, 1.65, 2.35, 0, 0.05, blue, 8)
  for (const x of [-0.7, 0.7]) {
    for (const d of [-0.2, 0.2]) k.rod(x + d, 2.33, 0, x + d, 0.5, 0, 0.009, steel, 4)
    k.box(x, 0.48, 0, 0.46, 0.05, 0.18, '#26282a')
  }
}

function* square(k: Kit) {
  const paving = 'pavers:#e4dacb'
  pave(
    k,
    [
      // The corner runs on under both footways.
      [1431.7, 482.5],
      [1429.6, 485.7],
      mill(50.6, -4.3),
      mill(54, -4.3),
      mill(83.8, -4.78),
      [1457.4, 502.4],
      [1463.6, 481.2],
      [1451.6, 481.2],
      [1448.6, 491.3],
      [1445, 490.1],
      [1446.2, 486.1],
      [1441.1, 484.8],
      [1440, 488.8],
      [1434.9, 487.4],
      [1436.2, 483.5],
      [1433.2, 482.9],
      [1432.5, 482.7],
    ],
    -0.012,
    paving
  )
  pave(k, [mill(55, -5.35), mill(55, -5), mill(83.6, -5), mill(83.6, -5.35)], -0.006, 'flags:#e2dac9')
  yield
  // Paving runs to the wall along Gwydir Street, and in front of the hall.
  pave(
    k,
    [
      [1431.7, 482.5],
      [1432.5, 482.7],
      [1433.4, 482.8],
      [1437.7, 467.4],
      [1435.9, 466.9],
    ],
    -0.012,
    'pavement:#cbc5b9'
  )
  pave(
    k,
    [mill(83.8, -4.78), mill(97.6, -4.6), [1472, 505.3], [1470.2, 506.2], [1457.4, 502.4]],
    -0.013,
    'asphalt:#aaa59b'
  )
  yield
  for (const at of planters) {
    stand(k, at, facing.south, () => {
      k.box(0, 0.22, 0, 4, 0.7, 1.2, 'brick:#f3c4a6')
      k.box(0, 0.56, 0, 4.06, 0.06, 1.26, 'brick:#e0ac8e')
      k.box(0, 0.585, 0, 3.6, 0.03, 0.8, '#4b3d30')
    })
    yield
  }
  for (const [s, size, tint] of [
    [64.4, 0.6, '#6f8c45'],
    [65.7, 0.75, '#5d7f45'],
    [66.9, 0.6, '#8a9a55'],
    [74.9, 0.7, '#5d7f45'],
    [76.2, 0.6, '#8a9a55'],
    [77.3, 0.7, '#6f8c45'],
  ] as const) {
    const [x, z] = mill(s, -6.5)
    k.at(0, 0.56, 0, 0, () => shrub(k, x, z, size, tint))
    yield
  }
  for (const [i, at] of stands.entries()) {
    stand(k, at, 1.145, () => {
      cycleStand(k, 0, 0)
      if (i === 1 || i === 4) k.at(0.16, 0, 0, 0, () => bicycle(k, i > 2 ? '#3f6d8a' : '#7d2f2f', false))
    })
    yield
  }
  stand(k, mill(63.4, -8.9), facing.south, () => bench(k))
  stand(k, mill(71, -5.6), facing.south, () => fingerpost(k))
  yield
  stand(k, street.post, Math.atan2(-0.86, 0.5), () => postBox(k))
  stand(k, street.phone, Math.atan2(-0.86, 0.5), () => telephone(k))
  stand(k, street.cabinet, -1.843, () => {
    k.box(0, 0.58, 0, 1, 1.2, 0.4, green)
    k.box(0, 1.19, 0, 1.06, 0.05, 0.46, green)
    k.box(0, 0.6, 0.205, 0.02, 1.08, 0.01, '#1c3a2a')
  })
}

function* junction(k: Kit) {
  // Poles stand half a metre behind each kerb.
  for (const [i, [at, yaw]] of (
    [
      [mill(31.5, 3.55), Math.atan2(-0.8457, -0.5336)],
      [[1416.1, 492.9], Math.atan2(0.3, 0.95)],
      [[1428.9, 486.9], Math.atan2(0.5, -0.86)],
      [mill(60.6, -3.55), Math.atan2(0.8457, 0.5336)],
    ] as [Vec2, number][]
  ).entries()) {
    // Mill Road has a green light while both side roads wait.
    stand(k, at, yaw, () => signal(k, i === 1 || i === 2))
    yield
  }
  stand(k, [1417, 490.6], Math.atan2(0.6, -0.8), () => noEntry(k))
  for (const [s, n] of [
    [21, 3.5],
    [79.5, -3.5],
  ])
    stand(k, mill(s, n), n > 0 ? facing.south : facing.north, () => lamp(k))
  yield
  stand(k, street.power, Math.atan2(0.92, 0.39), () => {
    k.box(0, 0.55, 0, 0.85, 1.16, 0.4, 'enamel:#5f7568')
    k.box(0, 1.15, 0, 0.91, 0.05, 0.46, 'enamel:#5f7568')
  })
  stand(k, [1411.5, 487.2], Math.atan2(0.79, -0.61), () => {
    for (const x of [-0.62, 0.62]) k.box(x, 0.3, 0, 0.06, 0.7, 0.05, iron)
    k.box(0, 0.5, 0.03, 1.5, 0.22, 0.03, '#e9e8e0')
    k.sign(0, 0.5, 0.047, 1.46, 0.18, 'ST. BARNABAS ROAD', '#e9e8e0', '#22262a', 0, {
      height: 0.6,
      weight: 600,
    })
  })
}

function* churchyard(k: Kit) {
  const brick = 'stock:#aaa396',
    cap = 'stone:#b9ad95'
  for (const line of churchWalls) {
    gardenWall(k, line, 0.72, brick, cap, 0.28)
    yield
    for (const at of [line[0], line[line.length - 1]])
      stand(k, at, yawOf(line[0], line[1]), () => {
        k.box(0, 0.42, 0, 0.42, 1.14, 0.42, brick)
        k.box(0, 1.03, 0, 0.5, 0.1, 0.5, cap)
      })
  }
  // Flags meet the outside of the wall behind both footways.
  const [west, east] = churchWalls
  // Mill Road bends at the path, so the western strip has its own line.
  pave(
    k,
    [[1370.6, 459.7], [1378.6, 465.35], [1378.6, 466.1], west[1], west[0], [1370, 460.7]],
    -0.014,
    'pavement:#cbc5b9'
  )
  pave(
    k,
    [
      mill(1.2, 4.7),
      mill(39.5, 4.6),
      [1417, 490.7],
      [1414.5, 494.5],
      [1413.5, 494.5],
      ...east.slice(1).reverse(),
      east[0],
    ],
    -0.014,
    'pavement:#cbc5b9'
  )
  yield
  hedge(k, cornerHedge, 1.35, 0.9, '#7d8a55')
  yield
  for (const [i, [[x, z], size]] of shrubs.entries()) {
    shrub(k, x, z, size, i < 5 ? '#4d6c36' : i % 2 ? '#6f8c45' : '#5d7f45')
    yield
  }
  // The forecourt serves the foyer doors and the glazed ground floor of the Institute.
  pave(
    k,
    [
      [1405.4, 499.1],
      [1404.2, 496.9],
      [1408.6, 494.2],
      [1413.5, 493.4],
      [1413.5, 494.5],
      [1414, 494.6],
      [1413.3, 499.2],
      [1411.3, 504.4],
      [1410, 505.1],
      [1403.8, 502.6],
    ],
    -0.012,
    'pavers:#b58f79'
  )
  pave(
    k,
    [
      [1410, 505],
      [1411.2, 504.6],
      [1407.4, 514],
      [1406.6, 514],
    ],
    -0.014,
    'pavement:#cbc5b9'
  )
  yield
  // Yard between the Institute, the old school and the community hall.
  pave(
    k,
    [
      [1406.6, 513.9],
      [1407.2, 514.2],
      [1399.4, 533.9],
      [1391.9, 533.6],
      [1396.7, 521],
      [1386.5, 516.7],
      [1385.9, 514],
      [1388.4, 507.2],
      [1393.6, 508.7],
    ],
    -0.014,
    'asphalt:#b3aea3'
  )
  yield
  for (const line of yardWalls) {
    gardenWall(k, line, 0.5, 'stock:#cdb992', cap, 0.25)
    yield* alongParts(k, line, 1.6, (size) => {
      for (const x of [-size / 2, size / 2]) k.box(x, 0.8, 0, 0.04, 0.6, 0.04, iron)
      k.box(0, 1.05, 0, size, 0.035, 0.03, iron)
      for (let i = 1; i < 11; i++) k.box((i / 11 - 0.5) * size, 0.8, 0, 0.018, 0.5, 0.018, iron)
    })
  }
}

function* carPark(k: Kit) {
  pave(
    k,
    [
      [1457, 455.6],
      [1479, 460],
      [1479, 476.8],
      [1465.8, 473],
      [1463.6, 481.2],
      [1451.6, 481.2],
      [1447.6, 481.1],
      [1450.2, 472],
      [1453, 468.6],
    ],
    -0.03,
    'asphalt:#aaa69d'
  )
  yield
  const paint = 'marking:#d5d2c6'
  // Bays against the Bath House, then against the hall.
  for (const [[x, z], [u, v], n, out] of [
    [[1449.8, 473.3], [-0.269, 0.963], 4, [0.963, 0.269]],
    [[1465.3, 474.3], [-0.279, 0.96], 4, [-0.96, -0.279]],
  ] as [Vec2, Vec2, number, Vec2][])
    for (let i = 0; i < n; i++)
      stand(
        k,
        [x + u * i * 2.55 + out[0] * 2.7, z + v * i * 2.55 + out[1] * 2.7],
        Math.atan2(-out[1], out[0]),
        () => k.box(0, -0.02, 0, 4.6, 0.008, 0.1, paint)
      )
  yield
  for (const [i, [centre, yaw, tint]] of cars.entries()) {
    parkedCar(k, { way: 'w4678114', segment: i, centre, yaw, paint: tint, scale: 1, height: 1 })
    yield
  }
  for (const line of playRails) yield* rails(k, line, 1.15, green, 0.16)
  pave(
    k,
    [
      [1446.6, 457.2],
      [1453.4, 459],
      [1452.4, 463],
      [1445.6, 461.2],
    ],
    -0.02,
    'asphalt:#9c7d6c'
  )
  stand(k, [1449.6, 460.2], -0.258, () => swings(k))
  yield
  // Yard surface at the two buildings behind the brewery.
  pave(
    k,
    [
      [1395.8, 416.4],
      [1400.4, 400.6],
      [1407.2, 402.4],
      [1404.2, 414.3],
      [1406.6, 415],
      [1405.6, 418.8],
    ],
    -0.03,
    'asphalt:#a39e94'
  )
  pave(
    k,
    [
      [1417.6, 421.4],
      [1422, 404.8],
      [1430.2, 407],
      [1428.4, 413.3],
      [1437.4, 415.8],
      [1435, 425.8],
    ],
    -0.03,
    'asphalt:#a39e94'
  )
}

function* ditchburn(k: Kit) {
  for (const line of ditchburnHedges) {
    hedge(k, line, 1.3, 0.6, '#5b7a45')
    yield
  }
  // Paving reaches the rails, and a short path runs from the gate to the garden path.
  const front = ditchburnRails.flat().map(([x, z]): Vec2 => [x + 0.08, z - 0.13])
  yield* forecourt(k, 'w1530338643', [...front, [1377.4, 451.5]], 4.83)
  pave(k, [front[2], front[3], [1359.8, 429.7], [1358.3, 429.4]], -0.036, 'pavement:#cbc5b9')
  yield
  for (const line of ditchburnRails) yield* rails(k, line, 1.2, iron)
  // The gate is a ring of bars between two square posts, left ajar.
  const [a] = ditchburnRails[0].slice(-1),
    b = ditchburnRails[1][0]
  terrain(k, () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const w = length(a, b)
      for (const x of [0, w]) {
        k.box(x, 0.95, 0, 0.12, 2, 0.12, iron)
        k.box(x, 1.98, 0, 0.18, 0.08, 0.18, iron)
      }
      k.at(0.08, 0, 0, 1.25, () => {
        const r = w / 2 - 0.12
        for (let i = 0; i < 16; i++) {
          const t = (i * Math.PI) / 8,
            s = t + Math.PI / 8
          k.rod(
            r + r * Math.cos(t),
            1 + r * Math.sin(t),
            0,
            r + r * Math.cos(s),
            1 + r * Math.sin(s),
            0,
            0.022,
            iron,
            5
          )
        }
        for (let i = -3; i <= 3; i++) {
          const h = 2 * r * Math.sqrt(1 - (i / 4) ** 2)
          k.box(r + (i * r) / 4, 1, 0, 0.018, h, 0.018, iron)
        }
        // Two rails run from the hinges to the far side of the ring.
        for (const y of [0.3, 1.7]) k.box((r + 0.4) / 2, y, 0, r + 0.4, 0.03, 0.03, iron)
      })
    })
  )
}

/** Level slab with its edge and underside. */
function slab(k: Kit, ring: Vec2[], low: number, top: number, finish: string) {
  const up = (y: number) => ring.map(([x, z]): P3 => [x, y, z])
  slope(k, up(top), finish)
  const under = up(low)
  for (let i = 2; i < under.length; i++) k.tri(under[0], under[i], under[i - 1], finish)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    face(k, a, b, (w) =>
      masonry(
        k,
        [
          [0, low],
          [w, low],
          [w, top],
          [0, top],
        ],
        [],
        finish
      )
    )
  })
}

function toilets(k: Kit, site: Feature) {
  const buff = 'stock:#dfc99b',
    slate = 'matte:#434a4e',
    red = 'enamel:#a83232'
  walls(k, site, 2.9, ({ w }, base, i) => {
    masonry(k, rect(w, base, 2.25), [], buff)
    masonry(k, rect(w, 2.25, 2.92), [], slate)
    // The west wall stands against the Bath House.
    if (i === 2) return
    k.box(0, 2.25, 0.02, w + 0.06, 0.07, 0.06, 'stone:#c9bfae')
    if (i === 0) {
      for (const x of [-2.9, -1.05, 0.8, 2.65]) {
        k.box(x, 1.08, 0.02, 0.98, 2.16, 0.06, '#5e2222')
        k.box(x, 1.05, 0.045, 0.86, 2.05, 0.04, red)
        k.box(x + 0.32, 1.05, 0.08, 0.05, 0.16, 0.04, steel)
        k.cyl(x, 2.6, 0.02, 0.15, 0.15, 0.03, '#e6d9a8', 12, Math.PI / 2)
      }
      return
    }
    k.box(0.3, 1.45, 0.03, 1.3, 1.2, 0.06, '#5e2222')
    k.box(0.3, 1.45, 0.065, 1.15, 1.05, 0.02, i === 3 ? red : slate)
    if (i === 3) k.box(0.3, 2.12, 0.25, 1.6, 0.07, 0.5, slate)
  })
  const [a, b, c, d] = site.points
  const u = [(b[0] - a[0]) / length(a, b), (b[1] - a[1]) / length(a, b)]
  // The south end of the roof is rounded. The west edge stops at the Bath House.
  const at = (p: Vec2, along: number, across: number): Vec2 => [
    p[0] + u[0] * along - u[1] * across,
    p[1] + u[1] * along + u[0] * across,
  ]
  const ring = [
    at(b, 0.5, 0.55),
    at(c, 0.5, 0),
    at(d, 0, -0.25),
    at(d, -0.55, 0.2),
    at(d, -0.85, 1.1),
    at(a, -0.9, -1.1),
    at(a, -0.6, -0.1),
    at(a, 0.1, 0.5),
  ]
  slab(k, ring, 2.92, 3.1, slate)
}

function communityHall(k: Kit, site: Feature) {
  const buff = 'stock:#e4d6b8',
    slate = 'slate:#adb1b6'
  const [a, , , , e, f] = site.points
  walls(k, site, 7.7, (wall, base, i) => {
    const { w } = wall,
      top = i > 2 && i < 5 ? 8 : 7.7
    masonry(k, rect(w, base, i === 5 ? 7.7 : top), [], buff)
    k.box(0, 0.12, 0.025, w + 0.05, 0.7, 0.06, 'stock:#a99570')
    if (w < 3) return
    if (!i) {
      // Glazed entrance to the forecourt on St Barnabas Road.
      const y = threshold(k, site, wall, 1.2)
      k.box(1.2, y + 1.3, 0.03, 3.4, 2.6, 0.08, white)
      for (const x of [-1.1, 0, 1.1]) k.box(1.2 + x, y + 1.25, 0.075, 0.96, 2.3, 0.02, 'glass:#3d4a50')
      for (const s of [-1, 1])
        k.rod(1.2 + s * 0.1, y + 0.9, 0.13, 1.2 + s * 0.1, y + 1.5, 0.13, 0.018, steel, 6)
      k.box(1.2, y + 2.78, 0.6, 3.8, 0.14, 1.2, 'metal:#5d6469')
      k.box(1.2, y - 0.03, 0.6, 3.6, 0.12, 1.2, 'flags:#cfc8ba')
      glazed(k, -3.4, 1, 1.5, 1.4, { lintel: stone })
    }
    const n = Math.round(w / 2.8)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * w
      glazed(k, x, 4.45, 1.4, 1.35, { lintel: stone })
      if (i) glazed(k, x, 1, 1.4, 1.4, { lintel: stone })
    }
  })
  // The west part stands a little higher.
  const yaw = yawOf(f, a),
    wide = length(f, a),
    half = length(e, f) / 2,
    deep = 5.87
  k.at(f[0], 0, f[1], yaw, () => {
    const joint = 9.6
    k.at(joint / 2, 0, -half, 0, () =>
      pitched(k, {
        w: joint / 2,
        d: half,
        eaves: 7.95,
        ridge: 9.9,
        finish: slate,
        wall: buff,
        hips: [3.6, 0],
        verge: 0.02,
      })
    )
    masonry(
      k,
      [
        [0, 7.6],
        [joint, 7.6],
        [joint, 7.97],
        [0, 7.97],
      ],
      [],
      buff
    )
    k.at((joint + wide) / 2, 0, -deep, 0, () =>
      pitched(k, {
        w: (wide - joint) / 2,
        d: deep,
        eaves: 7.65,
        ridge: 9.3,
        finish: slate,
        wall: buff,
        hips: [0, 4],
        verge: 0.02,
      })
    )
    stack(k, 7.2, -half, 9.4, 10.8, 'stock:#c9b07e', 2)
  })
}

// The former club at 103 Mill Road. Its closed doors face the square.
function longHall(k: Kit, site: Feature) {
  const render = 'paintedStock:#d9d4c8',
    dark = 'matte:#43484a'
  const [, , c, d] = site.points
  walls(k, site, 3.8, (wall, base, i) => {
    const { w } = wall
    masonry(k, rect(w, base, 3.8), [], render)
    k.box(0, 0.15, 0.025, w + 0.05, 0.7, 0.06, 'matte:#6e6a63')
    if (i === 3) {
      const y = threshold(k, site, wall, 0)
      k.box(0, y + 1.25, 0.03, 2.3, 2.55, 0.08, white)
      for (const s of [-1, 1]) {
        k.box(s * 0.52, y + 1.17, 0.07, 0.98, 2.32, 0.05, dark)
        k.box(s * 0.12, y + 1.1, 0.12, 0.04, 0.4, 0.05, steel)
      }
      k.box(0, y + 2.75, 0.5, 3, 0.12, 1, dark)
      k.box(0, y - 0.03, 0.35, 2.6, 0.12, 0.7, 'flags:#bdb7ab')
      for (const x of [-4.4, 4.4]) {
        glazed(k, x, 1.3, 1.9, 1.4, { lights: 3 })
        k.box(x, 2, 0.075, 1.76, 1.26, 0.02, '#8d8a82')
      }
      k.box(0, 3.8, 0.01, w, 0.07, 0.06, white)
      k.box(0, 4.6, 0.03, 3.2, 0.5, 0.06, dark)
    } else if (i === 1) k.box(-2, 1.05, 0.04, 1.1, 2.1, 0.06, dark)
    else
      for (let j = 0; j < 7; j++) {
        const x = ((j + 0.5) / 7 - 0.5) * w
        if (i === 2 || j % 2) glazed(k, x, 2.1, 1.7, 0.9, { lights: 3 })
        k.box(x + w / 14, 1.9, 0.08, 0.36, 3.7, 0.18, render)
      }
  })
  const [x, z] = [0, 1].map((n) => site.points.reduce((sum, p) => sum + p[n], 0) / 4)
  k.at(x, 0, z, yawOf(c, d), () => {
    pitched(k, {
      w: length(c, d) / 2,
      d: length(d, site.points[0]) / 2,
      eaves: 3.8,
      ridge: 6.4,
      finish: 'metal:#7c8082',
      wall: render,
      over: 0.25,
      trim: '#c9c6bd',
    })
    for (const u of [-9, 0, 9]) k.cyl(u, 6.6, 0, 0.22, 0.26, 0.6, 'metal:#8d9292', 10)
  })
}

// Flats at 105 Mill Road: a house along the street with a long wing behind.
function flats(k: Kit, site: Feature) {
  const gault = 'stock:#e2d7bf',
    slate = 'slate:#adb1b6',
    eaves = 6.2
  walls(k, site, eaves, (wall, base, i) => {
    const { w } = wall
    masonry(k, rect(w, base, eaves), [], gault)
    // The plinth stops at each side of the door.
    const plinth =
      i === 8
        ? [
            [-w / 2, -1.7 - 0.53],
            [-1.7 + 0.53, w / 2],
          ]
        : [[-w / 2 - 0.015, w / 2 + 0.015]]
    for (const [l, r] of plinth) k.box((l + r) / 2, 0.12, 0.02, r - l, 0.6, 0.05, 'stock:#a99570')
    const window = (x: number, y: number, h = 1.65) => {
      sashWindow(k, x, y + h / 2, 0.01, 0.95, h, 2)
      k.box(x, y - 0.06, 0.05, 1.15, 0.12, 0.16, stone)
      k.box(x, y + h + 0.13, 0.012, 1.3, 0.26, 0.045, stone)
    }
    if (i === 8) {
      for (const x of [-1.9, 1.9]) window(x, 3.75)
      window(1.7, 0.95, 1.75)
      const y = threshold(k, site, wall, -1.7)
      houseDoor(k, -1.7, y, '#34463f')
      k.box(-1.7, y + 2.24, 0.012, 1.4, 0.24, 0.045, stone)
    } else if (i === 0 || i === 1 || i === 3)
      for (const x of i ? [-3.2, 0.2, 3.4] : [-1.2, 3.2]) {
        window(x, 3.75, 1.5)
        window(x, 1, 1.5)
      }
    else if (i === 7) {
      // An empty frame remains where an advertisement hoarding stood.
      k.box(0.6, 3.6, 0.06, 3.3, 0.08, 0.08, dark)
      k.box(0.6, 1.7, 0.06, 3.3, 0.08, 0.08, dark)
      for (const x of [-1.05, 2.25]) k.box(x, 2.65, 0.06, 0.08, 1.98, 0.08, dark)
      k.box(0.6, 2.65, 0.03, 3.2, 1.82, 0.03, '#a8a598')
    }
  })
  const p = site.points
  const mix = (a: Vec2, b: Vec2, t = 0.5): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  // The side walls converge, so set out both ridges from the outline.
  const west = p[7],
    east = mix(p[0], p[1], 0.64)
  const ridge = [mix(p[8], west), mix(p[0], east)]
  slope(k, [at(p[8], eaves), at(p[0], eaves), at(ridge[1], 7.8), at(ridge[0], 7.8)], slate)
  slope(k, [at(west, eaves), at(east, eaves), at(ridge[1], 7.8), at(ridge[0], 7.8)], slate)
  for (const [a, b, c] of [
    [west, p[8], ridge[0]],
    [p[0], east, ridge[1]],
  ])
    face(k, a, b, (w) => {
      k.tri([0, eaves, 0], [w, eaves, 0], [length(a, c), 7.8, 0], gault)
    })
  const start = mix(ridge[0], ridge[1], 0.52),
    end = mix(p[2], p[3])
  const hip = mix(end, start, 0.16)
  const left = mix(p[3], p[4], 0.94)
  slope(k, [at(east, eaves), at(p[1], eaves), at(p[2], eaves), at(hip, 7.6), at(start, 7.6)], slate)
  slope(k, [at(p[3], eaves), at(left, eaves), at(west, eaves), at(start, 7.6), at(hip, 7.6)], slate)
  slope(k, [at(p[2], eaves), at(p[3], eaves), at(hip, 7.6)], slate)
  for (const i of [8, 0, 1, 2, 3]) {
    const a = p[i],
      b = p[(i + 1) % 9]
    face(k, a, b, (w) => k.box(w / 2, eaves - 0.03, 0.07, w + 0.1, 0.14, 0.16, '#3b3b3a'))
  }
  k.at(...([ridge[1][0], 0, ridge[1][1], yawOf(p[8], p[0])] as const), () =>
    stack(k, -0.55, 0, 7.2, 9.3, 'stock:#bfa981', 3)
  )
}
const dark = 'matte:#3d4245'

/** Stock-brick workshop on the lane, with a lower range along its west side. */
function yardStore(k: Kit, site: Feature) {
  const brick = 'stock:#dccfb4',
    top = 6.75,
    low = 5.4
  const p = site.points
  walls(k, site, top, (wall, base, i) => {
    const { w } = wall
    // The east wall is shared with the building beside it.
    if (i === 2) return
    const height = i > 4 ? low : top
    masonry(k, rect(w, base, height), [], brick)
    k.box(0, height + 0.04, -0.08, w + 0.05, 0.1, 0.3, 'stone:#aaa08e')
    k.box(0, 0.1, 0.02, w + 0.03, 0.7, 0.05, 'brick:#5d5a62')
    if (i === 1) {
      const y = threshold(k, site, wall, 0.2)
      k.box(0.2, y + 1.35, 0.02, 2.5, 2.7, 0.06, dark)
      for (const s of [-1, 1]) k.box(0.2 + s * 0.6, y + 1.3, 0.055, 1.14, 2.56, 0.04, 'matte:#3f5a4c')
      k.box(0.2, y + 2.86, 0.02, 3, 0.26, 0.06, stone)
      glazed(k, 0.2, 3.85, 2, 1.7, { lights: 3, transom: 0.7, lintel: stone })
    } else if (i === 6)
      for (const x of [-4.1, -1.4, 1.4, 4.1])
        for (const y of [0.95, 3.35]) glazed(k, x, y, 1.35, 1.45, { transom: 0.7, lintel: stone })
    else if (i === 3) for (const y of [0.95, 3.9]) plainSash(k, 0, y + 0.75, 0.01, 1.2, 1.5)
  })
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  const [a, b] = [p[5], p[0]]
  slope(
    k,
    [p[1], p[2], p[3], p[4]].map((q) => at(q, top - 0.03)),
    'matte:#74726c'
  )
  // Lean-to slates meet the taller wall.
  face(k, a, b, (w) =>
    masonry(
      k,
      [
        [0, low - 0.1],
        [w, low - 0.1],
        [w, top],
        [0, top],
      ],
      [],
      brick
    )
  )
  slope(k, [at(p[6], low), at(p[7], low), at(b, low + 0.75), at(a, low + 0.75)], 'slate:#adb1b6')
  face(k, a, p[6], (w) => k.tri([0, low, 0], [w, low, 0], [0, low + 0.75, 0], brick))
  face(k, p[7], b, (w) => k.tri([0, low, 0], [w, low, 0], [w, low + 0.75, 0], brick))
}

/** Red-brick workshop with blue-brick arches, matching the brewery. */
function yardWorkshop(k: Kit, site: Feature) {
  const brick = 'brick:#cf8877',
    top = 6.75
  walls(k, site, top, (wall, base, i) => {
    const { w } = wall
    if (i === 2) return
    masonry(k, rect(w, base, top), [], brick)
    k.box(0, top + 0.05, -0.08, w + 0.05, 0.12, 0.32, 'stone:#6f696a')
    k.box(0, top - 0.42, 0.02, w + 0.02, 0.16, 0.05, '#4e4955')
    k.box(0, 0.1, 0.02, w + 0.03, 0.7, 0.05, '#4e4955')
    if (i === 1) return
    const n = i ? 2 : 4
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * w
      ironLight(k, x, 3.75, 5.1, 1.5, 0.35)
      if (!i && j === 3) {
        const y = threshold(k, site, wall, x)
        ironLight(k, x, y, 2.35, 1.5, 0.35, true)
        for (const s of [-1, 1]) k.box(x + s * 0.36, y + 1.12, 0.07, 0.68, 2.2, 0.05, 'matte:#2f4a52')
      } else ironLight(k, x, 0.95, 2.35, 1.5, 0.35)
    }
  })
  slope(
    k,
    site.points.map(([x, z]): P3 => [x, top - 0.03, z]),
    'matte:#74726c'
  )
}

// The south end of the former hospital range at Ditchburn Place, three storeys.
function ditchburnRange(k: Kit, site: Feature) {
  const gault = 'stock:#e9dec4',
    slate = 'slate:#adb1b6',
    eaves = 9.5
  walls(k, site, eaves, ({ w }, base, i) => {
    masonry(k, rect(w, base, eaves), [], gault)
    k.box(0, 0.12, 0.025, w + 0.05, 0.75, 0.06, stone)
    k.box(0, 6.4, 0.02, w + 0.04, 0.2, 0.06, stone)
    k.box(0, eaves - 0.12, 0.09, w + 0.2, 0.24, 0.2, white)
    k.box(0, eaves + 0.02, 0.17, w + 0.34, 0.1, 0.12, '#3b3b3a')
    const n = Math.round(w / 3),
      front = i === 1 || i === 2
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * w
      for (const [y, h] of [
        [0.95, 1.8],
        [4.05, 1.8],
        [7.1, 1.6],
      ]) {
        if (front) sashWindow(k, x, y + h / 2, 0.01, 1, h, 2)
        else plainSash(k, x, y + h / 2, 0.01, 1, h)
        k.box(x, y - 0.06, 0.05, 1.2, 0.12, 0.16, stone)
        k.box(x, y + h + 0.13, 0.012, 1.36, 0.26, 0.045, stone)
      }
    }
  })
  // Every slope has the same pitch, so hips and valleys follow the corners.
  const p = site.points
  k.at(p[1][0], 0, p[1][1], yawOf(p[1], p[2]), () => {
    const [w, n, s, x] = [-6.12, -8.93, -3.27, 9.25],
      rise = 1.8 / (-n / 2)
    const y = (run: number) => eaves + 0.05 + run * rise
    const lower = (s - n) / 2,
      upper = -n / 2,
      mid = (s + n) / 2
    const wing: P3 = [w + lower, y(lower), mid],
      meet: P3 = [lower, y(lower), mid],
      crown: P3 = [upper, y(upper), n / 2],
      last: P3 = [x - upper, y(upper), n / 2]
    const low = (u: number, v: number): P3 => [u, y(0), v]
    slope(k, [low(w, n), low(x, n), last, crown, meet, wing], slate)
    slope(k, [low(w, n), low(w, s), wing], slate)
    slope(k, [low(w, s), low(0, s), meet, wing], slate)
    slope(k, [low(0, s), low(0, 0), crown, meet], slate)
    slope(k, [low(0, 0), low(x, 0), last, crown], slate)
    slope(k, [low(x, 0), low(x, n), last], slate)
    stack(k, -1.5, mid, 10.2, 12.4, 'stock:#c4b184', 3)
  })
}

const place: Place = {
  *paint(k) {
    yield* square(k)
    yield
    yield* junction(k)
    yield
    yield* churchyard(k)
    yield
    yield* carPark(k)
    yield
    yield* ditchburn(k)
  },
  homes: {
    w905423660: toilets,
    w134751135: communityHall,
    w134949674: longHall,
    w134949676: flats,
    w134415809: yardStore,
    w134415811: yardWorkshop,
    w134565683: ditchburnRange,
  },
}
export default place
