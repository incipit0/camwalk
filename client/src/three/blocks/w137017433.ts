import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// St Michael's Court forms the whole inside of the bend. Its stair oriels
// and stone doorways continue between the modern plate glass projections.
// https://greatercambridgeplanning-uat.azurewebsites.net/media/za5bj0tl/rose-crescent.pdf
// https://www.geograph.org.uk/photo/5293036
const limestone = 'stone:#e2d3b9'
const honey = 'stone:#caba9f'
const shadow = 'stone:#ad9b83'
const lead = 'metal:#464444'
const gilt = 'metal:#d3a55b'
const ink = '#19181a'
const ivory = '#fff4db'
const orange = '#e95317'
const yellow = '#ffbc22'
const sides = [-1, 1]
const serif = { weight: 500, height: 0.84, tracking: 0.08, border: false }
const sans = { ...serif, font: 'Arial', weight: 800 }

function lights(k: Kit, x: number, y: number, n: number, depth: number) {
  const w = n * 0.58
  k.box(x, y, depth + 0.03, w + 0.2, 2.16, 0.12, shadow)
  k.box(x, y, depth + 0.105, w, 1.93, 0.052, 'leaded:#4c5152')
  for (let i = 0; i <= n; i++) k.box(x - w / 2 + i * 0.58, y, depth + 0.157, 0.096, 2.04, 0.148, limestone)
  for (const dy of [-1, 0.41, 1]) {
    k.box(x, y + dy, depth + 0.169, w + 0.19, 0.102, 0.168, limestone)
  }
  k.box(x, y - 1.099, depth + 0.16, w + 0.36, 0.108, 0.32, honey)
  k.box(x, y + 1.102, depth + 0.156, w + 0.32, 0.093, 0.26, limestone)
}

function college(k: Kit, w: number, h: number, bays: number, oriel = -1) {
  for (const y of [3.65, h - 0.72, h - 0.092]) {
    k.box(0, y, 0.086, w + 0.046, 0.127, 0.217, honey)
    k.box(0, y + 0.089, 0.132, w + 0.055, 0.064, 0.279, limestone)
  }
  for (let i = 0; i < bays; i++) {
    const x = ((i + 0.5) / bays - 0.5) * w
    if (i === oriel) {
      k.box(x, (3.68 + h) / 2, 0.264, 2.3, h - 3.68, 0.593, limestone)
      for (const y of [3.72, 7.13, h - 0.54]) {
        k.box(x, y, 0.351, 2.46, 0.23, 0.779, honey)
        k.box(x, y + 0.14, 0.383, 2.54, 0.084, 0.871, limestone)
      }
      for (const s of sides) k.box(x + s * 0.785, 3.467, 0.327, 0.312, 0.676, 0.42, honey, 0.62)
    }
    for (const y of [5.46, 8.96]) lights(k, x, y, bays === 1 && w < 3 ? 2 : 3, i === oriel ? 0.55 : 0)
  }
}

function portal(k: Kit, frame: string) {
  k.box(0, 1.083, 0.053, 1.23, 2.166, 0.091, 'glass:#55493f')
  k.cyl(0, 2.16, 0.053, 0.613, 0.613, 0.091, 'glass:#50443a', 24, Math.PI / 2)
  for (const s of sides) {
    k.box(s * 0.724, 1.08, 0.128, 0.23, 2.16, 0.276, limestone)
    k.box(s * 0.581, 1.08, 0.122, 0.07, 2.16, 0.062, frame)
  }
  for (let i = -6; i <= 6; i++) {
    const a = (i * Math.PI) / 13
    k.box(
      0.722 * Math.sin(a),
      2.16 + 0.722 * Math.cos(a),
      0.135,
      0.183,
      0.242,
      0.286,
      i ? honey : limestone,
      0,
      0,
      -a
    )
  }
  for (const y of [0.115, 2.164]) k.box(0, y, 0.121, 1.22, 0.114, 0.083, frame)
  k.box(0, 0.052, 0.174, 1.27, 0.105, 0.397, shadow)
  k.rod(0.436, 0.917, 0.239, 0.436, 1.576, 0.239, 0.023, gilt)
  for (const y of [0.94, 1.553]) k.box(0.436, y, 0.187, 0.046, 0.052, 0.129, gilt)
}

// Black wrought-iron brackets carry diamond signs legible from both approaches.
function blade(k: Kit, label: string, bg: string, fg: string) {
  k.box(0, 3.8, 0.735, 0.059, 0.057, 1.404, lead)
  k.rod(0, 3.43, 0.053, 0, 3.8, 0.671, 0.019, lead)
  k.box(0, 3.13, 0.907, 0.091, 0.926, 0.926, lead, Math.PI / 4)
  k.box(0, 3.13, 0.907, 0.105, 0.849, 0.849, bg, Math.PI / 4)
  for (const s of sides)
    k.sign(s * 0.061, 3.13, 0.907, 0.925, 0.185, label, bg, fg, (s * Math.PI) / 2, bg === orange ? sans : serif)
}

// https://dulcis-cambridge.co.uk/
// https://www.theukhighstreet.com/store/5660/137753/325/
// The manufacturer's directory places Le Creuset at 15, unlike the old map POI.
// https://www.lecreuset.co.nz/en_NZ/stores/cop004.html
// https://www.visitcambridge.org/place/freckleface-home-fragrance/
// https://thedepartmentofmagicalgifts.co.uk/contact-us
// https://capturingcambridge.org/centre/trinity-street/18-rose-crescent-the-little-gift-shop-on-the-corner/
const units = [
  ['DULCIS', 'GELATO & PASTICCINI', '#e0eee4', '#203c35'],
  ['L’OCCITANE', 'EN PROVENCE', yellow, '#30221e'],
  ['JO MALONE', 'LONDON', ink, ivory],
  ['LE CREUSET', '', orange, ivory],
  ['Freckleface', 'HOME FRAGRANCE', '#faf5e9', '#28251f'],
  ['THE DEPARTMENT', 'OF MAGICAL GIFTS', '#471e24', '#f7cd78'],
  ['The Little Gift Shop', 'ON THE CORNER', '#24414a', ivory],
]

function display(k: Kit, w: number, unit: number) {
  const colours = ['#ed6322', '#cf3332', '#72a79d', '#f4cf6a', '#eee2c9', '#8377a1']
  const n = Math.max(2, Math.floor(w / (unit === 3 ? 0.52 : 0.33)))
  for (let row = 0; row < 3; row++) {
    const y = 0.617 + row * 0.466
    k.box(0, y - 0.021, 0.235, w, 0.042, 0.33, unit >= 5 ? '#71412d' : ivory)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      const tint = colours[(row * 2 + i) % colours.length]
      if (unit === 3) {
        k.cyl(x, y + 0.08, 0.247, 0.157, 0.138, 0.16, tint)
        k.cyl(x, y + 0.181, 0.247, 0.128, 0.168, 0.044, tint)
        k.cyl(x, y + 0.22, 0.247, 0.035, 0.029, 0.034, ink)
        for (const s of sides) k.box(x + s * 0.168, y + 0.142, 0.247, 0.088, 0.028, 0.114, tint)
      } else if (unit === 0) {
        k.cyl(x, y + 0.051, 0.262, 0.112, 0.107, 0.102, i % 2 ? '#c98959' : '#663c30')
        k.ball(x, y + 0.105, 0.262, 0.111, 0.063, 0.109, row ? ivory : tint)
        k.ball(x, y + 0.172, 0.262, 0.039, 0.045, 0.041, '#be253b')
      } else if (unit >= 5 || (unit === 2 && i % 2)) {
        k.box(x, y + 0.117, 0.242, 0.266, 0.234, 0.182, unit === 2 ? ivory : tint)
        k.box(x, y + 0.117, 0.336, 0.043, 0.234, 0.012, unit === 2 ? ink : gilt)
        k.box(x, y + 0.142, 0.337, 0.266, 0.035, 0.012, unit === 2 ? ink : gilt)
      } else {
        const h = 0.17 + 0.061 * ((i + row) % 3)
        k.cyl(x, y + h / 2, 0.247, 0.078, 0.078, h, unit === 1 ? tint : '#dbb672')
        k.box(x, y + h / 2, 0.322, 0.114, 0.106, 0.022, ivory)
        if (unit === 4) {
          for (const d of [-0.053, 0, 0.053]) k.rod(x, y + h, 0.247, x + d, y + h + 0.146, 0.247, 0.006, ink)
        } else k.cyl(x, y + h + 0.03, 0.247, 0.04, 0.04, 0.06, unit === 2 ? 'metal:#dbcfc1' : ink)
      }
    }
  }
}

// The left-hand L'Occitane window in the street photograph is a single
// oversized perfume flacon with folded golden rays behind it.
function perfume(k: Kit, w: number) {
  const amber = 'metal:#d99124'
  k.box(0, 1.44, 0.121, w, 1.746, 0.048, 'glass:#ad8661')
  k.box(0, 0.616, 0.245, w, 0.084, 0.377, '#edbc62')
  for (let i = -14; i <= 14; i++) {
    const a = i * 0.125
    const len = 0.72 + 0.56 * Math.cos(a) ** 2
    k.box(
      (len * Math.sin(a)) / 2,
      1.072 + (len * Math.cos(a)) / 2,
      0.167,
      0.069,
      len,
      0.034,
      i % 2 ? amber : gilt,
      0,
      0,
      -a
    )
  }
  k.ball(0, 1.064, 0.271, 0.42, 0.43, 0.137, amber)
  k.ball(0, 1.069, 0.323, 0.374, 0.385, 0.103, 'glass:#efb334')
  k.cyl(0, 1.496, 0.264, 0.106, 0.115, 0.126, gilt)
  k.cyl(0, 1.617, 0.264, 0.144, 0.115, 0.134, '#932717')
  k.sign(0, 1.104, 0.434, 0.421, 0.172, 'L’OCCITANE', '#f9db9e', ink, 0, { ...serif, border: true })
}

function windowBay(k: Kit, w: number, unit: number, side: number) {
  const [name, line, bg, fg] = units[unit]
  const metal = unit === 2 ? ink : lead
  k.box(0, 0.267, 0.164, w, 0.53, 0.341, honey)
  k.box(0, 0.543, 0.23, w + 0.092, 0.084, 0.509, metal)
  k.box(0, 1.551, 0.052, w, 2.012, 0.076, unit ? 'shopWindow:#d4b593' : 'cafeWindow:#cba781')
  for (const s of sides) {
    k.box((s * w) / 2, 1.742, 0.214, 0.031, 2.317, 0.396, 'glass:#71808a')
    k.box((s * w) / 2, 1.742, 0.431, 0.043, 2.317, 0.042, metal)
  }
  k.box(0, 2.681, 0.22, w, 0.46, 0.429, bg)
  k.box(0, 2.431, 0.293, w, 0.034, 0.204, '!#ffde9a')
  k.box(0, 2.996, 0.231, w + 0.079, 0.068, 0.517, metal, 0.31)
  k.sign(
    0,
    line ? 2.747 : 2.68,
    0.444,
    w - 0.098,
    line ? 0.268 : 0.368,
    name,
    bg,
    fg,
    0,
    unit === 0 || unit === 3 ? sans : serif
  )
  if (line) k.sign(0, 2.541, 0.444, w - 0.109, 0.14, line, bg, fg, 0, { ...serif, tracking: 0.155 })
  if (unit === 1 && side === -1) perfume(k, w - 0.029)
  else display(k, w - 0.072, unit)
}

// The relief above the entrance to no. 18 is flanked by winged
// figures. Capturing Cambridge documents both the shield and surround.
// https://cms.capturingcambridge.org/wp-content/uploads/2018/01/Screenshot-2022-01-02-at-12.03.02.jpg
function giftDoor(k: Kit) {
  k.box(0, 1.359, 0.034, 1.415, 2.714, 0.063, 'shopWindow:#dec6a8')
  k.box(0, 0.071, 0.215, 1.548, 0.123, 0.458, 'portland:#c2b396')
  for (const y of [0.197, 2.233, 2.681]) k.box(0, y, 0.096, 1.353, 0.083, 0.087, lead)
  for (const s of sides) {
    k.box(s * 0.609, 1.362, 0.096, 0.078, 2.631, 0.093, lead)
    k.box(s * 0.694, 1.351, 0.215, 0.054, 2.669, 0.396, 'glass:#838476', 0, 0.282 * s)
    k.box(s * 0.817, 1.407, 0.202, 0.174, 2.744, 0.412, honey)
    for (const y of [0.147, 0.247, 2.581, 2.706]) k.box(s * 0.816, y, 0.263, 0.223, 0.1, 0.428, limestone)
    for (let i = 0; i < 8; i++) k.box(s * 0.825, 0.397 + i * 0.281, 0.413, 0.165, 0.006, 0.014, shadow)
    k.box(s * 0.708, 1.427, 0.422, 0.046, 2.417, 0.048, limestone)
  }
  k.rod(0.474, 1.026, 0.186, 0.474, 1.52, 0.186, 0.019, gilt)
  for (const y of [1.026, 1.52]) k.rod(0.474, y, 0.186, 0.474, y, 0.092, 0.018, gilt)
  for (let i = -7; i <= 7; i++) {
    const a = (i / 15) * Math.PI
    k.box(0.703 * Math.sin(a), 2.234 + 0.353 * Math.cos(a), 0.24, 0.166, 0.16, 0.42, limestone, 0, 0, -a)
  }
}
function cornerRelief(k: Kit) {
  const dark = 'stone:#806f5d'
  k.box(0, 3.134, 0.153, 1.894, 0.794, 0.311, dark)
  for (const y of [2.747, 3.534]) {
    k.box(0, y, 0.237, 2.015, 0.088, 0.506, limestone)
    k.box(0, y - 0.054, 0.179, 1.937, 0.052, 0.429, honey)
  }
  k.box(0, 3.126, 0.337, 0.426, 0.384, 0.134, honey)
  k.ball(0, 2.994, 0.336, 0.217, 0.146, 0.087, honey)
  for (const s of sides) {
    k.box(s * 0.884, 3.133, 0.201, 0.088, 0.704, 0.42, limestone)
    k.box(s * 0.523, 3.124, 0.344, 0.154, 0.279, 0.128, honey, 0, 0, -s * 0.084)
    k.ball(0.539 * s, 3.337, 0.375, 0.073, 0.091, 0.071, limestone)
    k.rod(0.492 * s, 3.21, 0.38, 0.267 * s, 3.326, 0.391, 0.032, limestone)
    for (let i = 0; i < 5; i++) {
      const x = 0.593 + i * 0.036
      k.rod(0.573 * s, 3.247, 0.355, x * s, 2.916 + 0.052 * i, 0.333, 0.027, honey)
    }
    for (const t of sides) k.rod(0.531 * s, 3.054, 0.39, s * (0.53 + t * 0.091), 2.864, 0.362, 0.037, limestone)
    k.rod(0.248 * s, 3.334, 0.396, 0.231 * s, 2.974, 0.412, 0.024, shadow)
    k.rod(0.234 * s, 2.966, 0.412, 0.029 * s, 2.836, 0.408, 0.023, honey)
    k.box(0.051 * s, 3.073, 0.409, 0.097, 0.093, 0.033, shadow, 0, 0, s * 0.112)
    for (let i = 0; i < 8; i++)
      k.ball(
        s * (0.277 + 0.031 * Math.sin(i * 1.282)),
        2.937 + i * 0.051,
        0.407,
        0.031,
        0.041,
        0.028,
        limestone
      )
  }
  for (let i = 0; i < 7; i++)
    k.ball(
      0.056 * Math.sin(i * 0.897),
      3.204 + 0.056 * Math.cos(i * 0.897),
      0.414,
      0.029,
      0.031,
      0.023,
      limestone
    )
}
// October 2018, Trinity Street towards Rose Crescent. The entrance
// sits between a leaded light and the round stone pier with its niche.
function littleGiftShop(k: Kit, w: number) {
  const end = w / 2
  k.at(end - 2.114, 0, 0, 0, () => giftDoor(k))
  k.at(-end + 1.941, 0, 0, 0, () => windowBay(k, 3.208, 6, -1))
  k.box(0.447, 1.404, 0.069, 0.597, 1.205, 0.156, shadow)
  k.box(0.447, 1.445, 0.16, 0.44, 1.11, 0.039, 'leaded:#332f29')
  k.cyl(0.447, 2.001, 0.16, 0.22, 0.22, 0.038, 'leaded:#332f29', 14, Math.PI / 2)
  k.box(0.447, 1.519, 0.213, 0.044, 1.227, 0.066, lead)
  k.box(0.447, 0.852, 0.129, 0.713, 0.107, 0.267, honey)
  k.rod(0.447, 3.456, 0.04, 0.447, 3.456, 1.123, 0.027, lead)
  k.at(0.447, 0, 0.738, Math.PI / 2, () => {
    k.box(0, 2.964, 0, 0.672, 0.672, 0.057, ivory, 0, 0, Math.PI / 4)
    for (const s of sides) {
      const lines = ['THE', 'LITTLE', 'GIFT SHOP', 'ON THE', 'CORNER']
      lines.forEach((text, i) =>
        k.sign(
          0,
          3.155 - i * 0.097,
          0.032 * s,
          0.267 + (2 - Math.abs(i - 2)) * 0.154,
          0.091,
          text,
          ivory,
          ink,
          s < 0 ? Math.PI : 0,
          serif
        )
      )
    }
    k.cyl(0, 3.609, 0, 0.143, 0.093, 0.284, '!#ffd493', 5)
    k.cyl(0, 3.794, 0, 0.036, 0.171, 0.092, lead, 5)
  })
  k.at(end - 0.524, 0, -0.069, 0.574, () => {
    k.cyl(0, 1.374, 0, 0.586, 0.592, 2.751, honey, 18)
    for (let i = 0; i <= 8; i++) k.cyl(0, 0.132 + i * 0.316, 0, 0.594, 0.595, 0.009, shadow, 18)
    k.at(0, 0, 0.329, 0, () => cornerRelief(k))
    for (const y of [2.607, 3.624, 5.413]) k.cyl(0, y, 0.115, 0.783, 0.704, 0.138, limestone, 12)
    for (let i = -4; i <= 4; i++)
      k.at(0, 0, 0.115, i * 0.27, () => {
        k.box(0, 2.492, 0.661, 0.049, 0.178, 0.146, honey)
        k.cyl(0, 5.226, 0.676, 0.078, 0.014, 0.328, honey, 5)
      })
    k.box(0, 4.512, 0.239, 0.849, 1.746, 0.218, 'stone:#796e5c')
    for (const s of sides) {
      k.cyl(0.487 * s, 4.514, 0.389, 0.056, 0.077, 1.811, limestone, 7)
      k.rod(0.071 * s, 4.276, 0.563, 0.134 * s, 3.742, 0.696, 0.077, honey, 7)
      k.rod(0.154 * s, 4.76, 0.618, 0.229 * s, 4.487, 0.699, 0.066, limestone, 7)
      k.rod(0.229 * s, 4.487, 0.699, 0.061 * s, 4.624, 0.837, 0.058, honey, 7)
    }
    k.cyl(0, 4.442, 0.597, 0.164, 0.224, 0.587, limestone, 9)
    k.ball(0, 4.866, 0.632, 0.119, 0.168, 0.136, honey)
    k.cyl(0, 4.978, 0.627, 0.106, 0.163, 0.097, limestone, 9)
  })
}
function boutique(k: Kit, w: number, unit: number) {
  if (unit === 6) return littleGiftShop(k, w)
  const [name, , bg, fg] = units[unit]
  portal(k, unit === 2 ? ink : lead)
  const span = (w - 2.21) / 2
  for (const s of sides) k.at(s * (0.882 + span / 2), 0, 0, 0, () => windowBay(k, span, unit, s))
  blade(k, unit === 5 ? 'MAGICAL GIFTS' : name, bg, fg)
  k.cyl(w / 2 - 0.119, 5.395, 0.131, 0.062, 0.062, 10.79, lead)
}

export default {
  id: 'w137017433',
  name: '12–18 Rose Crescent',
  view: [101.53, -210.8, 94.17, -218.52, 3.27],
  wall: limestone,
  roof: 'slate:#8e9099',
  facade(k, { w, h, yaw, z }) {
    if (yaw > 1.8 && yaw < 1.9) {
      college(k, w, h, 8, 4)
      for (let i = 0; i < 4; i++) k.at(((i - 1.5) * w) / 4, 0, 0, 0, () => boutique(k, w / 4, i))
    } else if (yaw > 1.9 && yaw < 2) {
      college(k, w, h, 5, 3)
      k.at(-w / 4, 0, 0, 0, () => boutique(k, w / 2, 4))
      k.at(w / 4, 0, 0, 0, () => {
        portal(k, lead)
        for (const s of sides) lights(k, s * 2.186, 1.778, 3, 0)
      })
    } else if (yaw > 2 && yaw < 2.95) {
      college(k, w, h, 1)
      lights(k, 0, 1.745, w < 3 ? 2 : 3, 0)
    } else if (yaw > 2.95 && z < -248) {
      college(k, w, h, 9, 2)
      const span = w / 3
      k.at(-span, 0, 0, 0, () => {
        portal(k, lead)
        for (const s of sides) lights(k, s * 2.581, 1.769, 3, 0)
      })
      boutique(k, span, 5)
      k.at(span, 0, 0, 0, () => boutique(k, span, 6))
    } else if (Math.sin(yaw) < -0.953 && z < -241 && w > 9) {
      // Trinity Street return of St Michael’s Court.
      college(k, w, h, 3, 2)
      for (const s of [-1, 0, 1]) lights(k, (s * w) / 3, 1.762, 3, 0)
      for (const y of [0.184, 0.485, 3.109]) k.box(0, y, 0.123, w, 0.087, 0.261, honey)
      for (const s of sides) {
        for (let i = 0; i < 11; i++)
          k.box(
            s * (w / 2 - 0.185),
            0.16 + i * 0.303,
            0.077,
            i % 2 ? 0.37 : 0.249,
            0.297,
            0.168,
            i % 3 ? honey : limestone
          )
      }
    } else return false
    return true
  },
} satisfies BuildingDetail
