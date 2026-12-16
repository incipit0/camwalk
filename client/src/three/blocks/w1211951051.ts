import { spray } from './planting'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The 2024 view shows the terrace to the right of the old showroom.
// https://capturingcambridge.org/centre/market-street/23-24-market-street/
// https://cambridgefoodies.me.uk/2023/07/23/flat-iron-comes-to-cambridge/
// https://flatironsteak.co.uk/restaurant/cambridge/
// https://www.varsity.co.uk/lifestyle/18283
const green = '#20332f'
const trim = '#344943'
const wood = '#94512e'
const dark = '#291d1a'
const linen = '#fff4dc'
const brass = 'metal:#c39562'
const brick = 'brick:#b77359'
const clay = '#814b39'
const sides = [-1, 1]
const sans = { font: 'Arial, sans-serif', weight: 400, height: 0.83, border: false }

function menu(k: Kit, x: number, y: number, z: number, width: number) {
  k.box(x, y, z, width, 0.502, 0.078, wood)
  k.box(x, y, z + 0.043, width - 0.055, 0.447, 0.015, linen)
  for (let i = 0; i < 9; i++) {
    k.box(
      x,
      y + 0.172 - 0.043 * i,
      z + 0.054,
      width * (i % 3 ? 0.68 : 0.48),
      i % 3 ? 0.006 : 0.015,
      0.008,
      dark
    )
  }
}

// The separate basement stairwell is framed by two menu cases.
function annies(k: Kit) {
  const script = { font: '"Brush Script MT", "Segoe Script", cursive', height: 0.98, border: false }
  k.box(0, 1.78, 0.04, 1.61, 3.56, 0.1, '#161115')
  for (const s of sides) {
    k.box(s * 0.644, 1.757, 0.245, 0.33, 3.514, 0.462, wood)
    menu(k, s * 0.644, 1.53, 0.493, 0.294)
    k.rod(s * 0.433, 0.778, 0.134, s * 0.433, 1.182, 0.467, 0.023, brass)
  }
  k.box(0, 2.873, 0.234, 1.61, 1.34, 0.5, wood)
  for (let i = 0; i < 8; i++) k.box(0, 2.281 + 0.166 * i, 0.489, 1.518, 0.011, 0.013, '#67341b')
  k.sign(-0.131, 3.135, 0.501, 1.095, 0.436, 'Butch', wood, linen, 0, script)
  k.sign(0.046, 2.739, 0.503, 1.257, 0.394, 'Annie’s', wood, linen, 0, script)
  k.sign(0.125, 2.445, 0.504, 0.911, 0.158, 'BURGERS & RIBS', wood, linen, 0, sans)
  k.box(0, 3.528, 0.529, 1.593, 0.034, 0.041, '!#ffdeb0')
  // Neon burger over the handrails.
  for (const y of [1.318, 1.382, 1.47]) k.box(0, y, 0.115, 0.388, 0.023, 0.018, '!#ffa547')
  for (const s of sides) {
    k.rod(s * 0.19, 1.47, 0.114, s * 0.09, 1.563, 0.114, 0.013, '!#ff9843')
    k.rod(s * 0.09, 1.563, 0.114, 0, 1.576, 0.114, 0.013, '!#ff9843')
  }
}

function tiledPier(k: Kit, x: number) {
  k.box(x, 1.346, 0.283, 0.395, 2.692, 0.575, '#93a89a')
  const tiles = ['glass:#006942', 'glass:#005337', 'glass:#00724e', 'glass:#075940']
  for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 2 + (i % 2); j++) {
      const half = i % 2 && j !== 1
      const dx = i % 2 ? (j - 1) * 0.148 : (j - 0.5) * 0.198
      k.box(x + dx, i * 0.09 + 0.045, 0.573, half ? 0.094 : 0.192, 0.085, 0.019, tiles[(i * 3 + j * 2) % 4])
    }
  }
  for (const s of sides) k.box(x + s * 0.201, 1.35, 0.281, 0.022, 2.7, 0.583, '#045739')
  k.box(x, 3.12, 0.49, 0.414, 0.84, 0.171, trim)
  k.box(x, 3.12, 0.577, 0.308, 0.724, 0.027, green)
  k.box(x, 3.12, 0.595, 0.102, 0.157, 0.047, trim)
}

function foliage(k: Kit, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const t = i * 2.4 + 5 * x
    const u = x + Math.sin(t) * 0.063,
      v = y - 0.072 * i
    k.rod(x, v + 0.081, z, u, v, z + 0.01, 0.009, '#475530')
    spray(k, u, v, z + Math.cos(t) * 0.052, 0.147 + 0.026 * Math.cos(t))
  }
}

function pane(k: Kit, a: number, b: number, displayMenu = false) {
  const w = b - a
  const x = (a + b) / 2
  k.box(x, 1.459, 0.122, w, 2.461, 0.214, 'cafeWindow:#865637')
  k.box(x, 0.161, 0.231, w, 0.322, 0.451, green)
  for (const y of [0.342, 2.65]) k.box(x, y, 0.277, w, 0.088, 0.497, wood)
  for (const u of [a + 0.046, b - 0.046]) k.box(u, 1.489, 0.369, 0.092, 2.275, 0.268, wood)
  const folds = Math.round((w - 0.16) / 0.081)
  const step = (w - 0.16) / folds
  for (let i = 0; i < folds; i++)
    k.box(
      a + 0.08 + (i + 0.5) * step,
      0.644,
      0.409,
      step * 1.19,
      0.523,
      0.025,
      i % 2 ? linen : '#e2d8c9',
      0,
      (i % 2 ? -1 : 1) * 0.49
    )
  if (displayMenu) {
    for (const s of sides) k.cyl(x + s * 0.301, 2.165, 0.385, 0.005, 0.005, 0.963, brass)
    menu(k, x, 1.392, 0.386, 0.674)
    k.sign(x, 1.703, 0.429, 0.674, 0.141, 'FLAT IRON', wood, linen, 0, sans)
  } else {
    k.cyl(x, 2.417, 0.334, 0.009, 0.009, 0.461, brass)
    k.cyl(x, 2.145, 0.334, 0.083, 0.186, 0.133, brass)
    k.ball(x, 2.081, 0.334, 0.123, 0.068, 0.098, '!#ffc476')
    if (a > 7) {
      k.box(x, 0.971, 0.33, w - 0.17, 0.065, 0.19, wood)
      for (const s of sides) {
        const u = x + s * w * 0.249
        k.cyl(u, 1.122, 0.331, 0.115, 0.085, 0.248, '#bf7851')
        foliage(k, u, 1.592, 0.321, 6)
      }
    }
  }
}

function entrance(k: Kit) {
  k.box(0.26, 1.35, 0.061, 1.157, 2.7, 0.107, 'glass:#382f30')
  for (const x of [-0.27, 0.789]) k.box(x, 1.35, 0.134, 0.087, 2.7, 0.1, wood)
  for (const y of [0.19, 2.129, 2.599]) k.box(0.26, y, 0.133, 1.106, y < 1 ? 0.27 : 0.084, 0.104, wood)
  k.cyl(-0.144, 1.116, 0.206, 0.023, 0.023, 0.558, brass)
  // Diamond tiles run beneath the rounded return of the left display.
  k.box(0, 0.052, 0.332, 1.67, 0.104, 0.615, green)
  for (let j = 0; j < 3; j++)
    for (let i = -4; i <= 4; i++)
      k.box(i * 0.176, 0.112, 0.18 + j * 0.176, 0.124, 0.016, 0.124, linen, 0, Math.PI / 4)
  const step = Math.PI / 18
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) * step
    k.at(-0.828 + 0.448 * Math.sin(t), 0, 0.044 + 0.448 * Math.cos(t), t, () => {
      k.box(0, 1.496, 0, 0.08, 2.273, 0.035, 'glass:#67554b')
      k.box(0, 0.211, -0.038, 0.083, 0.227, 0.089, green)
      for (const y of [0.341, 2.651]) k.box(0, y, 0.006, 0.092, 0.086, 0.094, wood)
    })
  }
}

function shopfront(k: Kit, w: number) {
  k.box(w / 2, 3.536, 0.218, w, 1.711, 0.493, green)
  for (const y of [3.537, 4.293, 4.401]) k.box(w / 2, y, 0.255, w, 0.079, 0.593, trim)
  k.at(0.806, 0, 0, 0, () => annies(k))
  for (const x of [1.818, 6.599, 10.368, w - 0.21]) tiledPier(k, x)
  pane(k, 2.02, 3.38)
  k.at(4.208, 0, 0, 0, () => entrance(k))
  pane(k, 5.039, 6.402, true)
  pane(k, 6.805, 10.17)
  pane(k, 10.568, w - 0.412)
  k.sign(4.208, 3.1, 0.479, 2.176, 0.423, 'FLAT IRON', green, linen, 0, sans)
  for (const x of [0.59, w - 0.59])
    k.sign(x, 3.872, 0.48, 0.483, 0.246, '23', green, linen, 0, { height: 0.86 })
  // Double-sided projecting sign, visible along the street.
  k.rod(11.551, 3.821, 0.44, 11.551, 3.821, 1.199, 0.024, green)
  k.box(11.551, 3.443, 0.909, 0.064, 0.763, 0.578, green)
  for (const s of sides)
    for (const word of ['FLAT', 'IRON'])
      k.sign(
        11.551 + s * 0.037,
        word === 'FLAT' ? 3.603 : 3.283,
        0.909,
        0.503,
        0.321,
        word,
        linen,
        green,
        (s * Math.PI) / 2,
        sans
      )
  for (const x of [3.669, 4.747]) {
    k.rod(x, 3.745, 0.461, x, 3.817, 0.872, 0.019, brass)
    k.cyl(x, 3.757, 0.872, 0.023, 0.024, 0.123, brass)
    k.ball(x, 3.641, 0.872, 0.141, 0.11, 0.141, 'metal:#393234')
    k.cyl(x, 3.588, 0.872, 0.136, 0.136, 0.021, '!#ffe1a0')
  }
  // Garden trellis continues out over the single-storey wing.
  for (const y of [4.532, 5.66, 6.804]) k.box((7.1 + w) / 2, y, 0.16, w - 7.1, 0.041, 0.062, trim)
  for (let i = 0; i <= 10; i++) {
    const u = 7.159 + ((w - 7.284) * i) / 10
    k.box(u, 5.59, 0.163, 0.046, 2.423, 0.047, trim)
    foliage(k, u, 4.784, 0.488, 6 + ((i * 7) % 15))
    foliage(k, u + 0.256, 4.671, 0.478, 6 + ((i * 5) % 8))
    if (i % 3 === 0) foliage(k, u, 6.744, 0.163, 31)
  }
}

function casement(k: Kit, x: number, y: number, w: number, h: number, attic = false) {
  k.box(x, y, 0.139, w, h, 0.108, 'glass:#7c8086')
  for (const s of [-1, 0, 1]) k.box(x + (s * w) / 2, y, 0.21, 0.071, h, 0.062, linen)
  for (const s of sides) {
    k.box(x, y + (s * h) / 2, 0.21, w + 0.072, 0.08, 0.075, linen)
    k.box(x + s * (w / 2 + 0.115), y, 0.172, 0.154, h + 0.356, 0.207, clay)
  }
  if (!attic) k.box(x, y + h * 0.174, 0.217, w, 0.073, 0.062, linen)
  k.box(x, y + h / 2 + 0.119, 0.183, w + 0.396, 0.168, 0.234, clay)
  k.box(x, y - h / 2 - 0.096, 0.197, w + 0.307, 0.094, 0.286, '#ab8266')
}

function showroom(k: Kit, w: number) {
  k.box(0, 6.083, 0.041, w, 3.31, 0.12, green)
  for (const y of [4.481, 7.061, 7.212, 7.657, 7.778]) k.box(0, y, 0.205, w, 0.101, 0.491, trim)
  for (const x of [-3.307, -2.966, -1, 1, 2.966, 3.307]) {
    k.box(x, 6.07, 0.217, 0.291, 3.12, 0.327, green)
    k.box(x, 5.832, 0.391, 0.191, 1.939, 0.038, trim)
    for (const y of [4.661, 6.927, 7.122]) k.box(x, y, 0.281, 0.358, 0.118, 0.377, trim)
  }
  for (const x of [-2, 0, 2]) {
    k.box(x, 5.759, 0.151, 1.771, 2.507, 0.081, 'glass:#455149')
    for (const s of sides) {
      const u = x + s * 0.64
      k.box(u, 5.74, 0.23, 0.028, 2.465, 0.036, '#4f9364')
      k.cyl(u, 4.655, 0.29, 0.137, 0.094, 0.246, '#b77351')
      foliage(k, u, 5.13 + s * 0.125, 0.298, 6)
      foliage(k, u, 6.942, 0.267, 7 + 3 * s)
    }
    k.cyl(x, 6.587, 0.274, 0.009, 0.009, 0.772, brass)
    k.ball(x, 6.099, 0.275, 0.119, 0.126, 0.119, '!#ffd898')
    casement(k, x, 8.801, 1.279, 1.838)
  }
  // Terracotta scrolls flank the attic casement. A sunburst fills the pediment.
  k.box(0, 9.909, -0.114, w, 1.043, 0.461, brick)
  k.box(0, 10.379, 0.078, w + 0.046, 0.157, 0.434, clay)
  k.box(0, 11.876, -0.153, 3.294, 2.941, 0.534, brick)
  casement(k, 0, 11.959, 0.912, 1.249, true)
  for (const s of sides) {
    k.box(s * 1.426, 11.884, 0.153, 0.403, 2.892, 0.224, clay)
    for (let j = 0; j < 12; j++) {
      const t = (j + 0.5) / 12
      const x = s * (1.621 + t * (w / 2 - 1.644))
      const h = 0.81 + 1.471 * (1 - t) ** 2
      k.box(x, 10.43 + h / 2, -0.127, 0.165, h, 0.432, brick)
      k.box(x, 10.43 + h, -0.066, 0.232, 0.143, 0.538, clay, 0, 0, -s * Math.atan(1.51 * (1 - t)))
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 16
    const b = (Math.PI * (i + 1)) / 16
    const x = 1.402 * Math.cos(a),
      y = 13.357 + 1.074 * Math.sin(a)
    const u = 1.402 * Math.cos(b),
      v = 13.357 + 1.074 * Math.sin(b)
    k.tri([0, 13.34, 0.121], [x, y, 0.121], [u, v, 0.121], clay)
    k.rod(x, y, 0.132, u, v, 0.132, 0.119, clay)
    k.rod(0, 13.353, 0.151, x, y, 0.152, 0.028, '#aa6d52')
  }
  k.box(0, 13.32, 0.063, 3.485, 0.191, 0.538, clay)
}

// Only the eastern section carries the slate ridge. Keep the outer ground
// plan intact for the lower wing and terrace deck.
function division([x, z]: Vec2, end: Vec2): Vec2 {
  return [x + (end[0] - x) * 0.553, z + (end[1] - z) * 0.553]
}

export default {
  id: 'w1211951051',
  name: 'Flat Iron & Butch Annie’s',
  aliases: ['Flat Iron', 'Flat Iron Cambridge', 'Butch Annie’s', '23 Market Street'],
  view: [155, -221.56, 160.56, -215.0, 3.682],
  wall: brick,
  roof: 'slate:#83838a',
  shell(b) {
    const [a, c, d, e] = b.points
    return { ...b, points: [division(e, a), division(d, c), d, e] }
  },
  extra(k, b) {
    const [a, c, d, e] = b.points
    const front = division(e, a),
      back = division(d, c)
    const y = 4.375
    k.tri([front[0], y, front[1]], [a[0], y, a[1]], [c[0], y, c[1]], '#685c54')
    k.tri([front[0], y, front[1]], [c[0], y, c[1]], [back[0], y, back[1]], '#685c54')
    for (const [p, q] of [
      [front, a],
      [a, c],
      [c, back],
    ]) {
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
        k.box(0, y / 2, -0.115, length(p, q) + 0.015, y, 0.23, brick)
      )
    }
    k.at(e[0], 0, e[1], yawOf(e, a), () => shopfront(k, length(e, a)))
  },
  facade(k, { w, z, x }) {
    if (z < -214) showroom(k, w)
    else if (w > 12 && x < 164) {
      for (const u of [-6.17, -4.18, -1.99, 1.77, 4.66]) {
        casement(k, u, 8.283, 1.12, 1.623)
        casement(k, u, 5.862, 1.12, 1.89)
      }
    }
    return true
  },
} satisfies BuildingDetail
