import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, alongParts, boardFence, pave, shrub } from '../placeParts'
import { thicket } from '../ruralParts'
import { creeper, iron, offset } from '../stationVillaParts'
import { eastVillas } from '../stationVillasEast'
import { westVillas } from '../stationVillasWest'
import {
  belts,
  brick,
  cars,
  concrete,
  corner,
  fence,
  pairs,
  rails,
  road,
  tenison,
  turn,
} from './plans/stationVillas'

// Nos 9 to 29 Station Road, their shared drive, wall and gardens, and the range behind No. 7.
// Villas of about 1874: New Town and Glisson Road Conservation Area Appraisal, 2012.
// Ridges, eaves, stacks, trees and ground: Environment Agency 1 m lidar, 11 December 2019.
// Fronts: photographs of 2016 and 2017 on capturingcambridge.org/projects/petersfield/station-road.
// Nos 27 and 29, the corner wall and the exit: photographs there dated 1 October 2026.
// Drive, planted beds, wall and openings: the surveyed site plan in the plans pack for
// 25/04039/FUL, Cambridge City Council, 4 February 2026. The wall stands about 0.6 m north
// of its surveyed line, so that the mapped footway in front of it stays open.
// Estimated: every rear, most sides, the west part of No. 25, the range behind No. 7,
// tints, kinds of shrubs, garden surfaces, the back fence and the parked cars.

const tints = ['#b5ac97', '#ada48f', '#bdb5a1', '#a79e8a'],
  coping = 'portland:#a39c8b'
/** Pebbly no-fines concrete, cast in lifts. Its tint changes from bay to bay. */
function* shuttered(k: Kit, line: Vec2[], height: number) {
  let n = Math.round(line[0][0])
  yield* alongParts(k, line, 2.7, (size) => {
    n++
    const low = height * 0.46,
      tint = (i: number) => 'aggregate:' + tints[(n * i + i) % 4]
    // The aggregate casts no shadow of its own.
    k.box(0, height / 2, 0, size, height, 0.2, '#8d8573')
    k.box(0, low / 2 - 0.15, 0, size + 0.01, low + 0.3, 0.31, tint(1))
    k.box(0, (low + height) / 2, 0, size + 0.01, height - low, 0.3, tint(3))
    k.box(0, height + 0.03, 0, size + 0.01, 0.07, 0.38, coping)
    k.box(0, height + 0.08, 0, size + 0.01, 0.04, 0.26, coping)
  })
}
const pier = (k: Kit, [x, z]: Vec2, height = 1.75) =>
  terrain(k, () =>
    k.at(x, 0, z, turn, () => {
      k.box(0, height / 2, 0, 0.5, height, 0.5, '#8d8573')
      k.box(0, height / 2 - 0.15, 0, 0.55, height + 0.3, 0.55, 'aggregate:#b3aa95')
      k.box(0, height + 0.05, 0, 0.68, 0.1, 0.68, coping)
      k.box(0, height + 0.13, 0, 0.5, 0.06, 0.5, coping)
    })
  )

const path = (line: Vec2[], half: number) => [...offset(line, half), ...offset(line, -half).reverse()]
const plan = (points: Vec2[]) => points.map(([u, v]) => road(u, v))
const tarmac = 'asphalt:#99958c',
  gravel = 'aggregate:#bcae93',
  soil = 'aggregate:#76604d'

function* ground(k: Kit) {
  // Planted beds: west, middle, then the long one to the corner.
  pave(
    k,
    plan(pairs([-12.6, -7.1, 27.7, -7.6, 27, -11, 25, -13, 21, -13.8, -8, -14, -8, -20, -13.9, -20])),
    -0.032,
    soil
  )
  yield
  pave(k, plan(pairs([32.6, -7.6, 52.2, -7.6, 51.5, -10.8, 37, -10.8, 37, -21.6, 32, -21.6])), -0.032, soil)
  pave(
    k,
    plan(
      pairs([57, -7.6, 164.9, -8, 164.7, -9, 163.5, -12.5, 161, -13.9, 62.5, -13.9, 59.5, -13, 57.5, -10.5])
    ),
    -0.032,
    soil
  )
  yield
  // Gravel up to the fronts, below the tarmac of the drive.
  pave(
    k,
    plan(
      pairs([
        -8, -18, 31.9, -18, 31.6, -26.4, 27.2, -26.4, 27.2, -22.3, 17.2, -22.3, 17.2, -26.7, 15.1, -26.7, 15.1,
        -24.4, 8.2, -24.4, 8.2, -21.9, -8, -21.9,
      ])
    ),
    -0.03,
    gravel
  )
  yield
  pave(k, plan(pairs([37, -13.9, 37, -10.7, 51.4, -10.7, 50, -13.9])), -0.03, gravel)
  pave(
    k,
    plan(
      pairs([
        36.3, -18, 171.4, -18, 171.4, -14, 174.9, -13.4, 175, -33, 171.8, -33, 171.7, -21.9, 166.1, -21.9,
        166.1, -25, 157.9, -25, 154.6, -23.4, 145.8, -23.4, 145.8, -22.1, 133.6, -22.1, 133.6, -25.4, 129.7,
        -25.4, 129.7, -22.6, 118.3, -22.6, 112.1, -21.3, 106.6, -21.3, 106.6, -23.3, 100.5, -23.3, 94, -21.8,
        88.2, -21.8, 88.2, -23.8, 79.4, -23.8, 73, -24.4, 64, -24.4, 64, -21.6, 58.3, -21.6, 51, -21.8, 36.3,
        -21.8,
      ])
    ),
    -0.03,
    gravel
  )
  yield
  pave(
    k,
    plan(
      pairs([-8, -18.2, -8, -13.9, 21, -13.7, 24.9, -12.9, 27.1, -10.9, 27.9, -7.3, 32.5, -7.3, 31.95, -18.2])
    ),
    -0.016,
    tarmac
  )
  yield
  pave(
    k,
    plan(
      pairs([
        36.9, -18.2, 36.9, -13.7, 50, -13.7, 51.6, -12, 52.4, -7.3, 56.8, -7.3, 57.6, -10.4, 59.6, -12.8, 62.5,
        -13.8, 161, -13.8, 163.4, -12.4, 164.6, -9, 165, -7.8, 170.4, -12.9, 171.6, -14, 171.6, -18.2,
      ])
    ),
    -0.016,
    tarmac
  )
  // The splay outside the corner piers, tucked under the footway of the street.
  pave(k, plan(pairs([165, -7.2, 175, -7.2, 175.2, -13, 170.4, -13.1, 165, -8])), -0.038, tarmac)
  yield
  // The drive beside No. 7 and the yard behind it.
  pave(k, path(pairs([970.3, 989.9, 972.4, 974.6, 961.6, 972.4, 966.5, 957.7]), 1.8), -0.016, tarmac)
  pave(
    k,
    pairs([
      956.5, 977.4, 964.4, 979.1, 968.4, 980.1, 968.1, 989.4, 972.8, 989, 974.3, 978, 975.6, 971.4, 968.6,
      969.2, 968.4, 958, 964, 957.4, 959, 971,
    ]),
    -0.032,
    'aggregate:#a89c86'
  )
  yield
  // Stone edging keeps the beds off the drive.
  for (const line of [
    pairs([-8, -13.9, 21, -13.7, 24.9, -12.9, 27.1, -10.9, 27.7, -7.9]),
    pairs([57, -7.9, 57.6, -10.4, 59.6, -12.8, 62.5, -13.8, 161, -13.8, 163.4, -12.4, 164.6, -9]),
  ] as Vec2[][])
    yield* alongParts(k, plan(line), 3.5, (size) => k.box(0, 0.02, 0, size + 0.02, 0.18, 0.13, 'stone:#a69c88'))
}

function* boundaries(k: Kit) {
  for (const line of concrete) yield* shuttered(k, line, 1.35)
  yield* shuttered(k, corner, 1.3)
  yield* shuttered(k, tenison, 1.7)
  yield* alongParts(k, brick, 3, (size) => {
    k.box(0, 0.8, 0, size + 0.01, 2.2, 0.26, 'stock:#a98f63')
    k.box(0, 1.93, 0, size + 0.01, 0.08, 0.34, 'brick:#a08a66')
  })
  for (const [i, line] of concrete.entries()) {
    if (i) pier(k, line[i > 1 ? 0 : 1])
    pier(k, line[line.length - 1])
  }
  pier(k, corner[0], 1.85)
  pier(k, [1156.9, 1025.3], 1.85)
  pier(k, brick[0], 1.95)
  terrain(k, () => {
    const [a, b] = tenison
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
      k.sign(0.2, 1.25, 0.175, 1.3, 0.24, 'TENISON ROAD', '#f1efe8', '#1d1f20', 0, {
        font: 'Arial,sans-serif',
        height: 0.6,
        border: true,
      })
    )
    const [c, d] = corner
    k.at((c[0] + d[0]) / 2, 0, (c[1] + d[1]) / 2, yawOf(c, d), () => {
      for (const x of [-0.75, 0.75]) k.box(x, 0.72, 0.17, 1.3, 0.75, 0.03, '#5f7f8d')
    })
  })
  yield
  // Creeper over the wall in front of Nos 25 and 27.
  for (let u = 135.8; u < 160; u += 3.4) {
    const at = road(u, -7.5)
    rigid(k, k.ground(...at), () =>
      k.at(...([at[0], 0, at[1]] as const), turn, () => {
        const wave = (i: number) => 0.72 + 0.34 * Math.sin(u * 1.7 + i * 2.1)
        const line: Vec2[] = [
          [0, wave(0)],
          [1.1, wave(1)],
          [2.2, wave(2)],
          [3.4, wave(0) * 0.8 + 0.1],
          [3.4, 1.5],
          [0, 1.5],
        ]
        k.at(0, 0, 0.12, 0, () => creeper(k, [line], '#4f6b35', undefined, 0.13))
        k.at(3.4, 0, -0.12, Math.PI, () => creeper(k, [line], '#4f6b35', undefined, 0.2))
      })
    )
    yield
  }
  for (const line of rails) {
    yield* alongParts(k, line, 1.8, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.2, 0, 0.1, 0.8, 0.1, '#efece3')
      for (const y of [0.3, 0.55]) k.box(0, y, 0, size, 0.08, 0.06, '#efece3')
    })
  }
  for (const [i, b] of fence.slice(1).entries()) {
    boardFence(k, [fence[i], b])
    yield
  }
}

const laurel = { tints: ['#b3cc96', '#93b37c', '#c0d3a0', '#87a66e'], core: ['#5c7a3a', '#567236', '#64823f'] }
function* planting(k: Kit) {
  for (const [[a, b], depth, height] of belts) {
    // Short runs keep each step brief.
    const n = Math.ceil(length(a, b) / 9)
    for (let i = 0; i < n; i++) {
      const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      const tall = height * (0.78 + 0.22 * Math.sin(i * 2.3 + a[0]))
      thicket(k, [at(i / n), at((i + 1) / n)], depth, tall, { ...laurel, sprays: 12, rough: 0.2, size: 0.85 })
      yield
    }
  }
  // Ivy and ferns along the drive.
  for (const [from, to] of pairs([-6, 22, 62, 92, 96, 128, 131, 160])) {
    for (let u = from; u < to; u += 8) {
      thicket(
        k,
        plan([
          [Math.min(to, u + 7.4), -12.9],
          [u, -12.9],
        ]),
        1,
        0.36 + 0.12 * Math.sin(u),
        {
          rough: 0.34,
          tints: ['#8fae6a', '#7a9a58', '#a5bd7c'],
          core: ['#56743a', '#5f7d3f'],
          sprays: 16,
          size: 0.5,
        }
      )
      yield
    }
  }
  for (const [u, v, size, tint] of [
    [-9.5, -15, 1.9, '#4a6a38'],
    [-10.5, -18.4, 1.6, '#5d7f45'],
    [34.2, -20.6, 1.5, '#4a6a38'],
    [34.8, -13, 1.2, '#5d7f45'],
    [53.5, -23.4, 1.7, '#55763f'],
    [76, -23, 1.6, '#4a6a38'],
    [97.3, -22.6, 1.5, '#5d7f45'],
    [115.3, -22.6, 1.7, '#4a6a38'],
    [136.8, -23.6, 1.8, '#55763f'],
    [156, -26, 1.6, '#4a6a38'],
    [61, -11.2, 1.7, '#7f8d4a'],
    [127.5, -12.6, 1.4, '#7f8d4a'],
  ] as const) {
    shrub(k, ...road(u, v), size, tint)
    yield
  }
}

const place: Place = {
  homes: { ...westVillas, ...eastVillas },
  *paint(k) {
    yield* ground(k)
    yield* boundaries(k)
    yield* planting(k)
    for (const [u, v, yaw, paint] of cars) {
      parkedCar(k, {
        way: '',
        segment: 0,
        centre: road(u, v),
        yaw: turn + yaw,
        paint,
        scale: 0.96,
        height: 1.02,
      })
      yield
    }
    // Iron bollards guard the porch of No. 25.
    along(k, [road(130.2, -19), road(133.4, -19)], 1.6, () => k.cyl(0, 0.45, 0, 0.05, 0.06, 1, iron, 8))
  },
}
export default place
