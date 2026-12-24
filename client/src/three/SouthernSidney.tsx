import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { usePhoto } from './usePhoto'
import * as T from 'three'
import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { SidneyBoots, bootsFront } from './SidneyBoots'
import { WasabiCorner } from './WasabiCorner'
import { TrinityChambers } from './TrinityChambers'
import { MarketPassage } from './MarketPassage'
import { Model } from './Model'
import { usePrepareShader } from './Optics'
import { sidneyDisplayDelay } from './districtPlan'
import { progressiveTextures } from './textureDetail'
import { terrainHeight } from '@camwalk/shared'
import { buildingLevel, wallFooting } from './foundations'
import { frontageLevels, Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { bicycle } from './furniture'
import { dressForm } from './blocks/displayForms'

// Street-facing OSM way segments in walking order. Keep the measured turns
// at Foster's Bank and around the chancel: the photos end at these corners.
type Wall = [Vec2, Vec2]
const next: Wall = [
  [226.08, -234.69],
  [237.7, -210.63],
]
const itsu: Wall = [
  [222.51, -243.64],
  [226.08, -234.69],
]
const jack: Wall = [
  [217.18, -253.39],
  [222.51, -243.64],
]
const marks: Wall = [
  [237.7, -210.63],
  [251.33, -179.19],
]
const bank: Wall = [
  [251.33, -179.19],
  [265.39, -163.52],
]
const annexe: Wall = [
  [265.39, -163.52],
  [273.37, -158.77],
]
const returnWall: Wall = [
  [273.37, -158.77],
  [279.79, -157.67],
]
const modo: Wall = [
  [225.3, -196],
  [223.79, -200.98],
]
const chambers: Wall = [
  [223.79, -200.98],
  [206.04, -196.37],
]
const taylor: Wall = [
  [209.38, -246.77],
  [200.3, -276.66],
]
const market: Wall = [
  [199.85, -243.49],
  [209.38, -246.77],
]
const scribbler: Wall = [
  [194.73, -241.39],
  [199.85, -243.49],
]
const trinity: Vec2[] = [
  [187.46, -223.05],
  [196.43, -225.14],
  [198.33, -217.01],
  [208.07, -219.28],
  [210.13, -210.46],
  [199.22, -207.91],
  [201.02, -200.22],
  [189.8, -198.04],
  [189.3, -200.78],
  [180.5, -199.13],
  [176.55, -217.26],
  [188.19, -219.96],
]
const nave: Wall[] = trinity.map(([x, z], i) => [trinity[(i + 1) % trinity.length], [x, z]])
// The previously surveyed rear of Next and flat shop canopy at itsu
// differ considerably from the retained historic facades at the pavement.
export const southSidneyHeight: Record<string, number> = {
  w1047150807: 8.61,
  w1047150808: 10.28,
  w229676053: 11.5,
}
const walls: Record<string, Wall[]> = {
  w1047150807: [next],
  w1047150808: [itsu],
  w1047150809: [jack],
  w229676052: [marks],
  w229676053: [bank, annexe, returnWall],
  w229676051: [bootsFront],
  w1211951045: [modo, chambers],
  w1099846442: [taylor, market, [taylor[1], [179.55, -266.92]]],
  w1288730363: [scribbler],
  w26269190: nave,
}
const railing: Wall = [
  [206.203, -231.44],
  [214.004, -207.754],
]
const base = frontageLevels(walls)

export function southSidneyFront(id: string, x: number, z: number, yaw: number) {
  // Both street elevations of No. 23 and the short chamfer between them.
  // Collinear wall simplification may merge the two Sidney Street segments.
  if (id === 'w1211951052' && x > 243.34 && Math.sin(yaw) > 0.27) return true
  return (
    walls[id]?.some(
      ([[u, v], [a, b]]) =>
        Math.hypot((u + a) * 0.5 - x, (v + b) * 0.5 - z) < 0.75 &&
        Math.cos(Math.atan2(v - b, a - u) - yaw) > 0.85
    ) ?? false
  )
}
const w = ([[x, z], [a, b]]: Wall) => Math.hypot(a - x, b - z)
function point(edge: Wall, u: number, d = 0): Vec2 {
  const [[x, z], [a, b]] = edge
  return [x + (a - x) * u + ((z - b) * d) / w(edge), z + (b - z) * u + ((a - x) * d) / w(edge)]
}
const span = (wall: Wall, a: number, b: number, d = 0): Wall => [point(wall, a, d), point(wall, b, d)]
function local(k: Kit, edge: Wall, f: (width: number) => void) {
  const [[x, z], [a, b]] = edge
  k.at(x, base(edge), z, Math.atan2(z - b, a - x), () => f(w(edge)))
}

type Layout = (p: Panels) => void
const photo = (
  id: number,
  width: number,
  height: number,
  exposure: number,
  wall: Wall | null,
  layout: Layout
) => ({
  id,
  exposure,
  build: () => {
    const p = new Panels(width, height, true)
    if (wall) p.level = base(wall)
    layout(p)
    return p.geometry()
  },
})
const k6 = [
  [212.5, -215.9],
  [212.75, -214.7],
] as const
const images = [
  photo(99, 500, 333, 1.03, marks, (p) => {
    // Separate glass displays, lettering and parapets. A second exposure
    // from the opposite direction restores the obscured entrance below.
    p.patch(marks, 0, 0.692, 5.74, 12.03, [50, 66, 488, 1, 497, 159, 36, 181], 0.084)
    p.patch(marks, 0.363, 0.692, 0.145, 4.112, [235, 225, 498, 226, 499, 316, 233, 296], 0.14)
  }),
  photo(98, 500, 336, 1.08, marks, (p) => {
    p.patch(marks, 0, 0.365, 0.15, 4.095, [260, 203, 418, 201, 418, 289, 259, 267], 0.15)
  }),
  photo(16, 500, 375, 1.05, marks, (p) => {
    p.patch(marks, 0.691, 1, 4.12, 11.989, [75, 77, 445, 76, 495, 333, 38, 333], 0.111)
  }),
  photo(1020, 960, 640, 1.29, marks, (p) => {
    p.patch(marks, 0.689, 1, 0.16, 4.15, [604, 303, 848, 286, 850, 393, 601, 353], 0.147)
    p.patch(marks, 0, 0.69, 4.064, 5.837, [794, 243, 928, 214, 925, 269, 795, 278], 0.194)
  }),
  photo(15, 500, 375, 1.12, marks, (p) => {
    p.patch(marks, 0.098, 0.594, 4.067, 5.818, [4, 257, 495, 256, 494, 318, 2, 320], 0.202)
  }),
  // Mr Ignavy, Geograph 5293057. Fit each lit display independently.
  // The central opening is below the oriel at 42.6% of the measured wall.
  photo(110, 500, 375, 0.89, next, (p) => {
    p.patch(next, 0.105, 0.312, 0.201, 3.13, [95, 105, 199, 121, 199, 235, 95, 245], 0.175)
    p.patch(next, 0.335, 0.517, 0.09, 3.13, [227, 159, 279, 165, 279, 230, 227, 233], 0.09)
    p.patch(next, 0.54, 0.789, 0.201, 3.13, [323, 146, 401, 159, 401, 217, 323, 226], 0.175)
  }),
  photo(109, 500, 375, 1.03, next, (p) => {
    p.patch(next, 0.793, 1, 0.201, 3.13, [280, 182, 475, 166, 475, 302, 280, 285], 0.175)
  }),
  photo(82, 960, 840, 1.18, next, (p) => {
    p.patch(next, 0, 1, 4.36, 8.63, [427, 275, 909, 363, 922, 449, 427, 393], 0.121)
    p.gable(
      span(next, 0.286, 0.566),
      8.6,
      11.73,
      [
        [587, 298],
        [655, 200],
        [726, 314],
      ],
      0.129
    )
    p.level = base(itsu)
    p.patch(itsu, 0, 1, 4.33, 10.28, [47, 124, 447, 198, 446, 396, 44, 373], 0.094)
    p.gable(
      span(itsu, 0.322, 0.852),
      10.25,
      13.62,
      [
        [178, 132],
        [292, 31],
        [388, 177],
      ],
      0.116
    )
    p.patch(itsu, 0, 1, 2.08, 4.4, [51, 382, 458, 403, 460, 522, 56, 519], 0.185)
  }),
  photo(80, 960, 720, 1.26, itsu, (p) => {
    p.patch(itsu, 0, 0.698, 0.118, 3.432, [444, 319, 957, 269, 959, 559, 443, 520], 0.197)
    p.patch(itsu, 0.697, 1, 0.119, 3.454, [802, 332, 953, 318, 958, 560, 804, 550], 0.196)
    p.level = base(jack)
    p.patch(jack, 0, 1, 0.148, 3.694, [79, 353, 262, 344, 262, 506, 82, 489], 0.201)
  }),
  photo(83, 500, 753, 1.2, jack, (p) => {
    p.patch(jack, 0, 1, 4.35, 16.33, [154, 175, 424, 52, 442, 407, 134, 440], 0.121)
  }),
  photo(84, 960, 720, 1.51, jack, (p) => {
    p.patch(jack, 0, 1, 3.601, 4.411, [478, 293, 817, 235, 821, 262, 482, 326], 0.173)
  }),
  // Joshua Taylor's old department store wraps onto Market Street.
  photo(134, 960, 1253, 1.09, market, (p) => {
    p.patch(market, 0, 0.349, 0.131, 3.491, [530, 726, 898, 698, 949, 1092, 533, 1081], 0.161)
    p.patch(market, 0.349, 0.576, 0.132, 3.493, [196, 761, 382, 741, 359, 1056, 182, 1050], 0.151)
    p.patch(market, 0.575, 0.818, 0.129, 3.487, [238, 766, 363, 747, 354, 1042, 241, 1044], 0.17)
    p.patch(market, 0.817, 1, 0.129, 3.488, [552, 722, 738, 714, 755, 1086, 558, 1072], 0.165)
    p.patch(taylor, 0, 0.294, 4.12, 8.84, [96, 316, 853, 85, 892, 583, 72, 677], 0.124)
    p.patch(taylor, 0, 0.294, 0.13, 4.16, [80, 680, 906, 602, 940, 1095, 100, 1054], 0.183)
    p.patch(taylor, 0.003, 0.053, 0.347, 2.523, [207, 849, 298, 847, 299, 1011, 201, 1010], 0.199)
    p.patch(taylor, 0.109, 0.167, 0.344, 1.449, [532, 925, 706, 924, 710, 1026, 534, 1021], 0.2)
    for (const u of [0.092, 0.156, 0.221])
      p.patch(taylor, u - 0.021, u + 0.021, 8.74, 9.73, [458, 146, 559, 107, 570, 160, 472, 195], 0.153)
  }),
  photo(103, 500, 375, 1.11, market, (p) => {
    p.patch(market, 0, 1, 4.1, 8.823, [79, 65, 309, 3, 310, 164, 68, 201], 0.112)
  }),
  photo(804, 960, 1283, 1.04, scribbler, (p) => {
    p.patch(scribbler, 0, 1, 3.972, 10.32, [309, 183, 635, 180, 674, 751, 259, 751], 0.109)
    p.patch(scribbler, 0, 1, 0.091, 4.061, [253, 763, 676, 763, 692, 1125, 224, 1126], 0.147)
    p.patch(scribbler, 0.073, 0.398, 0.168, 2.565, [533, 879, 652, 880, 652, 1114, 533, 1114], 0.156)
  }),
  photo(221, 960, 1314, 0.82, bank, (p) => {
    // Alfred Waterhouse's banded facade. Deep oriels, two shaped gables
    // and the clock sit out from the main wall with independent relief.
    p.patch(bank, 0, 0.813, 1.22, 11.514, [69, 431, 684, 409, 697, 751, 65, 758], 0.133)
    p.patch(bank, 0.807, 1, 0.138, 11.535, [684, 392, 767, 389, 814, 809, 655, 806], 0.181)
    p.patch(bank, 0.015, 0.789, 0.49, 1.244, [217, 754, 338, 752, 338, 773, 216, 774], 0.146)
    p.patch(bank, 0, 0.025, 0.505, 1.594, [205, 741, 231, 742, 231, 772, 205, 772], 0.145)
    p.patch(bank, 0.779, 0.817, 0.476, 1.414, [205, 741, 231, 742, 231, 772, 205, 772], 0.153)
    p.patch(bank, 0.82, 0.988, 0.092, 5.492, [669, 600, 808, 595, 805, 804, 673, 802], 0.401)
    p.patch(bank, 0.814, 0.923, 5.419, 10.746, [690, 399, 759, 396, 769, 592, 695, 599], 0.194)
    p.patch(bank, 0.008, 0.234, 11.36, 12.118, [70, 405, 246, 396, 250, 431, 70, 440], 0.151)
    p.patch(bank, 0.563, 0.813, 11.36, 12.25, [494, 381, 684, 373, 681, 426, 491, 435], 0.153)
    for (const [a, b] of [
      [0.045, 0.198],
      [0.598, 0.76],
    ]) {
      p.patch(bank, a, b, 8.284, 12.891, [99, 359, 209, 355, 211, 525, 96, 528], 0.392)
      p.gable(
        span(bank, a, b),
        12.852,
        15.444,
        [
          [100, 354],
          [162, 273],
          [206, 349],
        ],
        0.391
      )
    }
    for (const wall of [span(bank, 0.814, 0.971), clockSide(-1), clockSide(1)]) {
      p.patch(wall, 0, 1, 11.104, 15.441, [691, 231, 752, 228, 758, 381, 698, 385], 0.199)
      p.patch(wall, 0.122, 0.878, 12.164, 14.632, [696, 289, 749, 286, 750, 344, 695, 347], 0.219)
    }
  }),
  photo(205, 960, 718, 0.89, annexe, (p) => {
    p.patch(annexe, 0, 0.509, 1.15, 11.504, [560, 314, 692, 295, 715, 619, 569, 616], 0.121)
    p.patch(annexe, 0.506, 1, 1.151, 11.503, [700, 298, 849, 307, 870, 620, 720, 618], 0.118)
    for (const wall of [span(annexe, 0.119, 0.45), span(annexe, 0.601, 0.956), span(returnWall, 0.332, 0.76)]) {
      p.gable(
        wall,
        11.416,
        13.969,
        [
          [593, 285],
          [638, 219],
          [680, 281],
        ],
        0.143
      )
    }
    p.patch(returnWall, 0, 1, 1.148, 11.5, [561, 310, 683, 299, 705, 617, 573, 614], 0.118)
  }),
  photo(41, 960, 640, 1.24, nave[0], (p) => {
    for (const [i, edge] of nave.entries()) {
      const count = w(edge) > 12 ? 3 : w(edge) > 9 && i !== 3 ? 2 : 1
      for (let j = 0; j < count; j++) {
        p.patch(edge, j / count, (j + 1) / count, 1.472, 10.47, [458, 119, 773, 168, 841, 455, 446, 466], 0.132)
        p.patch(edge, j / count, (j + 1) / count, 0.018, 1.496, [466, 135, 547, 143, 545, 173, 471, 169], 0.129)
      }
    }
    p.level = base(railing)
    p.patch(
      [
        [213.745, -208.791],
        [212.591, -212.187],
      ],
      0,
      1,
      0.132,
      1.302,
      [611, 551, 785, 531, 796, 621, 615, 636],
      0.018
    )
  }),
  photo(482, 960, 643, 2.31, nave[0], (p) => {
    for (const wall of [nave[9], nave[10], nave[11], nave[0], nave[1], nave[5]]) {
      for (let i = 0; i < 3; i++) {
        p.patch(wall, i / 3, (i + 1) / 3, 6.97, 10.41, [454, 367, 480, 361, 479, 395, 453, 398], 0.173)
        p.patch(wall, i / 3, (i + 1) / 3, 1.044, 6.98, [391, 435, 433, 433, 420, 514, 378, 526], 0.166)
      }
    }
  }),
  photo(129, 500, 583, 1.49, null, (p) => {
    for (const [x, z] of k6) {
      p.level = terrainHeight(x, z)
      const wall: Wall = [
        [x - 0.108, z - 0.469],
        [x + 0.108, z + 0.469],
      ]
      const front = span(wall, 1, 0, -0.46)
      const back = span(wall, 0, 1, 0.46)
      for (const side of [front, back, [front[1], back[0]], [back[1], front[0]]] as Wall[]) {
        p.patch(side, 0, 1, 0.112, 2.49, [221, 169, 295, 172, 293, 438, 218, 437], 0.029)
      }
    }
  }),
]

function clockSide(direction: number): Wall {
  const u = direction > 0 ? 0.971 : 0.814,
    zin = direction > 0 ? -0.031 : -2.847,
    zout = direction > 0 ? -2.847 : -0.031
  return [point(bank, u, zin), point(bank, u, zout)]
}
const limestone = 'stone:#cebfa9',
  shadow = 'stone:#94816d',
  coping = 'stone:#e4d5ba',
  red = 'brick:#ad6751',
  slate = 'slate:#645854',
  iron = 'metal:#272729'
// Three-dimensional gable cheeks run into the existing roof surface.
// The photographic triangle covers the street face only.
function gable(k: Kit, x: number, y: number, w: number, h: number, finish: string, d = 0.06) {
  k.tri([x - w / 2, y, d], [x + w / 2, y, d], [x, y + h, d], finish)
  k.tri([x, y + h, d], [x + w / 2, y, d], [x - w / 2, y, d], finish)
  for (const s of [-1, 1]) {
    k.box(
      x + s * w * 0.25,
      y + h * 0.5,
      d - 1.109,
      Math.hypot(w * 0.5, h),
      0.139,
      2.33,
      slate,
      0,
      0,
      -s * Math.atan2(h, w * 0.5)
    )
    k.box(
      x + s * w * 0.25,
      y + h * 0.5,
      d + 0.059,
      Math.hypot(w * 0.5, h) + 0.16,
      0.141,
      0.216,
      coping,
      0,
      0,
      -s * Math.atan2(h, w * 0.5)
    )
  }
}
function fosters(k: Kit) {
  local(k, bank, (W) => {
    k.box(W * 0.5, 0.245, 0.098, W, 0.493, 0.28, limestone)
    k.box(W * 0.5, 1.161, 0.11, W, 0.092, 0.239, limestone)
    for (const y of [4.391, 7.997, 11.45]) {
      k.box(W * 0.4, y, 0.12, W * 0.8, 0.123, 0.239, coping)
      k.box(W * 0.4, y - 0.084, 0.099, W * 0.8, 0.077, 0.182, shadow)
    }
    for (const u of [0.12, 0.679]) {
      const x = W * u
      k.box(x, 11.668, -0.342, 4.422, 0.774, 0.824, limestone)
      k.box(x, 10.535, 0.175, 3.154, 4.773, 0.381, limestone)
      gable(k, x, 12.83, 3.46, 2.57, red, 0.303)
      for (const y of [8.25, 11.587, 12.841]) k.box(x, y, 0.284, 3.624, 0.131, 0.49, coping)
      for (const s of [-1, 1]) {
        k.box(x + s * 1.613, 10.619, 0.145, 0.167, 4.85, 0.452, coping)
        k.cyl(x + s * 1.633, 13.187, 0.211, 0.014, 0.178, 0.605, limestone, 8)
        k.box(x + s * 0.973, 8.036, 0.258, 0.169, 0.339, 0.375, shadow)
      }
      k.cyl(x, 15.565, 0.251, 0.027, 0.165, 0.596, coping, 8)
    }
    for (const x of [6.73, 12.378]) {
      k.box(x, 13.04, -2.155, 0.676, 2.557, 0.974, red)
      k.box(x, 14.349, -2.155, 0.784, 0.149, 1.028, coping)
    }
    const tx = 0.892 * W,
      tz = -1.38
    k.box(tx, 12.846, tz, 3.265, 5.241, 2.945, red)
    for (const y of [4.632, 11.374, 12.081, 14.638, 15.427]) k.box(tx, y, tz, 3.872, 0.158, 3.337, coping)
    k.box(tx, 2.765, 0.175, 3.39, 5.438, 0.409, limestone)
    for (const s of [-1, 1]) {
      k.box(tx + s * 1.536, 2.379, 0.312, 0.201, 4.658, 0.464, coping)
      k.box(tx + s * 1.626, 13.461, -0.014, 0.136, 4.026, 0.301, coping)
      k.cyl(tx + s * 1.496, 15.738, -0.017, 0.019, 0.173, 0.706, limestone, 8)
    }
    k.box(tx, 4.818, 0.403, 3.564, 0.145, 0.591, limestone)
    k.cyl(tx, 15.915, tz, 1.403, 1.948, 0.933, slate, 8)
    k.cyl(tx, 16.474, tz, 1.484, 1.535, 0.25, limestone, 8)
    k.cyl(tx, 16.89, tz, 1.089, 1.363, 0.726, red, 8)
    k.cyl(tx, 18.167, tz, 0.501, 1.229, 1.93, slate, 8)
    k.cyl(tx, 19.732, tz, 0.352, 0.541, 1.214, limestone, 8)
    k.cyl(tx, 20.986, tz, 0.011, 0.519, 1.338, slate, 8)
    k.cyl(tx, 21.779, tz, 0.011, 0.036, 0.596, iron, 6)
    for (let j = 0; j < 8; j++)
      k.at(tx, 0, tz, j * Math.PI * 0.25, () => {
        k.box(0, 16.864, 1.187, 0.283, 0.512, 0.072, 'leaded:#312d2c')
        k.box(0, 19.73, 0.441, 0.137, 0.678, 0.072, iron)
      })
    for (let i = 0; i < 5; i++) {
      const x = 2.44 + i * 2.476
      const y = terrainHeight(...point(bank, x / W, 1.148)) - base(bank)
      k.at(x, y, 1.148, 0.937, () =>
        bicycle(k, ['#272524', '#434154', '#834735', '#445955', '#7e6d58'][i], i === 1)
      )
    }
  })
  for (const edge of [annexe, returnWall])
    local(k, edge, (W) => {
      k.box(W / 2, 0.724, 0.153, W, 1.448, 0.126, limestone)
      for (const y of [1.166, 4.295, 7.659, 11.5]) k.box(W / 2, y, 0.128, W, 0.118, 0.21, limestone)
      for (const t of edge === annexe ? [0.285, 0.778] : [0.546])
        gable(k, W * t, 11.42, W * 0.351, 2.56, limestone, 0.081)
      k.cyl(0.055, 5.731, 0.166, 0.066, 0.066, 11.43, iron, 7)
    })
}
function church(k: Kit) {
  for (const [i, edge] of nave.entries())
    local(k, edge, (W) => {
      k.box(W / 2, 10.363, 0.084, W, 0.233, 0.469, limestone)
      k.box(W / 2, 0.292, 0.091, W, 0.483, 0.375, shadow)
      const n = Math.ceil(W / 1.245)
      for (let j = 0; j < n; j++)
        k.box(((j + 0.5) * W) / n, 10.701, 0.054, (W / n) * 0.527, 0.589, 0.496, limestone)
      if (W > 4)
        for (const x of [0.2, W - 0.2]) {
          k.box(x, 4.316, 0.128, 0.256, 8.48, 0.468, limestone)
          for (const y of [1.45, 4.511, 8.473]) k.box(x, y, 0.161, 0.372, 0.246, 0.555, shadow)
        }
      if (i === 3) k.box(W / 2, 1.736, 0.123, W * 0.539, 0.183, 0.361, coping)
    })
  const x = 180.65,
    z = -208.537
  k.at(x, base(nave[0]), z, -0.209, () => {
    k.box(0, 13.669, 0, 5.488, 8.8, 5.488, limestone)
    for (const y of [12.557, 16.888, 17.961]) k.box(0, y, 0, 5.714, 0.201, 5.714, shadow)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        k.box(0, 15.093, 2.781, 1.27, 2.585, 0.13, 'leaded:#352d29')
        k.box(0, 15.091, 2.861, 0.088, 2.59, 0.119, limestone)
        for (let l = 0; l < 4; l++) k.box(0, 14.097 + l * 0.408, 2.883, 1.28, 0.091, 0.068, shadow)
        for (const u of [-2.44, 2.44]) k.box(u, 14.372, 2.718, 0.285, 7.402, 0.352, coping)
      })
    k.cyl(0, 24.396, 0, 0.094, 2.639, 12.892, 'stone:#c2b4a3', 8)
    k.cyl(0, 31, 0, 0.022, 0.064, 1.217, iron, 6)
  })
  // The two K6 telephone kiosks stand at the chancel railing.
  for (const [x, z] of k6)
    k.at(x, terrainHeight(x, z), z, 1.797, () => {
      k.box(0, 1.252, 0, 0.903, 2.496, 0.904, 'metal:#7d1e17')
      k.box(0, 0.072, 0, 1.022, 0.145, 1.022, iron)
      for (let i = 0; i < 5; i++)
        k.box(0, 2.492 + 0.03 * i, 0, 1.023 - 0.118 * i, 0.067, 1.023 - 0.118 * i, 'metal:#aa2721')
      for (const u of [-0.475, 0.475])
        for (const v of [-0.474, 0.474]) k.box(u, 1.289, v, 0.057, 2.397, 0.057, 'metal:#96201e')
    })
  local(k, railing, (W) => {
    const low = wallFooting(...railing, base(railing), 0)
    k.box(W * 0.5, (0.309 + low) / 2, 0.004, W, 0.309 - low, 0.328, shadow)
    for (const y of [0.37, 1.237]) k.box(W * 0.5, y, 0, W, 0.045, 0.069, iron)
    for (let u = 0; u < W; u += 0.184) {
      k.box(u, 0.801, 0, 0.025, 1.067, 0.025, iron)
      k.cyl(u, 1.337, 0, 0.003, 0.052, 0.164, iron, 4)
    }
  })
}
function shops(k: Kit) {
  // Fascias, slim posts and mullions follow the glazing plane. Recess the
  // plinth slightly to retain deep shadows beneath the shop windows.
  function fascia(
    edge: Wall,
    h: number,
    top: number,
    posts: number[],
    frame: string,
    ledge = limestone,
    end = 1
  ) {
    local(k, edge, (width) => {
      const W = width * end
      k.box(W * 0.5, 0.114, 0.062, W, 0.224, 0.168, frame)
      k.box(W * 0.5, h, 0.153, W, 0.117, 0.303, frame)
      k.box(W * 0.5, top, 0.095, W, 0.162, 0.332, ledge)
      for (const u of posts) {
        const hPost = h - 0.84
        k.box(u * W, hPost * 0.5, 0.18, 0.104, hPost, 0.13, frame)
      }
      for (const x of [0.045, W - 0.045]) {
        k.box(x, h * 0.5, 0.134, 0.122, h, 0.221, frame)
        k.cyl(x, top * 0.5, 0.128, 0.041, 0.049, top, iron, 7)
      }
    })
  }
  fascia(marks, 5.79, 12, [], 'metal:#484038')
  fascia(next, 4.47, 8.57, [], iron)
  fascia(itsu, 4.38, 10.25, [0.076, 0.919], '#ded7c9')
  fascia(jack, 4.39, 16.359, [0.065, 0.339, 0.523, 0.675, 0.916], '#44352c')
  fascia(taylor, 4.118, 8.81, [0.348, 0.628], 'metal:#1e4432', iron, 0.294)
  fascia(market, 4.12, 8.811, [0.071, 0.416, 0.918], 'metal:#21422c')
  fascia(scribbler, 3.99, 10.316, [0.096, 0.418, 0.623, 0.933], '#929054')
  local(k, taylor, (W) => {
    for (const x of [0.092, 0.156, 0.221]) {
      k.box(W * x, 9.251, -0.477, 1.415, 0.968, 1.193, iron)
      k.box(W * x, 9.79, -0.388, 1.615, 0.142, 1.362, slate)
    }
    for (let i = 0; i < 42; i++)
      k.box(0.196 + i * 0.209, 3.306, 0.295, 0.209, 0.097, 0.361, i % 2 === 0 ? '#ddded4' : '#2c7352', 0.389)
    k.sign(1.309, 4.797, 0.148, 1.847, 0.281, 'SIDNEY STREET', '#e8e5d6', '#27231f')
  })
  local(k, market, (W) => {
    for (let i = 0; i < 47; i++)
      k.box(0.181 + i * 0.21, 3.2, 0.302, 0.21, 0.112, 0.412, i % 2 === 0 ? '#ddded4' : '#2c7352', 0.44)
    for (const f of [0.009, 0.351, 0.435, 0.577, 0.821, 0.991])
      k.box(f * W, 1.672, 0.199, 0.134, 3.34, 0.159, 'metal:#1f3f2d')
    for (const y of [0.211, 2.697, 3.22]) k.box(W * 0.5, y, 0.198, W, 0.117, 0.163, 'metal:#1f3c2e')
    k.box(W * 0.433, 1.34, 0.194, 1.565, 2.679, 0.088, 'glass:#473f32')
    for (const f of [0.35, 0.432, 0.514]) k.box(W * f, 1.371, 0.236, 0.076, 2.677, 0.129, 'metal:#1a3828')
    for (const f of [0.417, 0.447]) k.cyl(W * f, 1.171, 0.32, 0.022, 0.024, 0.612, 'metal:#d8ad71', 8)
    k.sign(W * 0.53, 3.714, 0.226, W * 0.936, 0.621, 'PIZZA PILGRIMS', '#173d2d', '#fff6e5')
    k.sign(1.017, 4.832, 0.128, 1.809, 0.279, 'MARKET STREET', '#e8e5d6', '#27231f')
    for (let j = 0; j < 3; j++) {
      const x = W * (0.188 + j * 0.312)
      k.box(x, 9.236, -0.439, 1.412, 1.042, 1.296, '#564e44')
      k.box(x, 9.291, 0.241, 1.277, 0.881, 0.126, 'sash:#d7cab1')
      k.box(x, 9.813, -0.279, 1.625, 0.163, 1.372, slate)
    }
  })
  local(k, itsu, (W) => gable(k, W * 0.584, 10.235, W * 0.53, 3.412, red))
  local(k, next, (W) => {
    gable(k, W * 0.426, 8.527, W * 0.28, 3.171, red)
    const trim = 'metal:#353432'
    const brick = 'brick:#a47666'
    const mid = 0.426 * W
    const half = 0.091 * W
    // Recessed side access, brick jambs and projecting head moulding.
    k.box(W * 0.048, 1.61, 0.085, W * 0.095, 3.16, 0.105, 'metal:#44464b')
    k.box(W * 0.048, 1.12, 0.165, 0.048, 2.24, 0.097, trim)
    k.box(W * 0.048, 2.24, 0.165, W * 0.096, 0.07, 0.097, trim)
    for (const [x, width] of [
      [0.1, 0.012],
      [0.3235, 0.023],
      [0.5285, 0.023],
      [0.791, 0.01],
    ])
      k.box(W * x, 1.57, 0.22, W * width, 3.14, 0.44, brick)
    k.box(W / 2, 4.35, 0.22, W, 0.26, 0.463, limestone)
    k.box(W / 2, 4.187, 0.217, W, 0.075, 0.385, trim)
    k.box(W / 2, 3.66, 0.21, W, 1.01, 0.157, trim)
    k.box(W / 2, 3.129, 0.226, W, 0.064, 0.393, trim)
    k.sign(mid, 3.648, 0.306, 3.54, 0.945, 'next', '#353432', '#fff5d9', 0, {
      font: 'Arial',
      weight: 400,
      tracking: -0.06,
      height: 1.02,
      border: false,
    })
    // Place the display forms between the photograph and the glass. The
    // rail across each window casts a narrow shadow below the fascia.
    for (const [left, right] of [
      [0.105, 0.312],
      [0.54, 0.789],
      [0.797, 0.996],
    ]) {
      const x = (W * (left + right)) / 2
      const width = W * (right - left)
      k.box(x, 0.192, 0.285, width, 0.135, 0.438, trim)
      k.box(x, 2.937, 0.284, width, 0.052, 0.261, trim)
      k.box(x, 1.673, 0.565, width, 2.861, 0.008, 'plateGlass:#a7b2b6')
      for (const side of [-1, 1]) {
        k.box(x + (side * width) / 6, 1.667, 0.54, 0.024, 2.854, 0.061, trim)
        const u = x + side * width * 0.241
        k.box(u, 0.314, 0.356, 0.893, 0.145, 0.369, '#ded8c7')
        k.cyl(u, 2.85, 0.304, 0.067, 0.072, 0.18, trim, 8)
        k.cyl(u, 2.751, 0.304, 0.059, 0.059, 0.021, '!#fff1c8', 8)
      }
      k.at(x, 0.387, 0.145, 0, () => {
        dressForm(k, -width * 0.241, 0, left < 0.3 ? '#3a4b63' : '#9c5f52', 'jacket')
        dressForm(k, width * 0.241, 0, left < 0.6 ? '#5a736a' : '#a4835a', 'skirt')
      })
    }
    // Keep the glass doors shut on the existing collision line. Thin
    // metal rails sit proud of the warm interior and the threshold.
    k.box(mid, 0.119, 0.205, half * 2, 0.117, 0.416, 'stone:#b3a593')
    for (const y of [0.253, 2.62]) k.box(mid, y, 0.143, 2 * half, 0.092, 0.081, trim)
    for (const side of [-1, 1]) {
      for (const u of [0.012, 0.517, 0.985])
        k.box(mid + side * half * u, 1.423, 0.156, 0.062, 2.384, 0.098, trim)
      k.cyl(mid + side * 0.171, 1.275, 0.245, 0.026, 0.026, 0.955, 'metal:#d6c7a7', 8)
      for (const y of [0.91, 1.64]) k.box(mid + side * 0.171, y, 0.189, 0.045, 0.05, 0.147, trim)
    }
    k.box(0.199 * W, 5.904, 0.167, 0.098, 2.718, 0.206, '#b9b4ab')
    k.box(0.981 * W, 5.805, 0.15, 0.103, 2.72, 0.212, iron)
  })
  local(k, jack, (W) => {
    for (const u of [0.117, 0.31, 0.5, 0.697, 0.882])
      for (const y of [4.922, 9.131, 13.568]) k.box(u * W, y, 0.14, 1.273, 0.112, 0.294, coping)
    k.box(W * 0.5, 4.473, 0.392, 2.232, 0.138, 0.881, limestone)
    k.box(W * 0.5, 5.385, 0.832, 2.278, 0.077, 0.055, iron)
    for (let j = 0; j < 14; j++) k.box(W * 0.5 - 1.059 + j * 0.162, 4.929, 0.832, 0.035, 0.904, 0.034, iron)
    for (let i = 0; i < 3; i++) {
      const x = (0.182 + i * 0.319) * W
      k.box(x, 3.099, 0.661, 3.403, 0.107, 1.204, '#2a2929', 0.411)
      k.sign(x, 2.841, 1.224, 3.247, 0.291, 'Jack Wills', '#282628', '#f0e4d2')
    }
  })
  local(k, marks, (W) => {
    for (const u of [0.004, 0.183, 0.36, 0.541, 0.69, 0.839, 0.984])
      k.box(u * W, 2.012, 0.192, 0.124, 4.023, 0.158, iron)
    k.box(W * 0.346, 4.063, 0.174, W * 0.686, 0.132, 0.356, iron)
    for (const u of [0.089, 0.121, 0.207, 0.262, 0.294]) k.box(W * u, 2.054, 0.169, 0.081, 4.043, 0.139, iron)
    k.box(W * 0.688, 8.971, 0.107, 0.207, 6.06, 0.235, limestone)
    k.box(W * 0.348, 5.864, 0.149, W * 0.691, 0.104, 0.493, iron)
  })
}
function Projection({ id, exposure, build }: (typeof images)[number]) {
  // Use the same texture that the detail scheduler observes and upgrades.
  const map = usePhoto('/sidney-south/' + id + '.jpg')
  const ref = usePrepareShader()
  const geometry = useMemo(build, [build])
  const material = useMemo(() => {
    const m = new T.MeshStandardMaterial({ map, color: new T.Color().setScalar(exposure), roughness: 0.82 })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.nightGlow = nightGlow
      shader.vertexShader =
        'attribute float localY; varying float elevation;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nelevation=localY;')
      shader.fragmentShader =
        'varying float elevation; uniform float nightGlow;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      float glass=smoothstep(.03,.18,diffuseColor.b-diffuseColor.r);
      float display=smoothstep(.22,.8,elevation)*(1.-smoothstep(2.84,3.47,elevation));
      totalEmissiveRadiance+=.17*display*diffuseColor.rgb+nightGlow*(glass*vec3(.21,.105,.034)+display*(diffuseColor.rgb+.029)*vec3(.623,.376,.211));
    `
        )
    }
    return m
  }, [map, exposure])
  useEffect(
    () => () => {
      material.map?.dispose()
      material.dispose()
      geometry.dispose()
    },
    [geometry, material]
  )
  if (!map.image) return null
  return <mesh ref={ref} geometry={geometry} material={material} receiveShadow />
}
function Shopfront({ site, children }: { site: string; children: ReactNode }) {
  const ref = usePrepareShader<T.Group>()
  return (
    <group ref={ref} position-y={buildingLevel(site)}>
      {children}
    </group>
  )
}

const shopfronts = [
  {
    at: bootsFront[0],
    view: (
      <Shopfront key="wasabi" site="w1211951052">
        <WasabiCorner />
      </Shopfront>
    ),
  },
  {
    at: point(bootsFront, 0.5),
    view: (
      <Shopfront key="boots" site="w229676051">
        <SidneyBoots />
      </Shopfront>
    ),
  },
  {
    at: bootsFront[1],
    view: (
      <Shopfront key="trinity" site="w1211951045">
        <TrinityChambers />
      </Shopfront>
    ),
  },
  {
    at: taylor[1],
    view: (
      <Shopfront key="market" site="w1099846442">
        <MarketPassage start={point(taylor, 0.294)} corner={taylor[1]} />
      </Shopfront>
    ),
  },
]

type Point = { x: number; z: number }
type Landing = { target?: Point }

function closest(visible: typeof shopfronts, { x, z }: Point) {
  const distance = ({ at }: (typeof shopfronts)[number]) => Math.hypot(at[0] - x, at[1] - z)
  const next = shopfronts.filter((shop) => !visible.includes(shop)).sort((a, b) => distance(a) - distance(b))[0]
  return { next, distance: distance(next) }
}

// These interiors build large canvas atlases and custom materials. Start
// with the destination, then build one per frame. Leaving cancels the rest.
function Shopfronts({ target }: Landing) {
  const camera = useThree((s) => s.camera)
  const [visible, show] = useState(() => {
    if (!progressiveTextures) return shopfronts
    const { next, distance } = closest([], camera.position)
    return distance < 30 ? [next] : []
  })
  const waited = useRef(0)
  useFrame(({ gl, camera }, delta) => {
    if (visible.length === shopfronts.length || gl.getContext().isContextLost()) return
    // During a lift this entire layer is still hidden. Use the intended
    // street to stagger its interiors before the first visible frame.
    const { next, distance } = closest(visible, target ?? camera.position)
    waited.current += delta
    if (waited.current < sidneyDisplayDelay(distance, delta, camera.zoom, gl.xr.isPresenting)) return
    waited.current = 0
    show([...visible, next])
  })
  return <>{visible.map((shop) => shop.view)}</>
}

export function SouthernSidney({ target }: Landing) {
  useLayoutEffect(sidneyPhotos.mount, [])
  return (
    <>
      <Model paint={fosters} />
      <Model paint={church} />
      <Model paint={shops} />
      <Shopfronts target={target} />
      {images.map((props) => (
        <Suspense key={props.id} fallback={null}>
          <Projection {...props} />
        </Suspense>
      ))}
    </>
  )
}
