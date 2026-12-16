import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// St Edward's Passage and Peas Hill. The west end includes a lower projection
// beyond the tower, whose square crown is visible in the survey at (63,-73).
// https://historicengland.org.uk/listing/the-list/list-entry/1126076
// https://www.stedwardscambridge.co.uk/history
// https://www.boatwrightgenealogy.com/church14.html
// https://www.geograph.org.uk/photo/7798653
// https://heritage.churchofengland.org/buildings/4527
// https://www.greatercambridgeplanning.org/media/k0jauivd/st-edward-s-passage.pdf
// https://www.gazetadopovo.com.br/vozes/franklin-ferreira/cambridge-e-a-memoria-da-reforma-na-inglaterra/
const stone = 'portland:#d7c8ad'
const lime = '#d6c9b0'
const reveal = '#887d6b'
const iron = 'metal:#343638'
const dark = '#272523'
const glass = 'leaded:#50606b'
const sides = [-1, 1]
type V = [number, number, number]

// Construct the two halves of a pointed arch. The inset glass sits behind
// the moulded stone ribs, which can also be used on their own for tracery.
function arch(k: Kit, x: number, y: number, r: number, rise: number, z: number, band: number, fill?: string) {
  const n = r > 0.8 ? 8 : 4
  for (const s of sides) {
    let a: V = [x + s * r, y, 0.047]
    for (let j = 1; j <= n; j++) {
      const t = (j * Math.PI) / (3 * n)
      const b: V = [x + s * r * (2 * Math.cos(t) - 1), y + (rise * Math.sin(t) * 2) / Math.sqrt(3), 0.047]
      if (fill) k.tri([x, y, 0.047], a, b, fill)
      const dx = b[0] - a[0],
        dy = b[1] - a[1]
      k.box(
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        z / 2,
        Math.hypot(dx, dy) + band * 0.3,
        band,
        z,
        band < 0.1 ? lime : stone,
        0,
        0,
        Math.atan2(dy, dx)
      )
      a = b
    }
  }
}

function foil(k: Kit, x: number, y: number, r: number) {
  for (let j = 0; j < 4; j++) {
    const t = (j * Math.PI) / 2
    const u = x + Math.sin(t) * r * 0.48,
      v = y + Math.cos(t) * r * 0.48
    k.cyl(u, v, 0.083, r * 0.54, r * 0.54, 0.078, lime, 14, Math.PI / 2)
    k.cyl(u, v, 0.128, r * 0.41, r * 0.41, 0.03, glass, 14, Math.PI / 2)
  }
  k.cyl(x, y, 0.146, r * 0.37, r * 0.37, 0.025, glass, 12, Math.PI / 2)
}

function windowBay(k: Kit, x: number, sill: number, w: number, top: number, count: number, bell = false) {
  const r = w / 2,
    p = w / count,
    rise = w * 0.57,
    y = top - rise,
    h = y - sill
  const tint = bell ? dark : glass
  k.box(x, sill + h / 2, 0.021, w, h, 0.052, tint)
  arch(k, x, y, r, rise, 0.177, 0.184, tint)
  arch(k, x, y, r + 0.123, rise + 0.123, 0.238, 0.073)
  k.box(x, sill - 0.07, 0.091, w + 0.45, 0.154, 0.34, stone, 0.14)
  for (const s of sides) {
    k.box(x + s * (r + 0.045), y - h / 2, 0.052, 0.222, h, 0.21, stone)
    k.box(x + s * (r - 0.049), y - h / 2, 0.09, 0.059, h, 0.19, reveal)
    k.box(x + s * (r + 0.136), y, 0.106, 0.247, 0.134, 0.287, lime)
  }
  if (bell) {
    for (let j = 0; j < 9; j++)
      k.box(x, sill + ((j + 0.5) * h) / 9, 0.077, w - 0.12, h / 13, 0.103, '#544e45', -0.44)
  } else {
    for (let v = sill + 0.51; v < y; v += 0.51) k.box(x, v, 0.061, w, 0.029, 0.025, iron)
  }
  if (count === 1) return
  for (let i = 0; i < count; i++) {
    const u = x - r + i * p,
      mid = u + p / 2
    const spring = y - p * 0.25
    arch(k, mid, spring, p / 2 - 0.036, p * 0.54, 0.147, 0.081)
    if (i) {
      const peak = y + rise * Math.sqrt((4 - (1 + Math.abs(u - x) / r) ** 2) / 3)
      k.box(u, (sill + spring) / 2, 0.106, 0.114, spring - sill, 0.167, stone)
      k.box(u, (spring + peak) / 2, 0.084, 0.067, peak - spring, 0.104, lime)
    }
    if (count === 5) {
      foil(k, mid, y + p * (i === 2 ? 1.95 : i === 1 || i === 3 ? 1.29 : 0.57), p * 0.39)
      if (i > 0 && i < 4) arch(k, mid, y + p * 0.36, p / 2 - 0.034, p * 0.51, 0.132, 0.057)
    }
  }
  if (count === 3) foil(k, x, y + rise * 0.57, p * 0.49)
}

function entrance(k: Kit) {
  const oak = '#493329'
  k.box(0, 1, 0.025, 1.86, 2, 0.057, dark)
  arch(k, 0, 2, 0.94, 1.04, 0.204, 0.175, oak)
  for (let i = -6; i < 6; i++) {
    const h = 2 + 1.04 * Math.sqrt((4 - (1 + (Math.abs(i + 0.5) + 0.5) / 6) ** 2) / 3)
    k.box((i + 0.5) * 0.151, h / 2, 0.068, 0.141, h, 0.044, i % 2 ? oak : '#503a2d')
  }
  for (const s of sides) {
    k.box(s * 1.143, 1, 0.106, 0.53, 2, 0.294, stone)
    for (const t of [0, 1]) {
      const x = s * (1.016 + t * 0.213),
        z = 0.215 + t * 0.086
      k.cyl(x, 1, z, 0.097, 0.097, 2, lime)
      for (const y of [0.261, 1.845, 1.972]) k.cyl(x, y, z, 0.135, 0.135, 0.091, stone)
    }
    for (const y of [0.59, 1.67]) {
      k.box(s * 0.57, y, 0.107, 0.62, 0.059, 0.038, iron)
      k.box(s * 0.246, y, 0.111, 0.104, 0.104, 0.046, iron, 0, 0, Math.PI / 4)
    }
    k.ball(s * 0.125, 1.07, 0.125, 0.058, 0.072, 0.053, 'metal:#ba9751')
    k.box(s * 1.158, 0.143, 0.138, 0.589, 0.286, 0.512, stone)
    k.box(s * 1.158, 2.025, 0.151, 0.594, 0.126, 0.547, lime)
  }
  for (const t of [0, 1, 2]) arch(k, 0, 2, 1.092 + t * 0.147, 1.21 + t * 0.147, 0.303 + t * 0.073, 0.137)
  k.box(0, 0.061, 0.346, 2.64, 0.122, 0.954, stone)
  k.rod(0, 4.16, 0, 0, 4.16, 0.56, 0.031, iron)
  k.box(0, 3.918, 0.55, 0.24, 0.324, 0.234, '!#f3dbaa')
  k.cyl(0, 4.117, 0.55, 0.052, 0.218, 0.13, iron, 4)
  k.box(0, 3.742, 0.55, 0.271, 0.055, 0.264, iron)
  k.box(-1.957, 1.618, 0.076, 1.019, 0.678, 0.142, iron)
  k.sign(-1.957, 1.618, 0.152, 0.957, 0.619, 'St Edward, King & Martyr', '#893929', '#f5e8ce')
}

function buttress(k: Kit, x: number) {
  for (const [base, high, d] of [
    [0, 0.84, 0.78],
    [0.84, 3.12, 0.597],
    [3.12, 5.19, 0.421],
  ]) {
    k.box(x, (base + high) / 2, d * 0.48, 0.54 + d * 0.19, high - base, d, stone)
    k.box(x, high + d * 0.149, d / 2, 0.637 + d * 0.19, 0.135, d + 0.123, lime, 0.31)
  }
}

function tower(k: Kit, h: number) {
  const brick = 'stock:#c9987b'
  k.box(0, (13.12 + h) / 2, 0, 6.51, 13.12 - h, 6.51, 'plaster:#d5bc93')
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2
    k.at(3.255 * Math.sin(yaw), 0, 3.255 * Math.cos(yaw), yaw, () => {
      windowBay(k, 0, 10.41, 1.56, 12.43, 2, true)
      if (i === 0 || i === 3) windowBay(k, 0, 6.36, 2.193, 9.56, 3)
      k.box(0, 12.969, 0.024, 6.741, 0.167, 0.214, stone)
      k.box(0, 13.315, -0.139, 6.51, 0.441, 0.355, brick)
      k.box(0, 13.547, -0.139, 6.633, 0.088, 0.438, lime)
      for (let j = -2; j <= 2; j++) {
        k.box(j * 1.406, 13.85, -0.139, 0.906, 0.553, 0.363, brick)
        k.box(j * 1.406, 14.158, -0.139, 0.971, 0.101, 0.457, stone)
      }
      if (i === 0 || i === 2) k.rod(-2.884, h, 0.078, -2.884, 13.02, 0.078, 0.069, iron)
    })
  }
}

export default {
  id: 'w26344576',
  name: 'St Edward King and Martyr',
  view: [99.1, -69.73, 83.37, -75.83, 4.96],
  wall: 'rubble:#d7cbb5',
  roof: 'slate:#aaa9a5',
  extra(k, _, h) {
    k.at(63.28, 0, -73.02, 0.0377, () => tower(k, h))
  },
  facade(k, { w, h, x, z }) {
    const south = z > -67 && w > 20
    const plinth = (left: number, right: number) => {
      const mid = (left + right) / 2
      k.box(mid, 0.337, 0.01, right - left, 0.674, 0.173, stone)
      k.box(mid, 0.707, 0.085, right - left, 0.132, 0.207, lime)
    }
    if (south) {
      plinth(-w / 2, -0.4 * w - 1.23)
      plinth(-0.4 * w + 1.23, w / 2)
    } else plinth(-w / 2, w / 2)
    if (x > 82) {
      // Scott's east window is set beneath the chancel gable, between
      // the two lower college chapels. Local right here is north.
      const mid = -1.59,
        half = 3.509,
        rise = 4.182
      k.tri([mid - half, h, 0], [mid + half, h, 0], [mid, h + rise, 0], 'rubble:#d7cbb5')
      for (const s of sides) {
        const angle = -s * Math.atan2(rise, half)
        const length = Math.hypot(rise, half)
        k.box(
          mid + (s * half) / 2,
          h + rise / 2,
          -2.48,
          length + 0.08,
          0.113,
          5.04,
          'slate:#aaa9a5',
          0,
          0,
          angle
        )
        k.box(mid + (s * half) / 2, h + rise / 2, 0.038, length + 0.224, 0.202, 0.35, stone, 0, 0, angle)
      }
      k.box(mid, 10.28, 0, 0.148, 0.991, 0.146, lime)
      k.box(mid, 10.499, 0, 0.587, 0.141, 0.146, lime)
      windowBay(k, mid, 1.637, 4.375, 8.372, 5)
      windowBay(k, -7.09, 1.29, 2.37, 5.272, 3)
      windowBay(k, 4.923, 1.29, 2.733, 5.272, 3)
      for (const u of [-8.69, mid - half, mid + half, 8.69]) buttress(k, u)
      for (const [u, b] of [
        [-7.1, 4],
        [5.52, 7.19],
      ]) {
        k.box(u, h + 0.159, 0, b, 0.367, 0.344, stone)
        k.box(u, h + 0.378, 0, b + 0.11, 0.124, 0.463, lime)
      }
    } else {
      k.box(0, h - 0.12, 0.035, w + 0.082, 0.182, 0.248, stone)
      const n = south ? 5 : Math.round(w / 4.45)
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * w) / n - w / 2
        if (south && !i) k.at(u, 0, 0, 0, () => entrance(k))
        else if (w > 3) windowBay(k, u, 1.413, Math.min(2.541, (w / n) * 0.537), 5.122, 3)
        if (i) buttress(k, u - w / n / 2)
      }
      if (w > 7)
        for (const s of sides)
          k.rod(s * (w / 2 - 0.319), 0.106, 0.15, s * (w / 2 - 0.319), h - 0.12, 0.15, 0.063, iron)
    }
    return true
  },
} satisfies BuildingDetail
