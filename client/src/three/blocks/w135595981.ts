import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Poynter's St Andrew the Great, facing Christ's College across St Andrew's Street.
// https://facultyonline.churchofengland.org/CHR/ChurchDetails.aspx?id=4521
// https://www.geograph.org.uk/photo/7712261
// https://www.geograph.org.uk/photo/2952540
// https://www.stag.org/wp-content/uploads/2023/08/StAG-Cambridge-a-history.pdf#page=11
const limestone = 'portland:#d7c7ab'
const dress = 'portland:#f0e2c6'
const plinth = 'portland:#a89983'
const moulding = '#cebea5'
const shade = '#847660'
const iron = 'metal:#3e403e'
const pair = [-1, 1]
type Point = [number, number, number]

// One half of a four-centred arch. The shoulder and crown circles share
// a tangent at (0.8, 0.4). Use the same curve to trim the upright mullions.
function head(u: number) {
  const x = Math.abs(u)
  return (
    (x > 0.8 ? Math.sqrt(Math.max(0, 0.25 - (x - 0.5) ** 2)) : Math.sqrt(9 - (x + 1) ** 2) - 2) /
    (Math.sqrt(8) - 2)
  )
}

function opening(k: Kit, r: number, sill: number, spring: number, rise: number, fill: string) {
  const height = spring - sill
  const y = spring - height / 2
  k.box(0, y, 0.032, 2 * r, height, 0.05, fill)
  for (const s of pair) {
    const at = (i: number, offset: number, z: number): Point => {
      const u = Math.cos((i * Math.PI) / 16)
      return [s * (r + offset) * u, spring + (rise + offset) * head(u), z]
    }
    const sweep = (i: number) => {
      const section = (offset: number, z: number): Point =>
        i < 0 ? [s * (r + offset), sill, z] : at(i, offset, z)
      return [
        section(0, 0.057),
        section(0.067, 0.156),
        section(0.115, 0.156),
        section(0.155, 0.109),
        section(0.219, 0.174),
        section(0.251, -0.008),
      ]
    }
    let last = sweep(-1)
    const colors = [shade, moulding, plinth, dress, limestone]
    for (let i = 0; i <= 8; i++) {
      const next = sweep(i)
      if (i > 0) {
        k.tri([0, spring, 0.057], last[0], next[0], fill)
        const a = last[4],
          b = next[4]
        k.box(
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          0.116,
          Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.024,
          0.095,
          0.22,
          dress,
          0,
          0,
          Math.atan2(b[1] - a[1], b[0] - a[0])
        )
      }
      colors.forEach((color, j) => {
        k.tri(last[j], next[j], next[j + 1], color)
        k.tri(last[j], next[j + 1], last[j + 1], color)
      })
      last = next
    }
    k.box(s * (r + 0.23), spring - 0.026, 0.116, 0.244, 0.137, 0.236, dress)
  }
}

// The cusps are thin strips of stone in front of the leaded panes.
function cusps(k: Kit, x: number, y: number, width: number, rise: number) {
  const half = width / 2
  const curve = [
    [1, 0],
    [0.95, 0.31],
    [0.72, 0.41],
    [0.77, 0.58],
    [0.65, 0.73],
    [0.43, 0.7],
    [0.35, 0.88],
    [0, 1],
  ]
  for (const s of pair) {
    const p = (i: number, inset: number): Point => [
      x + s * curve[i][0] * (half - inset),
      y + curve[i][1] * (rise - inset),
      0.152,
    ]
    for (let i = 1; i < curve.length; i++) {
      k.tri(p(i - 1, 0), p(i, 0), p(i - 1, 0.052), moulding)
      k.tri(p(i - 1, 0.052), p(i, 0), p(i, 0.052), moulding)
    }
  }
}

function windowBay(k: Kit, width: number, sill: number, top: number, lights: number, bells = false) {
  const r = width / 2,
    pitch = width / lights
  const rise = width * (lights === 1 ? 0.78 : 0.465)
  const spring = top - rise
  const height = spring - sill
  const glazing = lights === 5 ? 'leaded:#4e5d74' : 'leaded:#697777'
  opening(k, r, sill, spring, rise, bells ? '#1d1e20' : glazing)
  k.box(0, sill - 0.105, 0.078, width + 0.564, 0.18, 0.376, limestone)
  k.box(0, sill - 0.024, 0.127, width + 0.622, 0.092, 0.341, dress, 0.13)
  if (bells) {
    for (let y = sill + 0.084; y < spring; y += 0.161) k.box(0, y, 0.089, width, 0.078, 0.125, '#5a5146', -0.62)
  } else {
    for (let y = sill + 0.535; y < spring - 0.11; y += 0.535) k.box(0, y, 0.082, width, 0.032, 0.035, iron)
  }
  if (lights === 1) return
  const crown = (x: number) => spring + rise * head(x / r)
  const shoulder = spring - 0.43 * pitch
  const transom = sill + height * 0.55
  if (lights === 5) k.box(0, transom, 0.127, width, 0.148, 0.146, dress)
  for (let i = 0; i < lights; i++) {
    const edge = i * pitch - r,
      x = edge + pitch / 2
    if (i) {
      const end = crown(edge)
      k.box(edge, (end + sill) / 2, 0.114, 0.12, end - sill, 0.147, limestone)
      k.box(edge, (end + sill) / 2, 0.18, 0.055, end - sill, 0.056, moulding)
    }
    cusps(k, x, shoulder, pitch - 0.065, pitch * 0.56)
    if (lights === 5) cusps(k, x, transom - 0.51 * pitch, pitch - 0.082, pitch * 0.51)
    const start = shoulder + pitch * 0.52
    k.box(x, (start + crown(x)) / 2, 0.116, 0.057, crown(x) - start, 0.088, moulding)
    for (const s of pair) {
      const u = x + (s * pitch) / 4
      const arch = Math.min(0.32 * pitch, crown(u) - start)
      cusps(k, u, crown(u) - arch, pitch / 2, arch)
    }
  }
}

function door(k: Kit) {
  const oak = '#4b3628'
  k.box(0, 1.777, -0.128, 2.747, 3.554, 0.281, limestone)
  opening(k, 1, 0.06, 2.36, 0.85, '#39291e')
  for (let i = -6; i < 6; i++) {
    const x = (i + 0.5) / 6
    const y = 2.36 + 0.85 * head(Math.abs(x) + 1 / 12)
    k.box(x, y / 2, 0.084, 0.156, y, 0.047, i % 2 ? oak : '#553a29')
  }
  for (const s of pair) {
    k.box(s * 1.33, 1.204, 0.105, 0.155, 2.408, 0.343, limestone)
    k.box(s * 1.34, 0.343, 0.137, 0.231, 0.686, 0.374, plinth)
    for (const y of [0.534, 1.963]) {
      k.box(s * 0.672, y, 0.129, 0.646, 0.059, 0.038, iron)
      k.box(s * 0.336, y, 0.13, 0.107, 0.107, 0.04, iron, 0, 0, Math.PI / 4)
    }
    k.box(s * 0.13, 1.131, 0.111, 0.123, 0.345, 0.041, iron)
    k.rod(s * 0.13, 1.029, 0.169, s * 0.13, 1.233, 0.169, 0.028, 'metal:#b39255')
    for (const y of [1.029, 1.233]) k.ball(s * 0.13, y, 0.146, 0.038, 0.038, 0.064, 'metal:#b39255')
  }
  k.box(0, 3.524, 0.123, 2.872, 0.156, 0.361, dress)
  k.box(0, 0.078, 0.285, 2.98, 0.156, 0.853, plinth)
}

function buttress(k: Kit, x: number, tower = false) {
  const steps = tower ? [0, 0.81, 4.18, 8.68, 12.59, 15.77, 20.37] : [0, 0.81, 3.72, 6.79, 8.524]
  for (let i = 1; i < steps.length; i++) {
    const y = steps[i],
      bottom = steps[i - 1]
    const width = tower ? 1.015 - i * 0.062 : 0.892 - i * 0.067
    const d = tower ? 1.48 - i * 0.169 : 1.04 - i * 0.164
    k.box(x, (y + bottom) / 2, d / 2 - 0.121, width, y - bottom, d + 0.242, i === 1 ? plinth : limestone)
    k.box(x, y - 0.066, d - 0.003, width + 0.041, 0.068, 0.094, shade)
    k.box(x, y + 0.196 * d, d * 0.5, width + 0.073, 0.136, d * 1.1 + 0.105, dress, 0.39)
  }
}

function pipe(k: Kit, x: number, top: number) {
  k.cyl(x, top * 0.5, 0.156, 0.066, 0.066, top, iron, 8)
  for (let y = 0.51; y < top; y += 2.21) k.box(x, y, 0.104, 0.186, 0.061, 0.281, iron)
  k.box(x, top - 0.09, 0.119, 0.326, 0.231, 0.336, iron)
}

function tower(k: Kit, h: number) {
  // Relative to the main west entrance. The raw TL4555 returns at the centre
  // of the tower are 21.3–21.6 m. The general roof profile clips at 14.9 m.
  const width = 6.04,
    roof = 21.41
  k.box(0, (h + roof) / 2, -width / 2, width, roof - h, width, limestone)
  k.box(0, roof, -width / 2, width - 0.23, 0.121, width - 0.23, 'metal:#817d77')
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2
    k.at((Math.sin(yaw) * width) / 2, 0, ((Math.cos(yaw) - 1) * width) / 2, yaw, () => {
      if (i === 0) {
        k.at(0, 0, 0.208, 0, () => door(k))
        windowBay(k, 2.515, 4.041, 8.072, 3)
        k.sign(-1.96, 1.647, 0.158, 0.905, 0.472, 'St Andrew the Great', '#21445e', '#f0eee6')
        for (const s of pair)
          k.at(s * (width / 2 - 0.236), 0, -0.146, (s * Math.PI) / 4, () => buttress(k, 0, true))
      }
      if (i !== 2) windowBay(k, i === 3 ? 1.527 : 0.571, 9.884, 11.967, i === 3 ? 2 : 1)
      windowBay(k, 0.426, 13.611, 14.904, 1)
      windowBay(k, 2.261, 16.336, 20.459, 3, true)
      if (i !== 0) {
        const sides = i === 2 ? pair : [i === 1 ? 1 : -1]
        for (const s of sides) {
          const x = s * (width / 2 - 0.35)
          k.box(x, (20.45 + h) / 2, 0.13, 0.699, 20.45 - h, 0.461, limestone)
          k.box(x, 20.538, 0.135, 0.755, 0.165, 0.551, dress, 0.47)
          if (i !== 2) k.at(0, h, 0, 0, () => pipe(k, -s * 2.142, 21.003 - h))
        }
      }
      for (const level of [8.68, 12.59, 15.77, 21.135]) {
        if (i !== 0 && level < h) continue
        k.box(0, level - 0.1, 0.034, width + 0.171, 0.136, 0.226, shade)
        k.box(0, level, 0.055, width + 0.312, 0.149, 0.265, dress)
      }
      k.box(0, 21.607, -0.119, width, 0.832, 0.462, limestone)
      k.box(0, 22.01, -0.119, width + 0.217, 0.124, 0.576, moulding)
      for (let j = -1; j <= 2; j++) {
        const x = (j * (width - 0.821)) / 4
        const depth = j === 2 ? 0.821 : 0.488
        k.box(x, 22.322, 0.115 - depth / 2, 0.821, 0.629, depth, limestone)
        k.box(x, 22.658, 0.115 - depth / 2, 0.886, 0.137, depth + 0.099, dress)
      }
    })
  }
}

function aisle(k: Kit, w: number, h: number, south: boolean) {
  // South includes the 4.5 m return of the west vestry.
  const extension = south ? 4.505 : 0
  const pitch = (w - extension - 0.708) / 5
  const start = extension - w / 2 + 0.354
  const span = 2.644
  const spring = 7.852 - span * 0.465
  for (let i = 0; i <= 5; i++) {
    const x = start + i * pitch
    buttress(k, x)
    if (i === 5) break
    if (i % 2 === 0) pipe(k, x + 0.569, h - 0.23)
    k.at(x + pitch / 2, 0, 0, 0, () => {
      if (south && i === 0) {
        k.at(0, 0, 0.208, 0, () => door(k))
        windowBay(k, 1.966, 4.54, 7.852, 2)
      } else {
        windowBay(k, span, 1.837, 7.852, 3)
        for (const s of pair) {
          const gap = (pitch - span) / 2 - 0.224
          k.box((s * (pitch - gap)) / 2, spring, 0.074, gap + 0.072, 0.124, 0.236, dress)
        }
      }
    })
  }
  if (south) k.at((extension - w) / 2, 0, 0, 0, () => vestry(k))
}

function vestry(k: Kit) {
  for (const sill of [1.334, 5.271]) windowBay(k, 2.151, sill, sill + 2.777, 3)
}

function sanctuary(k: Kit, w: number, h: number) {
  const rise = 3.231
  k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + rise, 0], limestone)
  for (const s of pair) {
    const slope = Math.hypot(w / 2, rise),
      angle = -s * Math.atan2(rise, w / 2)
    k.box((s * w) / 4, h + rise / 2, -1.589, slope + 0.127, 0.131, 3.183, 'slate:#aba9a5', 0, 0, angle)
    k.box((s * w) / 4, h + rise / 2, 0, slope + 0.236, 0.193, 0.449, dress, 0, 0, angle)
    buttress(k, s * (w / 2 - 0.323))
  }
  k.box(0, h + rise + 0.39, 0, 0.135, 0.904, 0.154, moulding)
  k.box(0, h + rise + 0.595, 0, 0.52, 0.135, 0.154, moulding)
  windowBay(k, 4.379, 2.365, 9.733, 5)
  k.box(0, 1.336, 0.102, 4.628, 1.212, 0.154, iron)
  k.sign(0, 1.339, 0.192, 4.538, 1.146, 'Welcome to St Andrew the Great', '#18537a', '#f9f5e7')
}

export default {
  id: 'w135595981',
  name: 'St Andrew the Great',
  view: [309, -133, 295.9, -116.2, 7.24],
  wall: limestone,
  roof: 'slate:#aeaeae',
  facade(k, { x, w, h, yaw }) {
    const west = Math.sin(yaw) < -0.9,
      east = Math.sin(yaw) > 0.9
    const chancel = east && w > 7
    k.box(0, 0.336, 0.026, w, 0.672, 0.189, plinth)
    k.box(0, 0.682, 0.062, w + 0.13, 0.134, 0.223, limestone)
    if (!chancel) {
      k.box(0, h - 0.315, 0.024, w + 0.111, 0.093, 0.176, shade)
      k.box(0, h - 0.211, 0.076, w + 0.17, 0.151, 0.243, dress)
      k.box(0, h + 0.101, -0.081, w + 0.037, 0.503, 0.306, limestone)
      k.box(0, h + 0.383, -0.072, w + 0.177, 0.124, 0.435, dress)
    }
    if (w > 20) aisle(k, w, h, Math.cos(yaw) > 0)
    else if (chancel) sanctuary(k, w, h)
    else if (east) {
      windowBay(k, 2.644, 1.837, 7.852, 3)
      buttress(k, (w > 5 ? -1 : 1) * (w / 2 - 0.346))
    } else if (west && w > 10) {
      // Entrance node n11451935571 is 3.16 m from the vestry corner.
      k.at(w / 2 - 3.16, 0, 0, 0, () => tower(k, h))
      k.at(-w / 2 + 2.985, 0, 0, 0, () => windowBay(k, 2.644, 1.837, 7.852, 3))
      buttress(k, -w / 2 + 0.374)
    } else if (x < 280) vestry(k)
    return true
  },
} satisfies BuildingDetail
