import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// The public approach, not the glass museum entrance beyond the yard.
// https://www.museum.zoo.cam.ac.uk/visit-us
// https://www.varsity.co.uk/sharingimage/31061.png?store=54040
// https://www.geograph.org.uk/photo/5231448
// https://www.geograph.org.uk/photo/7857159
// Elevation details are estimated from these views. Preserve the OSM width
// and depth of the carriage passage between the Shell and Zoology buildings.
const ashlar = 'portland:#ceb598'
const honey = 'portland:#d9c4a5'
const worn = 'portland:#b19980'
const soot = 'portland:#887665'
const iron = 'metal:#252927'
const span = Math.hypot(4.26, 1.75)
const yaw = Math.atan2(1.75, 4.26)

function light(k: Kit, x: number, y: number, w: number, h: number, bays: number) {
  k.box(x, y, 0.079, w + 0.13, h + 0.14, 0.145, soot)
  k.box(x, y, 0.155, w, h, 0.054, 'glass:#506170')
  for (let i = 0; i < bays; i++) {
    const u = x - w / 2 + ((i + 0.5) * w) / bays
    k.box(u, y, 0.19, 0.022, h, 0.024, iron)
    for (let j = 1; j < 4; j++) k.box(u, y + h * (j / 4 - 0.5), 0.194, w / bays, 0.029, 0.028, iron)
  }
  for (let j = 0; j <= bays; j++) k.box(x - w / 2 + (j * w) / bays, y, 0.2, 0.087, h + 0.16, 0.123, ashlar)
  k.box(x, y - h / 2 - 0.09, 0.205, w + 0.34, 0.129, 0.35, worn)
}

function ironwork(k: Kit, step: number, rise: number) {
  // Set the lower rails above the high jamb’s pavement level
  // and the tips against the arch, shortening the bars between them.
  const mid = (step + rise) / 2
  for (const side of [-1, 1]) {
    const x = side * 0.96
    for (let i = -6; i <= 6; i++) {
      const u = x + i * 0.149
      k.box(u, 1.57 + mid, -0.04, 0.028, 3.03 - (step - rise), 0.037, iron)
      k.cyl(u, 3.152 + rise, -0.04, 0.005, 0.047, 0.162, iron, 6)
      if (i % 2 === 0) k.ball(u, 2.87 + rise, -0.04, 0.064, 0.074, 0.047, iron)
    }
    for (const y of [step + 0.12, step + 1.14, step + 1.24, rise + 2.68, rise + 3.025])
      k.box(x, y, -0.04, 1.884, 0.047, 0.061, iron)
    for (const offset of [-0.932, 0.932])
      k.box(x + offset, 1.6 + mid, -0.04, 0.052, 3.18 - (step - rise), 0.072, iron)
  }
}

function jambs(k: Kit, step: number) {
  // The left pier has paired shafts over the street tablet. The opposite
  // cheek of the arch has a plain, deeply coursed return instead.
  for (const side of [-1, 1]) {
    const x = side === -1 ? -3.452 : 2.81
    const width = side === -1 ? 2.594 : 1.22
    k.box(x, 3.66, 0.18, width, 7.32, 0.38, soot)
    for (let j = 0; j < 16; j++) {
      const y = 0.226 + j * 0.456
      const face = j < 5 ? worn : j % 3 === 0 ? honey : ashlar
      k.box(x, y, 0.41, width + 0.032, 0.434, 0.28, face)
    }
    const foot = step ? 0.14 : 0
    k.box(x, 0.16 + step - foot / 2, 0.455, width + 0.07, 0.32 + foot, 0.352, soot)
    k.box(x, 2.675 + step, 0.39, width + 0.134, 0.16, 0.576, worn)
  }
  k.box(-3.4, 3.193 + step, 0.43, 2.05, 0.894, 0.34, ashlar)
  for (const x of [-3.91, -2.89]) {
    k.box(x, 5.55 + step / 2, 0.464, 0.557, 3.13 - step, 0.473, worn)
    for (const y of [3.84 + step, 7.145]) {
      k.box(x, y, 0.476, 0.755, 0.191, 0.62, honey)
      k.box(x, y - 0.122, 0.49, 0.818, 0.075, 0.67, soot)
    }
  }
  // Street-name tablet on the western jamb. The museum's visitor signage
  // belongs inside the site and is not on this street elevation.
  k.box(-3.4, 2.384 + step, 0.558, 1.967, 0.252, 0.076, soot)
  k.sign(-3.4, 2.384 + step, 0.604, 1.932, 0.211, 'PEMBROKE STREET', '#e9e4d5', '#202531', 0, {
    pixelsPerMetre: 470,
    border: false,
    height: 0.82,
    weight: 800,
  })
}

function arch(k: Kit, h: number, step: number) {
  // Split the change in level between the gates and the first light.
  // The spring, soffit and vault move together. The lintel and upper
  // floors stay on the courses of the long museum elevation.
  const rise = step / 2
  const radius = 2.19
  const spring = 2.37 + rise
  const crown = 4.56 + rise
  k.box(0, (h + crown) / 2, -6.55, span, h - crown, 13.12, ashlar)
  k.box(0, 4.48 + rise, -6.55, span, 0.2, 13.06, soot)
  for (const side of [-1, 1]) {
    k.box(side * 2.12, 2.22 + rise / 2, -6.56, 0.32, 4.48 + rise, 13.11, 'stone:#837264')
    for (let i = 0; i < 7; i++)
      k.box(side * 2.285, 0.18 + rise + i * 0.36, 0.105, 0.61, 0.348, 0.415, i % 3 ? worn : ashlar)
    k.box(side * 2.243, spring, 0.16, 0.74, 0.19, 0.46, honey)
  }
  for (let j = 0; j < 8; j++) k.box(0, 4.245 + rise, -0.52 - j * 1.75, 4.06, 0.285, 0.245, 'wood:#514236')
  for (const depth of [0, -12.65]) {
    for (let i = -9; i <= 9; i++) {
      const a = (i * Math.PI) / 19
      const key = i === 0
      const r = radius + (key ? 0.32 : 0.105)
      k.box(
        r * Math.sin(a),
        spring + r * Math.cos(a) * 0.81,
        depth + 0.085,
        0.438,
        key ? 1.02 : 0.625,
        key ? 0.668 : i % 2 ? 0.512 : 0.546,
        i % 3 ? ashlar : honey,
        0,
        0,
        -a
      )
      const x = 2.16 * Math.sin(a)
      const low = spring + 1.57 * Math.cos(a)
      k.box(x, (low + crown) / 2, depth - 0.19, 0.392, crown - low + 0.03, 0.37, worn)
    }
  }
  jambs(k, step)
  ironwork(k, step, rise)
  light(k, 0, 5.92 + rise / 2, 2.64, 1.43 - rise, 3)
  light(k, 0, 9.42, 2.82, 2.89, 3)
  light(k, 0, 13.1, 2.82, 2.145, 3)
  for (const y of [7.23, 11.39, h - 0.21]) k.box(0, y, 0.12, span, 0.171, 0.36, honey)
}

export default {
  id: 'w131662340',
  name: 'Museum of Zoology',
  aliases: ['Zoology Museum', 'University Museum of Zoology', 'Pembroke Arch'],
  view: [207.37, 131.92, 205.05, 125.6, 3.2],
  // The first five OSM points run round the covered drive. Turn the
  // footprint back at its eastern jamb, then bridge the gap above the gate.
  shell(building) {
    return { ...building, points: [building.points[0], ...building.points.slice(5)] }
  },
  extra(k, site, h) {
    k.at(205.23, 0, 125.595, yaw, () => {
      // The eastern upright is a metre above the building datum.
      const step = k.scope === 'district' ? k.ground(1.918, -0.04) - foundationLevel(site) : 0
      arch(k, h, step)
    })
  },
  facade(k, { x, z, w, h }) {
    if (x < 207 && x > 204 && z > 117 && z < 121) return true
    if (w < 44 || z < 111) return false
    k.box(0, h / 2, 0.015, w, h, 0.09, ashlar)
    for (let i = 0; i < 6; i++) k.box(0, 0.185 + i * 0.374, 0.103, w, 0.362, 0.24, i % 2 ? ashlar : worn)
    for (const y of [2.312, 7.22, 11.43, h - 0.18]) k.box(0, y, 0.118, w, 0.19, 0.314, honey)
    const count = Math.round(w / 2.31)
    for (let i = 0; i < count; i++) {
      const u = w * ((i + 0.5) / count - 0.5) + (i === 0 ? 0.795 : 0)
      light(k, u, 4.59, 1.035, 2.83, 1)
      light(k, u, 9.365, 1.127, 2.86, 1)
      light(k, u, 13.224, 1.498, 1.925, 2)
      if (i % 5 === 1) k.cyl(u - 1.077, h / 2, 0.317, 0.064, 0.064, h, iron)
    }
    return true
  },
} satisfies BuildingDetail
