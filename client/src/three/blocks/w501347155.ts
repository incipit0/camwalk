import type { Kit } from '../kit'
import { satin } from '../regional/eddington'
import { panel, quad, reveal, shelf, wall, type Point } from '../regional/eddingtonElevations'
import {
  buff,
  lights,
  oakLeaves,
  port,
  radialBrick,
  ring,
  seat,
  soldiers,
  spout,
} from '../regional/storeysFieldBrickwork'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// MUMA north classrooms, the two flared lights over each room, the
// projecting sleep room and the west offices. Alan Williams' 2018
// photographs of the special bricks and the avenue view of November 2022.
// https://www.gooood.cn/the-community-centre-and-nursery-of-university-of-cambridge-by-muma.htm
// https://www.brick.org.uk/brick-bulletin/storeys-field
// https://architecturetoday.co.uk/storeys-fields-forever/
// https://www.architecturalrecord.com/articles/13927-storeys-field-community-center-and-eddington-nursery-by-muma
// https://www.woodawards.com/portfolio/storeys-field-centre-eddington-nursery-3/
// https://dac.dk/en/magazine/places/storeys-field-centre-and-eddington-nursery-566
// https://eddington-cambridge.co.uk/wp-content/uploads/SFC_Poster_AW_WebPDF.pdf#page=2
// https://www.google.com/maps/@52.2194508,0.0881014,24a,75y,150.26h,92.61t/data=!3m8!1e1!3m6!1sroHyMXc2oaAwoOgnmf05EA!2e0!5s20221101T000000

// Aquarius and Gemini. Approximate centres in metres, scaled from the
// near-orthogonal east photograph with the 5.28 m parapet as datum.
const stars = [
  [-2.54, 2.4],
  [-2.37, 0.56],
  [-2.09, 1.16],
  [-2.06, 1.95],
  [-1.64, 0.89],
  [-1.59, 3.02],
  [-1.52, 1.88],
  [-1.46, 2.43],
  [-1.22, 1.38],
  [-1.01, 2.7],
  [-0.92, 2.08],
  [-0.2, 1.73],
  [0.4, 2.09],
  [0.77, 1.21],
  [1.08, 2.32],
  [1.14, 2.83],
  [1.14, 1.72],
  [1.55, 2.48],
  [1.83, 1.86],
  [1.83, 1.34],
  [2.34, 2.34],
  [2.41, 0.89],
]

function triangle(k: Kit, x: number) {
  // Three mitred steel sections. The yellow inner lining is set behind a
  // dark outer gasket and a band of radially laid brickwork.
  function corners(r: number, z: number): Point[] {
    return [
      [x - 0.835 * r, 0.93 - 0.51 * r, z],
      [x + 0.835 * r, 0.93 - 0.51 * r, z],
      [x, 0.93 + 1.153 * r, z],
    ]
  }
  function band(inner: Point[], outer: Point[], tint: string) {
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3
      quad(k, inner[i], outer[i], outer[j], inner[j], tint)
    }
  }
  const glass = corners(0.69, 0.027)
  k.tri(glass[0], glass[1], glass[2], 'glass:#203238')
  panel(k, x, 0.797, 0.04, 0.72, 0.05, '#504737')
  panel(k, x + 0.087, 1.033, 0.041, 0.043, 0.601, '#565a4e')
  band(glass, corners(0.741, 0.069), '#d09b35')
  band(corners(0.741, 0.069), corners(0.781, 0.086), '#393732')
  band(corners(0.781, 0.086), corners(0.889, 0.158), satin)
  band(corners(0.889, 0.158), corners(0.905, 0.158), '#7b796f')
  band(corners(0.905, 0.158), corners(1, 0.149), satin)
  band(corners(1, 0.149), corners(1.034, 0.129), '#5b5146')
  band(corners(1.034, 0.129), corners(1.259, 0.041), 'stock:#f1ddc1')
}

function round(k: Kit, x: number, r: number) {
  const y = 1.25,
    n = r < 0.6 ? 26 : 30
  ring(k, x, y, 0, 0.027, r * 0.731, 0.027, n, ['glass:#273632'])
  ring(k, x, y, r * 0.731, 0.027, r * 0.77, 0.069, n, ['#a94436'])
  ring(k, x, y, r * 0.77, 0.069, r * 0.807, 0.101, n, ['#4a4139'])
  ring(k, x, y, r * 0.807, 0.101, r * 0.887, 0.156, n, [satin])
  ring(k, x, y, r * 0.887, 0.156, r * 0.909, 0.157, n, ['#695344'])
  ring(k, x, y, r * 0.909, 0.157, r, 0.148, n, [satin])
  ring(k, x, y, r, 0.148, r + 0.209, 0.026, n, radialBrick)
  panel(k, x - r * 0.149, y, 0.04, 0.13, r * 1.32, '#4b433a')
  panel(k, x + r * 0.267, y + 0.042, 0.04, 0.049, r * 1.216, '#646350')
  panel(k, x, y - 0.168, 0.051, r * 1.219, 0.047, '#847756')
}

function square(k: Kit, x: number) {
  const y = 1.25
  for (const a of [0.308, 2.186]) k.box(x, a, 0.023, 0.201, 1.702, 0.063, 'stock:#f2dfc3', 0, 0, Math.PI / 2)
  panel(k, x, y, 0.027, 1.606, 1.607, 'glass:#233139')
  panel(k, x - 0.261, y + 0.041, 0.036, 0.61, 0.807, '#5d6258')
  for (let i = -2; i <= 0; i++) {
    panel(k, x + i * 0.241, y + 0.011, 0.05, 0.061, 0.951, '#868268')
    panel(k, x + i * 0.241 + 0.083, y - 0.022, 0.058, 0.088, 1.067, '#4f5245')
  }
  panel(k, x, y - 0.257, 0.068, 1.433, 0.093, '#584c39')
  reveal(k, x, y, 1.314, 1.314, 0.029, 0.124, '#35527e')
  k.box(x, y, 0.106, 1.318, 1.321, 0.014, 'plateGlass:#8ba9ba')
  reveal(k, x, y, 1.411, 1.411, 0.092, 0.169, satin)
  for (const s of [-1, 1]) {
    panel(k, x + s * 0.746, y, 0.172, 0.177, 1.67, satin)
    panel(k, x, y + s * 0.746, 0.175, 1.322, 0.177, satin)
    panel(k, x + s * 0.695, y, 0.188, 0.017, 1.379, '#8b8980')
    panel(k, x, y + s * 0.695, 0.188, 1.401, 0.018, '#8b8980')
  }
  k.box(x, 0.428, 0.091, 1.729, 0.058, 0.231, satin)
}

// Western red cedar on the lanterns and cloister soffits. Borrow the
// staggered joints in the middle of the slate scan for the weathered laps.
// Twelve horizontal courses meet at each hip, even on the steep cheeks.
function cedar(k: Kit, a: Point, b: Point, c: Point, d: Point, soffit = false) {
  const u = (p: Point) => (a[0] === b[0] ? p[2] : p[0]) * (soffit ? 0.66 : 1.32)
  const tint = soffit ? 'slate:#ffd4a5' : 'slate:#ffe5cb'
  const start = 0.538,
    end = start + (soffit ? 15 : 12) * (3 / 28)
  k.tri(a, b, c, tint, [
    [u(a), start],
    [u(b), start],
    [u(c), end],
  ])
  k.tri(a, c, d, tint, [
    [u(a), start],
    [u(c), end],
    [u(d), end],
  ])
}

function lantern(k: Kit, x: number, h: number, s: number) {
  const offset = x + 3 * s,
    cap = offset + s * 1.23,
    t = h + 1.914
  const rim = (u: number, y: number, w: number, d: number): Point[] => [
    [u - w, y, -4.78 + d],
    [u + w, y, -4.78 + d],
    [u + w, y, -4.78 - d],
    [u - w, y, -4.78 - d],
  ]
  const lower = rim(offset, h - 0.025, 2.953, 3.863),
    upper = rim(cap, t, 1.226, 1.271)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    cedar(k, lower[i], lower[j], upper[j], upper[i])
  }
  k.box(cap, t, -4.78, 2.524, 0.101, 2.619, satin)
  k.box(cap, t + 0.14, -4.78, 2.169, 0.263, 2.311, satin, 0, 0, 0.053 * s)
  shelf(k, cap, t + 0.061, 2.384, -5.984, -3.572, '#84796d')
}

function classroom(k: Kit, x: number, h: number, direction: number) {
  triangle(k, x - direction * 2.12)
  round(k, x, 0.835)
  square(k, x + direction * 2.12)
  for (const s of [-1, 1]) lantern(k, x, h, s)
}

// Narrow square noses stand well clear of the darker recessed cheeks.
function fin(k: Kit, x: number, b: number) {
  const l = x - 0.037,
    r = x + 0.037,
    z = 0.194,
    t = 3.427
  wall(k, l, -0.006, l, z, b, t, 'stock:#988f88', x)
  wall(k, r, z, r, -0.006, b, t, 'stock:#beaf98', x)
  wall(k, l, z, r, z, b, t, buff, x)
  shelf(k, x, b, r - l, -0.006, z, '#91846e')
}

function avenue(k: Kit, w: number) {
  const left = -w / 2,
    lobby = left + 6.57
  lights(k, lobby, 1.714, 4.18, 3.47, 4, 2.588, true)
  k.box(lobby, 3.563, 0.201, 4.667, 0.251, 0.478, buff)
  for (const s of [-1, 1]) {
    k.box(lobby + s * 0.524, 1.027, 0.22, 1.02, 0.05, 0.056, satin)
    for (let i = 0; i < 5; i++) {
      const z = 0.217 + 0.021 * i
      k.box(lobby + s * (2.157 + i * 0.131), 1.717, z / 2, 0.136, 3.47, z, buff)
    }
  }
  // The actual street elevation has a silver, two-tier glazed screen.
  // Two banks of nine fins bracket the circular kitchen light.
  lights(k, left + 17.53, 2.057, 16.437, 2.721, 12, 2.589)
  seat(k, left + 17.53, 16.715, 5)
  const eye = left + 32.64,
    door = left + 38.92
  port(k, eye, 1.87, 0.356, true)
  for (const s of [-1, 1]) {
    const mid = eye + s * 2.325
    wall(k, mid - 0.71, 0.021, mid + 0.71, 0.021, 1.53, 3.427, 'stock:#908880')
    for (let i = -4; i <= 4; i++) fin(k, mid + i * 0.168, 1.53)
  }
  for (let i = 0; i < 5; i++) {
    const h = [0.906, 1.801, 1.664, 1.15, 1.311][i]
    fin(k, eye + 3.34 + i * 0.329, 3.427 - h)
  }
  seat(k, eye, 9.971, 3)
  panel(k, door, 1.693, 0.049, 2.324, 3.424, '#4d3628')
  oakLeaves(k, door, 1.93, 2.317, 0.085)
  for (let i = 0; i < 19; i++) {
    const x = door + (i - 9) * 0.101
    panel(k, x, 2.872, 0.121, 0.061, 1.023, '#996340')
    wall(k, x + 0.031, 0.121, x + 0.031, 0.058, 2.36, 3.381, '#805337')
  }
  panel(k, door, 2.34, 0.168, 1.992, 0.084, '#785235')
  reveal(k, door, 2.34, 1.992, 0.084, 0.058, 0.168, '#785235')
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = 0.148 + i * 0.029
      k.box(door + s * (1.031 + 0.129 * i), 1.708, z / 2, 0.137, 3.453, z, buff)
    }
  }
  k.box(door, 3.469, 0.155, 3.416, 0.177, 0.351, buff)
  forecourt(k, left, -left, 3.84)
}

function cloister(k: Kit, w: number) {
  const bays = 5,
    pitch = (w - 0.426) / bays
  for (let i = 0; i < bays; i++) {
    const x = (i - 2) * pitch
    lights(k, x, 1.591, pitch - 0.282, 3.202, 3)
    const l = x - pitch / 2,
      r = x + pitch / 2
    cedar(k, [l, 3.133, 0.137], [l, 3.133, 0.86], [r, 3.133, 0.86], [r, 3.133, 0.137], true)
  }
  reveal(k, 0, 3.241, w - 0.416, 0.179, -0.044, 0.89, '#8e7152')
  panel(k, 0, 3.241, 0.89, w - 0.416, 0.179, '#8e7152')
  k.box(0, 3.298, 0.897, w - 0.087, 0.253, 0.108, satin)
  for (let i = 0; i <= bays; i++) k.cyl(w * (i / bays - 0.5), 1.557, 0.218, 0.088, 0.088, 3.216, '#c2c2b9', 12)
}

const model: BuildingDetail = {
  id: 'w501347155',
  name: 'Eddington Nursery',
  view: [-1976, -1721, -1966, -1703.5, 2.6],
  wall: buff,
  roof: 'metal:#9b9689',
  roofRise: 0,
  eaves: 5.28,
  facade(k, { a, w, h }) {
    if (near(a, -1992.9, -1664.4) || near(a, -1951.5, -1657)) return true
    soldiers(k, w, h)
    if (near(a, -1987.5, -1706.2)) avenue(k, w)
    else if (near(a, -1941.7, -1700.4)) {
      classroom(k, -9.03, h, -1)
      classroom(k, 9.03, h, 1)
      // The two central WC openings on the plan are small and high.
      for (const s of [-1, 1]) {
        lights(k, s * 1.181, 2.914, 1.082, 0.735, 1)
        const x = s * 14.998
        panel(k, x, 2.071, 0.077, 0.241, 4.171, '#67573f')
        k.box(x, 2.032, 0.104, 0.157, 4.137, 0.083, satin)
        for (let j = 0; j < 5; j++)
          k.box(
            s * (w / 2 - 0.069 - j * 0.165),
            1.715,
            0.139 - 0.021 * j,
            0.177,
            3.453,
            0.324 - 0.051 * j,
            buff
          )
      }
      // The ochre path turns the corner from reception and runs between
      // the classroom windows and the planting on the school side.
      const y = -0.035,
        finish = 'aggregate:#cf996d'
      k.tri([-28.55, y, -0.04], [-28.55, y, 4.14], [31.6, y, 4.14], finish)
      k.tri([-28.55, y, -0.04], [31.6, y, 4.14], [31.6, y, -0.04], finish)
    } else if (near(a, -1938.1, -1666.8)) {
      classroom(k, 6.01, h, 1)
      for (const s of [-1, 1]) lantern(k, -12.04, h, s)
      triangle(k, -9.33)
      round(k, -5.98, 0.53)
      spout(k, -1.234, h, true)
    } else if (near(a, -1932.9, -1659.1)) {
      for (const [x, y] of stars) port(k, x, y, 0.111, false, '#353330')
      spout(k, 0, h)
    } else if (near(a, -1931.5, -1701.1) || near(a, -1932.7, -1691.1)) {
      lights(k, 0, 1.72, w - 1.09, 3.43, 6)
      k.box(0, 3.489, 0.134, w - 0.726, 0.132, 0.324, buff)
    } else if (w > 28) cloister(k, w)
    return true
  },
}
export default model
