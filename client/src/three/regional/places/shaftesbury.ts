import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { alongParts, gardenWall, hedge, pave, shrub } from '../placeParts'
import { villas } from '../shaftesburyVillas'
import plan from './plans/shaftesbury'

// Brooklands Avenue Conservation Area Appraisal, 2013, pp.17–21, 43–44.
// https://www.greatercambridgeplanning.org/media/1614/brooklands-avenue-conservation-area-appraisal-2013.pdf
// Gault boundary walls, iron rails, the open drives at Nos. 1 and 2,
// copper beech behind No. 3 and high wall returning onto Fitzwilliam Road.
// Garden layouts, rail sections, decorative planting and tree positions
// here are estimates. The west copse lies in the Accordia plan.
const stock = 'stock:#d9c7a6',
  red = 'brick:#d79971',
  iron = 'metal:#353b37'
const drives: Vec2[][] = [
  [
    [896.3, 1333.1],
    [900.6, 1332.6],
    [903.6, 1353.4],
    [899.1, 1354.2],
  ],
  [
    [924.3, 1330],
    [928.5, 1329.6],
    [931.5, 1349.2],
    [927.1, 1350.1],
  ],
  [
    [936.6, 1328.6],
    [940.2, 1328.2],
    [941.9, 1348.6],
    [938.1, 1349],
  ],
  [
    [888.3, 1408.9],
    [899.4, 1407.3],
    [900, 1410.7],
    [888.8, 1412.4],
  ],
  [
    [891.4, 1425.8],
    [897.1, 1424.9],
    [899.1, 1440.2],
    [893.7, 1441],
  ],
  [
    [895.43, 1451.74],
    [902.4, 1450.7],
    [902.9, 1454.7],
    [896.02, 1455.74],
  ],
  [
    [897.5, 1468.4],
    [903.9, 1467.5],
    [904.4, 1470.9],
    [898, 1471.9],
  ],
  [
    [900.4, 1486.2],
    [909.5, 1484.8],
    [912.5, 1502.8],
    [903.2, 1504.3],
    [902.7, 1500.9],
    [907.7, 1500.1],
    [905.8, 1488.3],
    [901, 1489.1],
  ],
  [
    [901.6, 1494.6],
    [910.7, 1493.1],
    [911.1, 1495.9],
    [902.1, 1497.5],
  ],
  [
    [905.8, 1521.7],
    [911.9, 1520.8],
    [912.7, 1524.2],
    [906.2, 1525.1],
  ],
  [
    [930, 1574.1],
    [933.8, 1572.9],
    [936.8, 1587.6],
    [932.2, 1588.7],
  ],
]
const planting: Vec2[] = [
  [886.8, 1341.4],
  [888.1, 1341.3],
  [889.7, 1341.1],
  [906.1, 1341.6],
  [907.3, 1341.8],
  [914.8, 1338.1],
  [926.1, 1343.2],
  [925.4, 1340.4],
  [943.9, 1335.1],
  [945.3, 1334.9],
  [946.1, 1334.9],
  [892.4, 1405.6],
  [893.5, 1405.8],
  [893.6, 1414.1],
  [894.1, 1415.7],
  [894.3, 1423.9],
  [895.4, 1423.5],
  [898.5, 1457.6],
  [899.3, 1457.2],
  [901, 1474.4],
  [901.3, 1475.7],
  [901.4, 1476.8],
  [901.7, 1477.4],
  [904.7, 1492.6],
  [909.9, 1531.4],
  [910.3, 1532.7],
  [910.7, 1534.3],
  [914.1, 1554.4],
  [915.9, 1557.6],
  [917.8, 1563.4],
  [921.1, 1561.7],
  [925.2, 1560.2],
  [926.7, 1559.8],
  [927.5, 1559.4],
  [920.3, 1581.8],
  [921.6, 1581.2],
  [922.4, 1581.1],
  [937.2, 1576.2],
  [938.9, 1575.8],
]
const place: Place = {
  homes: villas,
  *paint(k) {
    for (const [i, line] of drives.entries()) {
      pave(
        k,
        line,
        i === 8 ? -0.023 : -0.029,
        i === 10 || i === 8 ? 'flags:#d5cec1' : i < 3 || i === 5 ? 'asphalt:#938f8c' : 'aggregate:#cebfa8'
      )
      yield
    }
    // Estimated flagged walk from the south lobby of w171050407 to the
    // Fitzwilliam Road pavement, clear of the side passage to the east.
    pave(
      k,
      [
        [943.99, 1554.94],
        [942.18, 1555.57],
        [943.05, 1561.07],
        [944.85, 1560.42],
      ],
      -0.025,
      'flags:#d5cec1'
    )
    yield
    for (const [id, line, depth, h] of plan.walls ?? []) {
      const rails = id.startsWith('rail'),
        school = id.startsWith('school')
      if (id.startsWith('hedge') || id === 'arts') hedge(k, line, h, depth, '#567045')
      else if (!school) gardenWall(k, line, h, id === 'red-brick' ? red : stock, 'stone:#c6bdad', depth)
      if (rails || school) {
        const foot = school ? 0.08 : h + 0.06,
          top = school ? 1.21 : h + 0.78
        yield* alongParts(k, line, 2.35, (d, j, last) => {
          for (const y of [foot + 0.081, top - 0.113]) k.box(0, y, 0, d, 0.041, 0.059, iron)
          const count = Math.round(d / 0.15)
          for (let n = 0; n < count; n++)
            k.box((n / count - 0.5) * d, (foot + top) / 2, 0, 0.022, top - foot, 0.022, iron)
          for (const x of last ? [-d / 2, d / 2] : [-d / 2]) {
            const pier = !school && (x === d / 2 || j === 0)
            k.box(x, top / 2 - 0.06, 0, pier ? 0.39 : 0.06, top + 0.21, pier ? 0.39 : 0.06, pier ? stock : iron)
            if (pier) k.box(x, top + 0.09, 0, 0.49, 0.135, 0.49, 'stone:#d9ceba')
          }
        })
      }
      yield
    }
    for (const [i, [x, z]] of planting.entries()) {
      shrub(k, x, z, [0.84, 1.02, 0.75, 0.69][i % 4], ['#58703d', '#76804b', '#4c663e'][i % 3])
      if (i % 4 === 3) yield
    }
  },
}
export default place
