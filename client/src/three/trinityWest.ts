import type { Vec2 } from '../geo'
import { surveyHeight } from '../geo/heights'
import { buildingLevel } from './foundations'
import type { Kit } from './kit'
import { Panels } from './MarketPhoto'
import { shopReveal } from './trinityReveal'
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
const gables = [0.071, 0.207, 0.354, 0.504, 0.64, 0.789, 0.927]

// The two upper-storey plates were rectified separately. Follow the
// photographed stone bands in local metres while retaining the roof line.
// Centre, width and the two sill heights from rohan.jpg then 35.jpg.
const sills = [
  [1.53, 1.48, 4.35, 9.92],
  [3.92, 1.49, 4.39, 9.97],
  [6.21, 0.88, 4.51, 9.9], // narrow light at the downpipe
  [8.45, 1.27, 4.27, 9.56],
  [10.59, 1.29, 4.29, 9.6],
  [12.74, 1.34, 4.29, 9.53],
  [14.79, 1.37, 4.25, 9.68],
] as const

type Portal = { x: number; radius: number; number: '37' | '36' }
function portal(l: number, r: number, number: Portal['number']): Portal {
  return { x: ((l + r) * w) / 2, radius: ((r - l) * w) / 2 - 0.237, number }
}
const coats = portal(0.28, split, '37'),
  shoes = portal(0.614, next, '36')
const pane = 'plateGlass:#b2c0c9'

// The curve and the mouldings use the same stations. Coordinates run
// along the elevation, out from the shop, then top and bottom image pixels.
const bay = [
  [0.812, 0.088, 430, 1041, 434, 1351],
  [0.815, 0.166, 436, 1040, 440, 1352],
  [0.822, 0.245, 445, 1037, 449, 1354],
  [0.834, 0.291, 457, 1034, 462, 1356],
  [0.849, 0.309, 469, 1031, 480, 1358],
  [0.976, 0.309, 673, 991, 711, 1371],
]
function onBay([t, z]: number[]): Vec2 {
  return [
    a[0] + t * (b[0] - a[0]) - (z * (b[1] - a[1])) / w,
    a[1] + t * (b[1] - a[1]) + (z * (b[0] - a[0])) / w,
  ]
}

function interior(p: Panels, { x, radius }: Portal, crop: Parameters<Panels['patch']>[5]) {
  p.patch(edge, (x - radius + 0.08) / w, (x + radius - 0.08) / w, 0.101, 2.578, crop, 0.045)
}

function rohan() {
  const p = new Panels(960, 1440)
  // Three upper bays up to the rainwater pipe. Avoid the bunting.
  p.patch(edge, 0, split, h, top, [143, 530, 490, 246, 505, 870, 136, 969], 0.094)
  // The figures cross the left-hand pilaster. Extend the unobstructed
  // display into that end pane, retaining the original glazing bars.
  p.patch(edge, 0, 0.28, 2.56, 3.39, [151, 1059, 389, 1019, 393, 1072, 156, 1105], 0.195)
  p.patch(edge, 0.108, 0.28, 0.37, 2.56, [222, 1097, 379, 1079, 387, 1296, 221, 1281], 0.166)
  p.patch(edge, 0.012, 0.108, 0.37, 2.56, [150, 1103, 227, 1098, 231, 1170, 149, 1168], 0.166)
  interior(p, coats, [465, 1080, 518, 1074, 528, 1354, 478, 1356])
  // Up & Running. The rightmost panes continue to the separate
  // fanlight at 36 which is visible in the other photograph.
  p.patch(edge, split, 0.614, 0.37, 3.4, [555, 984, 957, 924, 959, 1367, 590, 1338], 0.156)
  return p.geometry()
}
function aesop() {
  const p = new Panels(960, 1440)
  // Rectify the visible shoe shelves separately. A single projection of
  // this opening made the jamb lean right at walking height.
  interior(p, shoes, [192, 1149, 232, 1145, 230, 1378, 194, 1387])
  p.patch(edge, next, 1, 3.34, h, [236, 994, 711, 869, 721, 987, 242, 1073], 0.224)
  for (let i = 1; i < bay.length; i++) {
    const l = bay[i - 1],
      r = bay[i]
    p.patch([onBay(l), onBay(r)], 0, 1, 0.4, 3.34, [l[2], l[3], r[2], r[3], r[4], r[5], l[4], l[5]], 0)
  }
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

// No 37. Lift the two rails out of the narrow photo crop. Keep the clothing
// in the photograph and place the hanger shoulders just behind the glass.
function coatDisplay(k: Kit) {
  const { x } = coats
  for (const [y, slope, hooks] of [
    [2.271, -0.026, [-0.494, -0.269, -0.064, 0.171, 0.392, 0.577]],
    [1.71, 0, [-0.48, -0.282, 0.143, 0.341, 0.56]],
  ] as const) {
    k.box(x, y, 0.061, 1.49, 0.017, 0.018, 'metal:#997854', 0, 0, slope)
    for (const u of hooks) {
      const rail = y + slope * u
      k.box(x + u, rail - 0.013, 0.069, 0.01, 0.048, 0.011, 'metal:#b69c76')
      for (const s of [-1, 1])
        k.box(x + u + s * 0.041, rail - 0.051, 0.074, 0.091, 0.013, 0.016, '#926744', 0, 0, -s * 0.41)
    }
  }
  k.box(x, 0.115, 0.118, 1.425, 0.007, 0.027, 'metal:#987448')
  // Follow the nine bars in the rectified transom, including the narrow end panes.
  for (const t of [0.086, 0.174, 0.269, 0.368, 0.469, 0.572, 0.679, 0.79, 0.902])
    k.box(t * 0.28 * w, 2.975, 0.221, 0.056, 0.783, 0.066, slate)
}

// Swept timber architraves. From the back of the fanlight to the
// spandrel each adjacent pair of profiles makes one continuous ribbon.
function arch(k: Kit, { x, radius, number }: Portal) {
  const wide = number === '37',
    rise = wide ? 0.841 : 0.692,
    tint = wide ? slate : '#242325',
    lip = wide ? '#68717a' : '#444246',
    shadow = wide ? '#242834' : '#141419',
    spring = 2.567
  shopReveal(
    k,
    x,
    [radius - 0.099, 0.043],
    [radius, 0.309],
    spring,
    wide ? ['#393639', '#615b55', '#83817c', '#958e82'] : ['#49453d', '#6c665d', '#a5a196', '#d9d1c3']
  )
  k.box(x, spring + 0.471, 0.067, 2 * radius + 0.052, 0.976, 0.069, 'glass:#766c56')
  k.box(x, spring, 0.183, 2 * radius + 0.129, 0.06, 0.297, tint)
  k.box(x, 1.315, wide ? 0.094 : 0.063, 2 * radius - 0.209, 2.411, 0.008, pane)
  for (const s of [-1, 1]) {
    k.box(x + s * (radius + 0.052), 1.281, 0.164, 0.105, 2.56, 0.294, tint)
    k.box(x + s * (radius + 0.102), spring, 0.232, 0.285, 0.082, 0.241, lip)
    k.box(x + s * (radius - 0.095), 1.311, 0.073, 0.047, 2.443, 0.072, '#d7c9b3')
    k.box(x + s * (radius + 0.114), 3.26, 0.137, 0.241, 1.372, 0.201, tint)
  }
  const profile = (i: number) => {
    const angle = Math.PI * (1 - i / 16)
    const point = (offset: number, depth: number): [number, number, number] => [
      x + (radius + offset) * Math.cos(angle),
      spring + (rise + offset) * Math.sin(angle),
      depth,
    ]
    return [
      point(0, 0.081),
      point(0, 0.312),
      point(0.043, 0.336),
      point(0.081, 0.287),
      point(0.108, 0.311),
      point(0.134, 0.254),
      [x + (radius + 0.134) * Math.cos(angle), 3.919, 0.254] as [number, number, number],
    ]
  }
  const bands = [shadow, lip, tint, lip, shadow, tint]
  let l = profile(0)
  for (let i = 1; i <= 16; i++) {
    const r = profile(i)
    for (const [j, colour] of bands.entries()) {
      k.tri(l[j], r[j], r[j + 1], colour)
      k.tri(l[j], r[j + 1], l[j + 1], colour)
    }
    l = r
  }
  k.box(x, spring + rise + 0.066, 0.321, 0.169, 0.228, 0.139, shadow)
  k.box(x, spring + rise + 0.157, 0.358, 0.201, 0.049, 0.113, lip)
  k.sign(
    x,
    wide ? 2.918 : 3.686,
    wide ? 0.113 : 0.262,
    0.451,
    0.289,
    number,
    'transparent',
    wide ? '#d5ad66' : '#b8bd99',
    0,
    { weight: 700, raised: true }
  )
}

function roundWindow(k: Kit) {
  for (let i = 1; i < bay.length; i++) {
    const [u, z] = bay[i - 1],
      [v, depth] = bay[i]
    const dx = w * (v - u),
      dz = depth - z
    const span = Math.hypot(dx, dz)
    k.at(((u + v) * w) / 2, 0, (z + depth) / 2, Math.atan2(-dz, dx), () => {
      k.box(0, 1.867, 0.013, span, 2.932, 0.008, pane)
      k.box(0, 0.199, -0.046, span + 0.014, 0.398, 0.126, wine)
      for (const y of [0.062, 0.344, 0.398, 2.564, 3.338])
        k.box(0, y, 0.027, span + 0.034, 0.046, 0.092, y === 0.398 ? '#754c40' : wine)
    })
  }
  // Fine bars divide only the transom. Keep the shop name unobstructed.
  for (const u of [0.849, 0.889, 0.932]) k.box(u * w, 2.951, 0.341, 0.032, 0.771, 0.048, wine)
  k.box(0.976 * w, 1.684, 0.294, 0.089, 3.352, 0.142, wine)
  k.box(0.812 * w, 1.674, 0.073, 0.071, 3.349, 0.074, wine)
  const left = (next + 0.012) * w,
    right = 0.812 * w,
    x = (left + right) / 2
  // No 35. The door is set behind the leading edge of the curved pane.
  // The left return turns in beside the party column.
  shopReveal(k, x, [0.569, 0.049], [(right - left) / 2 - 0.084, 0.227], 3.34, [
    '#251817',
    '#362021',
    '#412528',
    '#482b27',
  ])
  k.box(left + 0.033, 1.68, 0.177, 0.118, 3.36, 0.284, wine)
  k.box(right - 0.044, 1.674, 0.14, 0.099, 3.349, 0.189, wine)
  k.box(x, 3.346, 0.154, right - left, 0.075, 0.319, wine)
  k.box(x, 1.684, 0.032, 1.185, 3.339, 0.056, wine)
  k.box(x, 2.917, 0.072, 0.937, 0.603, 0.034, 'glass:#78624a')
  k.sign(x, 2.924, 0.106, 0.244, 0.136, '35', 'transparent', '#d5b882')
  k.box(x, 1.562, 0.073, 0.874, 1.711, 0.031, 'glass:#857962')
  for (const s of [-1, 1]) {
    k.box(x + 0.465 * s, 1.592, 0.09, 0.063, 1.881, 0.042, '#5c382d')
    k.box(x + 0.224 * s, 0.402, 0.073, 0.412, 0.398, 0.028, '#2e1817')
    k.box(x + 0.224 * s, 0.402, 0.091, 0.363, 0.341, 0.026, wine)
  }
  k.box(x - 0.509, 1.159, 0.138, 0.033, 0.464, 0.048, 'metal:#ba8d59')
  for (const y of [0.963, 1.363]) k.box(x - 0.509, y, 0.094, 0.046, 0.044, 0.092, 'metal:#96734a')
}

export function westShopTrim(k: Kit) {
  k.at(a[0], buildingLevel('w1288738592'), a[1], yawOf(a, b), () => {
    k.box(w / 2, h - 0.018, 0.078, w, 0.14, 0.596, 'slate:#534840', -0.23)
    k.box(w / 2, top - 0.09, 0.089, w, 0.176, 0.414, stone)
    for (const x of [0.018, split * w - 0.05, w - 0.016]) {
      k.cyl(x, (top + h) / 2, 0.19, 0.058, 0.062, top - h, black, 9)
      for (let y = h + 0.183; y < top; y += 2.16) k.cyl(x, y, 0.19, 0.078, 0.08, 0.049, black, 9)
    }
    for (const [i, [x, width, low, high]] of sills.entries()) {
      for (const y of [low, high]) {
        k.box(x, y, 0.078, width, 0.112, 0.18, stone)
        if (i > 1 && i < 5) continue
        for (const dy of [0.104, 0.535]) k.box(x, y + dy, 0.384, 1.597, 0.031, 0.029, black)
        for (let j = -8; j <= 8; j++) k.box(x + j * 0.097, y + 0.332, 0.383, 0.022, 0.481, 0.023, black)
        for (const s of [-1, 1]) k.box(x + s * 0.785, y + 0.534, 0.19, 0.024, 0.034, 0.4, black)
      }
    }
    for (const t of gables) {
      const x = t * w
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
      // The fascia stops at the jamb. A continuous lower rail would
      // cut across the fanlight at the crown of No 37.
      const stop = from === 0 ? 0.28 : from === split ? 0.614 : to
      k.box(((from + stop) * w) / 2, 3.383, 0.231, (stop - from) * w, 0.049, 0.122, tint)
      for (const y of [3.913, 3.982]) k.box(x, y, 0.231, width, 0.049, 0.122, tint)
      column(k, from * w + 0.122, tint)
      column(k, to * w - 0.121, tint)
    }
    column(k, 0.281 * w, slate)
    column(k, 0.614 * w, black)
    for (const [l, r, tint] of [
      [0.014, 0.279, slate],
      [0.424, 0.613, black],
    ] as const) {
      const size = (r - l) * w,
        x = ((r + l) * w) / 2
      k.box(x, 1.47, 0.249, size, 2.09, 0.008, pane)
      k.box(x, 0.203, 0.132, size, 0.406, 0.267, tint)
      for (const y of [0.077, 0.327, 0.394, 2.564]) k.box(x, y, 0.237, size, 0.055, 0.143, tint)
      for (let i = 1; i <= 2; i++) k.box((l + ((r - l) * i) / 3) * w, 1.47, 0.229, 0.048, 2.131, 0.097, tint)
    }
    coatDisplay(k)
    arch(k, coats)
    arch(k, shoes)
    roundWindow(k)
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
    k.cyl(0.966 * w, 6.451, 0.318, 0.191, 0.191, 2.417, '#eee9dc', 14)
    for (const y of [5.258, 7.651]) k.cyl(0.966 * w, y, 0.318, 0.21, 0.21, 0.116, 'metal:#493329', 16)
    k.box(0.966 * w, 5.162, 0.217, 0.128, 0.139, 0.385, 'metal:#493329')
  })
}
