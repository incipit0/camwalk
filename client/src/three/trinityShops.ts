import type { Vec2 } from '../geo'
import { surveyHeight } from '../geo/heights'
import { buildingLevel } from './foundations'
import type { Kit } from './kit'
import { angelCourt } from './angelCourt'
import { cornerPhoto, cornerTrim, westShops, westShopTrim } from './trinityWest'
import { Panels } from './MarketPhoto'
import { length, yawOf } from './streetPlan'
import { dressForm } from './blocks/displayForms'

// Surveyed street edges from city.json. Each entry pairs corners of a shop
// with the same points in the Commons picture. Fractions of the elevation
// can be defined separately when an oriel or a cornice changes its plane.
type Patch = Parameters<Panels['patch']>[5]
type Wall = [Vec2, Vec2]
type Shop = {
  id: string
  edge: Wall
  file: string
  upper: Patch
  glass: Patch
  shopTop: number
  trim: string
  aspect?: number
  strength?: number
  depth?: number
  bottom?: number
  post?: number[]
  bay?: number[]
}

// The 1983 view of 30–31 shows the pilaster between Buckles and the
// children's shop. No. 31 occupies only the south end of w1288738589.
const sageEnd = 0.375
const shops: Shop[] = [
  {
    file: 'past',
    id: 'w1288738589',
    edge: [
      [48.89, -292.68],
      [48.34, -303.9],
    ],
    aspect: 321,
    upper: [8, 2, 473, 3, 476, 107, 8, 94],
    glass: [0, 97, 476, 111, 476, 275, 2, 277],
    shopTop: 4.14,
    trim: '#333139',
    post: [0.013, sageEnd],
    bay: [0.117, 0.318, 0.509, 0.693, 0.861],
    strength: 1.15,
  },
  {
    file: 'sage',
    id: 'w1288738585',
    edge: [
      [48.34, -303.9],
      [47.27, -310.77],
    ],
    aspect: 321,
    upper: [56, 1, 435, 1, 435, 40, 55, 41],
    glass: [48, 5, 425, 5, 428, 313, 48, 312],
    shopTop: 4.24,
    trim: '#25354a',
    strength: 1.25,
  },
  {
    file: 'bar',
    id: 'w1288648586',
    edge: [
      [44.88, -351.49],
      [46.82, -344.85],
    ],
    aspect: 720,
    upper: [44, 184, 412, 220, 432, 472, 32, 464],
    glass: [30, 464, 435, 472, 442, 599, 22, 596],
    shopTop: 3.99,
    bottom: 0.53,
    trim: '#302b29',
    post: [0.024, 0.45, 0.87, 0.979],
    bay: [0.16, 0.38, 0.61, 0.833],
    strength: 0.83,
  },
  // The original Heffers photo has crowds in the foreground. Use the
  // unobstructed top of each display and continue the shelves below.
  {
    file: '20',
    id: 'w1288648577',
    edge: [
      [46.82, -344.85],
      [51.05, -329.47],
    ],
    aspect: 360,
    upper: [30, 28, 446, 10, 470, 218, 1, 197],
    glass: [3, 196, 477, 218, 478, 261, 2, 232],
    shopTop: 3.95,
    trim: '#2d2929',
    post: [0.011, 0.172, 0.433, 0.761, 0.986],
    depth: 0.27,
    strength: 1.44,
  },
  {
    file: '19',
    id: 'w1288648573',
    edge: [
      [51.05, -329.47],
      [52.88, -320.81],
    ],
    upper: [92, 131, 402, 183, 442, 399, 50, 376],
    glass: [50, 377, 440, 400, 457, 601, 13, 609],
    shopTop: 4.22,
    trim: '#302c2c',
    post: [0.017, 0.655, 0.966],
    strength: 1.23,
  },
  {
    file: 'blue',
    id: 'w1288648574',
    edge: [
      [52.03, -320.56],
      [53.78, -310.41],
    ],
    upper: [103, 209, 332, 85, 355, 413, 54, 461],
    glass: [52, 462, 355, 417, 373, 602, 23, 612],
    shopTop: 3.77,
    trim: '#343233',
    post: [0.028, 0.535, 0.965],
    strength: 1.12,
  },
  {
    file: '16',
    id: 'w1288648581',
    edge: [
      [53.78, -310.41],
      [54.83, -302.29],
    ],
    upper: [86, 138, 361, 17, 381, 387, 32, 411],
    glass: [29, 412, 381, 387, 409, 625, 7, 603],
    shopTop: 4.24,
    trim: '#d5c1a4',
    post: [0.021, 0.942],
    bay: [0.13, 0.342, 0.574, 0.829],
  },
  {
    file: '15',
    id: 'w1288648582',
    edge: [
      [54.83, -302.29],
      [54.79, -295.51],
    ],
    upper: [110, 72, 375, 49, 409, 354, 70, 364],
    glass: [69, 362, 409, 353, 438, 617, 38, 620],
    shopTop: 4.63,
    trim: '#391f1b',
    post: [0.025, 0.282, 0.918],
    bay: [0.212, 0.499, 0.789],
    strength: 1.21,
  },
  {
    file: '14',
    id: 'w1288648571',
    edge: [
      [54.79, -295.51],
      [53.99, -286],
    ],
    aspect: 720,
    upper: [119, 145, 417, 264, 420, 442, 75, 408],
    glass: [78, 406, 431, 446, 432, 612, 61, 633],
    shopTop: 3.98,
    trim: '#41291e',
    post: [0.028, 0.168, 0.51, 0.885, 0.975],
    strength: 0.94,
    depth: 0.535,
  },
  {
    file: '13',
    id: 'w1288648583',
    edge: [
      [53.99, -286],
      [52.31, -276.33],
    ],
    aspect: 720,
    upper: [91, 172, 318, 3, 390, 387, 64, 467],
    glass: [60, 466, 395, 388, 405, 558, 49, 554],
    shopTop: 4.07,
    trim: '#cfa85b',
    post: [0.03, 0.184, 0.384, 0.622, 0.959],
    bay: [0.114, 0.298, 0.514, 0.775],
    strength: 0.86,
    bottom: 0.47,
  },
  {
    file: '10',
    id: 'w1288644220',
    edge: [
      [52.54, -272.04],
      [53.02, -265.57],
    ],
    upper: [274, 134, 380, 247, 403, 410, 271, 384],
    glass: [274, 382, 403, 407, 412, 501, 278, 514],
    shopTop: 3.43,
    trim: '#957452',
    strength: 1.31,
    bottom: 0.06,
  },
  {
    file: '9',
    id: 'w1288730364',
    edge: [
      [53.02, -265.57],
      [51.14, -258.29],
    ],
    upper: [69, 189, 321, 5, 339, 304, 50, 371],
    glass: [43, 380, 333, 309, 352, 572, 31, 520],
    shopTop: 3.73,
    trim: '#d7cec6',
    post: [0.023, 0.165, 0.323, 0.572, 0.739, 0.968],
    bay: [0.111, 0.286, 0.519, 0.733],
  },
  // West side. The camera looks towards decreasing X.
  {
    file: '38',
    id: 'w1288738587',
    edge: [
      [41.42, -253.42],
      [42.92, -259.35],
    ],
    upper: [103, 4, 392, 90, 413, 348, 80, 330],
    glass: [82, 324, 413, 339, 443, 551, 64, 592],
    shopTop: 3.48,
    trim: '#d1cbc3',
  },
  {
    file: '33',
    id: 'w1288738595',
    edge: [
      [46.88, -275.33],
      [48.25, -283.71],
    ],
    upper: [127, 152, 334, 58, 345, 369, 81, 385],
    glass: [95, 386, 319, 371, 330, 611, 65, 582],
    shopTop: 4.51,
    trim: '#bcb6a6',
    post: [0.027, 0.926],
    strength: 1.24,
  },
  {
    file: '32',
    id: 'w1288738586',
    edge: [
      [48.25, -283.71],
      [48.89, -292.68],
    ],
    upper: [64, 218, 349, 119, 369, 405, 26, 421],
    glass: [23, 413, 372, 401, 380, 624, 0, 573],
    shopTop: 4.63,
    trim: '#312523',
    post: [0.047, 0.942],
    bay: [0.33, 0.686],
    strength: 1.28,
  },
  {
    file: '27',
    id: 'w1288738591',
    edge: [
      [47.27, -310.77],
      [44.54, -319.63],
    ],
    aspect: 360,
    upper: [102, 1, 391, 60, 420, 218, 61, 176],
    glass: [58, 176, 422, 216, 441, 337, 32, 356],
    shopTop: 4.48,
    trim: '#d1c6b6',
    post: [0.019, 0.353, 0.709, 0.972],
    bay: [0.284, 0.535, 0.745, 0.889],
    strength: 1.26,
  },
]

// Avoid exposed duplicate ground-floor trim where OSM includes a college
// block around the separately mapped shop footprints.
export const shopHeights: Record<string, number> = { w13864467: 10.28, w680923107: 10.16 }
export function shopWall(id: string, x: number, z: number, yaw: number) {
  const sign = Math.sin(yaw)
  if (id === 'w1288648583' && Math.cos(yaw) > 0.8 && z > -278) return true
  if (id === 'w13864467' && sign < -0.6 && x < 56) return true
  if (id === 'w680923107' && sign > 0.6 && x > 40) return true
  // The lane return of No. 38 is part of both footprints. Angel Court
  // supplies its brick side, sashes and the door below the street plate.
  if (id === 'w1288738587' && Math.cos(yaw) > 0.9 && z > -256) return true
  if (id === 'w1288644220' && z < -270 && Math.cos(yaw) < -0.72) return true
  const shop = shops.find((s) => s.id === id)
  return !!shop && sign * (shop.edge[1][1] - shop.edge[0][1]) < 0 && Math.abs(sign) > 0.66 && x > 36 && x < 56.5
}

const height = (s: Shop) => surveyHeight(s.id)!.eaves
const past = shops.find((s) => s.file === 'past')!
const bookshop = shops.find((s) => s.file === '20')!
function elevation(s: Shop) {
  const p = new Panels(480, s.aspect ?? 641)
  const { edge, upper, glass, shopTop, depth = 0.096 } = s
  const top = height(s)
  if (s.file === 'past') {
    const n = shops.find((s) => s.file === 'sage')!
    p.level = buildingLevel(n.id) - buildingLevel(s.id)
    for (let i = 0; i < 3; i++)
      p.patch(
        n.edge,
        0,
        1,
        n.shopTop + ((height(n) - n.shopTop) * i) / 3,
        n.shopTop + ((height(n) - n.shopTop) * (i + 1)) / 3,
        [12, 4, 275, 4, 277, 91, 12, 94],
        0.085
      )

    p.level = 0
    for (let i = 0; i < 3; i++)
      p.patch(
        edge,
        0,
        1,
        shopTop + ((top - shopTop) * i) / 3,
        shopTop + ((top - shopTop) * (i + 1)) / 3,
        upper,
        depth
      )
  } else if (s.file === 'sage') {
    // The photograph is of 31. The neighbouring 29 bay is dressed below.
    p.patch(past.edge, 0, sageEnd, 0.02, past.shopTop, glass, depth + 0.034)
  } else p.patch(edge, 0, 1, shopTop - 0.02, top, upper, depth)
  // Leave the old ground-floor signage out where current joinery is modelled.
  if (s.file === '38') cornerPhoto(p, edge)
  else if (!['20', '10', '13', '14', 'past', 'sage', '32'].includes(s.file))
    p.patch(edge, 0, 1, s.bottom ?? 0.016, shopTop, glass, depth + 0.034)
  if (s.file === '20') {
    // The second bookshop survey provides unoccluded display windows.
    p.patch(edge, 0, 1, 0.36, shopTop, glass, depth + 0.036)
  }
  if (s.file === '33') {
    p.patch(edge, 0.014, 0.28, 0.05, 2.55, [237, 483, 306, 487, 317, 588, 224, 571], depth + 0.05)
  }
  if (s.file === '19')
    p.patch(edge, 0.55, 0.654, 0.02, 2.57, [230, 510, 252, 510, 252, 602, 229, 602], depth + 0.04)
  return p.geometry()
}
function books() {
  const p = new Panels(480, 355)
  const { edge, shopTop } = bookshop
  p.patch(edge, 0, 1, 2.835, shopTop, [48, 143, 402, 57, 403, 123, 49, 175], 0.342)
  p.patch(edge, 0.015, 0.175, 0.296, 2.84, [63, 175, 108, 169, 111, 260, 61, 256], 0.34)
  for (let i = 0; i < 3; i++)
    p.patch(
      edge,
      0.432 + i * 0.18,
      0.432 + (i + 1) * 0.18,
      0.3,
      2.84,
      i === 0
        ? [276, 143, 399, 127, 402, 274, 274, 268]
        : i === 1
          ? [280, 146, 349, 136, 353, 268, 278, 262]
          : [336, 139, 400, 125, 402, 270, 335, 267],
      0.34
    )
  p.patch(edge, 0.175, 0.432, 0.3, 2.84, [152, 165, 200, 159, 200, 197, 151, 201], 0.341)
  return p.geometry()
}
export const shopFacades = [
  ...westShops.map((s) => ({ ...s, id: 'w1288738592' })),
  ...angelCourt.map((s) => ({ ...s, id: 'w166155959' })),
  ...shops.map((s) => ({
    id: s.file === 'sage' ? past.id : s.id,
    file: s.file,
    create: () => elevation(s),
    strength: s.strength,
  })),
  { file: 'books', id: bookshop.id, create: books, strength: 1.33 },
]

const iron = 'metal:#2b2928',
  sill = 'stone:#d9d0c1'

function clothingRail(k: Kit, x: number, z: number, shades: string[]) {
  k.box(x, 1.997, z, 0.758, 0.028, 0.028, iron)
  for (const s of [-1, 1]) k.box(x + s * 0.369, 1.231, z, 0.028, 1.53, 0.028, iron)
  shades.forEach((shade, i) => {
    const u = x + (i - (shades.length - 1) / 2) * 0.126
    const h = 0.717 + 0.113 * (i % 3)
    k.box(u, 1.908, z, 0.014, 0.178, 0.014, 'metal:#cdb179')
    k.box(u, 1.836 - h / 2, z, 0.106, h, 0.193, shade, 0, -0.22)
    k.box(u + 0.026, 1.515, z + 0.081, 0.091, 0.599, 0.101, shade, -0.073, -0.22)
  })
}

// Reference elevations and tenancy dates in docs/places/trinity-approaches.md.
// A recessed glass door, two display bays and separate fanlights fit the
// measured span of each shop, including the change in bearing at no. 30.
function boutique(k: Kit, w: number, h: number, number: 29 | 30 | 32) {
  const monsoon = number === 32
  const frame = monsoon ? '#302426' : '#19344e'
  const trim = monsoon ? '#55403a' : '#2b4a63'
  const paint = monsoon ? '#e2c281' : '#ece6d6'
  const door = monsoon ? 1.85 : 1.51
  const span = (w - door) / 2
  const spring = h - 1.7
  k.box(0, h / 2, 0.061, w, h, 0.139, frame)
  for (const y of [0.185, h - 0.776, h - 0.143]) k.box(0, y, 0.183, w, 0.092, 0.237, trim)
  k.sign(0, h - 0.449, 0.145, w * 0.56, 0.46, monsoon ? 'MONSOON' : 'SEASALT', 'transparent', paint, 0, {
    font: monsoon ? 'Georgia' : 'Arial',
    tracking: 0.118,
    weight: 500,
    raised: true,
  })
  k.box(0, spring / 2, 0.154, door - 0.158, spring, 0.036, 'shopWindow:#847368')
  k.box(0, spring / 2, 0.208, 0.063, spring, 0.077, trim)
  for (const side of [-1, 1]) {
    k.cyl(side * 0.129, 1.17, 0.265, 0.017, 0.017, 0.621, 'metal:#c19e67', 8)
    for (const y of [0.91, 1.43]) k.box(side * 0.129, y, 0.21, 0.024, 0.024, 0.103, 'metal:#c19e67')
    const x = (side * (door + span)) / 2
    const radius = span / 2 - 0.136
    k.box(x, (spring + 0.43) / 2, 0.165, radius * 2, spring - 0.43, 0.047, 'shopWindow:#756358')
    if (side === 1)
      clothingRail(k, x - radius + 0.47, 0.306, ['#413733', '#6a5445', '#a57454', '#d6bc9b', '#ece4cd'])
    k.box(x, (spring + 0.43) / 2, 0.548, radius * 2, spring - 0.43, 0.008, 'plateGlass:#8b999f')
    k.box(x, 0.43, 0.338, span - 0.164, 0.12, 0.465, trim)
    for (const s of [-1, 1]) k.box(x + s * radius, (spring + 0.43) / 2, 0.37, 0.053, spring - 0.43, 0.397, trim)
    k.box(x, spring, 0.374, 2 * radius + 0.052, 0.078, 0.395, trim)
    k.at(x, 0.486, 0.159, 0, () =>
      dressForm(
        k,
        side * 0.131,
        0,
        monsoon ? (side > 0 ? '#526254' : '#c57959') : side > 0 ? '#284060' : '#a03c33',
        monsoon ? 'skirt' : number === 30 ? 'jacket' : 'breton'
      )
    )
  }
  for (const x of [-w / 2 + 0.075, -door / 2, door / 2, w / 2 - 0.075])
    k.box(x, (h - 0.75) / 2, 0.231, 0.144, h - 0.75, 0.255, trim)
  for (const side of [-1, 0, 1]) {
    const x = (side * (door + span)) / 2
    const r = (side ? span : door) / 2 - 0.128
    const edge = (a: number) =>
      [x + r * Math.cos(a), spring + 0.806 * Math.sin(a), 0.194] as [number, number, number]
    k.box(x, spring, 0.219, 2 * r + 0.11, 0.072, 0.12, trim)
    for (let j = 0; j < 12; j++) {
      const a = edge((j * Math.PI) / 12),
        b = edge(((j + 1) * Math.PI) / 12)
      k.tri([x, spring, 0.194], a, b, 'glass:#463e32')
      k.rod(...a, ...b, 0.044, monsoon ? '!#ffdfaa' : trim, 6)
      if (j && j % 3 === 0) k.rod(x, spring, 0.216, ...a, 0.017, paint, 5)
    }
  }
}

// The source photograph of 27–28 predates Jigsaw. Retain its columns and
// fanlights, replacing the former bank's posters, cash machine and badges.
function jigsaw(k: Kit, w: number, h: number) {
  const cream = '#d8cfc0'
  k.box(w * 0.5, h - 0.265, 0.176, w * 0.954, 0.424, 0.118, cream)
  k.sign(w * 0.5, h - 0.27, 0.239, 2.28, 0.331, 'JIGSAW', 'transparent', '#2d2825', 0, {
    font: 'Georgia',
    tracking: 0.18,
    weight: 500,
  })
  for (const [start, end] of [
    [0.026, 0.289],
    [0.431, 0.68],
    [0.803, 0.969],
  ]) {
    const x = ((start + end) * w) / 2
    const width = (end - start) * w
    k.box(x, 1.976, 0.157, width, 3.088, 0.024, 'shopWindow:#83766b')
    k.box(x, 1.976, 0.515, width, 3.088, 0.008, 'plateGlass:#8b999f')
    for (const y of [0.436, 3.556]) k.box(x, y, 0.338, width, 0.069, 0.474, cream)
    for (const y of [1.248, 2.016, 2.795]) k.box(x, y, 0.532, width, 0.049, 0.067, cream)
    for (let i = 0; i <= 3; i++) {
      const jamb = i === 0 || i === 3
      k.box(start * w + (width * i) / 3, 1.99, jamb ? 0.338 : 0.536, 0.046, 3.141, jamb ? 0.474 : 0.062, cream)
    }
    clothingRail(k, x, 0.301, ['#364759', '#786456', '#987f6a', '#c6c1ae', '#e0ded5'])
  }
  for (const t of [0.353, 0.748]) {
    const x = t * w
    k.box(x, 1.354, 0.251, 1.017, 2.707, 0.078, '#514738')
    k.box(x, 1.481, 0.296, 0.837, 2.206, 0.042, 'shopWindow:#746759')
    k.cyl(x - 0.318, 1.228, 0.36, 0.022, 0.022, 0.671, 'metal:#b79b65', 8)
  }
}
function balcony(k: Kit, x: number, y: number, z: number, w: number) {
  k.box(x, y, z + 0.16, w + 0.12, 0.085, 0.37, sill)
  for (let i = 0; i <= 10; i++) {
    const u = x + w * (i / 10 - 0.5)
    k.cyl(u, y + 0.295, z + 0.305, 0.012, 0.012, 0.568, iron, 6)
    if (i % 2 === 0) k.ball(u, y + 0.41, z + 0.305, 0.026, 0.048, 0.026, iron)
  }
  for (const dy of [0.086, 0.449, 0.595]) k.box(x, y + dy, z + 0.305, w + 0.06, 0.031, 0.033, iron)
  for (const side of [-1, 1]) k.box(x + side * w * 0.5, y + 0.595, z + 0.164, 0.033, 0.033, 0.323, iron)
}

export function shopTrim(k: Kit) {
  westShopTrim(k)
  for (const shop of shops) {
    const {
      edge: [a, b],
      shopTop: h,
      trim,
      file,
      depth: z = 0.096,
    } = shop
    const w = length(a, b),
      top = height(shop)
    k.at(a[0], buildingLevel(shop.id), a[1], yawOf(a, b), () => {
      k.box(w / 2, top - 0.052, z - 0.027, w, 0.128, 0.352, sill)
      k.box(w / 2, h, z + 0.015, w, 0.107, 0.417, trim)
      k.box(w / 2, h - 0.116, z + 0.025, w, 0.067, 0.261, trim)
      const bottom = shop.bottom ?? (file === '20' ? 0.372 : 0.136)
      if (file === '38') cornerTrim(k, w, h, top, z)
      else k.box(w / 2, bottom / 2, z - 0.046, w, bottom, 0.239, trim)
      if (file === 'past') k.at((w * (1 + sageEnd)) / 2, 0, 0, 0, () => boutique(k, w * (1 - sageEnd), h, 30))
      if (file === 'sage' || file === '32')
        k.at(w / 2, 0, 0, 0, () => boutique(k, w, h, file === '32' ? 32 : 29))
      if (file === '27') jigsaw(k, w, h)
      for (const t of file === '13' || file === '14' ? [] : (shop.post ?? []))
        k.box(
          w * t,
          (h - (file === '20' ? 1.1 : 0.08)) / 2,
          z + 0.048,
          0.115,
          h - (file === '20' ? 1.1 : 0.08),
          0.163,
          trim
        )
      for (const t of [0.008, 0.992]) {
        k.box(w * t, top / 2, z * 0.5, 0.128, top, z + 0.045, trim)
        if (t === 0.008 && file !== '38') {
          k.cyl(w * t, top / 2, z + 0.098, 0.046, 0.056, top, iron, 8)
          for (let y = 0.53; y < top; y += 2.87) k.cyl(w * t, y, z + 0.098, 0.068, 0.068, 0.09, iron, 8)
        }
      }
      for (const t of shop.bay ?? []) {
        const fw = Math.min((w / (shop.bay!.length + 1)) * 0.694, 1.59)
        const balconyPresent = ['27', '32', '16', '13'].includes(file)
        const rows = ['13', '16'].includes(file) ? 3 : 2
        for (let i = 0; i < rows; i++) {
          const y = h + ((top - h) * (i + 0.15)) / rows
          if (i === 0 && balconyPresent) balcony(k, t * w, y, z, fw)
          else k.box(t * w, y, z + 0.047, fw + 0.075, 0.076, 0.174, sill)
        }
      }
      if (file === '20') {
        for (const t of [0.178, 0.43, 0.605, 0.793, 0.97])
          k.box(t * w, 1.58, z + 0.085, 0.115, 2.57, 0.111, iron)
        for (const y of [0.3, 2.85]) k.box(w / 2, y, z + 0.077, w, 0.064, 0.116, iron)
        k.box(w * 0.3, 1.425, z + 0.109, 3.87, 2.81, 0.067, '#191516')
        for (const t of [-1, 1]) {
          const x = w * 0.3 + t * 0.19
          k.cyl(x, 1.195, z + 0.264, 0.024, 0.024, 0.875, 'metal:#e4c481', 8)
          for (const y of [0.83, 1.56]) k.box(x, y, z + 0.214, 0.044, 0.044, 0.117, 'metal:#e4c481')
          k.box(w * 0.3 + t * 0.813, 0.22, z + 0.173, 1.54, 0.22, 0.023, 'metal:#786850')
        }
        k.sign(w * 0.3 + 0.813, 1.655, z + 0.18, 0.51, 0.213, 'OPEN', '#ebe0ca', '#453738')
        for (const t of [-1, 1]) k.box(w * 0.3 + t * 0.813, 1.41, z + 0.152, 1.51, 2.6, 0.033, 'glass:#64584a')
      }
      if (file === 'past' || file === 'sage')
        for (let j = 1; j <= 2; j++)
          k.box(w * 0.5, h + ((top - h) * j) / 3, z + 0.045, w, 0.18, 0.21, 'brick:#ac714d')
      if (file === '14') {
        for (const [x, span] of [
          [0.275, 0.32],
          [0.787, 0.236],
        ]) {
          k.box(w * x, top + 0.017, z - 0.15, w * span + 0.5, 0.101, 0.82, iron)
          const half = w * 0.226,
            rise = 2.19
          k.tri([w * x - half, top, z], [w * x + half, top, z], [w * x, top + rise, z], '#e3dccb')
          k.box(w * x, top + 0.777, z + 0.032, 1.16, 0.78, 0.055, 'sash:#e3ddcc')
          for (const t of [-1, 1])
            k.box(
              w * x + (t * half) / 2,
              top + rise / 2,
              z + 0.036,
              Math.hypot(half, rise),
              0.116,
              0.19,
              iron,
              0,
              0,
              -t * Math.atan2(rise, half)
            )
          for (const t of [-1, 1])
            k.box(w * (x + (t * span) / 2), (h + top) * 0.5, z + 0.049, 0.097, top - h, 0.13, iron)
        }
        for (const y of [h + 0.085, h + (top - h) * 0.49]) k.box(w * 0.5, y, z + 0.045, w, 0.117, 0.29, iron)
      }
    })
  }
}
