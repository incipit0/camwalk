import type { Vec2 } from '../geo'
import { surveyHeight } from '../geo/heights'
import { buildingLevel } from './foundations'
import type { Kit } from './kit'
import { Panels } from './MarketPhoto'
import { length, yawOf } from './streetPlan'

// 35–37 Trinity Street is one surveyed shell, with three tenancies running
// south to north. The narrower intervening doorway belongs to No 36.
// Two views from 23 May 2026 show complementary halves of the shopfront.
// See public/trinity/credits.html for Tilman2007's original photographs.
const a: Vec2 = [42.92, -259.35],
  b: Vec2 = [46.88, -275.33]
const edge: [Vec2, Vec2] = [a, b]
const w = length(a, b),
  top = surveyHeight('w1288738592')!.eaves
const h = 4.14,
  split = 0.413,
  next = 0.703
const slate = '#3b424b',
  black = 'metal:#222021',
  wine = '#482b27',
  stone = 'portland:#d9bf96'
const panes = [0.071, 0.207, 0.354, 0.504, 0.64, 0.789, 0.927]

function rohan() {
  const p = new Panels(960, 1440)
  // Three upper bays up to the rainwater pipe. Avoid the bunting.
  p.patch(edge, 0, split, h, top, [143, 530, 490, 246, 505, 870, 136, 969], 0.094)
  // The figures cross the left-hand pilaster. Extend the unobstructed
  // display into that end pane, retaining the original glazing bars.
  p.patch(edge, 0, 0.28, 2.56, 3.39, [151, 1059, 389, 1019, 393, 1072, 156, 1105], 0.195)
  p.patch(edge, 0.108, 0.28, 0.37, 2.56, [222, 1097, 379, 1079, 387, 1296, 221, 1281], 0.166)
  p.patch(edge, 0.012, 0.108, 0.37, 2.56, [150, 1103, 227, 1098, 231, 1170, 149, 1168], 0.166)
  p.patch(edge, 0.28, split, 0.03, h, [388, 923, 539, 885, 585, 1397, 392, 1360], 0.114)
  // Up & Running. The rightmost panes continue to the separate
  // fanlight at 36 which is visible in the other photograph.
  p.patch(edge, split, 0.614, 0.37, 3.4, [555, 984, 957, 924, 959, 1367, 590, 1338], 0.156)
  return p.geometry()
}
function aesop() {
  const p = new Panels(960, 1440)
  p.patch(edge, 0.614, next, 0.024, h, [155, 1025, 242, 1005, 228, 1392, 186, 1390], 0.109)
  // No 35. Door, return, curved glass, straight portion and fascia each
  // have a different depth. Keep the far corner clear of the public footway.
  p.patch(edge, next, 0.812, 0.03, 3.34, [253, 1074, 428, 1050, 430, 1397, 271, 1430], 0.054)
  p.patch(edge, next, 1, 3.34, h, [236, 994, 711, 869, 721, 987, 242, 1073], 0.224)
  p.patch(edge, 0.812, 0.849, 0.4, 3.34, [430, 1040, 469, 1032, 480, 1359, 435, 1351], 0.151)
  p.patch(edge, 0.849, 0.976, 0.4, 3.34, [469, 1031, 673, 991, 711, 1371, 480, 1358], 0.237)
  return p.geometry()
}
function upper() {
  // The older view of the four northern bays is free of pennants.
  const p = new Panels(960, 1283)
  p.patch(edge, split, 1, h, top, [117, 536, 692, 167, 743, 727, 53, 895], 0.094)
  return p.geometry()
}
export const westShops = [
  { file: 'rohan', create: rohan, strength: 0.95 },
  { file: 'aesop', create: aesop, strength: 1.14 },
  { file: '35', create: upper, strength: 1.03 },
]

function column(k: Kit, x: number, tint: string) {
  k.box(x, 1.96, 0.18, 0.206, 3.92, 0.247, tint)
  k.box(x, 1.47, 0.302, 0.12, 2.035, 0.034, tint)
  for (const [y, width, height] of [
    [0.152, 0.295, 0.304],
    [0.332, 0.279, 0.056],
    [2.548, 0.32, 0.077],
    [2.632, 0.26, 0.061],
    [3.794, 0.279, 0.162],
    [3.932, 0.32, 0.096],
  ])
    k.box(x, y, 0.206, width, height, 0.284, tint)
}

export function westShopTrim(k: Kit) {
  k.at(a[0], buildingLevel('w1288738592'), a[1], yawOf(a, b), () => {
    k.box(w / 2, h - 0.018, 0.078, w, 0.14, 0.596, 'slate:#534840', -0.23)
    k.box(w / 2, top - 0.09, 0.089, w, 0.176, 0.414, stone)
    for (const x of [0.018, split * w - 0.05, w - 0.016]) {
      k.cyl(x, (top + h) / 2, 0.19, 0.058, 0.062, top - h, black, 9)
      for (let y = h + 0.183; y < top; y += 2.16) k.cyl(x, y, 0.19, 0.078, 0.08, 0.049, black, 9)
    }
    for (const [i, t] of panes.entries()) {
      const x = t * w
      for (const y of [4.487, 9.52]) {
        k.box(x, y, 0.123, 1.429, 0.133, 0.214, stone)
        if (i > 1 && i < 5) continue
        for (const dy of [0.104, 0.535]) k.box(x, y + dy, 0.384, 1.597, 0.031, 0.029, black)
        for (let j = -8; j <= 8; j++)
          k.rod(x + j * 0.097, y + 0.091, 0.383, x + j * 0.097, y + 0.572, 0.383, 0.012, black, 6)
        for (const s of [-1, 1]) k.box(x + s * 0.785, y + 0.534, 0.248, 0.024, 0.034, 0.281, black)
      }
      k.box(x, top + 0.509, -0.604, 1.63, 1.163, 1.579, 'brick:#b8805f')
      k.box(x, top + 0.531, 0.189, 1.107, 0.897, 0.063, 'sash:#c6b9a3')
      k.tri([x - 0.921, top + 1.079, 0.18], [x + 0.921, top + 1.079, 0.18], [x, top + 2.095, 0.18], stone)
      k.ball(x, top + 2.102, 0.148, 0.057, 0.092, 0.058, stone)
      for (const s of [-1, 1])
        k.box(x + s * 0.464, top + 1.569, -0.493, 1.425, 0.09, 1.48, 'slate:#514848', 0, 0, -s * 0.826)
    }
    for (const [from, to, tint] of [
      [0, split, slate],
      [split, next, black],
      [next, 1, wine],
    ] as const) {
      const x = ((from + to) * w) / 2,
        width = (to - from) * w
      for (const y of [3.383, 3.913, 3.982]) k.box(x, y, 0.231, width, 0.049, 0.122, tint)
      column(k, from * w + 0.122, tint)
      column(k, to * w - 0.121, tint)
    }
    column(k, 0.281 * w, slate)
    column(k, 0.614 * w, black)
    for (const [l, r, tint] of [
      [0.014, 0.279, slate],
      [0.424, 0.613, black],
      [0.846, 0.984, wine],
    ] as const) {
      const size = (r - l) * w,
        x = ((r + l) * w) / 2
      k.box(x, 1.47, 0.249, size, 2.09, 0.008, 'plateGlass:#b2c0c9')
      k.box(x, 0.203, 0.132, size, 0.406, 0.267, tint)
      for (const y of [0.077, 0.327, 0.394, 2.564]) k.box(x, y, 0.237, size, 0.055, 0.143, tint)
      for (let i = 1; i <= 2; i++) k.box((l + ((r - l) * i) / 3) * w, 1.47, 0.229, 0.048, 2.131, 0.097, tint)
    }
    k.box(0.832 * w, 0.201, 0.104, 0.464, 0.406, 0.238, wine, 0, -0.252)
    for (const y of [0.077, 0.327, 0.394, 2.564])
      k.box(0.832 * w, y, 0.186, 0.499, 0.055, 0.126, wine, 0, -0.252)
    k.box(0.813 * w, 1.674, 0.146, 0.052, 3.349, 0.207, wine)
    k.box(0.848 * w, 1.674, 0.191, 0.054, 3.349, 0.172, wine)
    k.box(0.517 * w, 3.668, 0.204, 3.207, 0.527, 0.103, black)
    k.box(0.142 * w, 3.666, 0.198, 0.276 * w, 0.562, 0.119, slate)
    k.sign(0.142 * w, 3.66, 0.265, 2.175, 0.372, 'Rohan', 'transparent', '#f5f5f4', 0, {
      font: 'Arial',
      weight: 700,
      height: 0.84,
      raised: true,
    })
    const letters = { font: 'Arial', weight: 900, height: 0.87, tracking: -0.026, raised: true }
    const start = 0.517 * w - 1.473
    k.sign(start + 0.276, 3.664, 0.261, 0.555, 0.413, 'UP', 'transparent', '#f4eee2', 0, letters)
    k.sign(start + 0.733, 3.664, 0.261, 0.347, 0.413, '&', 'transparent', '#ff792b', 0, letters)
    k.sign(start + 1.933, 3.664, 0.261, 2.03, 0.413, 'RUNNING', 'transparent', '#f4eee2', 0, letters)
    // Back-to-back hanging blade on the console between the first floor windows.
    k.box(0.78 * w, 5.118, 0.654, 0.04, 0.05, 1.135, black)
    for (const z of [0.69, 1.132]) k.rod(0.78 * w, 5.098, z, 0.78 * w, 4.91, z, 0.015, black)
    k.box(0.78 * w, 4.695, 0.91, 0.082, 0.469, 0.651, black)
    for (const s of [-1, 1])
      k.sign(
        0.78 * w + s * 0.044,
        4.7,
        0.91,
        0.596,
        0.222,
        'Aēsop',
        'transparent',
        '#eee5dd',
        (s * Math.PI) / 2,
        { font: 'Arial', weight: 400 }
      )
    k.cyl(0.94 * w, 6.451, 0.318, 0.191, 0.191, 2.417, '#eee9dc', 14)
    for (const y of [5.258, 7.651]) k.cyl(0.94 * w, y, 0.318, 0.21, 0.21, 0.116, 'metal:#493329', 16)
    k.box(0.94 * w, 5.162, 0.217, 0.128, 0.139, 0.385, 'metal:#493329')
  })
}
