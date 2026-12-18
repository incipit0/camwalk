import { useEffect, useMemo } from 'react'
import * as T from 'three'
import type { Vec2 } from '../geo'
import { display } from './Stalls'
import { length, yawOf } from './streetPlan'
import { Model } from './Model'
import type { Kit } from './kit'
import { nightGlow, photo, texture } from './materials'

// Coordinates run left to right when viewed from the square. The charts
// follow the actual changes of plane at each return of the Guildhall.
type Wall = [left: Vec2, right: Vec2]
type Crop = [
  tlX: number,
  tlY: number,
  trX: number,
  trY: number,
  brX: number,
  brY: number,
  blX: number,
  blY: number,
]
const wings: Wall[] = [
  [
    [140.01, -112.34],
    [134.99, -111.82],
  ],
  [
    [134.85, -113.46],
    [101.63, -110.16],
  ],
  [
    [101.71, -108.97],
    [96.27, -108.31],
  ],
]
const shops: Wall[] = [
  [
    [139.07, -142.49],
    [140.04, -135.09],
  ],
  [
    [140.04, -135.09],
    [140.35, -125.36],
  ],
  [
    [129.56, -197.33],
    [129.06, -189.07],
  ],
]

// A homography per measured quadrilateral straightens the vanishing
// lines. Sampling it on a grid keeps the brick courses straight even when
// the photographed façade was almost edge-on. One draw per source.
export class Panels {
  positions: number[] = []
  uv: number[] = []
  faces: number[] = []
  constructor(
    private width: number,
    private height: number
  ) {}
  // A pitched elevation needs a triangular piece above the eaves. Keep
  // it in the same texture batch as the vertical wall below.
  gable([a, b]: Wall, eaves: number, peak: number, crop: [Vec2, Vec2, Vec2], depth = 0.052) {
    const w = length(a, b),
      dx = b[0] - a[0],
      dz = b[1] - a[1]
    const i = this.positions.length / 3
    for (const [index, [x, y]] of crop.entries()) {
      const u = index / 2
      this.positions.push(
        a[0] + u * dx - (dz * depth) / w,
        index === 1 ? peak : eaves,
        a[1] + u * dz + (dx * depth) / w
      )
      this.uv.push(x / this.width, 1 - y / this.height)
    }
    this.faces.push(i, i + 2, i + 1)
  }
  patch([a, b]: Wall, left: number, right: number, base: number, top: number, crop: Crop, depth = 0.052) {
    const [x, y, X, Y, u, v, U, V] = crop
    const dx = X - u,
      dy = Y - v,
      ex = U - u,
      ey = V - v,
      s = x - X + u - U,
      t = y - Y + v - V
    const det = dx * ey - ex * dy
    const g = (s * ey - ex * t) / det,
      h = (dx * t - s * dy) / det
    const w = length(a, b),
      nx = (b[0] - a[0]) / w,
      nz = (b[1] - a[1]) / w
    const cols = Math.ceil((right - left) * w * 2),
      rows = Math.ceil((top - base) * 2)
    for (let j = 0; j <= rows; j++) {
      const q = j / rows
      for (let i = 0; i <= cols; i++) {
        const p = i / cols,
          k = 1 + p * g + q * h
        const Xp = (x + (X - x + g * X) * p + (U - x + h * U) * q) / k
        const Yp = (y + (Y - y + g * Y) * p + (V - y + h * V) * q) / k
        const d = (left + p * (right - left)) * w
        const n = this.positions.length / 3
        this.positions.push(a[0] + nx * d - nz * depth, top - q * (top - base), a[1] + nz * d + nx * depth)
        this.uv.push(Xp / this.width, 1 - Yp / this.height)
        if (i && j) this.faces.push(n - cols - 2, n - 1, n, n - cols - 2, n, n - cols - 1)
      }
    }
  }
  geometry() {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geom.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geom.setIndex(this.faces)
    geom.computeVertexNormals()
    return geom
  }
}

function guildhall() {
  const p = new Panels(1320, 913)
  // Bare portions of the right-hand bay replace the awning and people
  // obscuring the limestone base and the east return in the original.
  const outer: Crop = [759, 156, 913, 88, 958, 657, 774, 663]
  p.patch(wings[0], 0, 1, 4.08, 18.53, outer)
  p.patch(wings[2], 0, 1, 4.08, 18.53, outer)
  const main = wings[1]
  // The parapet is stepped on the left, so measure the top using
  // separate cornice and clock strips rather than stretching the windows.
  const cuts = [
    [162, 446, 160, 646],
    [224, 421, 225, 667],
    [275, 402, 275, 664],
    [338, 379, 337, 662],
    [410, 351, 410, 662],
    [487, 322, 487, 660],
    [576, 287, 577, 658],
    [740, 225, 740, 655],
  ]
  const cap = [
    [175, 405],
    [225, 385],
    [275, 334],
    [338, 307],
    [410, 275],
    [487, 241],
    [576, 204],
    [720, 137],
  ]
  for (let i = 0; i < 7; i++) {
    const [x, y, a, b] = cuts[i],
      [X, Y, A, B] = cuts[i + 1]
    p.patch(main, i / 7, (i + 1) / 7, 4.1, 16.34, [x, y, X, Y, A, B, a, b])
    const [s, t] = cap[i],
      [S, T] = cap[i + 1]
    p.patch(main, i / 7, (i + 1) / 7, 16.34, 19.1, [s, t, S, T, X, Y, x, y])
  }
  for (let side = 0; side < 3; side++) {
    const line = wings[side],
      bays = side === 1 ? 7 : 1
    for (let i = 0; i < bays; i++) {
      if (bays === 7 && i === 3) continue
      const l = i / bays,
        r = (i + 1) / bays
      p.patch(line, l, r, 2.71, 4.11, [777, 664, 950, 662, 950, 709, 776, 710])
      p.patch(line, l, r, 0.25, 2.71, [873, 672, 951, 671, 951, 709, 873, 710])
      p.patch(
        line,
        (i + 0.205) / bays,
        (i + 0.55) / bays,
        1.19,
        3.45,
        [811, 692, 866, 692, 866, 770, 810, 770],
        0.069
      )
    }
  }
  return p.geometry()
}

function marketHill() {
  const p = new Panels(840, 1120)
  const [left, right] = shops
  p.patch(left, 0, 1, 3.58, 12, [38, 20, 450, 176, 457, 622, 2, 581])
  p.patch(left, 0, 1, 2.23, 3.58, [2, 581, 457, 622, 459, 710, 1, 706])
  p.patch(left, 0, 0.39, 0.05, 2.23, [4, 706, 174, 706, 164, 944, 1, 961])
  p.patch(left, 0.39, 0.69, 0.05, 2.23, [174, 706, 311, 707, 300, 916, 164, 944])
  p.patch(left, 0.69, 1, 0.05, 2.23, [7, 706, 169, 706, 160, 944, 1, 961])
  // Follow the oriels and their recessed central panel separately.
  p.patch(right, 0, 0.4, 3.58, 12, [450, 184, 606, 229, 636, 621, 457, 614], 0.22)
  p.patch(right, 0.4, 0.67, 3.58, 12, [606, 229, 709, 266, 741, 633, 636, 621])
  p.patch(right, 0.67, 1, 3.58, 12, [709, 266, 822, 305, 839, 644, 741, 633], 0.22)
  p.patch(right, 0, 0.3, 2.55, 3.58, [457, 614, 589, 623, 592, 694, 459, 706], 0.24)
  p.patch(right, 0.3, 1, 2.55, 3.58, [589, 623, 743, 635, 750, 692, 593, 694], 0.24)
  p.patch(right, 0, 0.3, 0.08, 2.55, [463, 704, 531, 704, 531, 780, 466, 781])
  p.patch(right, 0.3, 0.69, 0.08, 2.55, [591, 694, 731, 697, 744, 866, 631, 872])
  p.patch(right, 0.69, 1, 0.08, 2.55, [183, 705, 312, 706, 302, 920, 165, 942])
  return p.geometry()
}

function marketHouse() {
  const p = new Panels(840, 1120),
    line = shops[2]
  p.patch(line, 0, 1, 4.18, 13.28, [200, 97, 641, 41, 682, 630, 155, 640])
  p.patch(line, 0, 1, 3.33, 4.18, [155, 640, 682, 630, 688, 700, 145, 701])
  p.patch(line, 0, 1, 1.98, 3.33, [145, 701, 688, 700, 697, 795, 133, 795])
  // Avoid painting pedestrians on the doors.
  p.patch(line, 0, 0.275, 0.04, 1.98, [137, 795, 292, 795, 284, 880, 130, 880])
  p.patch(line, 0.275, 0.49, 0.04, 1.98, [573, 795, 692, 795, 702, 951, 571, 948])
  p.patch(line, 0.49, 0.745, 0.04, 1.98, [421, 795, 565, 795, 563, 885, 423, 885])
  p.patch(line, 0.745, 1, 0.04, 1.98, [554, 795, 694, 795, 704, 951, 560, 950])
  return p.geometry()
}

// Bring forward the main surfaces that materially affect parallax at
// street level, particularly the projecting porch and iron balcony.
// The corner has two distinct façades. Coordinates refer to 576 × 768
// and 960 × 768 reference frames respectively, before projection.
const trinity: Wall = [
  [34.4, -177.24],
  [34.79, -173.18],
]
const marketReturn: Wall = [trinity[1], [49.66, -174.43]]
function trinityWindows() {
  const p = new Panels(576, 768)
  p.patch(trinity, 0, 1, 3.08, 9.59, [148, 84, 433, 78, 464, 495, 124, 501], 0.134)
  return p.geometry()
}
function pressShop() {
  const p = new Panels(960, 768)
  p.patch(trinity, 0, 1, 0, 3.085, [239, 558, 399, 527, 397, 749, 247, 715], 0.134)
  p.patch(marketReturn, 0, 1, 3.08, 9.59, [401, 55, 766, 370, 772, 584, 399, 527])
  p.patch(marketReturn, 0, 1, 0, 3.085, [399, 527, 772, 584, 763, 689, 397, 749])
  // Continue along St Mary's Street to the adjoining shop.
  const next: Wall = [marketReturn[1], [60.07, -175.3]]
  p.patch(next, 0, 1, 3.1, 10.59, [773, 373, 850, 422, 857, 582, 777, 574])
  // Omit the part of the display obscured by a passer-by.
  p.patch(next, 0, 1, 0, 3.11, [802, 580, 857, 585, 859, 665, 811, 676])
  return p.geometry()
}
function detail(k: Kit) {
  for (const [a, b] of [trinity, marketReturn]) {
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (const y of [3.076, 8.859, 9.561])
        k.box(w / 2, y, 0.139, w + 0.124, 0.097, 0.244, y === 3.076 ? '#f6f0e6' : '#76665a')
      const bays = w > 6 ? 7 : 2
      for (let i = 0; i < bays; i++) {
        const x = (w * (0.5 + i)) / bays
        k.box(x, 6.557, 0.143, 1.04, 0.061, 0.178, '#f3ebdb')
        k.box(x, 3.207, 0.154, 1.02, 0.131, 0.227, '#333130')
        for (let j = 0; j < 7; j++) {
          k.ball(x + j * 0.126 - 0.38, 3.343, 0.214, 0.126, 0.151, 0.12, j % 2 ? '#233922' : '#354426')
          k.ball(x + j * 0.126 - 0.37, 3.418, 0.329, 0.042, 0.039, 0.036, j % 2 ? '#fffad1' : '#b74a43')
        }
      }
      if (w > 6) {
        for (let j = 1; j < 7; j++) k.box((w * j) / 7, 1.18, 0.076, 0.103, 2.379, 0.14, '#eee7de')
        k.sign(0.869, 3.485, 0.146, 1.382, 0.289, 'ST MARY’S STREET', '#eee9dc', '#372c26')
      } else {
        k.cyl(0.226, 4.621, 0.347, 0.103, 0.103, 1.498, '!#fff5e1', 14)
        for (const y of [3.85, 5.391]) k.box(0.226, y, 0.215, 0.243, 0.123, 0.507, 'metal:#53462f')
      }
    })
  }
  const limestone = 'stone:#cfbfa9',
    iron = 'metal:#283435'
  for (const [i, line] of wings.entries()) {
    const [a, b] = line,
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const front = i === 1,
        top = front ? 19.1 : 18.53,
        n = front ? 7 : 1
      k.box(w / 2, (17.58 + top) / 2, -0.35, w, top - 17.58, 0.7, 'brick:#988b80')
      k.box(w / 2, top, 0.025, w + 0.08, 0.106, 0.28, 'metal:#685f56')
      k.box(w / 2, front ? 16.31 : 16.19, 0.068, w, 0.105, 0.264, 'stone:#bcae9c')
      k.box(w / 2, 4.12, 0.079, w, 0.18, 0.324, limestone)
      k.box(w / 2, 0.14, 0.076, w, 0.28, 0.18, 'stone:#8b7b69')
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.38) * w) / n
        if (front && j === 3) continue
        k.box(u, 1.167, 0.117, (w / n) * 0.399, 0.102, 0.213, 'stone:#b4a283')
        for (const s of [-1, 1]) {
          k.box(u + ((s * w) / n) * 0.173, 2.32, 0.095, 0.074, 2.23, 0.123, 'stone:#a28b72')
        }
      }
      if (!front) return
      for (const u of [0, w]) {
        k.box(u, 9.23, -0.77, 0.104, 18.46, 1.649, 'stone:#86766a')
        k.box(u, 1.93, -0.77, 0.137, 3.86, 1.69, limestone)
      }
      const mid = w / 2
      k.box(mid, 2.042, 0.8, 6.06, 4.084, 1.668, limestone)
      k.box(mid, 1.611, 1.634, 2.817, 3.22, 0.05, '#221e1d')
      for (const s of [-1, 1]) {
        k.box(mid + s * 1.53, 1.68, 1.707, 0.344, 3.32, 0.27, limestone)
        k.box(mid + s * 0.636, 1.596, 1.68, 1.204, 3.064, 0.083, '#46302a')
        for (const y of [0.74, 2.27])
          k.box(mid + s * 0.636, y, 1.728, 1.011, 1.195, 0.05, y === 0.74 ? '#342220' : 'glass:#454546')
        k.box(mid + s * 0.132, 1.517, 1.806, 0.046, 0.42, 0.073, 'metal:#dbb981')
      }
      k.box(mid, 3.251, 1.711, 3.6, 0.202, 0.301, limestone)
      k.sign(mid, 3.63, 1.675, 2.55, 0.337, 'THE GUILDHALL', '#cebf9e', '#342d25')
      k.box(mid, 4.117, 1.05, 7.66, 0.194, 2.167, limestone)
      for (const y of [4.238, 5.086]) k.box(mid, y, 2.1, 7.61, 0.079, 0.074, iron)
      for (let j = -22; j <= 22; j++) k.box(mid + j * 0.17, 4.65, 2.093, 0.028, 0.855, 0.031, iron)
      for (const s of [-1, 1]) {
        k.box(mid + 9.17 * s, 4.105, 0.438, 10.88, 0.188, 0.924, 'stone:#b7a793')
        k.box(mid + s * 9.17, 5.01, 0.89, 10.88, 0.079, 0.074, iron)
        for (let j = -31; j <= 31; j++) k.box(mid + s * 9.17 + j * 0.17, 4.56, 0.887, 0.022, 0.854, 0.022, iron)
      }
      k.rod(mid, 18.6, -0.277, mid, 24.6, -0.277, 0.043, 'metal:#c7bfb6')
      k.tri([mid, 24.49, -0.277], [mid, 23.37, -0.277], [mid + 2.03, 23.11, -0.42], '#507f9d')
      k.tri([mid, 24.49, -0.277], [mid + 2.03, 23.11, -0.42], [mid + 1.87, 24.2, -0.368], '#507f9d')
    })
  }
  for (const [i, [a, b]] of shops.entries()) {
    const w = length(a, b),
      house = i === 2
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w / 2, house ? 13.22 : 12, 0.076, w, 0.111, 0.37, house ? '#683d2d' : iron)
      k.box(w / 2, house ? 4.169 : 3.569, 0.104, w, 0.11, 0.44, house ? '#39373b' : '#776759')
      if (i === 1)
        for (const u of [0.2, 0.835]) {
          k.box(u * w, 7.79, 0.087, (u === 0.2 ? 0.4 : 0.33) * w, 8.36, 0.22, 'stone:#d0b595')
        }
      if (house)
        for (const u of [0, 0.276, 0.49, 0.742, 1]) k.box(u * w, 1.017, 0.072, 0.127, 2.075, 0.187, '#424347')
      if (i === 0)
        for (const u of [0.01, 0.39, 0.69, 0.988]) k.box(u * w, 1.107, 0.09, 0.091, 2.253, 0.14, '#ddd4c1')
    })
  }
}

// Market Hill shops. Retain the OSM returns at every house boundary. The
// southern half of no. 5 and both halves of Popeyes share the same source.
const east: Wall[] = [
  [
    [136, -161.08],
    [137.22, -155.25],
  ],
  [
    [137.22, -155.25],
    [138.28, -147.82],
  ],
  [
    [138.28, -147.82],
    [139.07, -142.49],
  ],
]
const department: Wall[] = [
  [
    [131.56, -189.75],
    [134.8, -175.73],
  ],
  [
    [134.8, -175.73],
    [136.06, -166.98],
  ],
  [
    [136.06, -166.98],
    [137.2, -161.3],
  ],
]
const bend: Wall[] = [
  [
    [64.49, -175.81],
    [79.11, -179.47],
  ],
  [
    [79.11, -179.47],
    [92.38, -184.97],
  ],
  [
    [92.38, -184.97],
    [97.79, -187.95],
  ],
  [
    [97.79, -187.95],
    [100.98, -189.63],
  ],
  [
    [100.98, -189.63],
    [103.45, -191.2],
  ],
]
const pizza: Wall = [
  [109.42, -196.88],
  [114.1, -199.25],
]
function wizard() {
  const p = new Panels(640, 480)
  p.patch(east[0], 0, 1, 2.32, 3.05, [25, 174, 310, 191, 306, 246, 21, 237], 0.246)
  p.patch(east[0], 0, 0.68, 0.24, 2.32, [36, 237, 215, 242, 213, 337, 30, 351], 0.15)
  p.patch(east[0], 0.68, 1, 0.24, 2.32, [41, 237, 125, 238, 120, 344, 39, 350], 0.144)
  p.patch(east[1], 0, 1, 2.03, 7.86, [285, 27, 506, 83, 513, 254, 290, 254])
  p.patch(east[2], 0, 1, 2.03, 9.59, [455, 4, 589, 34, 609, 255, 516, 255])
  p.patch(east[2], 0, 0.7, 2.31, 3.02, [520, 230, 572, 231, 572, 248, 520, 248], 0.153)
  // Omit the pedestrians, delivery riders and vehicles from the lower glass.
  for (const w of east.slice(1)) {
    p.patch(w, 0, 0.264, 0.17, 2.03, [310, 258, 344, 258, 344, 326, 310, 328], 0.076)
    p.patch(w, 0.264, 0.685, 0.17, 2.03, [373, 257, 419, 258, 417, 299, 374, 300], 0.076)
    p.patch(w, 0.685, 1, 0.17, 2.03, [457, 258, 492, 258, 496, 307, 459, 309], 0.076)
  }
  return p.geometry()
}
function shell() {
  const p = new Panels(529, 640)
  // Earlier photo of the same house supplies missing upper sash windows.
  p.patch(east[0], 0, 1, 3.046, 10.06, [102, 88, 342, 136, 369, 408, 77, 404])
  return p.geometry()
}
function marks() {
  const p = new Panels(640, 426)
  const [a, b, c] = department
  for (let i = 0; i < 3; i++) p.patch(a, i / 3, (i + 1) / 3, 3.78, 13.2, [16, 0, 231, 0, 231, 162, 16, 165])
  p.patch(b, 0, 1, 3.78, 13.2, [245, 6, 396, 16, 395, 158, 245, 155])
  p.patch(c, 0, 1, 3.78, 13.2, [396, 8, 445, 9, 443, 154, 396, 154])
  p.patch(c, 0.5, 1, 3.78, 13.2, [445, 9, 396, 8, 396, 154, 443, 154])
  return p.geometry()
}
function arc() {
  const p = new Panels(640, 458)
  for (const [i, line] of bend.entries()) {
    if (i === 4) continue
    const n = i < 2 ? 4 : i === 2 ? 2 : 1
    for (let j = 0; j < n; j++) {
      const crop: Crop = j % 2 ? [365, 91, 412, 94, 412, 226, 365, 227] : [413, 94, 464, 99, 464, 228, 413, 227]
      p.patch(line, j / n, (j + 1) / n, 3.77, 15.64, crop)
    }
  }
  return p.geometry()
}
function crescent() {
  const p = new Panels(640, 640)
  p.patch(bend[4], 0, 1, 3.77, 16.99, [276, 91, 348, 91, 347, 324, 275, 320])
  p.patch(pizza, 0, 1, 3.22, 12.85, [454, 172, 541, 174, 541, 349, 454, 347])
  p.patch(pizza, 0, 1, 2.37, 3.22, [460, 348, 541, 350, 541, 371, 464, 370], 0.22)
  return p.geometry()
}
function upperStore() {
  const p = new Panels(640, 426)
  p.patch(pizza, 0, 0.449, 3.22, 12.8, [328, 39, 354, 41, 355, 170, 323, 170], 0.076)
  return p.geometry()
}

// The counters at 17–18 Market Hill are shallow illuminated watch cases.
function watchCase(k: Kit, x: number, w: number) {
  const brass = 'metal:#b19464'
  k.box(x, 1.26, 0.123, w, 2.37, 0.09, '#253632')
  k.box(x, 1.39, 0.174, w * 0.84, 1.33, 0.046, '#bbc3b2')
  for (const side of [-1, 1]) k.box(x + side * w * 0.42, 1.396, 0.199, 0.036, 1.32, 0.073, brass)
  for (const y of [0.746, 1.215, 1.67, 2.086]) {
    k.box(x, y, 0.23, w * 0.856, 0.046, 0.163, brass)
    k.box(x, y - 0.027, 0.232, w * 0.789, 0.013, 0.141, '!#fff3db')
  }
  for (let j = 0; j < 15; j++) {
    const u = x + ((j % 5) - 2) * w * 0.151,
      y = 0.77 + Math.floor(j / 5) * 0.464
    k.box(u, y + 0.067, 0.241, w * 0.102, 0.134, 0.107, '#45453c')
    k.box(u, y + 0.232, 0.246, 0.073, 0.203, 0.048, j % 3 ? '#322e21' : brass)
    k.cyl(u, y + 0.229, 0.272, 0.076, 0.076, 0.027, brass, 10, Math.PI * 0.5)
    k.cyl(u, y + 0.229, 0.292, 0.062, 0.062, 0.014, j % 2 ? '#eee2c6' : '#293136', 10, Math.PI * 0.5)
  }
}

function shopDetails(k: Kit) {
  const iron = 'metal:#282934',
    limestone = 'stone:#ebe0c8'
  for (const [i, [a, b]] of east.entries()) {
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const cap = i === 0 ? 10.06 : i === 1 ? 7.85 : 9.59
      k.box(w * 0.5, cap, 0.068, w + 0.09, 0.137, 0.36, limestone)
      k.box(w * 0.5, 3.09, 0.12, w + 0.1, 0.093, 0.37, iron)
      k.box(w * 0.5, 0.111, 0.092, w, 0.222, 0.2, iron)
      if (i === 0) {
        k.box(w * 0.5, 3.141, 0.213, w + 0.04, 0.154, 0.581, 'metal:#967345')
        k.box(w * 0.5, 4.04, 0.494, w, 0.057, 0.048, iron)
        for (let j = 0; j < 41; j++) k.box((w * (j + 0.5)) / 41, 3.612, 0.494, 0.017, 0.85, 0.018, iron)
        for (const j of [0.027, 0.974, 0.66]) k.box(j * w, 1.18, 0.189, 0.093, 2.276, 0.106, 'metal:#b69c55')
        for (const [x, y] of [
          [0.172, 5.21],
          [0.504, 5.21],
          [0.824, 5.21],
          [0.182, 8.71],
          [0.828, 8.71],
        ])
          k.box(x * w, y - 0.932, 0.114, w * 0.217, 0.076, 0.14, limestone)
      } else {
        for (const j of [0.03, 0.257, 0.687, 0.973]) k.box(w * j, 1.119, 0.091, 0.113, 2.23, 0.161, iron)
      }
    })
  }
  for (const [i, [a, b]] of [...department, ...bend, pizza].entries()) {
    const w = length(a, b),
      high = i < 3 ? 13.17 : i === 7 ? 16.91 : i === 8 ? 12.79 : 15.64
    const store = i < 3,
      arc = i >= 3 && i < 8,
      trim = store ? 3.74 : arc ? 3.75 : i === 8 ? 2.39 : 2.2
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w * 0.5, high, 0.118, w + 0.084, 0.129, 0.347, limestone)
      if (i === 7) k.box(w * 0.5, 16.21, -0.235, w * 1.005, 1.429, 0.55, 'brick:#d6ad66')
      if (arc && i !== 7)
        for (const h of [6.59, 9.61, 12.64]) k.box(w * 0.5, h, 0.076, w + 0.06, 0.072, 0.192, limestone)
      if (i === 0) for (const j of [0, 1, 2, 3]) k.box((j * w) / 3, 8.43, 0.077, 0.215, 9.22, 0.142, limestone)
      k.box(w * 0.5, trim, 0.109, w + 0.077, 0.105, 0.379, limestone)
      const n = Math.max(1, Math.round(w / 3.34))
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) * w) / n
        if (i === 4 && j !== 1) watchCase(k, x, w / n - 0.13)
        k.box(x, 1.22, 0.044, w / n, 2.43, 0.12, 'cafeWindow:#c6bfab')
        k.box((j * w) / n, 1.22, 0.121, 0.119, 2.435, 0.08, iron)
        k.box(x, 0.124, 0.1, w / n, 0.244, 0.2, 'stone:#776354')
        k.box(x, 2.331, 0.092, w / n, 0.078, 0.125, iron)
      }
      if (i === 8) {
        k.box(w * 0.5, 2.813, 0.23, w, 0.778, 0.047, '#302c28')
        k.sign(w * 0.5, 2.815, 0.262, 4.24, 0.57, 'FRANCO MANCA', '#302c28', '#f4efde')
      }
      if (store || arc) {
        k.box(w * 0.5, 2.98, 0.124, w, 1.048, 0.209, store ? '#212623' : i === 3 ? '#5b382d' : '#1e2c30')
        const label = ['M&S', 'M&S', '', 'GAIL’S', 'MAPPIN & WEBB', 'Barbour', '', ''][i]
        if (label)
          k.sign(
            w * 0.5,
            2.968,
            0.246,
            Math.min(w * 0.94, label.length * 0.6),
            0.792,
            label,
            i === 3 ? '#5b382d' : '#212623',
            '#f3efdc'
          )
      }
    })
  }
}

// Samples from actual traders' goods. Counters are inset from the
// measured awnings. No customer, seller or vehicle is baked into them.
function breadDisplay() {
  const p = new Panels(640, 360)
  for (const n of [6, 33, 72, 88]) {
    p.patch(display(n, 0.143), 0.033, 0.967, 0.897, 1.269, [41, 99, 530, 28, 544, 168, 36, 312])
    p.patch(display(n, 0.151), 0.08, 0.91, 0.542, 0.89, [299, 278, 625, 167, 628, 205, 307, 316])
  }
  return p.geometry()
}
function floristDisplay() {
  const p = new Panels(640, 422)
  for (const n of [7, 12, 80, 102, 103, 104]) {
    p.patch(display(n, 0.85), 0.031, 0.963, 0.89, 1.776, [462, 246, 608, 249, 607, 336, 464, 335])
    p.patch(display(n, 0.12), 0.032, 0.963, 0.095, 0.885, [243, 251, 383, 253, 378, 338, 243, 336])
  }
  return p.geometry()
}
function fabrics() {
  const p = new Panels(640, 426)
  for (const n of [14, 19, 46, 94]) {
    p.patch(display(n, 0.439), 0.037, 0.965, 0.906, 2.194, [58, 183, 141, 189, 143, 253, 63, 262])
    p.patch(display(n, 0.145), 0.071, 0.89, 0.14, 0.896, [185, 279, 244, 266, 236, 291, 187, 317])
  }
  return p.geometry()
}
function seafood() {
  const p = new Panels(640, 589)
  for (const n of [10, 98]) {
    p.patch(display(n, 0.145), 0.034, 0.954, 0.843, 1.212, [95, 333, 392, 311, 397, 377, 103, 474])
    p.patch(display(n, 0.225), 0.052, 0.949, 0.168, 0.839, [131, 507, 472, 374, 470, 403, 134, 554])
  }
  return p.geometry()
}
function dimSum() {
  const p = new Panels(640, 426)
  for (const n of [31, 55]) {
    p.patch(display(n, 0.9), 0.038, 0.95, 0.9, 2.207, [294, 169, 351, 169, 355, 242, 297, 242])
    p.patch(display(n, 0.124), 0.248, 0.727, 1.756, 2.147, [286, 120, 328, 119, 329, 155, 286, 157])
    p.patch(display(n, 0.154), 0.039, 0.95, 0.404, 0.831, [233, 243, 310, 245, 311, 292, 234, 297])
  }
  return p.geometry()
}
function sweets() {
  const p = new Panels(640, 512)
  p.patch(display(111, 0.22), 0.043, 0.96, 0.065, 0.892, [275, 380, 458, 378, 455, 415, 277, 419])
  for (const n of [70, 111]) {
    p.patch(display(n, 0.158), 0.035, 0.96, 0.88, 1.162, [76, 377, 256, 367, 256, 388, 81, 400])
    p.patch(display(n, 0.328), 0.035, 0.96, 1.151, 1.424, [76, 377, 256, 367, 256, 388, 81, 400])
    p.patch(display(n, 0.718), 0.035, 0.96, 1.52, 1.861, [76, 377, 256, 367, 256, 388, 81, 400])
  }
  return p.geometry()
}

// Fill obscured display windows with the Sidney Street M&S and the north
// side of Market Hill, keeping the head of the window below the fascia.
function sales() {
  const p = new Panels(960, 640)
  for (const wall of department) {
    const n = Math.round(length(...wall) / 5.12)
    for (let j = 0; j < n; j++)
      p.patch(wall, j / n, (j + 1) / n, 0.22, 2.39, [604, 303, 848, 286, 850, 393, 601, 353], 0.127)
  }
  return p.geometry()
}
function tailoring() {
  const p = new Panels(640, 480)
  p.patch(bend[1], 0.25, 0.5, 0.22, 2.39, [149, 166, 210, 166, 210, 313, 145, 312], 0.127)
  for (const w of bend.slice(2)) {
    const n = Math.max(1, Math.round(length(...w) / 5.53))
    for (let j = 0; j < n; j++)
      p.patch(w, j / n, (j + 1) / n, 0.22, 2.39, [74, 168, 353, 162, 357, 298, 72, 295], 0.127)
  }
  return p.geometry()
}

const sources = [
  { url: '/sidney-south/1020.jpg', surface: sales, exposure: 1.27 },
  { url: '/market-hill/20.jpg', surface: tailoring, exposure: 1.07 },
  { url: '/market-hill/185.jpg', surface: breadDisplay, exposure: 1.12 },
  { url: '/market-hill/62.jpg', surface: floristDisplay, exposure: 1.91 },
  { url: '/market-hill/43.jpg', surface: fabrics, exposure: 1.57 },
  { url: '/market-hill/119.jpg', surface: dimSum, exposure: 1.31 },
  { url: '/market-hill/124.jpg', surface: seafood, exposure: 0.97 },
  { url: '/market-hill/146.jpg', surface: sweets, exposure: 1.53 },
  { url: '/market-hill/145.jpg', surface: wizard, exposure: 1.13 },
  { url: '/market-hill/190.jpg', surface: shell, exposure: 1.03 },
  { url: '/market-hill/53.jpg', surface: marks, exposure: 0.88 },
  { url: '/market-hill/199.jpg', surface: arc, exposure: 0.873 },
  { url: '/market-hill/82.jpg', surface: crescent, exposure: 0.83 },
  { url: '/market-hill/42.jpg', surface: upperStore, exposure: 0.91 },
  { url: '/market-photo/guildhall.webp', surface: guildhall, exposure: 1.38 },
  { url: '/market-photo/1-3.webp', surface: marketHill, exposure: 0.78 },
  { url: '/market-photo/12.webp', surface: marketHouse, exposure: 0.83 },
  { url: '/senate/trinity.jpg', surface: trinityWindows, exposure: 1.36 },
  { url: '/senate/shop.jpg', surface: pressShop, exposure: 0.94 },
]
function Elevation({ url, surface, exposure }: (typeof sources)[number]) {
  const map = photo(url, 'opening')
  const geom = useMemo(surface, [surface])
  const mat = useMemo(() => {
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const m = new T.MeshStandardMaterial({ map, roughness: 0.87, color: new T.Color().setScalar(exposure) })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.masonry = { value: texture('stone') }
      shader.uniforms.nightGlow = nightGlow
      shader.vertexShader =
        'varying vec3 location3;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocation3=position;')
      shader.fragmentShader =
        'varying vec3 location3; uniform sampler2D masonry; uniform float nightGlow;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
        #include <emissivemap_fragment>
        diffuseColor.rgb *= .88+.27*texture2D(masonry,vec2(location3.x+location3.z,location3.y)*.52).g;
        float blueWindow=smoothstep(.006,.046,diffuseColor.b-diffuseColor.r);
        totalEmissiveRadiance+=nightGlow*blueWindow*vec3(.27,.122,.041);
      `
        )
    }
    return m
  }, [map, exposure])
  useEffect(
    () => () => {
      geom.dispose()
      mat.dispose()
    },
    [geom, mat]
  )
  return <mesh geometry={geom} material={mat} receiveShadow />
}
export function MarketPhoto() {
  return (
    <>
      <Model paint={detail} />
      <Model paint={shopDetails} />
      {sources.map((s) => (
        <Elevation key={s.url} {...s} />
      ))}
    </>
  )
}
