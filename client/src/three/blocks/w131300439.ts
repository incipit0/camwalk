import { foundationLevel, wallFooting } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../roadPlan'
import { walkHeight } from '../walkHeight'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// The extension wraps the old changing rooms. Face the community room
// towards the pitches, leaving the Church Street path open on its right.
// https://democracy.cambridge.gov.uk/documents/s42404/180119FUL%20-%20Report.pdf
// https://www.cambridge.gov.uk/media/g5vjbaa3/examples-of-completed-s106-funded-projects-in-cambridge.pdf#page=15
const cladding = '#3a4141',
  joint = '#272e30',
  frame = 'metal:#242d31',
  tile = 'slate:#a0604c',
  pine = '#957352',
  apron = 'flags:#cdbda6'

// Each range has its own ridge, gutter and gable. The eaves on the short
// face of the club room sit under a steeper pitch than on the store side.
function range(k: Kit, width: number, depth: number, low: number, h: number, peak: number, at: number) {
  k.box(width / 2, (low + h) / 2, -depth / 2, width, h - low, depth, cladding)
  for (const side of [-1, 1]) {
    const x = side < 0 ? 0 : width
    k.tri([x, h, side < 0 ? -depth : 0], [x, h, side < 0 ? 0 : -depth], [x, peak, -at], cladding, [
      [side < 0 ? depth : 0, h],
      [side < 0 ? 0 : depth, h],
      [at, peak],
    ])
    const run = side > 0 ? at : depth - at,
      angle = side * Math.atan2(peak - h, run),
      len = Math.hypot(peak - h, run),
      z = -at + (side * run) / 2
    k.box(width / 2, (h + peak) / 2, z, width + 0.5, 0.137, len + 0.46, tile, angle)
    for (const u of [-0.215, width + 0.215])
      k.box(u, (h + peak) / 2 - 0.065, z, 0.084, 0.19, len + 0.42, frame, angle)
    k.box(width / 2, h - 0.118, side > 0 ? 0.23 : -depth - 0.23, width + 0.49, 0.16, 0.13, frame)
  }
  k.box(width / 2, peak + 0.035, -at, width + 0.53, 0.151, 0.226, 'brick:#9b5744')
  for (let y = 0.22; y < peak - 0.09; y += 0.19) {
    if (y < h) for (const z of [0, -depth]) k.box(width / 2, y, z, width, 0.029, 0.044, joint)
    const t = Math.max(0, (y - h) / (peak - h)),
      span = depth * (1 - t)
    for (const x of [0, width]) k.box(x, y, -span / 2 - at * t, 0.044, 0.029, span, joint)
  }
}

function shutter(k: Kit, w: number) {
  k.box(0, 1.72, 0.06, w, 1.44, 0.133, frame)
  for (let i = 0; i < 13; i++) k.box(0, 1.095 + i * 0.105, 0.143, w - 0.12, 0.092, 0.052, 'metal:#676e6b')
  k.box(0, 0.986, 0.175, w + 0.14, 0.083, 0.4, pine)
}

const model: BuildingDetail = {
  id: 'w131300439',
  name: 'Chesterton Pavilion',
  aliases: ['Chesterton Recreation Ground Pavilion'],
  view: [1434.74, -1312.18, 1432.7, -1325.2, 2.41],
  eaves: 3.06,
  roofRise: 2.34,
  wall: cladding,
  roof: tile,
  mass(k, site) {
    const p = site.points,
      q = p[9],
      width = length(q, p[0]),
      level = foundationLevel(site),
      depth = 12.52
    const low =
      k.scope === 'building'
        ? -0.12
        : Math.min(...p.map((a, i) => wallFooting(a, p[(i + 1) % p.length], level, -0.12)))
    const floor = k.scope === 'building' ? 0 : walkHeight(1432.5, -1325.25) - level
    k.at(q[0], 0, q[1], yawOf(q, p[0]), () => {
      range(k, width, depth, low, 3.06, 5.4, 4.25)
      // The north-east arm is the narrower original changing block.
      k.at(6.77, 0, -12.44, Math.PI / 2, () => {
        range(k, 7.92, 4.68, low, 2.64, 4.14, 2.34)
        for (const x of [1.8, 5.95]) {
          k.box(x, 1.105, 0.068, 1.23, 2.27, 0.15, frame)
          k.box(x, 1.07, 0.156, 1.05, 2.13, 0.064, 'enamel:#4b5653')
          k.box(x + 0.373, 1.057, 0.216, 0.174, 0.05, 0.108, 'metal:#bdc5c6')
          k.box(x + 1.21, 1.92, 0.07, 0.77, 0.49, 0.107, frame)
          k.box(x + 1.21, 1.92, 0.13, 0.65, 0.38, 0.041, 'glass:#839598')
        }
        k.box(7.71, 1.26, 0.14, 0.1, 2.65, 0.106, frame)
      })
      // Tapered store between the play-area fence and the west gable.
      const w = 1.58
      k.at(-w, 0, -3.69, Math.atan2(8.88, w), () => {
        const long = Math.hypot(8.88, w)
        k.box(long / 2, (low + 2.61) / 2, -0.074, long, 2.61 - low, 0.15, cladding)
        for (let i = 0; i < 24; i++) k.box(0.17 + i * 0.376, 1.3, 0.022, 0.058, 2.6, 0.081, joint)
        k.box(long / 2, 2.61, 0.03, long + 0.18, 0.15, 0.148, frame)
      })
      k.box(-w / 2, (low + 2.61) / 2, -3.73, w, 2.61 - low, 0.135, cladding)
      k.tri([-w, 2.62, -3.69], [0, 2.62, -3.69], [0, 2.62, -12.57], frame)
      // Sliding doors and fixed lights under a timber-braced flat canopy.
      k.at(5.77, floor, 0, 0, () => {
        glazedEntrance(k, 2.64, 2.44, frame, true)
        for (const side of [-1, 1]) {
          k.box(side * 2.12, 1.24, 0.062, 1.64, 2.48, 0.121, frame)
          k.box(side * 2.12, 1.27, 0.129, 1.47, 2.23, 0.047, 'glass:#475a61')
          k.box(side * 2.12, 2.022, 0.171, 1.54, 0.064, 0.087, frame)
        }
      })
      k.at(1.5, 0, 0, 0, () => shutter(k, 1.9))
      k.at(width, 0, -4.78, Math.PI / 2, () => {
        k.at(-2.16, floor, 0.024, 0, () => glazedEntrance(k, 1.68, 2.31, frame, true))
        k.at(2.05, 0, 0, 0, () => shutter(k, 2.61))
      })
      k.box(6.09, 2.723, 0.97, 11.83, 0.18, 2.02, frame)
      k.box(width + 0.515, 2.724, -4.125, 1.114, 0.175, 8.206, frame)
      k.box(6.09, 2.564, 1.86, 11.8, 0.162, 0.154, pine)
      for (const x of [0.37, 2.65, 8.87, 10.7]) {
        k.box(x, (low + 2.61) / 2, 0.194, 0.154, 2.61 - low, 0.154, pine)
        k.box(x, 2.107, 0.971, 0.131, 0.13, 1.717, pine, -0.53)
      }
      for (const x of [0.08, width - 0.08]) k.box(x, 1.438, 0.084, 0.099, 3.05, 0.105, frame)
      // Slip the angled edge just under the compacted footpath w4008098.
      // Its near side runs from (12.83, 0) to (13.68, 3.64) in this frame.
      if (k.scope !== 'building')
        terrain(k, () => {
          const y = -0.042
          k.tri([0, y, 0], [0, y, 3.64], [13.89, y, 3.64], apron)
          k.tri([0, y, 0], [13.89, y, 3.64], [13.04, y, 0], apron)
          k.tri([width, y, -8.89], [width, y, 0], [13.04, y, 0], apron)
        })
    })
    return true
  },
}
export default model
