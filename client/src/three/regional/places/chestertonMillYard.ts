import type { Vec2 } from '../../../geo'
import { absolute, type Kit } from '../../kit'
import { clump } from '../../plants'
import type { Place } from '../placePainters'
import { along, hedge, pave, shrub } from '../placeParts'
import { board, schoolEdge, shortReturn } from './plans/chestertonMillYard'

// Chesterton Mill. Entrance court, paved terraces and drifts of grasses
// from the estate brochure, November 2024, pp. 1, 4–6
// https://www.chestertonmill.com/media/wzokspog/cm-brochure-nov2024.pdf
// The edges of the courts follow the mapped offices and covered cycle
// stores. Side paths, surface colours, bed sizes and species estimated.

function grasses(k: Kit, [x, z]: Vec2, [u, v]: Vec2) {
  const n = Math.ceil(Math.hypot(u - x, v - z) / 0.32)
  absolute(k, () => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        a = x + t * (u - x) + 0.17 * Math.cos(i * 4),
        b = z + t * (v - z) + 0.16 * Math.sin(i * 3.6)
      clump(k, [a, k.ground(a, b) - 0.023, b], 0.32 + 0.052 * (i % 4), 0.69, i % 3 ? '#a6a465' : '#d2b776', {
        cards: 9,
        spikes: i % 3 === 0,
        seed: i * 1.92,
      })
    }
  })
}
// A local account in Trinity 2024 describes the chestnuts where the
// drive opens into the court. Two crowns above the bends are in the plan.
// https://kirbylaingcentre.co.uk/wp-content/uploads/2024/09/TBP10-Economics.pdf#page=52
// The estate's May 2021 visualisation shows a property name at the
// entrance. Supports, exact position and style of lettering estimated.
// https://www.chestertonmill.com/media/e1vjubhf/the-office-availability-050521.pdf#page=1
function* approach(k: Kit) {
  // Shoulder from the end of French's Road to the turning into the
  // workspaces. The inner edges run under the service lane w28621692.
  pave(
    k,
    [
      [-171.2, -1600.1],
      [-166.8, -1618.36],
      [-164.46, -1617.9],
      [-168.85, -1599.62],
    ],
    -0.032,
    'herringbone:#b3a38a'
  )
  pave(
    k,
    [
      [-166.38, -1599.15],
      [-161.93, -1617.53],
      [-160.15, -1617.11],
      [-164.61, -1598.77],
    ],
    -0.032,
    'aggregate:#b8b19e'
  )
  hedge(k, schoolEdge, 1.82, 0.74, '#526e40')
  hedge(k, shortReturn, 1.18, 0.64, '#60753d')
  yield
  // Set the low sign at the foot of the western tree. Leave a clear
  // view above it to the brick loft and the windmill beyond.
  const iron = 'enamel:#343d3f'
  along(k, board, 3, (w) => {
    for (const x of [-1.03, 1.03]) k.box(x, 0.57, -0.036, 0.074, 1.36, 0.075, iron)
    k.box(0, 0.99, 0, w, 0.73, 0.1, iron)
    k.box(0, 1.345, 0, w + 0.024, 0.033, 0.135, 'metal:#797f79')
    k.sign(0, 0.99, 0.062, w - 0.24, 0.28, 'CHESTERTON MILL', 'transparent', '#f2eee3', 0, {
      border: false,
      font: 'Arial,sans-serif',
      height: 0.78,
      weight: 600,
      tracking: 0.052,
    })
  })
  yield
  // The shoulders and margins remain passable. The underplanting,
  // short hedge and precise clipping line are inferred.
  for (const [x, z, h] of [
    [-175.61, -1602.4, 0.47],
    [-175.14, -1602.04, 0.43],
    [-172.49, -1601.79, 0.46],
    [-172.04, -1602.24, 0.41],
    [-171.94, -1603.01, 0.45],
    [-177.12, -1602.84, 0.49],
    [-177.48, -1604.32, 0.44],
    [-177.03, -1605.21, 0.41],
    [-177.31, -1606.03, 0.49],
  ])
    shrub(k, x, z, h, '#627d3f')
  grasses(k, [-175.95, -1601.73], [-172.41, -1601.06])
  grasses(k, [-178.1, -1607.47], [-177.33, -1611.27])
  grasses(k, [-182.4, -1602.11], [-185.8, -1602.69])
  grasses(k, [-162.22, -1604.27], [-161.04, -1608.56])
  yield
  // Beyond the school hedge, w167062621 stands just back from the
  // private lane w4076031 on the 16 December 2026 map. Estimate a
  // short strip of flags from the door to the edge of the lane.
  pave(
    k,
    [
      [-192.698, -1603.254],
      [-191.402, -1603.046],
      [-191.56, -1602.09],
      [-192.84, -1602.3],
    ],
    -0.028,
    'flags:#cfc8ba'
  )
  yield
}

export default {
  *paint(k) {
    yield* approach(k)
    // Let the service road show through both the entrance and the bend.
    pave(
      k,
      [
        [-231.1, -1664.5],
        [-224.8, -1663.3],
        [-222.5, -1675.9],
        // Square the apron off at the end of the office against w28621673.
        [-222.07, -1678.25],
        [-218.35, -1677.5],
        [-216.2, -1678.3],
        [-208.9, -1675.9],
        [-212.6, -1659.3],
        [-207.3, -1658.2],
        [-208.4, -1653],
        [-211.7, -1650.9],
        [-211.9, -1649.5],
        [-209.2, -1649],
        [-210.8, -1641.1],
        [-204.3, -1634.8],
        [-187.8, -1631.1],
        // Follow the return beside French's Loft to the last windows
        // of w167079860, just overlapping w1549980787 and w1549980788.
        [-187.2, -1632.96],
        [-186.9, -1635.4],
        [-186.89, -1635.6],
        [-185.66, -1640.78],
        [-185, -1640.6],
        [-186.5, -1635.1],
        [-173.2, -1631.3],
        [-171.6, -1636.8],
        [-165.08, -1635.15],
        [-162.52, -1617.52],
        [-203.48, -1625.21],
        [-222.14, -1627.62],
        [-232.86, -1628.65],
        [-228.8, -1652.4],
        [-233.2, -1653.2],
      ],
      -0.037,
      'aggregate:#c1b39b'
    )
    yield
    // Paving from the Studio round to the lower face of the Stockroom.
    pave(
      k,
      [
        [-224.8, -1663.3],
        [-227.1, -1659.07],
        [-231.4, -1659.6],
        [-232, -1656.8],
        [-225.9, -1655.7],
        [-229.4, -1630.64],
        [-233.1, -1628.7],
        [-228.8, -1652.4],
        [-233.2, -1653.2],
        [-231.1, -1664.5],
      ],
      -0.027,
      'flags:#d5ccba'
    )
    yield
    // The enclosed terrace at the base of the white-capped tower.
    pave(
      k,
      [
        [-201.5, -1657.4],
        [-198.4, -1673.3],
        [-190, -1672.02],
        [-189.1, -1659.1],
        [-180.3, -1657.1],
        [-178.74, -1653.92],
        [-182.23, -1641.1],
        [-194.9, -1641.7],
        [-195.8, -1643.2],
        [-189.9, -1647],
        [-195.3, -1648.8],
        [-195.6, -1650.6],
        [-194.5, -1656.1],
      ],
      -0.031,
      'herringbone:#c4ad91'
    )
    yield
    // Long planted strip outside the Longhouse and a shorter return
    // alongside the entrance. Break both strips at doors and corners.
    pave(
      k,
      [
        [-225.37, -1649.22],
        [-224.05, -1648.95],
        [-225.73, -1640.83],
        [-227.05, -1641.1],
      ],
      -0.021,
      'aggregate:#8b8067'
    )
    grasses(k, [-224.72, -1648.7], [-226.35, -1641.34])
    grasses(k, [-177.23, -1626.74], [-170.56, -1625.43])
    yield
    grasses(k, [-190.87, -1643.2], [-186.22, -1642.27])
    for (const [x, z] of [
      [-224.58, -1636.68],
      [-224.09, -1636.44],
      [-223.74, -1636.98],
      [-184.87, -1642.63],
      [-184.52, -1643.02],
    ])
      shrub(k, x, z, 0.46, '#687f4a')
  },
} satisfies Place
