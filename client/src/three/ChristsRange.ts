import type { Kit } from './kit'

// West range of Christ’s College (w147487949), survey e15–17. The frontage was
// refaced in stone. Keep its plinth, weathered bands and dormers distinct from
// the newer shop development across the lane. Dimensions are photo estimates.
// https://greatercambridgeplanning.org/media/1546/historic-core-appraisal-2016-st-andrews-street.pdf
// https://commons.wikimedia.org/wiki/File:Cambridge_-_St_Andrews_Street_-_View_North_on_Christ%27s_College.jpg
// https://www.christs.cam.ac.uk/sites/default/files/imageedit_1_6312539985.jpg
const bed = 'portland:#baa990',
  limestone = 'portland:#decdb2',
  cap = 'portland:#eadec5',
  lead = 'metal:#514d46'
const ashlar = [
  'portland:#cdbfa7',
  'portland:#dcccb2',
  'portland:#d8c9b2',
  'portland:#c7b699',
  'portland:#d8c7af',
]
const plinth = ['portland:#938775', 'portland:#a09381', 'portland:#958873', 'portland:#a29682']

// Lay the wall around the openings instead of pasting frames over its face.
// The original footprint stays at z=0. The glass is ~12 cm behind the face.
function stones(k: Kit, left: number, right: number, low: number, high: number, courses: number, foot = false) {
  const height = (high - low) / courses
  const palette = foot ? plinth : ashlar
  // Keep the lime joints shallow. Deep black gaps between courses shimmer at
  // oblique angles and exposed the underlying unrelated building texture.
  const mortar = foot ? 0.192 : 0.146
  k.box(
    (left + right) / 2,
    (low + high) / 2,
    mortar / 2,
    right - left,
    high - low,
    mortar,
    foot ? 'portland:#776f61' : bed
  )
  for (let i = 0; i < courses; i++) {
    const y = low + (i + 0.5) * height
    let start = left
    for (let j = 0; start < right - 0.001; j++) {
      const variation = Math.sin(y * 71.31 + start * 17.43)
      const length = !j && i % 2 ? 0.44 : 0.87 + 0.17 * variation
      const stop = start + length > right - 0.28 ? right : start + length
      const damp = !foot && ((y < 1.5 && variation < -0.56) || (high < 4 && variation < -0.93))
      const shade = damp
        ? 'portland:#b8a487'
        : palette[Math.min(palette.length - 1, Math.floor((0.5 + variation * 0.5) * palette.length))]
      const depth = (foot ? 0.205 : 0.158) + 0.004 * variation
      k.box((start + stop) / 2, y, depth / 2, stop - start - 0.005, height - 0.005, depth, shade)
      start = stop
    }
  }
}

function windowOpening(
  k: Kit,
  x: number,
  bottom: number,
  top: number,
  w: number,
  n: number,
  variant: number,
  sash = false
) {
  const y = (bottom + top) / 2
  const h = top - bottom
  const tint = ['glass:#394249', 'glass:#4a5051', 'glass:#393d40', 'glass:#424748'][variant % 4]
  k.box(x, y, 0.022, w, h, 0.035, tint)
  for (const side of [-1, 1]) {
    const u = x + (side * w) / 2
    k.box(u - side * 0.055, y, 0.104, 0.11, h, 0.201, limestone)
    k.box(u - side * 0.124, y, 0.084, 0.058, h, 0.11, bed, 0, side * 0.25)
  }
  const pitch = (w - 0.24) / n
  if (sash) {
    // The north return has white-painted sashes above the ground-floor lights.
    for (let i = 0; i <= n; i++)
      k.box(x + (i - n / 2) * pitch, y, 0.074, i === 0 || i === n ? 0.087 : 0.031, h, 0.056, '#eae7dd')
    for (let j = 1; j < 5; j++)
      k.box(x, bottom + (h * j) / 5, 0.074, w - 0.24, j === 3 ? 0.072 : 0.027, 0.051, '#ece8d9')
  } else {
    for (let j = 1; j < n; j++) {
      const u = x + pitch * (j - n / 2)
      k.box(u, y, 0.077, 0.141, h, 0.085, bed)
      k.box(u, y, 0.131, 0.092, h, 0.119, limestone)
      k.box(u, y, 0.191, 0.054, h, 0.039, cap)
    }
    // Leaded lights with shallow arched heads, set back from the mullions.
    for (let j = 0; j < n; j++) {
      const u = x + pitch * (j + 0.5 - n / 2)
      for (const sign of [-1, 1]) {
        k.box(u + sign * pitch * 0.166, y, 0.049, 0.014, h, 0.018, lead)
        k.box(
          u + sign * pitch * 0.265,
          top - 0.155,
          0.087,
          pitch * 0.57,
          0.117,
          0.082,
          bed,
          0,
          0,
          -sign * 0.448
        )
      }
    }
    for (const t of [0.19, 0.34, 0.49, 0.64, 0.79]) k.box(x, bottom + h * t, 0.047, w, 0.018, 0.015, lead)
  }
  k.box(x, bottom + 0.034, 0.136, w + 0.2, 0.112, 0.343, limestone, 0.116)
  k.box(x, bottom - 0.056, 0.179, w + 0.139, 0.068, 0.119, bed)
  k.box(x, top - 0.048, 0.087, w + 0.06, 0.102, 0.23, bed)
  k.box(x, top + 0.033, 0.16, w + 0.29, 0.103, 0.225, cap)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.092), top - 0.077, 0.198, 0.09, 0.196, 0.115, limestone)
}

function footing(k: Kit, w: number) {
  k.box(0, 0.091, 0.132, w, 0.182, 0.2, 'stone:#887d6e')
  stones(k, -w / 2, w / 2, 0.175, 0.743, 2, true)
  k.box(0, 0.764, 0.164, w, 0.089, 0.143, bed)
  k.box(0, 0.828, 0.14, w, 0.079, 0.266, limestone, 0.16)
}

function dormer(k: Kit) {
  const roof = 'slate:#afa9a8'
  k.box(0, 0.622, -0.91, 1.41, 1.457, 1.14, 'plaster:#d6cdbc')
  k.box(0, 0.854, -0.316, 1.209, 0.895, 0.062, 'glass:#38414b')
  for (const dx of [-0.61, 0, 0.61]) k.box(dx, 0.879, -0.254, 0.067, 1.024, 0.122, cap)
  k.box(0, 0.924, -0.258, 1.273, 0.038, 0.063, cap)
  k.tri([-0.716, 1.338, -0.318], [0.716, 1.338, -0.318], [0, 1.846, -0.318], 'plaster:#ddd4bd')
  for (const s of [-1, 1]) {
    k.box(s * 0.394, 1.575, -0.968, 0.978, 0.111, 1.547, roof, 0, 0, -s * 0.613)
    k.box(s * 0.394, 1.564, -0.19, 0.978, 0.113, 0.075, lead, 0, 0, -s * 0.613)
  }
}

export function christsRange(k: Kit, w: number, h: number) {
  const n = Math.round(w / 3.31)
  const north = w < 15
  const bay = w / n
  const start = -w / 2
  footing(k, w)
  stones(k, start, -start, 0.83, 1.283, 1)
  stones(k, start, -start, 3.213, 4.501, 4)
  stones(k, start, -start, 6.785, h, 3)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay + start
    for (const upper of [false, true]) {
      const [low, high, width] = upper ? [4.501, 6.785, north ? 1.59 : 1.943] : [1.283, 3.213, 1.636]
      const half = width / 2
      stones(k, x - bay / 2, x - half, low, high, 6)
      stones(k, x + half, x + bay / 2, low, high, 6)
      windowOpening(k, x, low, high, width, upper ? 3 : 2, i + (upper ? 2 : 0), upper && north)
    }
    if (i % 3 === 1) {
      const pipe = x - bay / 2
      k.cyl(pipe, h / 2, 0.263, 0.047, 0.047, h, lead, 8)
      for (const y of [0.331, 1.773, 3.787, 5.389, 7.4]) {
        k.cyl(pipe, y, 0.263, 0.066, 0.066, 0.092, lead, 8)
        k.box(pipe, y, 0.201, 0.181, 0.047, 0.111, lead)
      }
      k.box(pipe, h - 0.276, 0.26, 0.268, 0.333, 0.243, lead)
      k.box(pipe, h - 0.138, 0.26, 0.307, 0.066, 0.279, lead)
    }
    if (i % 2 === 1) k.at(x, h, 0, 0, () => dormer(k))
  }
  for (const y of [3.946, h - 0.16]) {
    k.box(0, y - 0.077, 0.123, w, 0.117, 0.189, bed)
    k.box(0, y, 0.144, w, 0.089, 0.258, cap)
  }
  for (let i = 0, count = Math.round(w / 1.309); i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    k.box(x, h + 0.167, 0.02, 0.815, 0.503, 0.41, limestone)
    k.box(x, h + 0.432, 0.025, 0.844, 0.082, 0.477, cap)
  }
}

// The architect’s roof-level photograph shows five lower lights, a canted
// oriel, a high vent, a ball finial and a cast-iron pipe at the west corner.
// https://panterhudspith.com/assets/media/designs/uploads/projects/slide/1600/christs-lane-2-54163.jpg
export function christsGable(k: Kit, w: number, h: number) {
  footing(k, w)
  const half = w / 2
  stones(k, -half, half, 0.83, 1.086, 1)
  stones(k, -half, -1.748, 1.086, 3.128, 6)
  stones(k, 1.748, half, 1.086, 3.128, 6)
  stones(k, -half, half, 3.128, h, 14)
  windowOpening(k, 0, 1.086, 3.128, 3.496, 5, 1)
  k.box(0, 3.374, 0.179, w, 0.098, 0.201, bed)
  k.box(0, 3.438, 0.173, w, 0.069, 0.253, cap)
  k.cyl(-half + 0.51, 3.439, 0.277, 0.066, 0.066, 6.878, lead, 8)
  for (const y of [0.707, 2.914, 4.871, 6.644]) {
    k.box(-half + 0.51, y, 0.282, 0.246, 0.132, 0.09, lead)
    k.cyl(-half + 0.51, y, 0.277, 0.084, 0.084, 0.166, lead, 8)
  }
  k.box(-half + 0.51, 6.865, 0.275, 0.327, 0.388, 0.282, lead)
  k.tri([-half, h, 0.145], [half, h, 0.145], [0, h + 2.529, 0.145], limestone)
  for (const s of [-1, 1]) {
    k.rod(0, h + 2.529, 0.156, s * half, h, 0.156, 0.142, cap)
    k.at(s * 1.533, 0, 0.439, s * 0.612, () => {
      k.box(0, 5.455, -0.054, 0.942, 2.917, 0.103, limestone)
      windowOpening(k, 0, 4.286, 6.704, 0.857, 1, 1)
      for (const y of [3.945, 6.994]) k.box(0, y, 0.032, 1.077, 0.249, 0.514, limestone)
    })
  }
  k.box(0, 5.455, 0.399, 2.369, 2.917, 0.591, limestone)
  k.at(0, 0, 0.692, 0, () => windowOpening(k, 0, 4.286, 6.704, 2.367, 3, 0))
  for (const y of [3.945, 6.994]) {
    k.box(0, y, 0.452, 2.68, 0.246, 0.895, limestone)
    k.box(0, y + 0.121, 0.454, 2.712, 0.094, 0.986, cap)
  }
  k.box(0, 3.678, 0.396, 2.415, 0.414, 0.759, bed, -0.426)
  k.box(0, h + 0.885, 0.154, 0.209, 0.653, 0.052, '#473e37')
  k.box(0, h + 1.275, 0.201, 0.37, 0.096, 0.269, bed)
  k.box(0, h + 2.524, 0.038, 0.37, 0.401, 0.44, limestone)
  k.box(0, h + 2.719, 0.038, 0.452, 0.108, 0.499, cap)
  k.ball(0, h + 2.947, 0.034, 0.173, 0.183, 0.173, bed)
  k.box(0, h - 0.127, 0.142, w, 0.169, 0.262, cap)
}
