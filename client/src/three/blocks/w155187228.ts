import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  brick,
  cheek,
  concrete,
  flatRoof,
  glass,
  paintFace,
  pane,
  shelf,
  stained,
  timber,
  type Face,
} from '../regional/lasdunRange'
import { cycleStand } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// West range of Fitzwilliam College and its return towards the chapel, Denys
// Lasdun, 1961 to 1966. Court side: undated Cullinan Studio photographs, one of
// them from a drone, read in December 2026. Roof levels, the low strip on the
// lane and the two projections at staircase P: 1 m lidar, December 2019. Doors:
// OpenStreetMap. The lane side was not seen: it repeats the other fronts. The
// glazing of staircase P, slot widths and band heights are estimates.
// https://www.cullinanstudio.com/projectfitzwilliam-college
// https://www.fitz.cam.ac.uk/buildings_architecture
const top = 20.7,
  low = 17.95 // Top of the strip on the lane and of staircase P.
const copper = 'metal:#91705a'

/** Two-storey glazed box of staircase P, with an open porch below. */
function staircase(k: Kit, corners: [Vec2, Vec2, Vec2, Vec2], ground: number, h: number, posts: boolean) {
  const sill = 3.05
  corners.slice(1).forEach((b, i) => {
    const a = corners[i],
      w = length(a, b),
      front = i === 1
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const half = w / 2
      // Upper floor: one sheet of glass behind thin copper-coloured bars
      pane(k, -half, half, sill, h, 0, copper)
      const n = Math.round(w / 1.15)
      for (let j = 0; j < n; j++) {
        const x = (j / n - 0.5) * (w - 0.2)
        for (const [y, Y] of [
          [sill + 0.22, sill + 0.95],
          [sill + 1.03, h - 0.3],
        ])
          pane(k, x + 0.04, x + (w - 0.2) / n - 0.04, y, Y, 0.012, glass)
      }
      k.box(0, h - 0.1, 0.04, w + 0.076, 0.24, 0.1, copper)
      k.box(0, sill + 0.05, 0.04, w + 0.076, 0.22, 0.1, copper)
      if (!front) {
        if (posts) return
        pane(k, -half, half, ground - 0.3, sill, 0, brick)
        return
      }
      if (posts)
        for (const s of [-1, 1])
          k.box(s * (half - 0.35), (ground + sill) / 2 - 0.1, -0.35, 0.26, sill - ground + 0.2, 0.26, stained)
      else {
        // Court side: brick piers and a pair of doors
        for (const [x, X] of [
          [-half, -1.1],
          [1.1, half],
        ])
          pane(k, x, X, ground - 0.3, sill, 0, brick)
        cheek(k, -1.1, ground - 0.3, sill, 0, -0.6, 1, brick)
        cheek(k, 1.1, ground - 0.3, sill, 0, -0.6, -1, brick)
      }
      const z = posts ? -1.9 : -0.6
      if (posts) {
        pane(k, -half, half, ground - 0.3, sill, z, brick)
        for (const s of [-1, 1]) cheek(k, s * half, ground - 0.3, sill, z, -2.85, s, brick)
        shelf(k, -half, half, sill, 0, z, -1, stained)
        shelf(k, -half, half, ground + 0.01, 0, z, 1, 'flags:#b9b3a5')
      } else shelf(k, -1.1, 1.1, sill, 0, z, -1, stained)
      pane(k, -1.1, 1.1, ground - 0.2, sill, z + 0.02, timber)
      for (const s of [-1, 1]) {
        pane(k, s * 0.52 - 0.32, s * 0.52 + 0.32, ground + 0.3, ground + 2.05, z + 0.034, glass)
        k.box(s * 0.09, ground + 1.05, z + 0.08, 0.035, 0.4, 0.05, 'metal:#b5b2a8')
      }
      k.sign(0, ground + 2.5, z + 0.034, 0.27, 0.27, 'P', '#4f3022', '#f1eee4', 0, {
        font: 'Arial,sans-serif',
        height: 0.86,
        border: false,
      })
    })
  })
  flatRoof(k, corners, h - 0.03, concrete)
}

const model: BuildingDetail = {
  id: 'w155187228',
  name: 'West Range, Fitzwilliam College',
  partOf: 'r21032404',
  view: [-824.4, -1290.6, -829, -1289.3, 3.5],
  wall: brick,
  eaves: 8.25,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 22) return false
    const base = foundationLevel(site)
    // New Court hides the west part of the garden side.
    const join: Vec2 = [-852.3, -1243.1]
    const faces: Face[] = [
      { line: [p[21], join], top, from: 18.6, style: 'plain' },
      { line: [join, p[0]], top, seed: 4, ends: [1, 0.8] },
      { line: [p[0], p[3]], top, from: low - 0.1, seed: 2, ends: [0.7, 0.7] },
      { line: [p[3], p[4]], top, seed: 7, ends: [1, 1.3] },
      { line: [p[4], p[5]], top, style: 'plain' },
      { line: [p[5], p[6]], top, seed: 3, ends: [1.3, 0.9] },
      { line: [p[6], p[9]], top, from: low - 0.1, seed: 6, ends: [0.7, 0.7] },
      { line: [p[9], p[10]], top, seed: 0, ends: [0.9, 0.7] },
      { line: [p[10], p[11]], top, style: 'plain' },
      { line: [p[11], p[12]], top, seed: 1, ends: [0.8, 0.8] },
      {
        line: [p[12], p[13]],
        top,
        seed: 2,
        cloister: true,
        doors: [
          [8.2, 'N'],
          [24.2, 'M'],
          [46.2, 'L'],
          [64.9, 'K'],
        ],
      },
      {
        line: [p[14], p[15]],
        top,
        seen: [
          [[1.5, 2.6, 'cloister']],
          [
            [1.3, 0.4, 'slot'],
            [3.3, 0.9, 'wide'],
          ],
          [
            [1.3, 0.4, 'slot'],
            [3.3, 0.9, 'wide'],
            [5.2, 0.4, 'slot'],
          ],
        ],
      },
      { line: [p[15], p[18]], top, from: low - 0.1, seed: 5 },
      { line: [p[15], p[16]], top: low, style: 'plain' },
      { line: [p[16], p[17]], top: low, seed: 9 },
      { line: [p[17], p[18]], top: low, style: 'plain' },
      { line: [p[18], p[19]], top, seed: 6 },
      { line: [p[19], p[20]], top, style: 'plain' },
      { line: [p[20], p[21]], top, seed: 8 },
    ]
    for (const face of faces) paintFace(k, site, face)
    const roof = top - base - 0.2
    flatRoof(
      k,
      [21, 0, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18, 19, 20].map((i) => p[i]),
      roof
    )
    flatRoof(k, [p[15], p[16], p[17], p[18]], low - base - 0.2)
    staircase(k, [p[0], p[1], p[2], p[3]], 0.02, low - base, true)
    staircase(k, [p[6], p[7], p[8], p[9]], -0.02, low - base, false)
    // Cycle stands in the recess at the north end
    const [a, b] = [p[14], p[15]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (const x of [-1.2, -0.2]) cycleStand(k, x, -0.8)
    })
    for (const t of [0.12, 0.34, 0.52, 0.77])
      k.at(-815 - t * 41.5, roof + 0.2, -1325.5 + t * 74.5, 1.065, () =>
        k.box(0, 0, 0, 1.3, 0.4, 0.9, 'metal:#a5a7a4')
      )
    return true
  },
}
export default model
