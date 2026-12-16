import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// R. R. Rowe's Corn Exchange. The listing gives the arrangement of the two arcades.
// https://historicengland.org.uk/listing/the-list/list-entry/1126025
// The gablets, plate tracery, reliefs and alterations on Parson's Court are described on p.12.
// https://www.cambridge.gov.uk/media/juqe4myw/appendix-08-draft-corn-exchange-design-and-access-statement-part-1.pdf
// Wheeler Street colour and balcony reference: https://www.geograph.org.uk/photo/4835488
const gault = 'stock:#e2ddcf'
const red = 'brick:#efa298'
const blue = '#504a4a'
const buff = 'stone:#fffadf'
const cream = '#d4c3a5'
const iron = 'metal:#363637'
const glass = 'glass:#64757a'
const striped = ['#a0523c', '#b76143', blue, '#c2a57e']
const tile = ['#944632', '#ac583e', '#9b513e']
type Point = [number, number, number]

// A round head when rise = radius, otherwise two circular arcs meeting at a point.
// The soffit returns to the glazing plane so each arch has depth from street level.
function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  thickness: number,
  depth: number,
  stones: string[],
  fill?: string
) {
  const offset = (rise * rise - r * r) / (2 * r)
  const sweep = Math.atan2(rise, offset)
  const count = Math.ceil(3 + 5 * r)
  for (const side of [-1, 1]) {
    const edge = (i: number, t: number, d: number): Point => {
      const radius = r + offset + t
      const angle = ((t ? Math.acos(offset / radius) : sweep) * i) / count
      return [x + side * (radius * Math.cos(angle) - offset), y + radius * Math.sin(angle), z + d]
    }
    for (let i = 0; i < count; i++) {
      const a = edge(i, 0, depth),
        b = edge(i + 1, 0, depth)
      const c = edge(i + 1, thickness, depth),
        d = edge(i, thickness, depth)
      const e = edge(i, 0, 0),
        f = edge(i + 1, 0, 0)
      const paint = stones[i % stones.length]
      k.tri(a, d, c, paint)
      k.tri(a, c, b, paint)
      k.tri(e, a, b, blue)
      k.tri(e, b, f, blue)
      k.tri(c, d, edge(i, thickness, 0), paint)
      k.tri(c, edge(i, thickness, 0), edge(i + 1, thickness, 0), paint)
      if (fill) k.tri([x, y, z], e, f, fill)
    }
  }
}

function sash(k: Kit, x: number, y: number, z: number, r: number, height: number, pointed = false) {
  const head = y + height
  const w = 2 * r
  const rise = pointed ? r * 1.45 : r
  k.box(x, y + height / 2, z - 0.04, w, height, 0.08, glass)
  arch(k, x, head, z, r, rise, pointed ? 0.13 : 0.23, 0.16, pointed ? tile : striped, glass)
  for (const s of [-1, 1]) {
    const u = x + s * (r + 0.05)
    k.box(u, y + height / 2, z + 0.046, 0.115, height, 0.14, buff)
    k.box(u, head - 0.056, z + 0.075, 0.23, 0.113, 0.19, cream)
  }
  for (const v of [y + height * 0.49, head]) k.box(x, v, z + 0.032, w, 0.059, 0.068, '#8f8171')
  k.box(x, y + (height + rise) / 2, z + 0.032, 0.045, height + rise, 0.063, '#ad9d86')
  k.box(x, y - 0.081, z + 0.08, w + 0.31, 0.16, 0.25, buff)
}

function gable(k: Kit, x: number, y: number, z: number, span: number, rise: number) {
  k.tri([x - span, y, z], [x + span, y, z], [x, y + rise, z], gault)
  k.tri([x + span, y, z - 2.95], [x - span, y, z - 2.95], [x, y + rise, z - 2.95], gault)
  k.box(x, y - 0.06, z - 1.475, span * 2, 0.14, 2.95, gault)
  for (const s of [-1, 1]) {
    const tilt = -s * Math.atan2(rise, span)
    const length = Math.hypot(span, rise)
    k.box(x + (s * span) / 2, y + rise / 2, z - 1.45, length, 0.14, 3, 'slate:#b4b2b0', 0, 0, tilt)
    k.box(x + (s * span) / 2, y + rise / 2, z + 0.06, length + 0.22, 0.28, 0.26, red, 0, 0, tilt)
    k.box(x + (s * span) / 2, y + rise / 2 + 0.21, z + 0.08, length + 0.34, 0.14, 0.36, buff, 0, 0, tilt)
  }
  k.box(x, y + rise + 0.33, z, 0.27, 0.56, 0.31, buff)
  k.ball(x, y + rise + 0.68, z, 0.17, 0.22, 0.17, cream)
}

function balcony(k: Kit) {
  k.box(0, 5.15, 0.88, 3.91, 0.21, 1.4, buff)
  k.box(0, 5.3, 0.92, 4.05, 0.11, 1.51, cream)
  for (const s of [-1, 1]) {
    k.box(s * 1.64, 4.92, 0.83, 0.29, 0.42, 0.86, buff, -0.4)
    k.box(s * 1.88, 6.24, 0.91, 0.083, 0.08, 1.36, iron)
    for (let i = 0; i < 6; i++) k.box(s * 1.88, 5.8, 0.39 + i * 0.2, 0.039, 0.93, 0.042, iron)
  }
  for (const y of [5.44, 6.1, 6.24]) k.box(0, y, 1.59, 3.86, 0.063, 0.07, iron)
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.235
    k.box(x, 5.8, 1.59, 0.038, 0.89, 0.038, iron)
    if (i % 4 === 0) k.ball(x, 6.32, 1.59, 0.07, 0.09, 0.07, iron)
    if (i < 8) for (const s of [-1, 1]) k.box(x + 0.1175, 5.77, 1.59, 0.024, 0.69, 0.022, iron, 0, 0, s * 0.34)
  }
}

function portal(k: Kit) {
  const brass = 'metal:#d6b67a'
  k.box(0, 6.05, 0.13, 5.35, 12.1, 0.31, gault)
  k.box(0, 1.36, 0.31, 3.81, 2.72, 0.058, '#272322')
  arch(k, 0, 2.7, 0.34, 1.82, 1.82, 0.16, 0.26, [buff], 'glass:#443f3c')
  arch(k, 0, 2.7, 0.3, 1.98, 1.98, 0.3, 0.39, striped)
  arch(k, 0, 2.7, 0.29, 2.28, 2.28, 0.095, 0.45, [buff])
  for (let i = -4; i <= 4; i++) {
    const t = (i * Math.PI) / 10
    k.rod(0, 2.7, 0.38, Math.sin(t) * 1.82, 2.7 + Math.cos(t) * 1.82, 0.38, 0.026, '#614b39')
  }
  for (const s of [-1, 1]) {
    const p = s * 2.14
    k.box(p, 1.36, 0.46, 0.59, 2.72, 0.34, buff)
    for (const dx of [-0.15, 0.15]) {
      k.cyl(p + dx, 1.45, 0.66, 0.108, 0.122, 2.05, '#998576', 12)
      for (const y of [0.45, 2.4]) k.cyl(p + dx, y, 0.66, 0.14, 0.14, 0.1, cream, 12)
    }
    k.box(p, 0.22, 0.54, 0.68, 0.44, 0.59, buff)
    k.box(p, 2.57, 0.55, 0.74, 0.23, 0.61, cream)
    for (const dx of [-0.21, 0, 0.21]) k.ball(p + dx, 2.56, 0.835, 0.093, 0.12, 0.074, buff)
    for (const offset of [0.455, 1.37]) {
      const u = s * offset
      k.box(u, 1.27, 0.375, 0.895, 2.32, 0.08, '#76513b')
      k.box(u, 1.65, 0.419, 0.686, 1.28, 0.028, 'glass:#65747b')
      for (const y of [0.954, 2.046, 2.318]) k.box(u, y, 0.451, 0.799, 0.049, 0.066, '#967455')
      for (const dx of [-0.35, 0.35]) k.box(u + dx, 1.65, 0.45, 0.042, 1.31, 0.059, '#966c4a')
      for (const dx of [-0.177, 0.177]) {
        k.box(u + dx, 0.59, 0.42, 0.334, 0.61, 0.036, '#422d24')
        k.box(u + dx, 0.59, 0.447, 0.27, 0.539, 0.051, '#81553c')
      }
      k.box(u, 0.21, 0.44, 0.884, 0.12, 0.041, 'metal:#af9063')
      k.box(u, 1.41, 0.438, 0.671, 0.023, 0.009, '#aa9c7e')
    }
    const handle = s * 0.088
    k.box(handle, 1.19, 0.484, 0.086, 0.61, 0.021, brass)
    k.cyl(handle, 1.19, 0.58, 0.022, 0.022, 0.478, brass, 8)
    for (const y of [0.97, 1.41]) k.rod(handle, y, 0.486, handle, y, 0.58, 0.027, brass)
  }
  k.box(0, 0.07, 0.55, 3.88, 0.14, 0.63, buff)
  k.box(0, 2.68, 0.585, 3.58, 0.52, 0.492, '#36291e')
  for (const y of [2.42, 2.94]) k.box(0, y, 0.724, 3.61, 0.049, 0.279, '#826045')
  k.sign(0, 2.68, 0.844, 3.44, 0.465, 'CORN  EXCHANGE', '#342921', '#eed9a4')
  sash(k, 0, 5.45, 0.32, 1.55, 2.44)
  arch(k, 0, 7.89, 0.3, 1.78, 1.78, 0.085, 0.255, [buff])
  for (const s of [-1, 1]) k.box(s * 0.785, 7.29, 0.39, 0.074, 3.68, 0.095, cream)
  balcony(k)
  gable(k, 0, 12.07, 0.29, 2.7, 2.87)
  sash(k, 0, 10.59, 0.33, 1.06, 1.47)
  k.cyl(0, 16.04, 0.29, 0.027, 0.027, 1.6, iron, 8)
  k.box(0, 16.53, 0.29, 0.91, 0.049, 0.056, iron)
  k.tri([-0.56, 16.53, 0.29], [-0.22, 16.68, 0.29], [-0.22, 16.38, 0.29], iron)
}

// Suggest the sheaves and field workers of the two low-relief agricultural panels.
function relief(k: Kit, x: number, side: number) {
  k.box(x, 4.36, 0.081, 3.49, 1.27, 0.19, buff)
  k.box(x, 4.36, 0.181, 3.23, 1.03, 0.026, '#978570')
  for (const y of [3.77, 4.94]) k.box(x, y, 0.14, 3.63, 0.108, 0.29, cream)
  for (const s of [-1, 1]) {
    const u = x + s * 0.58
    k.ball(u + s * 0.045, 4.64, 0.209, 0.089, 0.11, 0.079, buff)
    k.ball(u + s * 0.045, 4.707, 0.218, 0.151, 0.029, 0.106, buff)
    k.ball(u, 4.39, 0.221, 0.139, 0.232, 0.079, buff)
    k.box(u + s * 0.284, 4.34, 0.244, 0.022, 0.95, 0.065, buff, 0, 0, s * 0.46)
    for (const tilt of [-1, 1]) {
      k.box(u + tilt * 0.114 - side * 0.05, 4.067, 0.225, 0.102, 0.41, 0.116, buff, 0, 0, tilt * 0.54)
      k.box(u + tilt * 0.191, 4.43, 0.23, 0.088, 0.4, 0.107, buff, 0, 0, tilt * 0.96)
    }
    for (let i = -2; i <= 2; i++)
      k.box(x + s * 1.22 + i * 0.038, 4.29, 0.235, 0.061, 0.82, 0.073, buff, 0, 0, i * 0.235)
    k.box(x + s * 1.22, 4.33, 0.267, 0.25, 0.073, 0.07, buff)
  }
}

function wheeler(k: Kit, w: number, h: number) {
  // Entrance node 145.51/-47.71 is 7.17 metres from the Corn Exchange Street corner.
  k.at(7.17 - w / 2, 0, 0, 0, () => {
    portal(k)
    for (const s of [-1, 1]) {
      const x = s * (s < 0 ? 4.91 : 5.28)
      k.box(x, 2.1, 0.046, 2.96, 2.55, 0.084, '#463e34')
      for (const dx of [-0.71, 0.71]) {
        k.box(x + dx, 2.1, 0.101, 1.29, 2.35, 0.047, glass)
        k.box(x + dx, 2.38, 0.14, 1.36, 0.067, 0.056, cream)
        sash(k, x + dx * 1.16, 5.42, 0.059, 0.69, 3.02)
      }
      for (const dx of [-1.45, 0, 1.45]) k.box(x + dx, 2.1, 0.121, 0.145, 2.62, 0.18, buff)
      for (const y of [0.77, 3.47]) k.box(x, y, 0.116, 3.33, 0.21, 0.29, buff)
      relief(k, x, s)
      for (const p of [s * 2.59, s < 0 ? -6.89 : 7.81]) {
        k.box(p, h / 2, 0.133, 0.51, h, 0.31, gault)
        k.box(p, 0.21, 0.135, 0.66, 0.45, 0.45, buff)
        k.box(p, 0.078, 0.134, 0.72, 0.176, 0.51, 'stone:#b8aca2')
        for (const y of [0.48, 3.48, 5.14, 8.45, 10.31, 11.78]) {
          k.box(p, y, 0.169, 0.55, 0.22, 0.33, red)
          k.box(p, y + 0.13, 0.19, 0.6, 0.082, 0.37, buff)
        }
      }
      for (let i = -5; i <= 5; i++) {
        k.box(x + i * 0.34, 11.32, 0.079, 0.157, 0.297, 0.243, buff)
        k.box(x + i * 0.34, 10.08, 0.069, 0.16, 0.16, 0.082, blue, 0, 0, Math.PI / 4)
      }
      k.box(x, 12.28, -1.467, 2.62, 1.68, 2.95, gault)
      gable(k, x, 13.11, 0, 1.31, 1.07)
      if (s > 0) {
        k.box(x, 12.78, 0.05, 1.71, 1.4, 0.06, blue)
        for (let i = 0; i < 9; i++) k.box(x, 12.18 + i * 0.15, 0.1, 1.65, 0.085, 0.11, iron, -0.47)
      } else for (const dx of [-0.46, 0.46]) sash(k, x + dx, 12.19, 0.025, 0.33, 0.78)
    }
    k.box(-6.22, 3.78, 0.21, 1.7, 0.31, 0.28, blue)
    k.sign(-6.22, 3.78, 0.353, 1.69, 0.296, 'WHEELER STREET', '#e8e4d3', '#282728')
  })
}

function hallBay(k: Kit, x: number, door: boolean) {
  arch(k, x, 4.81, 0.039, 1.72, 2.39, 0.23, 0.209, striped, buff)
  k.box(x, 3.91, 0.011, 3.45, 1.8, 0.056, buff)
  for (const s of [-1, 1]) {
    sash(k, x + 0.764 * s, 3.13, 0.078, 0.609, 1.67, true)
    k.box(x + s * 1.79, 3.94, 0.092, 0.23, 1.84, 0.21, gault)
  }
  k.box(x, 2.96, 0.115, 3.79, 0.189, 0.32, buff)
  // Plate tracery, with a dark circular recess and six foils.
  k.cyl(x, 6.19, 0.084, 0.605, 0.605, 0.113, red, 16, Math.PI / 2)
  k.cyl(x, 6.19, 0.145, 0.508, 0.508, 0.057, cream, 16, Math.PI / 2)
  for (let i = 0; i < 7; i++) {
    const t = (i * Math.PI) / 3
    const r = i === 6 ? 0 : 0.314
    k.cyl(x + r * Math.sin(t), 6.19 + r * Math.cos(t), 0.175, 0.134, 0.134, 0.04, glass, 8, Math.PI / 2)
  }
  for (const dx of [-1.23, 0, 1.23]) sash(k, x + dx, 8.24, 0.045, 0.444, 1.63, true)
  if (door) {
    k.box(x, 1.41, 0.064, 2.74, 2.78, 0.12, blue)
    for (const s of [-1, 1]) {
      k.box(x + s * 0.632, 1.39, 0.12, 1.22, 2.56, 0.08, '#483931')
      k.box(x + s * 0.632, 1.18, 0.207, 1.04, 0.082, 0.061, iron)
    }
  }
}

function arcade(k: Kit, width: number, count: number, court: boolean) {
  const bay = width / count
  for (let i = 0; i <= count; i++) {
    const u = bay * i - width / 2
    k.box(u, 5.9, 0.096, 0.44, 11.8, 0.27, gault)
    for (const y of [0.46, 4.79, 7.81, 9.87]) k.box(u, y, 0.146, 0.5, 0.185, 0.29, red)
    k.box(u, 0.26, 0.069, 0.541, 0.54, 0.385, 'stone:#b8aca2')
    if (i % 3 === 1) {
      k.cyl(u, 5.97, 0.306, 0.063, 0.063, 11.86, iron, 8)
      k.cyl(u, 0.33, 0.306, 0.099, 0.099, 0.68, iron, 8)
      for (const y of [0.71, 3.22, 6.15, 9.24]) k.cyl(u, y, 0.306, 0.087, 0.087, 0.09, iron, 8)
    }
    if (i < count) hallBay(k, u + bay / 2, court ? i % 2 === 1 : i === 1 || i === 7)
    if (!court && [5, 6, 8, 9].includes(i)) {
      // October 2024. Eight black cases below the arched windows facing
      // the cycle lane. Abstract artwork avoids dating the hall programme.
      const colours = ['#daa549', '#34546b', '#a54a36', '#563456', '#262426', '#6b853e', '#92293a', '#d7cda0']
      for (const s of [-1, 1]) {
        const n = (i % 4) * 2 + (s + 1) / 2
        k.at(u + bay / 2 + s * 0.617, 1.653, 0.115, 0, () => {
          k.box(0, 0, 0, 1.064, 1.579, 0.128, 'metal:#232327')
          k.box(0, 0, 0.072, 0.946, 1.458, 0.026, colours[n])
          k.cyl(s * 0.071, 0.085, 0.091, 0.315, 0.315, 0.014, colours[(n + 3) % 8], 24, Math.PI / 2)
          for (const j of [0, 1, 2])
            k.box(0, 0.565 - j * 0.088, 0.108, 0.83 - j * 0.132, 0.051, 0.01, '#e6dcc5', 0, 0, -0.05 * s)
          k.box(0, -0.546, 0.096, 0.863, 0.154, 0.01, '#e5dbce')
          k.box(0, -0.526, 0.104, 0.705, 0.048, 0.008, blue)
        })
      }
    }
  }
  for (const y of [7.67, 8.02, 11.06]) k.box(0, y, 0.084, width, 0.16, 0.22, red)
  k.box(0, 7.86, 0.102, width, 0.14, 0.29, buff)
  if (!court) {
    const x = 1.5 * bay - width / 2
    for (const s of [-1, 1]) {
      k.box(x + s * 1.79, 1.68, 0.47, 0.68, 3.36, 1.04, gault)
      for (const y of [0.58, 2.31, 3.14]) k.box(x + s * 1.79, y, 0.53, 0.73, 0.18, 1.06, red)
    }
    k.box(x, 3.19, 0.54, 3.11, 0.74, 0.93, gault)
    k.box(x, 3.52, 0.55, 4.54, 0.198, 1.33, buff)
    k.box(x, 3.7, 0.56, 4.62, 0.14, 1.36, 'slate:#a9aba7', 0.152)
  }
}

export default {
  id: 'w5094871',
  name: 'Corn Exchange',
  view: [151.3, -62.8, 146.45, -47.85, 6.58],
  wall: gault,
  facade(k, { w, h, z }) {
    k.box(0, 0.244, 0.014, w, 0.489, 0.21, 'stone:#ae9f90')
    const hall = w > 60 || (w > 27 && z < -15)
    for (const y of hall ? [0.58, 2.73, h - 0.62] : [0.58, 3.58, 5.12, h - 0.62])
      k.box(0, y, 0.026, w, 0.154, 0.114, red)
    k.box(0, h - 0.445, 0.049, w, 0.103, 0.151, blue)
    k.box(0, h - 0.19, 0.064, w, 0.27, 0.28, buff)
    k.box(0, h, 0.102, w, 0.133, 0.39, iron)
    if (z < -45) wheeler(k, w, h)
    else if (w > 60) {
      // The barrel-roof hall starts behind the Wheeler Street offices.
      const offices = 6.02
      k.at(-offices / 2, 0, 0, 0, () => arcade(k, w - offices, 10, false))
      for (const x of [w / 2 - 4.25, w / 2 - 1.74]) {
        sash(k, x, 1.33, 0.05, 0.64, 1.35)
        sash(k, x, 5.37, 0.05, 0.76, 3.04)
      }
      k.box(w / 2 - 1.74, 0.768, 0.083, 1.87, 0.678, 0.174, buff)
      k.box(w / 2 - 1.74, 0.773, 0.153, 1.68, 0.556, 0.083, 'stone:#aca8a5')
      k.box(w / 2 - 2.04, 3.82, 0.058, 2.39, 0.33, 0.154, blue)
      for (const y of [3.58, 5.12]) k.box((w - offices) / 2, y, 0.033, offices, 0.154, 0.12, red)
      k.sign(w / 2 - 2.04, 3.82, 0.145, 2.37, 0.318, 'CORN EXCHANGE STREET', '#e8e4d3', '#282728')
    } else if (w > 27 && z < -15) arcade(k, w, 5, true)
    else if (w > 5) {
      const count = Math.floor(w / 3.4)
      for (let i = 0; i < count; i++) {
        const x = w * ((i + 0.5) / count - 0.5)
        sash(k, x, 5.38, 0.045, 0.73, 2.8)
        if (i % 3 === 1) k.box(x, 1.6, 0.065, 2.51, 3.2, 0.139, '#403933')
        else sash(k, x, 1.25, 0.05, 0.675, 1.47)
      }
    }
    return true
  },
} satisfies BuildingDetail
