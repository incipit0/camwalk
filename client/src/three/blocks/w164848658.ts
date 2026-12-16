import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// The north end of KINGS014.2 includes Wilkins' east gables and the last
// three Front Court bays. Scott's range runs south from the second turret.
// https://historicengland.org.uk/listing/the-list/list-entry/1145818
// https://commons.wikimedia.org/wiki/File:Scott's_Building,_King's_College,_Cambridge.jpg
// https://gilbertscott.org/buildings/kings-college-cambridge
const stone = 'portland:#dfc9aa'
const light = 'portland:#f2dfc0'
const shade = 'portland:#af997f'
const coping = 'portland:#847967'
const lead = 'metal:#4e4b45'
const glass = 'leaded:#5e707f'
const dark = '#433930'
const sides = [-1, 1]
type Point = [number, number, number]

function arch(k: Kit, x: number, y: number, z: number, r: number, rise: number, fill = false) {
  for (const s of sides) {
    let a: Point = [x + s * r, y, z]
    for (let j = 1; j <= 4; j++) {
      const t = j / 4
      const b: Point = [x + s * r * (1 - t * t), y + rise * t * (1.39 - 0.39 * t), z]
      if (fill) k.tri([x, y, z], a, b, glass)
      k.rod(...a, ...b, r > 0.56 ? 0.065 : 0.033, fill ? shade : light)
      a = b
    }
  }
}

function lights(
  k: Kit,
  x: number,
  bottom: number,
  head: number,
  w: number,
  n = 2,
  pointed = true,
  transom = true
) {
  const h = head - bottom,
    mid = bottom + h / 2,
    pitch = w / n
  k.box(x, mid, 0.044, w + 0.15, h + 0.09, 0.116, dark)
  k.box(x, mid, 0.106, w, h, 0.036, glass)
  const rise = pointed ? w * 0.34 : 0
  if (pointed) {
    arch(k, x, head, 0.126, w / 2, rise, true)
    arch(k, x, head, 0.227, w / 2 + 0.139, rise + 0.122)
  } else {
    k.box(x, head + 0.076, 0.099, w + 0.35, 0.161, 0.229, stone)
    k.box(x, head + 0.179, 0.142, w + 0.49, 0.079, 0.323, light)
  }
  for (const s of sides) {
    const u = x + s * (w / 2 + 0.094)
    k.box(u, mid, 0.104, 0.127, h + 0.07, 0.226, stone)
    k.box(u, head, 0.151, 0.232, 0.095, 0.238, light)
  }
  for (let i = 0; i < n; i++) {
    const u = x - w / 2 + (i + 0.5) * pitch
    if (i) {
      const extension = rise * Math.sqrt(1 - Math.abs(1 - (2 * i) / n))
      k.box(u - pitch / 2, mid + extension / 2, 0.175, 0.097, h + extension, 0.125, stone)
    }
    arch(k, u, head - (pointed ? 0.085 : pitch * 0.37), 0.175, pitch / 2, pitch * 0.367)
    if (transom && pointed) arch(k, u, bottom + h * 0.43, 0.169, pitch / 2, pitch * 0.209)
    if (bottom < 5) k.box(u, mid, 0.141, 0.026, h, 0.023, lead)
  }
  if (transom) k.box(x, bottom + h * (pointed ? 0.51 : 0.56), 0.184, w, 0.097, 0.131, stone)
  k.box(x, bottom - 0.048, 0.122, w + 0.393, 0.113, 0.325, light)
}

function bands(k: Kit, w: number, court = false) {
  k.box(0, 0.482, 0.066, w, 0.978, 0.254, shade)
  for (const y of [0.299, 1.008, 5.239, 9.723, ...(court ? [13.564, 13.76] : [])]) {
    k.box(0, y, 0.091, w + 0.045, 0.14, 0.29, stone)
    k.box(0, y + 0.1, 0.12, w + 0.053, 0.074, 0.339, y < 2 ? shade : coping)
  }
}

function gable(k: Kit, x: number, base: number, span: number, rise: number, finial = false) {
  const half = span / 2,
    top = base + rise
  k.tri([x - half, base, 0.039], [x, top, 0.039], [x + half, base, 0.039], stone)
  for (const s of sides) {
    // Return the pitched caps into the sampled roof behind the stone verge.
    if (span > 1) {
      const depth = span > 5 ? 5.78 : 3.685
      const slope = 'slate:#797a83'
      const eave: Point = [x + s * half, base, 0.016]
      const ridge: Point = [x, top, 0.016]
      const rear: Point = [x, top - 0.236, -depth]
      k.tri(eave, ridge, rear, slope)
      k.tri(eave, rear, [x + s * half, base, -depth], slope)
    }
    k.box(
      x + (s * half) / 2,
      base + rise / 2,
      0.069,
      Math.hypot(half, rise) + 0.079,
      0.155,
      0.368,
      coping,
      0,
      0,
      -s * Math.atan2(rise, half)
    )
    k.box(x + s * half, base, 0.089, 0.322, 0.137, 0.414, light)
  }
  if (finial) {
    k.cyl(x, top + 0.308, 0.17, 0.116, 0.116, 1.693, stone, 8)
    for (const y of [top - 0.534, top + 0.39, top + 1.164]) k.cyl(x, y, 0.17, 0.185, 0.185, 0.102, coping, 8)
  } else k.cyl(x, top + 0.104, 0.055, 0.035, 0.082, 0.344, light, 8)
}

function oriel(k: Kit, x: number) {
  const r = 1.458,
    z = -0.19
  k.cyl(x, 4.916, z, r + 0.072, 0.523, 0.852, shade, 8, 0, Math.PI / 8)
  k.cyl(x, 7.449, z, r, r, 4.293, stone, 8, 0, Math.PI / 8)
  for (const j of [-1, 0, 1]) {
    const yaw = (j * Math.PI) / 4,
      pitch = r * 0.765
    k.at(x + Math.sin(yaw) * r * 0.924, 0, z + Math.cos(yaw) * r * 0.924, yaw, () => {
      lights(k, 0, 6.21, 9.326, pitch - 0.196, j === 0 ? 2 : 1, false)
      for (const y of [5.333, 6.083, 9.529, 10.355]) k.box(0, y, 0.044, pitch + 0.156, 0.121, 0.277, light)
      k.box(0, 5.699, 0.027, pitch - 0.125, 0.498, 0.104, shade)
      for (const s of sides) {
        const u = s * pitch * 0.222
        k.ball(u, 5.703, 0.118, 0.163, 0.158, 0.103, light)
        k.ball(u, 5.703, 0.213, 0.063, 0.063, 0.04, coping)
        k.box((s * pitch) / 2, 9.946, 0, 0.097, 0.758, 0.14, stone)
        k.box(0, 9.946, 0, Math.hypot(pitch, 0.698), 0.082, 0.116, stone, 0, 0, s * Math.atan2(0.698, pitch))
      }
    })
  }
}

// The projecting bay opposite Bene't Street differs from the two
// openwork oriels on Wilkins' range to its north. The east elevation
// photograph shows a deep stepped corbel, carved bands and a lead hip.
// https://commons.wikimedia.org/wiki/File:Scott's_Building,_King's_College,_Cambridge.jpg
function scottOriel(k: Kit, x: number) {
  const z = -0.196,
    radius = 1.74
  const course = (y: number, h: number, bottom: number, top: number, tint: string) =>
    k.cyl(x, y, z, top, bottom, h, tint, 8, 0, Math.PI / 8)
  course(4.358, 0.264, 0.365, 0.84, shade)
  course(4.671, 0.362, 0.828, 1.388, stone)
  course(5.059, 0.435, 1.367, 1.78, shade)
  course(7.083, 3.641, radius, radius, stone)
  for (const [y, r] of [
    [4.505, 0.91],
    [4.702, 1.246],
    [4.879, 1.497],
    [5.063, 1.628],
    [5.24, 1.805],
    [5.334, 1.852],
    [8.835, 1.836],
    [9.018, 1.92],
  ]) {
    course(y, 0.083, r - 0.046, r, light)
    course(y - 0.059, 0.037, r - 0.084, r - 0.047, coping)
  }
  course(8.918, 0.174, 1.801, 1.834, shade)
  for (let j = 0; j < 4; j++) {
    const r = 1.909 - j * 0.343
    course(9.106 + j * 0.122, 0.134, r, r - 0.369, 'slate:#999695')
    course(9.053 + j * 0.122, 0.035, r, r, lead)
  }
  for (const j of [-1, 0, 1]) {
    const angle = (j * Math.PI) / 4
    k.at(x, 0, z, angle, () => {
      k.at(0, 0, radius * Math.cos(Math.PI / 8), 0, () => {
        lights(k, 0, 5.461, 8.577, 1.117, j ? 1 : 2, false)
        for (const s of sides) {
          k.box(0.609 * s, 7.011, 0.183, 0.077, 3.151, 0.124, light)
          k.cyl(0.661 * s, 7.019, 0.183, 0.036, 0.036, 3.164, shade, 7)
        }
        k.box(0, 7.223, 0.204, 1.172, 0.056, 0.165, light)
      })
      for (const [y, r, count] of [
        [4.933, 1.437, 6],
        [8.915, 1.721, 8],
      ]) {
        for (let i = 0; i < count; i++) {
          const u = ((i + 0.5) / count - 0.5) * r * 0.81
          k.box(u, y, r, 0.099, 0.099, 0.066, coping, 0, 0, Math.PI / 4)
          k.ball(u, y, r + 0.041, 0.041, 0.046, 0.046, light)
        }
      }
      // Pendants beneath the springing of the projecting masonry.
      k.ball(0, 4.412, 0.716, 0.188, 0.203, 0.147, stone)
      for (const s of sides) {
        k.ball(s * 0.178, 4.48, 0.747, 0.09, 0.123, 0.081, light)
        k.ball(s * 0.061, 4.419, 0.852, 0.042, 0.035, 0.032, coping)
      }
    })
  }
}

// Grouped terracotta shafts with raised diamond and diagonal brickwork
// above a square stack. Keep the masonry courses distinct at skyline scale.
function chimney(k: Kit, x: number, y: number) {
  const clay = 'brick:#bc8270',
    darkClay = 'brick:#724b45',
    relief = '#955546'
  const z = -3.98
  k.box(x, (y + 12.84) / 2, z, 1.283, y - 12.84, 1.803, clay)
  for (const dy of [-0.169, -0.046]) k.box(x, y + dy, z, 1.393, 0.081, 1.926, shade)
  for (const s of sides)
    for (const row of [-1, 1]) {
      const u = x + s * 0.326,
        v = z + row * 0.436
      const disk = (dy: number, radius: number, h: number, m: string) =>
        k.cyl(u, y + dy, v, radius, radius, h, m, 8, 0, Math.PI / 8)
      disk(1.081, 0.275, 2.168, darkClay)
      for (const dy of [0.104, 0.244, 1.815, 1.948, 2.091]) disk(dy, 0.321, 0.089, clay)
      disk(2.208, 0.219, 0.107, coping)
      disk(2.265, 0.17, 0.012, '#312924')
      // Relief on the four facets facing the street.
      for (let j = -1; j <= 2; j++) {
        const a = (j * Math.PI) / 4
        k.at(u + 0.26 * Math.sin(a), y, v + 0.26 * Math.cos(a), a, () => {
          for (let i = 0; i < 5; i++) {
            const h = 0.421 + 0.303 * i
            k.box(0, h, 0, 0.031, 0.389, 0.047, relief, 0, 0, s * 0.621)
            if (s > 0) k.box(0, h, 0, 0.031, 0.389, 0.047, relief, 0, 0, -0.621)
          }
          k.box(0, 2.017, 0.046, 0.122, 0.122, 0.074, relief, 0, 0, Math.PI / 4)
        })
      }
    }
}

// Niche figures are modelled in low relief, with a pendant canopy.
function niche(k: Kit, x: number, y: number) {
  k.box(x, y, 0.076, 0.967, 2.854, 0.163, shade)
  for (const s of sides) {
    k.cyl(x + s * 0.486, y, 0.238, 0.061, 0.061, 2.901, light, 8)
    k.rod(x + s * 0.229, y + 0.375, 0.386, x - s * 0.093, y - 0.042, 0.562, 0.087, light)
  }
  k.cyl(x, y - 0.352, 0.328, 0.212, 0.292, 1.432, stone, 8)
  k.ball(x, y + 0.348, 0.334, 0.296, 0.312, 0.185, stone)
  k.ball(x, y + 0.773, 0.348, 0.177, 0.227, 0.19, light)
  k.cyl(x, y + 1.606, 0.237, 0.067, 0.614, 0.947, stone, 8)
  k.cyl(x, y - 1.314, 0.256, 0.493, 0.162, 0.491, light, 8)
  for (const u of [-0.416, -0.201, 0, 0.201, 0.416])
    k.cyl(x + u, y + 1.056, 0.678 - Math.abs(u) * 0.372, 0.089, 0.017, 0.347, light, 6)
}

function wilkins(k: Kit, w: number) {
  bands(k, w)
  k.box(0, 13.343, -0.082, w, 1.167, 0.226, stone)
  k.box(0, 13.297, 0.052, w, 0.138, 0.305, coping)
  k.box(0, 13.926, 0.047, w, 0.14, 0.302, light)
  k.box(0, 5.697, 0.021, w, 0.646, 0.153, shade)
  for (let j = -8; j <= 8; j++) {
    const u = j * 0.598
    k.box(u, 5.697, 0.123, 0.395, 0.395, 0.083, stone, 0, 0, Math.PI / 4)
    k.ball(u, 5.697, 0.161, 0.123, 0.131, 0.075, coping)
    k.box(u, 13.193, 0.184, 0.157, 0.275, 0.264, shade)
  }
  for (const s of sides) {
    const x = s * 2.837
    for (const u of [1.564, 4.126]) lights(k, s * u, 1.373, 3.939, 1.41)
    oriel(k, x)
    lights(k, x, 10.453, 13.132, 1.825, 3, true, false)
    k.box(x, 14.197, -0.084, 3.625, 0.593, 0.23, stone)
    gable(k, x, 14.466, 3.614, 1.569, true)
    k.box(s * 0.341, 14.214, -0.054, 0.701, 0.602, 0.358, stone)
  }
  niche(k, 0, 8.246)
  k.box(0, 2.513, 0.178, 0.504, 5.015, 0.489, stone)
  gable(k, 0, 5.01, 0.666, 0.558)
}

function scotts(k: Kit, w: number) {
  bands(k, w)
  const mould = (x: number, y: number, span: number) => {
    k.box(x, y, 0.24, span + 0.456, 0.069, 0.222, light)
    for (const s of sides) {
      const u = x + s * (span / 2 + 0.206)
      k.box(u, y - 0.226, 0.224, 0.071, 0.469, 0.175, shade)
      k.ball(u, y - 0.475, 0.255, 0.095, 0.119, 0.109, light)
    }
  }
  // Measured from the junction with the octagonal south turret.
  for (const [i, d] of [1.315, 5.056, 8.976, 12.556, 15.956].entries()) {
    const x = w / 2 - d,
      n = i === 1 ? 3 : 2,
      width = n * 0.743
    lights(k, x, 1.418, 4.025, width, n)
    if (i < 3) {
      lights(k, x, 5.564, 8.531, width, n, false)
      mould(x, 8.731, width)
      gable(k, x, 12.897, width + 0.493, 1.382)
      k.box(x, 12.86, 0.097, width + 0.578, 0.183, 0.367, light)
      for (const s of sides) {
        const u = x + s * (width / 2 + 0.151)
        k.box(u, 12.543, 0.111, 0.153, 0.612, 0.275, stone)
        k.box(u, 12.775, 0.155, 0.276, 0.106, 0.304, shade)
      }
    }
    lights(k, x, 10.028, 11.967, width * 0.843, n, false, false)
    mould(x, 12.169, width * 0.843)
  }
  // Recessed slate channels and stepped copings between the small gables.
  for (const d of [3.03, 7.162]) {
    const u = w / 2 - d
    k.box(u, 12.559, 0.02, 0.718, 0.701, 0.083, 'slate:#77787b')
    k.box(u, 12.187, 0.083, 0.904, 0.1, 0.247, light)
    for (const s of sides) {
      k.box(u + s * 0.412, 12.493, 0.101, 0.122, 0.632, 0.263, light)
      k.box(u + s * 0.553, 12.795, 0.143, 0.388, 0.109, 0.284, shade)
    }
  }
  const x = w / 2 - 14.251
  scottOriel(k, x)
  for (const s of sides) {
    lights(k, x + s * 2.349, 5.613, 8.004, 0.612, 1, false, false)
    mould(x + s * 2.349, 8.219, 0.612)
  }
  gable(k, x, 12.85, 7.823, 4.094)
  niche(k, x, 11.662)
  // Niche canopy and the stepped buttress separating the two ranges.
  for (const i of [-2, -1, 0, 1, 2]) {
    const u = x + i * 0.207
    k.cyl(u, 13.166, 0.619 - Math.abs(i) * 0.057, 0.061, 0.029, 0.68, stone, 6)
    k.ball(u, 13.506, 0.619 - Math.abs(i) * 0.057, 0.078, 0.088, 0.08, light)
  }
  const pier = w / 2 - 10.748
  k.box(pier, 2.794, 0.232, 0.719, 5.588, 0.461, stone)
  k.box(pier, 6.743, 0.185, 0.612, 3.173, 0.355, stone)
  for (const y of [1.066, 3.691, 5.201, 5.426, 8.175]) {
    k.box(pier, y, 0.256, 0.796, 0.096, 0.541, shade)
    k.box(pier, y + 0.106, 0.241, 0.772, 0.146, 0.443, light, 0.191)
  }
  k.box(pier, 8.425, 0.187, 0.649, 0.171, 0.52, light, 0.401)
  for (const d of [0.142, 2.93, 7.119, 10.692]) {
    const u = w / 2 - d
    const run = d > 10 ? u - 0.514 : u
    k.cyl(run, 4.526, 0.221, 0.066, 0.066, 9.051, lead, 8)
    k.rod(run, 9.051, 0.221, u, 9.298, 0.221, 0.066, lead)
    k.cyl(u, 9.469, 0.221, 0.066, 0.066, 0.342, lead, 8)
    k.cyl(u, 9.608, 0.241, 0.207, 0.088, 0.33, lead, 8)
    for (const y of [1.171, 3.181, 5.473, 6.965, 8.771]) k.box(run, y, 0.156, 0.333, 0.081, 0.263, lead)
  }
  chimney(k, w / 2 - 3.861, 15.833)
  chimney(k, w / 2 - 13.415, 16.076)
  const plate = w / 2 - 3.919
  k.box(plate, 0.562, 0.218, 1.922, 0.449, 0.079, '#eee9db')
  for (const [text, y] of [
    ['TRUMPINGTON', 0.653],
    ['STREET', 0.456],
  ] as const) {
    k.sign(plate, y, 0.261, 1.801, 0.187, text, '#eee9db', '#303234', 0, {
      font: 'Georgia, serif',
      weight: 600,
      tracking: 0.029,
      border: false,
      height: 1.025,
      pixelsPerMetre: 660,
    })
  }
}

function turret(k: Kit, x: number, z: number, crown = false) {
  const r = crown ? 0.867 : 1.294,
    top = crown ? 14.325 : 17.432
  k.cyl(x, top / 2, z, r, r, top, stone, 8, 0, Math.PI / 8)
  for (const y of [0.326, 1.025, 5.328, 9.761, 13.602, top])
    k.cyl(x, y, z, r + 0.109, r + 0.109, 0.149, y > 12 ? coping : shade, 8, 0, Math.PI / 8)
  for (let i = 0; i < 8; i++)
    k.at(x, top, z, (i * Math.PI) / 4, () => {
      const p = r * 0.922
      k.box(0, 0.265, p, 0.768 * r, 0.558, 0.172, stone)
      k.box(0, 0.743, p, 0.364 * r, 0.483, 0.183, stone)
      k.box(0, 1.014, p, 0.397 * r, 0.089, 0.216, coping)
      if (crown) {
        k.rod(0, 0.871, p, 0, 1.734, p * 0.566, 0.072, light)
        k.rod(0, 1.734, p * 0.566, 0, 2.136, 0, 0.071, light)
        k.cyl(0, 1.182, p, 0.025, 0.121, 0.818, stone, 6)
      }
    })
  if (crown) k.cyl(x, top + 2.467, z, 0.027, 0.161, 0.891, light, 8)
}

export default {
  id: 'w164848658',
  name: "Scott's Building",
  view: [9.6, 36.1, -7.7, 26.8, 7.522],
  wall: stone,
  roof: 'slate:#797a83',
  facade(k, { w, x, z, yaw }) {
    if (Math.cos(yaw) < -0.92) {
      bands(k, w, true)
      k.box(0, 13.591, -0.103, w, 1.741, 0.254, stone)
      k.box(0, 14.471, -0.066, w, 0.123, 0.448, shade)
      for (let j = 0; j < 7; j++) {
        const u = ((j - 3) * w) / 7
        k.box(u, 14.805, -0.069, 0.821, 0.618, 0.38, stone)
        k.box(u, 15.154, -0.069, 0.903, 0.125, 0.463, coping)
      }
      for (const u of [w / 2 - 2.375, w / 2 - 6.276, w / 2 - 9.891]) {
        lights(k, u, 1.289, 3.687, 1.691)
        lights(k, u, 5.688, 8.071, 1.691)
        lights(k, u, 10.11, 11.951, 1.691)
      }
    } else if (Math.sin(yaw) > 0.94) {
      if (z < 18) wilkins(k, w)
      else if (w > 10) scotts(k, w)
      else bands(k, w)
    } else if (z > 20.5 && !(z > 38 && w > 8)) {
      bands(k, w)
      if (w > 2.4 || x < -24) {
        const count = w > 5 ? 2 : 1
        for (let i = 0; i < count; i++) {
          const u = w * ((i + 0.5) / count - 0.5),
            n = w < 2.4 ? 1 : 2
          lights(k, u, 1.392, 3.787, n * 0.706, n)
          lights(k, u, 5.698, 8.504, n * 0.706, n, false)
          lights(k, u, 10.018, 12.055, n * 0.706, n, false, false)
        }
      }
    }
    return true
  },
  extra(k) {
    turret(k, -9.754, 5.127)
    turret(k, -8.311, 18.377)
    turret(k, -7.016, 37.914, true)
  },
} satisfies BuildingDetail
