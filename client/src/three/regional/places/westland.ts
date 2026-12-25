import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { dim, sheet } from '../homeFinish'
import type { Place } from '../placePainters'
import { alongParts, pave, shrub } from '../placeParts'
import { fences } from './plans/westland'

// North Street is a lane of garages and back gardens where small houses have
// replaced the sheds, https://www.cambridge2000.com/cambridge2000/html/2022/P8061070o.html
// (6 August 2022). That picture shows woven and boarded fences and gravel beside No. 45.
// The garages of Westland Terrace stand in a row on gravel (sale particulars, about 2022).
// Estimates: the lines of all fences, the paving of the gaps and the shrubs.
const gravel = 'aggregate:#b3a78f',
  asphalt = 'asphalt:#a39f95'
const yards: [Vec2[], string][] = [
  [
    [
      [-494.1, -1371.6],
      [-489.4, -1371.4],
      [-489.2, -1377.5],
      [-493.7, -1377.7],
    ],
    gravel,
  ],
  [
    [
      [-492, -1402.3],
      [-487.9, -1402.2],
      [-488.2, -1409.6],
      [-491.4, -1409.7],
    ],
    gravel,
  ],
  [
    [
      [-490.9, -1416.2],
      [-488.6, -1416.1],
      [-488.8, -1420.4],
      [-490.6, -1420.5],
    ],
    gravel,
  ],
  [
    [
      [-502, -1371],
      [-512, -1370.4],
      [-519, -1376.6],
      [-515, -1373.3],
      [-508.4, -1381.7],
      [-506.4, -1385.5],
      [-500.9, -1386],
    ],
    gravel,
  ],
  // From Canterbury Close to the garages in front of the staggered terrace.
  [
    [
      [-546.4, -1454.7],
      [-541.4, -1451.9],
      [-545.1, -1447.1],
      [-549.6, -1450.6],
    ],
    asphalt,
  ],
  [
    [
      [-538.4, -1450.2],
      [-525.3, -1442.9],
      [-527, -1438.8],
      [-530.8, -1436],
      [-541.2, -1444.1],
    ],
    asphalt,
  ],
  [
    [
      [-525.3, -1442.9],
      [-521, -1440.7],
      [-516.4, -1438.1],
      [-517.6, -1435.7],
      [-522, -1435.9],
      [-527, -1438.8],
    ],
    asphalt,
  ],
  // In front of the garages at the end of the lane, and the edge beside it.
  [
    [
      [-496.8, -1456.4],
      [-488.4, -1456.2],
      [-489, -1445],
      [-489.7, -1433.4],
      [-491.4, -1433.4],
      [-490.4, -1449],
      [-496.8, -1449],
    ],
    asphalt,
  ],
]
const shrubs: [x: number, z: number, size: number][] = [
  [-488.9, -1403.2, 0.9],
  [-489.6, -1417, 0.7],
  [-499.2, -1424.4, 1.2],
  [-503.6, -1425.2, 1.4],
  [-534.6, -1463.9, 0.8],
  [-541.8, -1465.8, 0.9],
  [-514.4, -1454.4, 0.9],
  [-524.4, -1456.4, 0.8],
  [-510.6, -1446.8, 0.8],
  [-523.8, -1429.4, 1],
  [-526.4, -1424.8, 0.9],
]

const tone = '#8f7d64',
  high = 1.75
const boards = [1, 0.93, 1.05, 0.97, 0.89].map((by) => dim(tone, by))
/** Upright boards over a concrete foot between posts, like the fences of the house kit. */
const boarded = (k: Kit, line: Vec2[], seed: number) =>
  alongParts(k, line, 1.83, (size, i, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, high / 2 + 0.03, 0, 0.1, high + 0.12, 0.1, dim(tone, 0.82))
    k.box(0, 0.05, 0, size, 0.24, 0.04, '#a8a297')
    k.box(0, high, 0, size, 0.045, 0.07, tone)
    // A sheet behind the joints keeps the view through them closed.
    sheet(k, -size / 2, size / 2, 0.15, high, 0, dim(tone, 0.8))
    const n = Math.max(2, Math.round(size / 0.17))
    for (let j = 0; j < n; j++) {
      const [l, r] = [(j / n - 0.5) * size, ((j + 1) / n - 0.5) * size]
      for (const side of [-1, 1])
        sheet(k, l, r - 0.008, 0.15, high, side * (j % 2 ? 0.018 : 0.01), boards[(j * 3 + i * 2 + seed) % 5])
    }
  })

export default {
  *paint(k) {
    for (const [outline, finish] of yards) {
      pave(k, outline, -0.012, finish)
      yield
    }
    for (const line of fences) {
      yield* boarded(k, line, fences.indexOf(line))
    }
    terrain(k, () => shrubs.forEach(([x, z, size]) => shrub(k, x, z, size)))
  },
} satisfies Place
