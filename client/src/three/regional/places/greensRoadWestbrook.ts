import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { bench } from '../girtonGarden'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { benches, cars, lot, lotYaw, planters, planterSize } from './plans/greensRoadWestbrook'

// North court of the Westbrook Centre and the car park north of it.
// Pale slabs, six-sided raised beds of pale blocks with lavender, dense shrubs
// against the walls and dark benches: letting brochure of January 2018,
// https://assets.savills.com/properties/GB254CPA2041/Westbrook%20-%20Mother%20-%20Jan%2018.pdf
// Ground parking at the north and south corners and mature trees along the
// north edge: committee report of 24 July 2024,
// https://democracy.cambridge.gov.uk/documents/s66459/24-00622-ful-Westbrook+final.pdf
// Estimates: positions of all trees, beds, benches, bays and cars.
const slabs = 'flags:#dcd2bf',
  block = 'stone:#d2c8b3'

// Inner walls of the two ranges, with the open corner to the south-west
const court: Vec2[] = [
  [447.6, -1355.8],
  [441.7, -1378.2],
  [452.6, -1389.2],
  [474.2, -1383.5],
  [476.6, -1381.7],
  [483, -1359.9],
  // Under the edge of the mapped path
  [450, -1327.2],
  [447.3, -1340],
]
/** Strips of shrubs against the walls: ends along the wall, then the depth. */
const beds: [a: Vec2, b: Vec2, depth: number][] = [
  [[442.4, -1375.6], [443.9, -1370], 1.5],
  [[445.9, -1362.4], [447.2, -1357.6], 1.5],
  [[443.4, -1379.9], [451.6, -1388.2], 1.5],
  [[467.4, -1385.3], [473, -1383.8], 1.4],
  [[480.4, -1357.3], [467, -1343.6], 1.6],
  [[464.4, -1341], [455.6, -1332], 1.6],
]

function planter(k: Kit, [x, z]: Vec2) {
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.24, 0, planterSize, planterSize, 0.56, block, 6)
      k.cyl(0, 0.54, 0, planterSize + 0.06, planterSize + 0.06, 0.08, 'stone:#ddd4c2', 6)
      k.cyl(0, 0.6, 0, planterSize - 0.3, planterSize - 0.3, 0.05, 'aggregate:#6a5643', 6)
    })
  )
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    terrain(k, () =>
      k.at(x + Math.cos(a) * 0.85, 0.6, z + Math.sin(a) * 0.85, a, () => {
        k.ball(0, 0.18, 0, 0.42, 0.3, 0.42, i % 2 ? 'grass:#7d7f97' : 'grass:#6f8259')
      })
    )
  }
}

const place: Place = {
  *paint(k) {
    pave(k, court, -0.034, slabs)
    yield
    for (const [a, b, depth] of beds) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        // Into the court, away from the wall
        [u, v] = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d],
        side = (462 - a[0]) * u + (-1364 - a[1]) * v > 0 ? 1 : -1,
        out = (p: Vec2, t: number): Vec2 => [p[0] + u * side * t, p[1] + v * side * t]
      pave(k, [a, b, out(b, depth), out(a, depth)], -0.02, 'aggregate:#5f5140')
      const n = Math.max(2, Math.round(d / 1.5))
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          [x, z] = out([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], depth * 0.52)
        shrub(k, x, z, 0.8 + ((i * 5) % 4) * 0.14, ['#4c6a3e', '#62804a', '#3f5f3c'][i % 3])
        if (i % 3 === 2) yield
      }
      yield
    }
    for (const p of planters) {
      planter(k, p)
      yield
    }
    terrain(k, () => {
      for (const [[x, z], yaw] of benches) k.at(x, 0, z, yaw, () => bench(k, 'matte:#6a4b38'))
    })
    yield
    // Car park beside the service road
    pave(
      k,
      [
        [453.4, -1424.4],
        [462.5, -1418.5],
        [484.4, -1413],
        [494.6, -1405.5],
        [496, -1412],
        [494.4, -1426],
        [485.4, -1438.4],
        [472.6, -1442.8],
        [454.2, -1434.6],
      ],
      -0.034,
      'asphalt:#8b8987'
    )
    terrain(k, () => {
      for (let i = 0; i <= 7; i++) {
        const [x, z] = lot(i * 2.55, -2.4)
        k.at(x, 0, z, lotYaw, () => k.box(0, -0.018, 0, 0.09, 0.008, 4.7, 'marking:#dedbd0'))
      }
    })
    yield
    for (const [s, r, paint] of cars) {
      parkedCar(k, { centre: lot(s, r), yaw: lotYaw, paint, scale: 1, height: 1 })
      yield
    }
  },
}
export default place
