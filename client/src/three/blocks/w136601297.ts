import type { Vec2 } from '../../geo'
import { coreFrontage } from '../coreFrontage'
import { buildingLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Ivy Court, north range. The 2016 appraisal shows both directions on
// Pembroke Street. The secondary gate further east belongs to Chimney Court.
// https://www.greatercambridgeplanning.org/media/ekdh5zit/pembroke-street.pdf#page=2
// https://historicengland.org.uk/listing/the-list/list-entry/1087104
const id = 'w136601297'
const brick = 'brick:#b1b8c2'
const trim = 'portland:#cbb599'
const worn = 'portland:#a18e78'
const lead = 'metal:#454542'
const recess = 0.15

// Line the two-light openings with Ketton stone. The lead strips cross
// behind the central mullion. The stone hood turns down at either end.
function lights(k: Kit, x: number, bottom: number, top: number, single = false) {
  const w = single ? 0.64 : 1.38
  const h = top - bottom,
    y = (top + bottom) / 2
  const glass = single ? 'glass:#b0a89a' : top < 3 ? 'glass:#3b4143' : 'glass:#707578'
  k.box(x, y, -0.128, w + 0.02, h + 0.02, 0.035, glass)
  const rows = Math.round(h / 0.31)
  for (let j = 1; j < rows; j++) k.box(x, bottom + (h * j) / rows, -0.101, w, 0.014, 0.014, lead)
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 6, y, -0.104, 0.014, h, 0.01, lead)
    if (!single) k.box(x + (s * w) / 3, y, -0.104, 0.014, h, 0.01, lead)
    k.box(x + s * (w / 2 + 0.064), y, -0.063, 0.13, h, 0.179, trim)
    k.box(x + s * (w / 2 + 0.141), top - 0.043, 0.046, 0.066, 0.316, 0.058, worn)
  }
  if (!single) k.box(x, y, -0.058, 0.101, h, 0.164, trim)
  k.box(x, bottom - 0.066, -0.044, w + 0.297, 0.132, 0.206, trim)
  k.box(x, top + 0.061, -0.07, w + 0.287, 0.122, 0.167, worn)
  k.box(x, top + 0.134, 0.025, w + 0.375, 0.066, 0.107, 'portland:#887862')
}

function dormer(k: Kit, x: number, h: number) {
  const head = h + 1.036
  const rise = 0.822
  k.box(x, h + 0.306, -1.235, 1.633, 1.464, 2.192, brick)
  lights(k, x, h - 0.296, head - 0.124)
  for (const s of [-1, 1]) {
    const z = s === 1 ? 0 : -2.328
    k.tri([x - s * 0.822, head, z], [x + s * 0.822, head, z], [x, head + rise, z], brick)
    k.box(x + s * 0.411, head + rise / 2, -1.118, 1.238, 0.098, 2.5, 'slate:#8e7769', 0, 0, (-s * Math.PI) / 4)
    k.box(x + s * 0.411, head + rise / 2, 0.133, 1.256, 0.127, 0.053, 'metal:#918e86', 0, 0, (-s * Math.PI) / 4)
  }
  k.box(x, head + rise + 0.083, 0.038, 0.111, 0.22, 0.117, trim)
}

function stack(k: Kit, x: number, h: number, rise: number) {
  const top = h + rise
  const red = 'brick:#bb9a8a'
  k.box(x, h + 0.403, -0.418, 1.556, 1.166, 0.902, brick)
  k.box(x, h + 0.93, -0.412, 1.624, 0.135, 0.971, 'brick:#987f76')
  const low = h + 0.957
  k.box(x, (low + top) / 2, -0.438, 1.46, top - low, 0.61, red)
  for (const j of [-1, 0, 1]) {
    const u = x + 0.501 * j
    k.box(u, (low + top) / 2, -0.413, 0.428, top - low, 0.829, red)
    k.box(u, top - 0.08, -0.408, 0.486, 0.127, 0.922, 'brick:#9d8477')
    k.cyl(u, top + 0.253, -0.398, 0.128, 0.128, 0.523, '#975c47', 8)
  }
  k.box(x, top - 0.242, -0.412, 1.541, 0.077, 0.882, red)
}

export default {
  id,
  name: 'Ivy Court north range, Pembroke College',
  // The unqualified Ivy Court is a residential street to the east.
  aliases: ['Ivy Court north range', 'Pembroke Ivy Court', 'Ivy Court, Pembroke College'],
  view: [109.2, 189.6, 104.34, 201.46, 5.35],
  wall: brick,
  roof: 'slate:#a87c67',
  shell(site) {
    // Recess the backing behind the glass. Keep the mapped wall line
    // for the outer brick face, the collision outline and the door search.
    const [west, east, ...court] = site.points
    const yaw = yawOf(east, west)
    const inset = ([x, z]: Vec2): Vec2 => [x - recess * Math.sin(yaw), z - recess * Math.cos(yaw)]
    return { ...site, points: [inset(west), inset(east), ...court] }
  },
  facade(k, face) {
    const { w, h, yaw } = face
    if (w < 10) return true // Plain end walls against the adjoining ranges.
    if (Math.cos(yaw) > 0) return false
    const fit = coreFrontage(k, face, buildingLevel(id), undefined, 0, true)
    const base = fit?.plinth ?? 0
    k.at(-w / 2, 0, recess, 0, () => {
      // Estimated distances from the east corner towards Trumpington Street.
      // The isolated first-floor light has a blind panel below it.
      const narrow = 10.02
      const centres = [1.07, 4.42, 6.74, narrow, 11.79, 16.86, 22.04, 27.49]
      function skin(left: number, right: number, bottom: number, top: number) {
        // One continuous UV grid keeps the courses running through the reveals.
        k.tri([left, bottom, 0], [right, bottom, 0], [right, top, 0], brick)
        k.tri([left, bottom, 0], [right, top, 0], [left, top, 0], brick)
      }
      for (const upper of [false, true]) {
        const lo = upper ? 3.45 : base
        const hi = upper ? h - 0.447 : 3.45
        const top = upper ? 6.179 : 2.657
        let from = 0
        for (const x of centres) {
          const single = x === narrow
          if (single && !upper) continue
          const radius = single ? 0.428 : 0.799
          const bottom = upper ? 4.175 : Math.max(0.545, fit?.sill(x - w / 2, 1.38, false) ?? 0)
          skin(from, x - radius, lo, hi)
          skin(x - radius, x + radius, lo, bottom - 0.095)
          skin(x - radius, x + radius, top + 0.094, hi)
          lights(k, x, bottom, top, single)
          from = x + radius
        }
        skin(from, w, lo, hi)
      }
      for (const x of [0.012, w - 0.012]) k.box(x, (h + base) / 2, -0.099, 0.033, h - base, 0.194, brick)
      k.box(w / 2, (base + 0.337) / 2, -0.073, w, 0.337 - base, 0.209, 'brick:#8f8279')
      // Only bridge the spaces between the attic windows. A continuous
      // fascia would obscure the lower panes of the dormers.
      function fascia(a: number, b: number) {
        k.box((a + b) / 2, h - 0.226, -0.086, b - a, 0.456, 0.149, brick)
      }
      let edge = 0
      for (const x of centres) {
        if (x === narrow) continue
        fascia(edge, x - 0.79)
        dormer(k, x, h)
        edge = x + 0.79
      }
      fascia(edge, w)
      k.box(w / 2, h - 0.451, 0.065, w, 0.106, 0.166, lead)
      for (const x of [15.31, 23.63]) {
        const foot = fit?.outlet(x - w / 2) ?? 0
        k.cyl(x, (h - 0.45 + foot) / 2, 0.032, 0.043, 0.043, h - 0.45 - foot, lead, 8)
        k.box(x, h - 0.537, 0.064, 0.154, 0.177, 0.143, lead)
      }
      // Local peaks above the eaves in the 2019 last-return grid.
      // The last two groups are estimated from the westward photograph.
      for (const [x, rise] of [
        [2.74, 3.16],
        [8.48, 2.93],
        [13.93, 2.95],
        [19.54, 2.91],
        [24.85, 2.87],
      ])
        stack(k, x, h, rise)
    })
    return true
  },
} satisfies BuildingDetail
