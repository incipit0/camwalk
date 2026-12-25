import type { Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import { paulMellon } from '../clareHallMellon'
import type { Place } from '../placePainters'
import { along, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import { bench } from '../wychfieldParts'
import { birches, courtAt, gardenWalls, lamps, planters, wallAt } from './plans/clareHall'

// The grounds of West Court, Clare Hall.
//   South front, terrace, lawn and cedars, October 2021:
//   https://commons.wikimedia.org/wiki/File:West_Court,_Clare_Hall_2.jpg
//   Court of the Paul Mellon Building, September 2000: https://www.cambridge2000.com/cambridge2000/html/0009/P9212578.html
//   Front Court with paving and young birches, September 2010: https://www.cambridge2000.com/cambridge2000/html/2010/P91218309.html
// Lawns and paths follow the map. Estimates: the grid of the birches, the lamps, the benches,
// the size of the garden wall and its openings, and every plant.
const stone = 'flags:#ddd6c8',
  pale = 'flags:#d2cbbd',
  lawn = 'grass:#78a556',
  brick = 'brick:#b98670',
  coping = 'stone:#cfc8ba',
  plaster = 'paintedStock:#efece4',
  dark = '#33383b'
const greens = ['#6d8a4a', '#86955a', '#5d7f45', '#7c8f63']
const step = 'stone:#d8d2c5'

/** Garden wall with three square openings, and an arch over the path beside it. */
function wall(k: Kit) {
  const high = 2.5
  gardenWalls.forEach((line, i) =>
    along(k, line, 6, (w) => {
      if (!i) {
        k.box(0, high / 2 - 0.1, 0, w, high + 0.2, 0.3, plaster)
      } else {
        const cuts = [-1.5, 0, 1.5]
        k.box(0, 0.45, 0, w, 1.3, 0.3, plaster)
        k.box(0, 2.15, 0, w, 0.7, 0.3, plaster)
        const edges = [-w / 2, ...cuts.flatMap((x) => [x - 0.35, x + 0.35]), w / 2]
        for (let j = 0; j < edges.length; j += 2)
          k.box((edges[j] + edges[j + 1]) / 2, 1.45, 0, edges[j + 1] - edges[j], 0.7, 0.3, plaster)
        for (const x of cuts)
          for (const t of [-0.17, 0, 0.17]) {
            k.box(x + t, 1.45, 0, 0.03, 0.7, 0.03, dark)
            k.box(x, 1.45 + t, 0, 0.7, 0.03, 0.03, dark)
          }
      }
      k.box(0, high + 0.05, 0, w, 0.1, 0.42, coping)
    })
  )
  along(k, [wallAt(4.3), wallAt(6.3)], 6, (w) => {
    const n = 10
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w,
        low = 1.45 + 0.75 * Math.sqrt(1 - (x / (w / 2)) ** 2)
      k.box(x, (low + high) / 2, 0, w / n, high - low, 0.3, plaster)
    }
    k.box(0, high + 0.05, 0, w, 0.1, 0.42, coping)
  })
}

const place: Place = {
  homes: { w161481379: paulMellon },
  ribbon(k, f, _i, s) {
    const half = Math.min(s.half, 0.85)
    if (f.tags.highway !== 'steps') return strip(k, s, -half, half, stone, -0.012)
    // Shallow steps in the paving, marked by their stone edges.
    const n = Math.max(1, Math.floor(s.d / 0.42))
    strip(k, s, -half, half, pale, -0.01)
    for (let i = 0; i <= n; i++) {
      const t = i / n
      strip(k, s, -half, half, step, 0.004, Math.max(0, t - 0.04 / s.d), Math.min(1, t + 0.04 / s.d))
    }
  },
  *paint(k) {
    // Terrace along the south fronts, as far as the garden wall and the steps.
    pave(
      k,
      [
        [-1288.2, -64],
        [-1262, -58.8],
        [-1260.5, -66],
        [-1256, -65],
        [-1256.2, -63.6],
        [-1238, -59.6],
        [-1238.2, -58.3],
        [-1235.2, -57.6],
        [-1234.8, -60],
        [-1231.7, -59.2],
        [-1233, -53.6],
        [-1229, -52.9],
        [-1223.3, -52.8],
        [-1214.3, -51.2],
        [-1213, -57.3],
        [-1215.2, -58.8],
        [-1218.4, -59.3],
        [-1224.4, -60.6],
        [-1224, -63.3],
        [-1234.4, -65.5],
        [-1234.8, -63.6],
        [-1254.6, -67.5],
        [-1255.2, -67.6],
        [-1262.3, -69],
        [-1263.7, -69.2],
        [-1265.3, -61.6],
        [-1287.2, -66.1],
      ],
      -0.008,
      stone
    )
    yield
    // Court between the Paul Mellon Building and the north wing.
    pave(
      k,
      [
        [-1272.4, -78.5],
        [-1267.9, -100.4],
        [-1245.6, -95.8],
        [-1245.1, -97.9],
        [-1243.7, -97.6],
        [-1243.6, -95.8],
        [-1247.1, -79.4],
        [-1252, -80.4],
        [-1254.6, -67.6],
        [-1262.3, -69],
        [-1260.9, -75.8],
      ],
      -0.008,
      pale
    )
    yield
    const lawns: Vec2[][] = [
      [
        [-1256.1, -76.9],
        [-1254.7, -83.6],
        [-1264, -78.6],
      ],
      [
        [-1248.6, -81],
        [-1248.2, -82.8],
        [-1252.4, -83.6],
        [-1252.8, -82],
      ],
      [
        [-1266.6, -79.8],
        [-1258, -84.6],
        [-1266.6, -86.3],
        [-1267.8, -80.6],
      ],
      [
        [-1248.8, -85.1],
        [-1247.6, -91.4],
        [-1264.4, -94.8],
        [-1265.4, -88.2],
      ],
      [
        [-1269.8, -78],
        [-1268.1, -86.3],
        [-1270.8, -86.8],
        [-1272.5, -78.6],
      ],
      [
        [-1246.4, -93.4],
        [-1245.8, -95.8],
        [-1261.9, -99.1],
        [-1262.5, -96.7],
      ],
      [
        [-1267.6, -89],
        [-1266.4, -95.2],
        [-1268.8, -95.8],
        [-1270.2, -89.4],
      ],
    ]
    for (const ring of lawns) pave(k, ring, 0.006, lawn)
    yield
    for (const line of planters) {
      along(k, line, 4, (size) => {
        k.box(0, 0.15, 0, size + 0.3, 0.6, 0.3, brick)
        k.box(0, 0.48, 0, size + 0.36, 0.07, 0.38, coping)
      })
      yield
    }
    // Shrubs behind the planter walls and against the houses.
    const beds: [Vec2, Vec2, number][] = [
      [[-1264.4, -89], [-1249.8, -86.3], 11],
      [[-1265.6, -85.6], [-1259.4, -84.3], 5],
      [[-1270.6, -80.2], [-1269.6, -85.6], 5],
      [[-1261, -98.4], [-1247.6, -95.7], 9],
      [[-1269, -94.6], [-1268.4, -90], 4],
    ]
    for (const [a, b, n] of beds) {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1)
        shrub(
          k,
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          0.55 + ((i * 3) % 4) * 0.13,
          greens[(i * 3) % 4]
        )
      }
      yield
    }
    // Front Court and the paths round it.
    pave(
      k,
      [
        [-1240.2, -78.6],
        [-1215.6, -73.5],
        [-1205.4, -72.6],
        [-1204.4, -74.4],
        [-1207.9, -76.8],
        [-1219.2, -79.1],
        [-1216.1, -93.7],
        [-1212.2, -93.2],
        [-1211.8, -95.6],
        [-1233.2, -100.1],
        [-1235.6, -98.6],
        [-1235.1, -95.9],
        [-1243.4, -97.6],
        [-1243.5, -95.9],
        [-1237.1, -94.5],
      ],
      -0.008,
      pale
    )
    yield
    for (const [x, z] of birches) {
      const [s, t] = [0.193 * 0.75, 0.981 * 0.75]
      pave(
        k,
        [
          [x - t - s, z - s + t],
          [x + t - s, z + s + t],
          [x + t + s, z + s - t],
          [x - t + s, z - s - t],
        ],
        0.004,
        'aggregate:#9d907c'
      )
    }
    yield
    wall(k)
    yield
    const yaw = -0.194
    for (const [[x, z], turn] of [
      [courtAt(14, 5), Math.PI / 2],
      [courtAt(14, 9), Math.PI / 2],
      [[-1246.5, -63.4], Math.PI],
      [[-1230.2, -62.2], 0],
    ] as [Vec2, number][])
      k.at(x, k.ground(x, z), z, yaw + turn, () => bench(k, 1.7, 'wood:#a98a63'))
    for (const [x, z] of lamps)
      rigid(k, k.ground(x, z), () => {
        k.cyl(x, 0.45, z, 0.075, 0.085, 1, dark, 10)
        k.cyl(x, 0.98, z, 0.08, 0.08, 0.1, '#e8e4d2', 10)
      })
  },
}
export default place
