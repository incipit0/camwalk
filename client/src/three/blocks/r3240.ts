import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { yawOf, length } from '../streetPlan'
import { nameplate } from '../Wayfinding'

// Salvin's west court (1856–60). The projecting oriel over stair A and
// the copper-roofed angle turret are separate structures on Trinity Street.
// https://historicengland.org.uk/listing/the-list/list-entry/1331806
// https://www.cambridge2000.com/cambridge2000/images/0004/P4060549.jpg
// https://commons.wikimedia.org/wiki/File:Whewell%27s_Court,_Trinity_College,_Cambridge.jpg
const wall = 'stone:#faf5ef',
  upper = 'stone:#ffffff',
  worn = 'stone:#ae9f88'
const sill = 'stone:#ddd4bf',
  pale = 'stone:#fffbef'
const soffit = '#463d31',
  shade = '#302a27',
  drain = 'metal:#37383a'
const brass = 'metal:#9e8352',
  copper = 'metal:#83b9ad',
  slate = 'slate:#9c9da3'
const sides = [-1, 1]

// Two-centred Gothic heads. Use the same curve for the glazing and
// hood mould so the reveal remains legible from along the pavement.
function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  rise: number,
  t: number,
  m: string,
  fill?: string
) {
  for (const s of sides) {
    let u = x + s * w,
      v = y
    for (let i = 1; i <= 6; i++) {
      const a = (i * Math.PI) / 18
      const p = x + s * w * (2 * Math.cos(a) - 1),
        q = y + (rise * Math.sin(a)) / 0.8660254
      if (fill) k.tri([x, y, z - 0.017], [u, v, z - 0.017], [p, q, z - 0.017], fill)
      k.rod(u, v, z, p, q, z, t, m, 7)
      u = p
      v = q
    }
  }
}

function head(k: Kit, x: number, y: number) {
  k.box(x, y + 0.031, 0.223, 0.178, 0.186, 0.198, worn)
  k.ball(x, y, 0.328, 0.088, 0.104, 0.08, sill)
  k.ball(x, y + 0.078, 0.338, 0.098, 0.049, 0.084, worn)
  k.ball(x, y - 0.006, 0.412, 0.021, 0.028, 0.021, pale)
}

function windowBay(k: Kit, x: number, y: number, count: number, h: number, p = 0.632, hood = true) {
  const w = count * p,
    rise = Math.min(0.391, p * 0.596),
    base = y + h - rise
  k.box(x, y + h / 2, 0.036, w + 0.086, h, 0.082, soffit)
  k.box(x, y - 0.021, 0.138, w + 0.211, 0.145, 0.274, sill)
  k.box(x, y + 0.034, 0.169, w + 0.17, 0.062, 0.248, pale)
  for (let i = 0; i < count; i++) {
    const u = x - w / 2 + (i + 0.5) * p
    const panes = y > 4 ? 'glass:#596275' : 'leaded:#8b8986'
    k.box(u, (base + y) / 2, 0.095, p - 0.031, h - rise, 0.025, panes)
    for (let j = 1; j < 4; j++) k.box(u, y + (h - rise) * j * 0.25, 0.112, p - 0.058, 0.017, 0.024, drain)
    if (y > 4) k.box(u, (base + y) / 2, 0.12, 0.014, h - rise, 0.019, drain)
    arch(k, u, base, 0.138, p / 2 - 0.018, rise, 0.037, sill, panes)
    arch(k, u, base, 0.19, p / 2 - 0.012, rise, 0.023, pale)
  }
  for (let i = 0; i <= count; i++) {
    const u = x - w / 2 + i * p
    k.box(u, y + h / 2, 0.17, 0.102, h, 0.161, sill)
    k.box(u, y + h / 2, 0.259, 0.066, h, 0.064, pale, 0, 0.56)
  }
  k.box(x, y + h + 0.036, 0.161, w + 0.165, 0.128, 0.247, sill)
  if (!hood) return
  k.box(x, y + h + 0.159, 0.197, w + 0.409, 0.086, 0.284, pale)
  for (const s of sides) {
    const u = x + s * (w / 2 + 0.158)
    k.box(u, y + h - 0.116, 0.193, 0.083, 0.512, 0.148, sill)
    head(k, u, y + h - 0.341)
  }
}

function gable(k: Kit, x: number, w: number, h: number) {
  const half = w * 0.5,
    top = h + 2.057
  k.box(x, (8.33 + h) / 2, -0.101, w, h - 8.33, 0.236, upper)
  k.tri([x - half, h, 0.017], [x + half, h, 0.017], [x, top, 0.017], upper)
  for (const s of sides) {
    const end = x + s * half,
      seam = 2.957
    k.rod(end, h, 0.019, x, top, 0.019, 0.088, pale)
    k.rod(end, h - 0.116, 0.023, x, top - 0.116, 0.023, 0.055, sill)
    k.tri([end, h, 0], [x, top, 0], [x, top, -seam], slate, [
      [0, 0],
      [2.57, 0],
      [2.57, seam],
    ])
    k.tri([end, h, 0], [end, h, -seam], [x, top, -seam], slate, [
      [0, 0],
      [0, seam],
      [2.57, seam],
    ])
    k.box(end, (9.05 + h) / 2, -1.39, 0.069, h - 9.05, 2.87, upper)
    k.box(end, h - 0.08, 0.029, 0.187, 0.312, 0.322, sill)
  }
  windowBay(k, x, 8.774, 2, 1.449, 0.539)
}

function pipes(k: Kit, x: number) {
  k.cyl(x, 4.574, 0.193, 0.057, 0.054, 9.143, drain)
  for (const y of [0.178, 1.89, 3.611, 5.09, 7.126, 8.121]) k.cyl(x, y, 0.193, 0.082, 0.074, 0.113, drain)
  k.cyl(x, 9.066, 0.184, 0.139, 0.08, 0.246, drain)
  k.box(x, 9.209, 0.13, 0.297, 0.109, 0.28, drain)
}

function ashlar(k: Kit, left: number, right: number) {
  const mid = (left + right) / 2,
    w = right - left
  k.box(mid, 0.379, 0.007, w, 0.758, 0.189, wall)
  k.box(mid, 0.739, 0.05, w, 0.088, 0.232, sill)
  k.box(mid, 8.578, -0.081, w, 1.234, 0.17, upper)
  k.box(mid, 7.907, 0.045, w, 0.13, 0.239, sill)
  k.box(mid, 7.994, 0.069, w, 0.076, 0.289, pale)
  k.box(mid, 9.288, -0.076, w, 0.126, 0.313, drain)
  k.box(mid, 9.212, -0.031, w, 0.047, 0.294, pale)
}

function corner(k: Kit) {
  // Each visible face of the octagonal oriel has a recessed lancet.
  // The wide base steps back into a pointed corbel, above head height.
  const drum = (y: number, h: number, r1: number, r2: number, m: string) =>
    k.cyl(0, y, 0, r1, r2, h, m, 8, 0, Math.PI / 8)
  drum(4.175, 0.561, 1.123, 0.319, sill)
  drum(4.561, 0.246, 1.23, 1.103, wall)
  drum(4.762, 0.115, 1.291, 1.265, pale)
  drum(8.078, 6.591, 1.171, 1.171, wall)
  drum(7.863, 0.128, 1.26, 1.26, sill)
  drum(7.984, 0.123, 1.318, 1.248, pale)
  drum(11.112, 0.154, 1.264, 1.251, pale)
  drum(11.572, 0.255, 1.283, 1.182, sill)
  drum(11.719, 0.119, 1.346, 1.343, pale)
  for (let j = -4; j < 4; j++) {
    k.at(0, 0, 0, (j * Math.PI) / 4, () => {
      if (j < 2) {
        k.at(0, 0, 1.067, 0, () => {
          windowBay(k, 0, 5.016, 1, 2.416, 0.584, false)
          windowBay(k, 0, 8.347, 1, 2.22, 0.569, false)
          k.cyl(0.465, 7.891, 0.041, 0.054, 0.06, 6.195, pale, 6)
          k.box(0, 11.354, 0.067, 0.71, 0.276, 0.031, soffit)
          for (const u of [-0.247, 0, 0.247]) k.box(u, 11.356, 0.101, 0.178, 0.179, 0.035, sill, 0, 0, 0.788)
        })
      }
      k.rod(0, 11.728, 1.301, 0, 15.026, 0.013, 0.019, '#517f77', 6)
    })
  }
  drum(13.369, 3.334, 0.027, 1.381, copper)
  drum(11.756, 0.079, 1.389, 1.402, '#436e6a')
  k.cyl(0, 15.363, 0, 0.021, 0.043, 0.749, brass, 8)
  k.ball(0, 15.129, 0, 0.095, 0.092, 0.095, brass)
  k.box(0, 15.459, 0, 0.334, 0.044, 0.042, brass)
  k.ball(0, 15.807, 0, 0.046, 0.072, 0.049, brass)
}

function oriel(k: Kit) {
  const stage = (y: number, h: number, top: number, bottom: number, m: string) =>
    k.cyl(0, y, 0, top, bottom, h, m, 8, 0, Math.PI / 8)
  stage(4.229, 0.591, 1.654, 0.591, sill)
  stage(4.5, 0.083, 1.753, 1.733, pale)
  stage(4.646, 0.217, 1.642, 1.642, wall)
  stage(4.791, 0.09, 1.784, 1.743, pale)
  stage(8.168, 6.776, 1.634, 1.634, upper)
  for (const y of [8.954, 11.393, 11.622]) {
    stage(y - 0.081, 0.128, 1.705, 1.691, sill)
    stage(y, 0.095, 1.778, 1.778, pale)
  }
  for (const j of [-1, 0, 1])
    k.at(0, 0, 0, (j * Math.PI) / 4, () => {
      k.at(0, 0, 1.499, 0, () => {
        const n = j === 0 ? 2 : 1
        windowBay(k, 0, 5.734, n, 2.7, j === 0 ? 0.54 : 0.697, false)
        windowBay(k, 0, 9.347, n, 1.622, j === 0 ? 0.54 : 0.697, false)
        k.box(0, 7.141, 0.162, 1.086, 0.063, 0.146, sill)
        k.box(0, 11.656, 0.047, 1.182, 0.221, 0.061, worn)
        for (const x of [-0.42, -0.22, 0, 0.22, 0.42])
          k.box(x, 11.658, 0.092, 0.124, 0.124, 0.066, sill, 0, 0, Math.PI / 4)
      })
    })
  stage(11.886, 0.172, 1.686, 1.725, sill)
  stage(12.303, 0.793, 0.81, 1.815, slate)
  for (let i = 0; i < 5; i++) stage(12.019 + i * 0.134, 0.039, 1.729 - i * 0.167, 1.745 - i * 0.167, drain)
}

function entrance(k: Kit) {
  const x = 12.619,
    spring = 1.77,
    rise = 1.759
  k.box(13.509, 6.473, -3.114, 7.412, 12.946, 6.245, wall)
  k.box(13.509, 10.544, -0.047, 7.426, 5.077, 0.139, upper)
  k.box(13.509, 0.379, 0.084, 7.42, 0.71, 0.177, upper)
  k.box(13.509, 8.014, 0.061, 7.42, 0.109, 0.228, pale)
  // The paved step and the oak gate are on the surveyed entrance edge.
  k.box(x, 0.098, 0.558, 2.353, 0.196, 0.942, sill)
  k.box(x, 0.214, 0.496, 2.19, 0.092, 0.694, pale)
  k.box(x, 1.018, 0.131, 2.18, 1.585, 0.203, shade)
  arch(k, x, spring, 0.263, 1.114, rise, 0.105, soffit, shade)
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8
      const h = spring - 0.217 + (rise * Math.sqrt(1 - ((1 + u) / 2) ** 2)) / 0.866
      k.box(x + s * u * 1.047, h / 2 + 0.218, 0.264, 0.117, h, 0.052, i % 2 ? '#43342c' : '#524135')
    }
    for (const y of [0.413, 1.716]) {
      k.box(x + s * 0.578, y, 0.337, 0.983, 0.078, 0.039, drain)
      for (let i = 0; i < 5; i++) k.ball(x + s * (0.223 + 0.161 * i), y, 0.356, 0.023, 0.026, 0.012, brass)
    }
    k.box(x + s * 1.23, 0.898, 0.204, 0.39, 1.794, 0.317, sill)
    k.box(x + s * 1.293, 0.368, 0.213, 0.436, 0.648, 0.38, worn)
    head(k, x + s * 1.486, 1.827)
    k.ball(x + s * 0.109, 1.157, 0.341, 0.048, 0.049, 0.075, brass)
  }
  for (const [r, z, t, m] of [
    [1.057, 0.316, 0.081, worn],
    [1.177, 0.374, 0.093, pale],
    [1.327, 0.351, 0.087, wall],
    [1.458, 0.326, 0.053, sill],
  ] as const) {
    arch(k, x, spring, z, r, rise + r - 1.057, t, m)
    for (const s of sides) k.cyl(x + s * r, spring / 2, z, t, t, spring, m, 8)
  }
  k.at(x, 0, 0, 0, () => oriel(k))
  windowBay(k, 15.986, 2.174, 1, 1.912, 0.666)
  for (const [y, h, m] of [
    [13.014, 0.127, worn],
    [13.135, 0.126, pale],
    [13.704, 1.061, upper],
  ] as const)
    k.box(13.517, y, -0.121, 7.51, h, 0.436, m)
  for (const [u, w] of [
    [10.44, 1.209],
    [13.52, 3.91],
    [16.599, 1.193],
  ]) {
    k.box(u, 14.323, -0.117, w, 0.563, 0.381, upper)
    k.box(u, 14.624, -0.128, w + 0.092, 0.103, 0.522, sill)
  }
  // Carved niche and finials over the crenellated parapet.
  k.box(x, 14.131, 0.084, 1.497, 1.776, 0.366, upper)
  k.box(x, 14.692, 0.291, 0.843, 0.815, 0.081, soffit)
  arch(k, x, 15.067, 0.297, 0.451, 0.419, 0.067, sill, soffit)
  for (const s of sides) {
    k.rod(x + s * 0.703, 14.99, 0.217, x, 15.69, 0.217, 0.077, pale)
    k.cyl(x + s * 0.618, 14.514, 0.317, 0.063, 0.09, 2.082, sill)
    k.cyl(x + s * 0.618, 15.584, 0.317, 0.013, 0.127, 0.426, pale)
    head(k, 13.52 + s * 3.713, 13.037)
  }
  k.cyl(x, 14.574, 0.351, 0.119, 0.244, 0.589, wall)
  k.ball(x, 14.998, 0.387, 0.104, 0.155, 0.102, pale)
  k.box(x, 14.215, 0.351, 0.713, 0.148, 0.229, sill)
  k.box(x, 13.852, 0.283, 0.483, 0.527, 0.151, worn)
  k.box(x, 13.882, 0.369, 0.404, 0.37, 0.043, pale)
  k.cyl(x, 15.808, 0.213, 0.043, 0.091, 0.382, sill)
}

function western(k: Kit) {
  ashlar(k, 0, 9.983)
  for (const x of [1.411, 5.491, 9.595]) pipes(k, x)
  windowBay(k, 3.034, 2.038, 3, 1.954, 0.567)
  windowBay(k, 6.619, 2.038, 1, 1.954, 0.672)
  windowBay(k, 8.556, 2.038, 2, 1.954, 0.592)
  windowBay(k, 3.056, 5.178, 2, 2.246, 0.674)
  windowBay(k, 7.427, 5.178, 3, 2.246, 0.636)
  for (const x of [3.051, 7.462]) gable(k, x, 2.71, 10.386)
  k.at(0.045, 0, -0.02, 0, () => corner(k))
  k.at(0, 0, -0.747, -0.083, () => entrance(k))
}

// North elevation along the former churchyard. The camera looks up into
// the carved hood mould stops and stone gables from the narrow passage.
function garden(k: Kit, w: number) {
  ashlar(k, -w, 0)
  for (const x of [-21.613, -16.875, -12.262, -7.782, -3.019]) {
    gable(k, x, 2.988, 10.411)
    windowBay(k, x, 5.242, 2, 2.176, 0.693)
    windowBay(k, x, 1.588, 3, 1.943, 0.645)
    pipes(k, x + 1.807)
  }
}
export default {
  id: 'r3240',
  name: 'Whewell’s Court, Trinity College',
  view: [29.64, -355.09, 42.61, -360.0, 6.77],
  wall,
  roof: slate,
  facade(k, { w, x, z }) {
    // The west entrance and the two long returns are handled in map space.
    if (x < 45.02 || (z < -366 && x < 65.5)) return true
    if (w > 5.32) {
      const n = Math.max(1, Math.floor(w / 3.69))
      ashlar(k, -w / 2, w / 2)
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5)
        windowBay(k, u, 1.36, 2, 1.814, 0.561)
        windowBay(k, u, 4.854, 2, 2.134, 0.657)
        if (i % 2 === 1) gable(k, u, 2.863, 10.365)
      }
    }
    return true
  },
  extra(k, building) {
    const [p, corner, q] = building.points
    k.at(corner[0], 0, corner[1], yawOf(corner, p), () => western(k))
    k.at(corner[0], 0, corner[1], yawOf(q, corner), () => garden(k, length(q, corner)))
    nameplate(k, corner, p, 2.562, 4.388, 0.163, 1.723, 0.193, 'Trinity Street')
    nameplate(k, q, corner, length(q, corner) - 2.913, 3.883, 0.154, 2.257, 0.209, 'All Saints’ Passage')
  },
} satisfies BuildingDetail
