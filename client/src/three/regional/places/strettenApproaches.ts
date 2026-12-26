import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// OSM 16 Dec 2026 gives the footways, road ends and building outlines.
// The existing garden gates give the other ends. The outlines below
// are estimates between those edges, tucked below both surfaces.
// Keep the shared branches flush and leave the grass between them.
const flags = 'pavement:#cbc5b9'
const gravel = 'aggregate:#cdb892'
const block = 'herringbone:#b9a493'
const drive = 'asphalt:#aaa39a'
const concrete = 'asphalt:#e6dfd0'
const level = -0.032

export default {
  *paint(k) {
    // The east-facing doors at Harvey Goodwin Court open on to the
    // grass, away from the vehicle access. Estimate a 1.3 m walk from
    // w27137182 with short branches to the staggered thresholds.
    pave(
      k,
      [
        [-128.22, -1614.22],
        [-130.95, -1614.75], // w176321037
        [-131.18, -1613.57],
        [-129.46, -1613.24],
        [-129.09, -1605.25],
        [-131.21, -1605.62], // w176321034
        [-131.42, -1604.44],
        [-129.03, -1604.02],
        [-129, -1603.38],
        [-130.13, -1603.55], // w176321019
        [-130.31, -1602.37],
        [-128.94, -1602.16],
        [-128.53, -1593.47],
        [-130.73, -1593.83], // w176321026
        [-130.92, -1592.64],
        [-128.47, -1592.24],
        [-128.44, -1591.45],
        [-129.45, -1591.66], // w176318978
        [-129.68, -1590.48],
        [-128.38, -1590.22],
        [-127.88, -1579.76],
        [-126.58, -1579.47],
      ],
      level,
      flags
    )
    yield

    // Harvey Goodwin Avenue. At the bend the pavement w128363766
    // diverges from the kerb by 1.2 m over these three short fronts.
    // Follow the footway side for the last 20 cm of their paving.
    // w175856232 and w166607244, then w175856230 beyond the gap.
    pave(
      k,
      [
        [-84.1, -1591.31],
        [-86.82, -1579.15],
        [-87.15, -1579.22],
        [-84.43, -1591.39],
      ],
      level,
      flags
    )
    pave(
      k,
      [
        [-86.99, -1578.4],
        [-88.62, -1571.14],
        [-88.94, -1571.2],
        [-87.32, -1578.46],
      ],
      level,
      flags
    )
    yield

    // Akeman Street corner, w136869006. Two driveways meet separate
    // arms of the bend in w126946611. The first follows its mitre.
    pave(
      k,
      [
        [2.34, -1691.02],
        [5.01, -1692.4],
        [6.03, -1690.43],
        [3.72, -1690.43],
        [2.46, -1690.8],
      ],
      level,
      concrete
    )
    pave(
      k,
      [
        [10.44, -1695.19],
        [13.11, -1696.57],
        [13.3, -1696.21],
        [10.8, -1694.51],
      ],
      level,
      gravel
    )
    // Bateson Road, w161613787. The drive narrows where the raised
    // pavement meets the short return of w1448080685.
    pave(
      k,
      [
        [34.86, -1686.84],
        [36.37, -1684.24],
        [34.95, -1683.41],
        [33.47, -1684.28],
        [32.76, -1685.62],
      ],
      level,
      block
    )
    yield

    // Stretten Avenue, w169347592. The paving of this recessed drive
    // reaches w1443813994 well beyond the end of the boundary hedge.
    pave(
      k,
      [
        [-11.85, -1610.5],
        [-10.63, -1613.24],
        [-3.66, -1610.12],
        [-4.35, -1607.15],
      ],
      level,
      gravel
    )

    // West end of the private drive w1210970127. The north path at
    // w1210970130 turns east into the lane. The south one at w1210970128
    // meets the level edge directly.
    pave(
      k,
      [
        [31.15, -1522.17],
        [32.12, -1521.94],
        [32.03, -1521.55],
        [33.43, -1521.22],
        [33.19, -1520.2],
        [30.83, -1520.76],
      ],
      level,
      gravel
    )
    pave(
      k,
      [
        [33.85, -1515.05],
        [32.88, -1515.3],
        [33.61, -1518.06],
        [34.58, -1517.82],
      ],
      level,
      block
    )
    yield

    // Bateson spur, w4076016. Two paths meet the drive at the west
    // end of the turning head. w161613817 shares the outer section of
    // the w430114086 apron. The other branch ties w430114091 to the
    // short footpath from w161613811 beside it.
    pave(
      k,
      [
        [123.3, -1709.8],
        [124.09, -1709.18],
        [123.56, -1708.48],
        [122.78, -1709.08],
      ],
      level,
      flags
    )
    pave(
      k,
      [
        [122.74, -1708.12],
        [124.36, -1708.57],
        [125.3, -1707.98],
        [126.79, -1701.16],
        [123.8, -1701.43],
      ],
      level,
      drive
    )
    pave(
      k,
      [
        [129.64, -1704.96],
        [131.4, -1703.64],
        [129.93, -1702.62],
        [129.32, -1701.95],
        [126.79, -1701.16],
      ],
      level,
      drive
    )
  },
} satisfies Place
