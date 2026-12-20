import { streetThreshold } from '../coreFrontage'
import { buildingLevel, wallFooting } from '../foundations'
import { hiltonPorch } from '../hiltonPlan'
import type { Kit } from '../kit'
import type { BuildingDetail, Elevation } from './types'

// Downing Street, looking west and east. The central portico has three
// openings between four giant columns, flanked by a link and three bays.
// https://www.myhotelbreak.com/images/hotels/large1/1652366288exterior.jpg
// https://www.myhotelbreak.com/images/hotels/large1/1652366286exterior2.jpg
// https://www.myhotelbreak.com/hilton-cambridge-city-centre
const id = 'w40939407'
type Street = (u: number, depth: number) => number
const limestone = 'portland:#f2e4cd'
const shade = 'portland:#cdbda5'
const trim = 'plaster:#fff3db'
const brick = 'stock:#e8c790'
const bronze = 'metal:#312c29'
const iron = 'metal:#232832'
const zinc = 'metal:#ada9a0'
const slate = 'slate:#777574'
const sides = [-1, 1]
type Point = [number, number, number]

function windowBay(k: Kit, x: number, y: number, h: number, framed: boolean) {
  const w = 1.69
  k.box(x, y, 0.046, w + 0.08, h + 0.09, 0.108, '#3c3229')
  k.box(x, y, 0.108, w - 0.09, h - 0.074, 0.044, 'glass:#7f8c94')
  for (const s of sides) {
    k.box(x + s * 0.826, y, 0.133, 0.066, h, 0.06, bronze)
    if (framed) k.box(x + s * 0.925, y, 0.107, 0.132, h + 0.21, 0.218, limestone)
  }
  if (framed) k.box(x, y + h / 2 + 0.06, 0.137, w + 0.299, 0.144, 0.224, limestone)
  k.box(x, y - h / 2 - 0.047, 0.132, w + 0.309, 0.124, 0.286, shade)
  if (h > 2) k.box(x, y + h / 2 - 0.34, 0.15, w, 0.061, 0.063, bronze)
}

function hood(k: Kit, x: number, round: boolean) {
  const y = 8.87
  k.box(x, y, 0.153, 2.145, 0.126, 0.297, shade)
  k.box(x, y + 0.104, 0.178, 2.226, 0.094, 0.358, trim)
  const n = round ? 8 : 2
  let a: Point = [x - 1.08, y + 0.16, 0.22]
  for (let i = 1; i <= n; i++) {
    const t = (i * Math.PI) / n
    const b: Point = [x - 1.08 * Math.cos(t), y + 0.16 + 0.49 * Math.sin(t), 0.22]
    k.tri([x, y + 0.147, 0.22], a, b, limestone)
    k.rod(...a, ...b, 0.09, trim)
    a = b
  }
}

function arch(k: Kit, x: number, sill = 0) {
  const spring = 3.11
  const r = 1.278
  k.box(x, (spring + sill) / 2, 0.062, r * 2, spring - sill, 0.131, 'glass:#4a5255')
  if (sill) k.box(x, sill - 0.152, 0.096, 2.617, 0.304, 0.223, shade)
  let a: Point = [x - r, spring, 0.128]
  for (let i = 1; i <= 12; i++) {
    const t = (Math.PI * i) / 12
    const b: Point = [x - r * Math.cos(t), spring + r * Math.sin(t), 0.128]
    k.tri([x, spring, 0.128], a, b, 'glass:#4a5255')
    k.box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      0.162,
      0.375,
      0.222,
      0.312,
      limestone,
      0,
      0,
      Math.PI / 2 - t + Math.PI / 24
    )
    a = b
  }
  k.box(x, 4.47, 0.179, 0.486, 0.582, 0.387, shade)
  for (const s of sides) {
    k.box(x + s * 1.31, 1.53 + sill / 2, 0.121, 0.167, 3.071 - sill, 0.257, shade)
    k.box(x + s * 0.679, 1.563 + sill / 2, 0.162, 0.09, 3.128 - sill, 0.114, bronze)
  }
  k.box(x, 3.054, 0.157, 2.374, 0.131, 0.128, bronze)
  k.box(x, 3.711, 0.152, 0.094, 1.255, 0.124, bronze)
}

function column(k: Kit, x: number) {
  k.box(x, 6.317, 0.402, 1.553, 2.477, 0.915, limestone)
  k.box(x, 7.491, 0.449, 1.647, 0.168, 1.038, shade)
  k.cyl(x, 11.814, 0.521, 0.47, 0.588, 8.115, limestone, 20)
  for (const [y, r] of [
    [7.642, 0.721],
    [7.788, 0.641],
    [15.717, 0.517],
    [15.878, 0.577],
    [16.132, 0.67],
  ]) {
    k.cyl(x, y, 0.521, r, r, 0.146, trim, 20)
  }
  k.box(x, 16.231, 0.523, 1.436, 0.15, 1.431, limestone)
  for (const s of sides) {
    k.cyl(x + s * 0.536, 15.965, 1.048, 0.181, 0.181, 0.231, trim, 12, Math.PI / 2)
    k.cyl(x + s * 0.536, 15.965, 1.177, 0.096, 0.096, 0.05, shade, 12, Math.PI / 2)
  }
}

function pediment(k: Kit) {
  k.box(0, 16.839, 0.621, 13.561, 1.133, 1.293, limestone)
  for (const y of [16.363, 16.562, 17.232, 17.435]) k.box(0, y, 0.687, 13.815, 0.135, 1.453, trim)
  k.tri([-6.781, 17.451, 1.12], [6.781, 17.451, 1.12], [0, 20.323, 1.12], limestone)
  for (const s of sides) {
    for (const [offset, d, stone] of [
      [0, 1.43, shade],
      [0.165, 1.551, trim],
    ] as const)
      k.box(s * 3.403, 18.881 + offset, 0.726, 7.512, 0.183, d, stone, 0, 0, -s * 0.402)
    k.tri([s * 6.79, 17.413, 1.13], [0, 20.333, 1.13], [0, 20.333, 0], shade)
    k.tri([s * 6.79, 17.413, 1.13], [0, 20.333, 0], [s * 6.79, 17.413, 0], shade)
  }
  for (const [z, r, stone] of [
    [1.141, 0.711, trim],
    [1.215, 0.612, 'metal:#b29b69'],
  ] as const)
    k.cyl(0, 18.603, z, r, r, 0.124, stone, 32, Math.PI / 2)
}

// Three transverse glazed vaults over the drop-off, mapped as w1366626353.
function canopy(k: Kit, street: Street, lift: number) {
  const { pitch, posts, centre, offset, width, thickness, depth, supports } = hiltonPorch
  k.box(0, centre, offset, width, thickness, depth, iron)
  for (const i of supports) {
    const x = i * pitch
    for (const s of sides) {
      const u = x + s * 0.138
      const foot = street(u, posts) - lift
      k.cyl(u, 1.433 + foot / 2, posts, 0.074, 0.074, 2.87 - foot, iron)
      k.cyl(u, 0.223 + foot, posts, 0.115, 0.115, 0.445, bronze)
      k.rod(x + s * 0.138, 2.28, posts, x + s * 0.67, 2.811, posts, 0.044, iron)
    }
  }
  for (const x of [-pitch, 0, pitch]) {
    // Leave the three vaults below the unchanged first-floor window sills.
    const rise = (x ? 1.464 : 1.924) * (lift ? 0.57 : 1)
    for (const z of [0.259, 1.618, 3.013]) {
      let a: Point = [x - pitch / 2, 3.122, z]
      for (let i = 1; i <= 12; i++) {
        const t = (Math.PI * i) / 12
        const b: Point = [x - (pitch / 2) * Math.cos(t), 3.122 + rise * Math.sin(t), z]
        k.rod(...a, ...b, 0.073, iron)
        if (z > 3) {
          const c: Point = [a[0], a[1], 0.243],
            d: Point = [b[0], b[1], 0.243]
          k.tri(a, b, c, 'glass:#98a4aa')
          k.tri(c, b, d, 'glass:#98a4aa')
          if (i % 3 === 0) {
            k.rod(...b, ...d, 0.043, iron)
            k.rod(x, 3.113, z, ...b, 0.038, iron)
          }
        }
        a = b
      }
    }
  }
  for (const s of sides)
    k.sign(s * 7.659, 2.955, 1.633, 1.25, 0.349, 'Hilton', '#21252c', '#fffbef', (s * Math.PI) / 2)
  k.sign(0, 2.951, 3.036, 1.706, 0.367, 'Hilton', '#21252c', '#fffbef')
}

function entrance(k: Kit, street: Street) {
  k.box(0, 2.55, 0.175, 13.593, 5.1, 0.405, limestone)
  for (let j = 1; j < 12; j++) k.box(0, j * 0.427, 0.381, 13.57, 0.021, 0.018, shade)
  for (const x of [-4, 0, 4]) {
    const step = street(x, 0.58)
    if (step) k.box(x, step - 0.051, 0.491, 2.583, 0.163, 0.244, shade)
    k.box(x, step + 1.391, 0.432, 2.568, 2.774, 0.143, bronze)
    for (const s of sides) {
      k.box(x + s * 0.612, step + 1.388, 0.518, 1.124, 2.596, 0.051, 'glass:#665e50')
      k.box(x + s * 0.128, step + 1.183, 0.609, 0.038, 0.798, 0.067, zinc)
    }
  }
  for (const i of hiltonPorch.supports) {
    const x = i * 4
    column(k, x)
    const ground = street(x, hiltonPorch.pots)
    k.box(x, ground + 1.927, 0.454, 0.393, 0.414, 0.225, bronze)
    k.box(x, ground + 1.924, 0.576, 0.309, 0.266, 0.046, '!#ffe1a2')
    k.cyl(x, ground + 0.318, hiltonPorch.pots, 0.311, 0.202, 0.636, iron)
    k.ball(x, ground + 0.955, hiltonPorch.pots, 0.323, 0.54, 0.316, '#475039')
  }
  pediment(k)
  // The drop-off near the right-hand vault is above all three doors.
  const lift = street(5, hiltonPorch.posts)
  k.at(0, lift, 0, 0, () => canopy(k, street, lift))
}

function railing(k: Kit, x: number, w: number, street: Street) {
  const levels = [x - w / 2, x, x + w / 2].map((u) => street(u, 0.568))
  const lift = Math.max(...levels)
  const drop = lift - Math.min(...levels) + (lift ? 0.12 : 0)
  k.box(x, lift + 0.232 - drop / 2, 0.568, w, 0.464 + drop, 0.338, shade)
  k.box(x, lift + 0.489, 0.575, w + 0.125, 0.099, 0.414, limestone)
  k.box(x, lift + 1.126, 0.565, w, 0.052, 0.054, iron)
  const n = Math.floor(w / 0.173)
  for (let i = 0; i <= n; i++) k.box(x + w * (i / n - 0.5), lift + 0.84, 0.566, 0.029, 0.709, 0.031, iron)
}

// St Tibb’s Row is a level below the main hotel frontage. A separate
// ramp rises behind the island and guardrail in MarketLanes.ts.
function basement(k: Kit, { a, b, w }: Elevation, pitch: number, n: number) {
  // Continue the concrete and its steel supports below the falling path.
  // The cap and the arches above stay on the hotel's common floor line.
  const foot = k.scope === 'district' ? wallFooting(a, b, buildingLevel(id), 0) : 0
  const mid = foot / 2
  k.box(0, 0.622 + mid, 0.161, w, 1.244 - foot, 0.347, 'plaster:#a7a396')
  k.box(0, 1.245, 0.237, w, 0.127, 0.517, 'plaster:#d5cdba')
  for (let i = 0; i <= n; i++) {
    const x = pitch * (i - n / 2)
    k.box(x, 0.667 + mid, 0.263, 0.397, 1.334 - foot, 0.539, 'metal:#3e3f41')
    k.box(x, 1.267, 0.281, 0.453, 0.104, 0.554, 'metal:#7c7e7a')
    for (const y of [0.221, 0.979]) {
      k.box(x, y, 0.547, 0.289, 0.167, 0.023, iron)
      for (const s of sides) k.ball(x + s * 0.095, y, 0.559, 0.018, 0.018, 0.019, zinc)
    }
  }
}

export default {
  id,
  name: 'Hilton Cambridge City Centre',
  view: [291.1, 103.8, 306.5, 83.16, 8.98],
  wall: brick,
  roof: slate,
  facade(k, face) {
    const { w, h, x, z } = face
    const front = z > 80 && w > 40
    const corn = w > 55
    // Follow the two changes of direction on St Tibb's Row. The northwest
    // party wall abuts Grand Arcade and has no street elevation.
    const east = x > 289
    if (!front && !corn && !east) return true
    const street: Street = (u, d) => streetThreshold(k, id, face, u, d)
    const count = front ? 11 : Math.max(1, Math.round(w / 3.86))
    const pitch = (w - 0.8) / count
    const ramp = east && !front && !corn && z < 78
    // Bring the Downing Street arches up to the St Tibb’s Row string course.
    // The keystones stay level while each sill follows its own paving.
    const lift = k.scope === 'district' ? 0.622 : 0
    if (ramp) basement(k, face, pitch, count)
    else {
      k.box(0, 0.203, 0.042, w, 0.406, 0.167, shade)
      k.box(0, lift + 3.058, 0.037, w, 0.437, 0.125, limestone)
    }
    for (const y of [ramp ? 5.57 : lift + 4.948, 13.299]) {
      k.box(0, y, 0.079, w, 0.437, 0.183, limestone)
      k.box(0, y + 0.254, 0.097, w, 0.085, 0.247, trim)
    }
    k.box(0, h - 1.185, 0.144, w, 2.416, 0.156, slate, -0.083)
    k.box(0, h - 2.38, 0.139, w + 0.095, 0.134, 0.408, shade)
    for (const s of sides) {
      const edge = s * (w / 2 - 0.463)
      k.box(edge, 8.739, 0.091, 0.94, 17.482, 0.223, limestone)
      for (let j = 1; j < 35; j++) k.box(edge, j * 0.502, 0.203, 0.94, 0.021, 0.016, shade)
      if (front) {
        k.box(s * 9.713, 8.741, 0.126, 0.826, 17.482, 0.26, limestone)
        railing(k, s * 15.735, 10.307, street)
      }
    }
    // The first three bays south of the northwest pier are open at
    // ground level under the vehicle exit canopy (Corn Exchange Street).
    if (corn)
      k.at(pitch * (2 - (count - 1) / 2), 0, 0, 0, () => {
        const w = 3 * pitch
        k.box(0, 1.676, 0.241, w, 3.353, 0.073, '#161718')
        k.box(0, 3.429, 0.732, w + 0.249, 0.537, 1.528, brick)
        k.box(0, 3.728, 0.747, w + 0.302, 0.114, 1.588, shade)
        k.box(0, 3.177, 0.731, w, 0.08, 1.516, bronze)
        for (const s of [-1, 1]) {
          k.box(s * (w * 0.5 - 0.24), 1.61, 0.657, 0.58, 3.226, 1.394, brick)
          k.box(s * (w * 0.5 - 0.24), 0.312, 0.692, 0.592, 0.578, 1.358, shade)
          k.box(s * w * 0.227, 3.12, 0.969, 1.024, 0.029, 0.106, '!#ffe8af')
        }
        k.box(0, 1.58, 0.688, 0.353, 3.152, 1.195, iron)
        k.box(0, 2.668, 1.314, 1.066, 0.421, 0.072, iron)
        k.sign(0, 2.668, 1.355, 0.971, 0.332, 'EXIT', '#22272a', '#fff4e5')
      })
    for (let j = 0; j < count; j++) {
      const i = j - (count - 1) / 2
      const u = i * pitch
      const centre = front && Math.abs(i) <= 1
      const link = front && Math.abs(i) === 2
      if (ramp) k.at(0, 1.07, 0, 0, () => arch(k, u))
      else if (!centre && !(corn && j >= 1 && j <= 3)) {
        const sill = lift ? street(u, 0.13) + 0.231 - lift : 0
        k.at(0, lift, 0, 0, () => arch(k, u, sill))
      }
      windowBay(k, u, 7.312, 2.731, true)
      windowBay(k, u, 11.519, 1.897, true)
      windowBay(k, u, 15.267, 1.762, centre)
      if (!link) hood(k, u, front ? Math.abs(i) !== 4 && i !== 0 : j % 3 !== 1)
      if (!centre) {
        k.box(u, h - 1.282, 0.257, 1.986, 1.697, 0.456, zinc)
        k.box(u, h - 1.325, 0.502, 1.637, 1.426, 0.067, 'glass:#929da3')
        k.box(u, h - 0.433, 0.283, 2.126, 0.105, 0.625, shade)
      }
    }
    if (front) entrance(k, street)
    return true
  },
} satisfies BuildingDetail
