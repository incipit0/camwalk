import type { Vec2 } from '../../geo'
import { buildingLevel, wallFooting } from '../foundations'
import { walkHeight } from '../walkHeight'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Wilkins's New Court, facing Trumpington Street. Compare N Chadwick's
// frontal photograph https://www.geograph.org.uk/photo/4896081 and the
// ranges on https://www.geograph.org.uk/photo/4705229. Local X runs south.
const id = 'w148880379'
const yaw = -Math.atan2(66.01, 13.41)
const gate: Vec2 = [18.44, 123.6]
function street(x: number, z: number): Vec2 {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [gate[0] + x * c + z * s, gate[1] - x * s + z * c]
}
const sides = [-1, 1]
const ashlar = 'stone:#f2e5ce'
const edge = 'stone:#fff6e8'
const worn = 'stone:#ccbaa0'
const dark = 'stone:#968670'
const shadow = '#3f352e'
const oak = '#886249'
const iron = 'metal:#595a5a'
const stud = 'metal:#b8a183'

// One half-ellipse per jamb, pinched at the key. Successive profiles at
// different depths form the reveals, rolls and outer hood of the arch.
function head(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  bead: number,
  tint: string,
  fill?: string,
  detail: 'pane' | 'hood' | 'portal' = 'pane'
) {
  const steps = detail === 'portal' ? 12 : detail === 'hood' ? 6 : 4
  for (const s of sides) {
    let u = x + s * r,
      v = y
    for (let i = 1; i <= steps; i++) {
      const a = ((i / steps) * Math.PI) / 2
      const q = x + s * r * Math.cos(a)
      const p = y + rise * (0.59 * Math.sin(a) + 0.41 * (1 - Math.cos(a)))
      if (fill) k.tri([x, y, z - 0.016], [u, v, z - 0.016], [q, p, z - 0.016], fill)
      if (detail === 'portal') {
        // Rounded rolls for the portal at street level.
        k.rod(u, v, z, q, p, z, bead, tint, 6)
      } else {
        // A sloping strip for the much smaller window mouldings keeps
        // their pointed profile without a cylinder at every segment.
        const dx = (bead * (u - x)) / r,
          dy = (bead * (v - y)) / rise
        const du = (bead * (q - x)) / r,
          dv = (bead * (p - y)) / rise
        k.tri([u - dx, v - dy, z], [q - du, p - dv, z], [u + dx, v + dy, z + bead], tint)
        k.tri([q - du, p - dv, z], [q + du, p + dv, z + bead], [u + dx, v + dy, z + bead], tint)
      }
      u = q
      v = p
    }
  }
}

function spandrel(k: Kit, x: number, y: number) {
  // Pierced roundels in the two corners over the gateway.
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      b = ((i + 1) * Math.PI) / 8
    const u = x + 0.335 * Math.sin(a),
      v = y + 0.335 * Math.cos(a)
    const p = x + 0.335 * Math.sin(b),
      q = y + 0.335 * Math.cos(b)
    k.tri([x, y, 0.163], [u, v, 0.163], [p, q, 0.163], shadow)
    k.rod(u, v, 0.208, p, q, 0.208, 0.045, edge, 6)
    k.rod(u, v, 0.192, x + 0.12 * Math.sin(a - 0.42), y + 0.12 * Math.cos(a - 0.42), 0.192, 0.018, worn, 6)
  }
  k.ball(x, y, 0.215, 0.114, 0.114, 0.078, ashlar)
}

const spring = 4.16

function doors(k: Kit, shift: number) {
  // The wicket follows the top landing while the carved arch stays fixed.
  const topRail = 3.96 - shift
  k.box(0, 2.11 - shift / 2, 0.123, 3.94, 4.16 - shift, 0.042, shadow)
  head(k, 0, spring - shift, 0.162, 1.97, 1.68, 0.065, dark, shadow, 'portal')
  for (const s of sides) {
    for (let i = 0; i < 10; i++) {
      const x = (i + 0.5) * 0.185
      const t = (x + 0.088) / 1.88
      const top = spring - shift + 1.61 * (0.59 * Math.sqrt(1 - t * t) + 0.41 * (1 - t))
      k.box(s * x, (top + 0.38) / 2, 0.162, 0.171, top - 0.38, 0.024, i % 3 === 0 ? '#966e54' : oak)
      for (const y of [0.8, 2.49, topRail]) k.cyl(s * x, y, 0.205, 0.023, 0.023, 0.026, stud, 6, Math.PI / 2)
    }
    for (const y of [0.8, 2.49, topRail]) k.box(s * 0.95, y, 0.185, 1.8, 0.086, 0.019, iron)
    k.box(s * 0.05, 3.03 - shift / 2, 0.196, 0.074, 5.31 - shift, 0.072, '#b08158')
  }
  // Door within the right-hand leaf and the lodge intercom.
  k.box(0.704, 1.444, 0.208, 1.08, 2.09, 0.049, shadow)
  for (let i = 0; i < 6; i++) k.box(0.289 + i * 0.167, 1.44, 0.239, 0.154, 1.945, 0.029, '#9d7251')
  for (const y of [0.61, 2.26]) k.box(0.793, y, 0.264, 0.822, 0.07, 0.025, iron)
  k.box(0.301, 1.414, 0.277, 0.082, 0.24, 0.026, iron)
  k.ball(0.302, 1.426, 0.316, 0.055, 0.051, 0.049, 'metal:#c3a16f')
}

function portal(k: Kit, grade: number, base: number) {
  // Four stone steps, without a handrail, rise from Trumpington Street.
  // Use the original level entry in a detached, flat building export.
  // https://www.corpus.cam.ac.uk/about/college-documents/accessibility
  const district = k.scope === 'district'
  const rise = district ? 0.18 : 0.13
  const count = district ? 4 : 3
  const shift = district ? grade + count * rise - 0.39 : 0
  k.at(0, shift, -0.826, 0, () => doors(k, shift))
  for (let i = 0; i < count; i++) {
    const skirt = i === 0 ? grade - base : 0
    k.box(
      0,
      grade + rise / 2 + i * rise - skirt / 2,
      -0.095 - i * 0.134,
      4.94 - i * 0.2,
      rise + skirt,
      1.46 - i * 0.268,
      i === count - 1 ? worn : dark
    )
  }
  for (const s of sides) {
    k.box(s * 2.568, 3.348 + base / 2, -0.384, 1.296, 6.696 - base, 0.981, ashlar)
    k.box(s * 2.28, 0.61 + base / 2, 0.23, 0.79, 1.22 - base, 0.57, worn)
    k.box(s * 2.28, 1.22, 0.23, 0.85, 0.088, 0.66, edge)
    k.ball(s * 2.538, spring, 0.41, 0.155, 0.223, 0.142, worn)
    spandrel(k, s * 2.19, 6.187)
    let u = s * 1.92,
      v = spring
    for (let i = 1; i <= 12; i++) {
      const a = (i * Math.PI) / 24
      const x = s * 1.92 * Math.cos(a)
      const y = spring + 1.65 * (0.59 * Math.sin(a) + 0.41 * (1 - Math.cos(a)))
      k.tri([u, v, 0.106], [x, y, 0.106], [x, 6.69, 0.106], ashlar)
      k.tri([u, v, 0.106], [x, 6.69, 0.106], [u, 6.69, 0.106], ashlar)
      k.tri([u, v, 0.213], [x, y, 0.213], [x, y, -0.854], worn)
      k.tri([u, v, 0.213], [x, y, -0.854], [u, v, -0.854], worn)
      u = x
      v = y
    }
  }
  k.box(-2.644, 1.59, 0.184, 0.188, 0.246, 0.078, iron)
  for (const [r, z, bead, tint] of [
    [1.92, 0.21, 0.068, dark],
    [2.019, 0.248, 0.052, edge],
    [2.113, 0.254, 0.073, worn],
    [2.22, 0.308, 0.062, edge],
    [2.328, 0.271, 0.076, dark],
    [2.44, 0.357, 0.075, ashlar],
    [2.54, 0.426, 0.056, edge],
  ] as const) {
    head(k, 0, spring, z, r, r - 0.27, bead, tint, undefined, 'portal')
    for (const s of sides) k.cyl(s * r, 2.68, z, bead, bead, spring - 1.2, tint, 8)
  }
  k.box(0, 6.69, 0.112, 5.85, 0.139, 0.41, worn)
  k.box(0, 6.786, 0.148, 5.85, 0.078, 0.44, edge)
}

function lights(k: Kit, x: number, sill: number, h: number, shape: 'flat' | 'arch' | 'ogee') {
  const rise = shape === 'flat' ? 0 : 0.633
  const top = sill + h - rise
  const half = (top + sill) / 2
  k.box(x, half, 0.064, 1.66, top - sill, 0.05, shadow)
  k.box(x, sill - 0.071, 0.107, 1.926, 0.143, 0.29, ashlar)
  for (const s of sides) {
    const u = x + s * 0.39
    const glass = sill < 3 ? 'leaded:#4c4542' : 'glass:#8795a1'
    k.box(u, half, 0.103, 0.689, top - sill, 0.026, glass)
    k.box(x + s * 0.84, half, 0.115, 0.157, top - sill, 0.242, ashlar)
    head(k, u, top - 0.177, 0.147, 0.365, rise ? 0.419 : 0.164, 0.04, ashlar, rise ? glass : undefined)
    if (h > 2.9) head(k, u, half - 0.157, 0.144, 0.365, 0.157, 0.038, ashlar)
  }
  k.box(x, half + rise * 0.145, 0.151, 0.108, top - sill + rise * 0.29, 0.152, edge)
  if (h > 2.9) k.box(x, half, 0.151, 1.618, 0.104, 0.132, ashlar)
  if (rise) {
    head(k, x, top, 0.106, 0.819, rise, 0.103, worn, shadow, 'hood')
    head(k, x, top, 0.202, 0.849, rise, 0.065, edge, undefined, 'hood')
    if (shape === 'ogee') {
      for (const s of sides) {
        k.rod(x + s * 0.505, top + 0.422, 0.241, x + s * 0.152, top + 0.705, 0.241, 0.062, worn)
        k.rod(x + s * 0.152, top + 0.705, 0.241, x, top + 1.021, 0.241, 0.057, ashlar)
      }
      k.ball(x, top + 1.057, 0.241, 0.097, 0.138, 0.113, edge)
    }
  } else {
    k.box(x, top + 0.059, 0.109, 1.97, 0.157, 0.286, ashlar)
    k.box(x, top + 0.148, 0.153, 2.14, 0.075, 0.32, edge)
  }
}

function parapet(k: Kit, x: number, y: number, w: number, count: number) {
  k.box(x, y, 0.035, w, 0.161, 0.343, worn)
  for (let i = 0; i < count; i++) {
    const u = x + w * ((i + 0.5) / count - 0.5)
    const width = (w * 0.49) / count
    k.box(u, y + 0.339, -0.013, width, 0.684, 0.279, ashlar)
    k.box(u, y + 0.704, 0.011, width + 0.105, 0.097, 0.338, edge)
  }
}

function turret(k: Kit, x: number, base: number) {
  k.at(x, 0, -0.129, 0, () => {
    k.cyl(0, 9 + base / 2, 0, 0.821, 0.821, 18 - base, ashlar, 8, 0, Math.PI / 8)
    for (const y of [0.61, 1.11, 6.71, 10.97, 13.966, 17.83])
      k.cyl(0, y, 0, 0.914, 0.914, 0.156, worn, 8, 0, Math.PI / 8)
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, (i * Math.PI) / 4, () => {
        k.box(0, 18.206, 0.715, 0.306, 0.514, 0.204, ashlar)
        for (const [base, cap] of [
          [6.8, 10.88],
          [11.05, 13.88],
          [14.05, 17.74],
        ]) {
          k.box(-0.312, (base + cap) / 2, 0.754, 0.067, cap - base, 0.111, edge)
          for (const s of sides) k.rod(s * 0.304, cap - 0.342, 0.78, 0, cap - 0.068, 0.78, 0.043, edge, 6)
        }
      })
  })
}

export default {
  id,
  name: 'Corpus Christi College',
  aliases: ['Corpus Christi Main Gate', 'Corpus Christi College Porters’ Lodge'],
  view: [8, 125.47, 18.44, 123.6, 5.43],
  wall: ashlar,
  // Replace the street turret projections with regular octagons. Only the
  // rendered shell changes; the OSM footprint still controls collision.
  shell(b) {
    const points = b.points.slice()
    const dx = -Math.sin(yaw),
      dz = -Math.cos(yaw)
    const [x, z] = points[45],
      [u, v] = points[47]
    points.splice(40, 13, [x, z], [x + dx, z + dz], [u + dx, v + dz], [u, v])
    return { ...b, points }
  },
  facade(_k, { yaw: face }) {
    return Math.cos(face - yaw) > 0.995
  },
  extra(k) {
    const district = k.scope === 'district'
    const level = district ? buildingLevel(id) : 0
    k.at(gate[0], 0, gate[1], yaw, () => {
      for (const s of sides) {
        const mid = s * 18.87
        const bottom = district
          ? wallFooting(street(mid - 14.59, 0.13), street(mid + 14.59, 0.13), level, 0)
          : 0
        k.box(mid, 0.507 + bottom / 2, 0.013, 29.18, 1.014 - bottom, 0.229, worn)
        for (const y of [1.017, 4.086, 8.589, 12.158]) k.box(mid, y, 0.057, 29.18, 0.138, 0.3, ashlar)
        parapet(k, mid, 12.96, 29.18, 19)
        k.box(mid, 13.754, -0.009, 29.18, 1.672, 0.059, 'slate:#b0afa7')
        for (let i = 0; i < 7; i++) {
          const x = s * (6.11 + i * 4.22)
          lights(k, x, 1.348, 1.676, 'flat')
          lights(k, x, 4.354, 3.146, 'arch')
          lights(k, x, 8.814, 2.343, 'arch')
          k.box(x, 13.94, 0.033, 2.274, 1.303, 0.069, edge)
          for (const dx of [-0.657, 0, 0.657]) k.box(x + dx, 13.94, 0.08, 0.515, 1.029, 0.065, 'leaded:#667280')
        }
      }
      // The two octagons straddle the mapped entrance node asymmetrically.
      const grade = district ? walkHeight(...street(0.139, 0.635)) - level : 0
      const base = district ? grade - 0.16 : 0
      k.at(0.139, 0, 0, 0, () => {
        k.box(0, 10.608, -0.631, 6.35, 7.882, 1.326, ashlar)
        k.box(0, 14.975, -5.993, 6.99, 1.689, 11.89, ashlar)
        parapet(k, 0, 15.8, 6.26, 5)
        portal(k, grade, base)
        for (const s of sides) {
          turret(k, s * 3.512, base)
          lights(k, s * 1.605, 6.94, 3.055, 'ogee')
          lights(k, s * 1.605, 11.226, 2.338, 'flat')
        }
        k.box(0, 11.004, 0.136, 5.984, 0.15, 0.338, worn)
        // Empty canopied niche on the central pier.
        k.box(0, 8.907, 0.061, 0.574, 2.825, 0.165, dark)
        for (const s of sides) k.cyl(s * 0.301, 8.912, 0.198, 0.056, 0.056, 2.928, edge, 8)
        k.cyl(0, 7.492, 0.165, 0.382, 0.249, 0.242, ashlar, 8)
        k.cyl(0, 11.116, 0.211, 0.231, 0.384, 1.639, ashlar, 8)
        for (let i = -2; i <= 2; i++)
          k.cyl(i * 0.125, 11.367, 0.468, 0.018, 0.088, 2.33 - Math.abs(i) * 0.26, edge, 6)
      })
    })
  },
} satisfies BuildingDetail
