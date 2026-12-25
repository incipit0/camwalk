import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  archBand,
  archedSash,
  band,
  casement,
  panel,
  pierced,
  slate,
  wall,
  white,
  type Hole,
} from '../regional/libraryParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// The late Victorian gatehouse of the former depot, 2 and 4 Hazell Street,
// refurbished in about 2021. South, west and north sides, September 2023:
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
//   https://www.rocktownsend.co.uk/residential-projects/phase-2-mill-road-cambridge
// Eaves and ridge: 1 m lidar, which puts the house about 4 m north of its outline
// in OpenStreetMap. The model keeps to the outline. The openings of the west and
// east sides are partly seen, so their places are estimates.
const pale = 'stock:#fff8e4',
  brown = 'stock:#e6dabd',
  red = 'brick:#cbab96',
  eaves = 6.1,
  ridge = 8.75,
  foot = -0.35,
  cut = 1.15

/** Segmental-headed openings and the red courses of one side. */
function side(k: Kit, l: number, r: number, brick: string, upper: Vec2[], ground: Vec2[], doors: Hole[] = []) {
  const holes: Hole[] = [
    ...upper.map(([x, w]): Hole => [x - w / 2, x + w / 2, 3.9, 5.5]),
    ...ground.map(([x, w]): Hole => [x - w / 2, x + w / 2, 0.95, 2.55]),
    ...doors,
  ]
  pierced(k, [l, r], [foot, eaves], holes, brick)
  for (const [x, w] of upper) archedSash(k, x, 3.9, w, 1.6, brick, red)
  for (const [x, w] of ground) archedSash(k, x, 0.95, w, 1.6, brick, red)
  band(k, l, r, 3.12, 3.22, 0.04, red)
  band(k, l, r, 3.22, 3.3, 0.07, red)
}
/** Glazed door under a red arch, in a white frame. */
function arched(k: Kit, x: number, w: number, h: number) {
  const rise = 0.2
  archBand(k, { x, spring: h - rise, w, rise }, 0.3, 0.012, -0.12, red, { fill: pale, n: 8 })
  panel(k, x - w / 2, x + w / 2, 0, h, 'glass:#313a3e', -0.12)
  archBand(k, { x, spring: h - rise - 0.04, w: w - 0.16, rise: rise * 0.9 }, 0.1, -0.04, -0.1, white, {
    n: 6,
    plane: -0.04,
  })
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.05), (h - rise) / 2, -0.06, 0.1, h - rise, 0.11, white)
    k.box(x + s * (w / 2 - 0.16), (h - 0.3) / 2, -0.09, 0.1, h - 0.36, 0.05, white)
  }
  for (const y of [0.1, h - 0.33]) k.box(x, y, -0.09, w - 0.2, 0.16, 0.05, white)
  k.box(x - w / 2 + 0.2, 1.05, -0.02, 0.05, 0.22, 0.07, white)
}

/** Canted bay with a slate roof beside the north door. */
function bay(k: Kit, x: number) {
  const plan: Vec2[] = [
    [-1.5, 0],
    [-0.95, 0.72],
    [0.95, 0.72],
    [1.5, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    plan.slice(1).forEach(([X, Z], i) => {
      const [u, v] = plan[i],
        w = Math.hypot(X - u, Z - v)
      k.at((u + X) / 2, 0, (v + Z) / 2, Math.atan2(v - Z, X - u), () => {
        const g = i === 1 ? 0.72 : 0.3
        pierced(k, [-w / 2, w / 2], [foot, 2.75], [[-g, g, 0.95, 2.4]], brown)
        casement(k, [-g, g, 0.95, 2.4], { frame: white, back: -0.08, lights: i === 1 ? 2 : 1, rail: 0.72 })
        band(k, -w / 2, w / 2, 0.86, 0.95, 0.06, red)
        band(k, -w / 2, w / 2, 2.4, 2.56, 0.02, red)
        k.box(0, 2.76, 0.05, w + 0.08, 0.1, 0.16, white)
      })
      const ring: P3[] = [
        [u * 1.05, 2.8, v * 1.14],
        [X * 1.05, 2.8, Z * 1.14],
        [X * 0.55, 3.3, 0],
        [u * 0.55, 3.3, 0],
      ]
      sheet(k, ring, slate)
    })
  })
}

function stack(k: Kit, x: number, z: number, w: number, pots: number) {
  const d = 0.74,
    top = 11.35
  k.box(x, (7.2 + top) / 2, z, w, top - 7.2, d, 'stock:#dccaa2')
  for (const [y, h, out] of [
    [8.95, 0.1, 0.08],
    [10.2, 0.08, 0.05],
    [10.75, 0.1, 0.1],
    [top - 0.09, 0.18, 0.16],
  ])
    k.box(x, y, z, w + out, h, d + out, y > 11 ? 'stock:#c9b48c' : red)
  for (let i = 0; i < pots; i++)
    k.cyl(x + (i - (pots - 1) / 2) * 0.26, top + 0.25, z, 0.09, 0.115, 0.5, '#a55a3e', 8)
}

const model: BuildingDetail = {
  id: 'w1005422082',
  name: 'The Gatehouse, Hazell Street',
  view: [1537.2, 505.4, 1543.4, 500.3, 3.4],
  wall: pale,
  eaves,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 4) return false
    const [southEast, northEast, northWest, southWest] = points
    wall(k, southWest, southEast, (w) => {
      const n = w / 2,
        at = (d: number) => d - n
      const doors: Hole[] = [
        [at(1.15) - 0.68, at(1.15) + 0.68, 0, 2.4],
        [at(4.8) - 0.55, at(4.8) + 0.55, 0, 2.35],
      ]
      side(
        k,
        -n,
        n,
        pale,
        [
          [at(1.2), 1.12],
          [at(4.8), 1],
          [at(8.6), 1],
        ],
        [],
        doors
      )
      arched(k, at(1.15), 1.36, 2.4)
      arched(k, at(4.8), 1.1, 2.35)
      // Boarded door on an open rail
      k.box(at(8.6), 1.17, 0.07, 1.12, 2.3, 0.05, 'matte:#9a7a5a')
      for (let i = 0; i < 6; i++)
        k.box(at(8.6) - 0.46 + i * 0.184, 1.17, 0.098, 0.012, 2.28, 0.008, 'matte:#6e553d')
      k.box(at(8.05), 2.46, 0.08, 2.2, 0.14, 0.12, 'matte:#9a7a5a')
      k.box(at(9.05), 1.05, 0.11, 0.03, 0.3, 0.05, 'metal:#3a3c3c')
      k.box(at(3.7), 1.2, 0.07, 0.34, 0.34, 0.14, '#26282a')
      k.box(at(3.75), 0.22, 0.16, 0.46, 0.44, 0.3, 'brick:#b89480')
      // Darker quoins at the corner to Headly Street
      for (let i = 0; i < 10; i++)
        k.box(-n + 0.17, 0.3 + i * 0.6, 0, i % 2 ? 0.34 : 0.24, 0.3, 0.014, 'stock:#a18862')
      for (const s of [-1, 1]) {
        k.box(s * (n - (s < 0 ? 0.42 : 0.12)), 2.95, 0.08, 0.09, 5.9, 0.09, white)
        k.box(s * (n - (s < 0 ? 0.42 : 0.12)), 5.85, 0.2, 0.09, 0.09, 0.3, white)
      }
    })
    wall(k, northWest, southWest, (w) => {
      const n = w / 2
      side(
        k,
        -n + cut,
        n,
        brown,
        [
          [-2.6, 1],
          [0.4, 1],
          [3.5, 1],
        ],
        [
          [-2.4, 1],
          [2.2, 1],
        ]
      )
    })
    wall(k, northEast, northWest, (w) => {
      const n = w / 2
      side(
        k,
        -n,
        n - cut,
        brown,
        [
          [-2.5, 1.3],
          [2.3, 1.3],
        ],
        [
          [0.55, 0.85],
          [2.3, 1.3],
        ]
      )
      bay(k, -2.45)
    })
    wall(k, southEast, northEast, (w) => {
      const n = w / 2
      side(
        k,
        -n,
        n,
        brown,
        [
          [-3.3, 0.9],
          [-0.6, 0.9],
          [2.6, 0.9],
        ],
        [
          [-1.8, 0.9],
          [1.4, 0.9],
        ]
      )
    })
    // The corner is cut on both floors, below the square roof.
    const along = (a: Vec2, b: Vec2): Vec2 => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [a[0] + ((b[0] - a[0]) * cut) / d, a[1] + ((b[1] - a[1]) * cut) / d]
    }
    const [p, q] = [along(northWest, northEast), along(northWest, southWest)]
    sheet(
      k,
      [p, northWest, q].map(([x, z]): P3 => [x, eaves - 0.08, z]),
      white
    )
    wall(k, p, q, (w) => side(k, -w / 2, w / 2, brown, [[0, 0.8]], [[0, 0.8]]))

    const [x, z] = [0, 1].map((i) => points.reduce((sum, p) => sum + p[i], 0) / 4)
    const yaw = Math.atan2(southWest[1] - southEast[1], southEast[0] - southWest[0])
    k.at(x, 0, z, yaw, () => {
      const over = 0.38,
        n = 5.145,
        m = 5.46,
        cap: Vec2 = [0.75, 0.95]
      for (let i = 0; i < 4; i++) {
        const [w, d, a, b] = i % 2 ? [m, n, cap[1], cap[0]] : [n, m, cap[0], cap[1]]
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          const y = eaves - 0.02
          sheet(
            k,
            [
              [-w - over, y, d + over],
              [w + over, y, d + over],
              [a, ridge, b],
              [-a, ridge, b],
            ],
            slate
          )
          sheet(
            k,
            [
              [-w - over, y - 0.06, d - 0.02],
              [w + over, y - 0.06, d - 0.02],
              [w + over, y - 0.06, d + over],
              [-w - over, y - 0.06, d + over],
            ],
            white
          )
          k.box(0, y - 0.03, d + over + 0.03, 2 * (w + over) + 0.12, 0.14, 0.12, white)
          k.rod(w + over, y + 0.02, d + over, a, ridge + 0.02, b, 0.07, 'metal:#8d959b', 5)
        })
      }
      sheet(
        k,
        [
          [-cap[0], ridge, cap[1]],
          [cap[0], ridge, cap[1]],
          [cap[0], ridge, -cap[1]],
          [-cap[0], ridge, -cap[1]],
        ],
        'metal:#8d959b'
      )
      stack(k, 0, -1.5, 0.96, 3)
      stack(k, 1.55, 1.3, 0.74, 2)
      stack(k, -1.8, 1.3, 0.74, 2)
    })
    return true
  },
}
export default model
