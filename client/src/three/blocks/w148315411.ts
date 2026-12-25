import type { Vec2 } from '../../geo'
import {
  brick,
  coping,
  glassDoors,
  level,
  oak,
  pierced,
  quad,
  side,
  study,
  within,
} from '../regional/churchillGlass'
import type { BuildingDetail } from './types'

// Study Centre, 1993. Brick, west face, lettering and round window:
// https://www.geograph.org.uk/photo/3108989 (26 August 2012)
// Outline of the rooms and the glazed foyer beside the Music Centre: DSDHA plan, 2007.
// https://dsdha.co.uk/projects/the-moller-centre
// East side in the distance: https://www.geograph.org.uk/photo/6067536 (20 February 2019)
// Heights: 1 m lidar, about December 2019. The Pavilion's block draws the glass
// ridge along the wall that the two buildings share.
// Estimated: the windows of the north and east walls, and the steps between the
// flat roofs in the middle.
const shade = 'stock:#746a64',
  felt = 'matte:#6b6a67',
  boards = 'matte:#3b332e',
  white = 'plaster:#d9dad3'
const high = 3.9,
  mid = 3.3,
  west = 3.7
const base = -1.1

const model: BuildingDetail = {
  id: 'w148315411',
  name: 'Study Centre, Churchill College',
  view: [-1156.5, -1120.5, -1147.6, -1112.3, 2],
  wall: brick,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    within(k, study, () => {
      /** Brick wall with a thin dark coping, and one row of openings if any. */
      const wall = (a: Vec2, b: Vec2, top: number, row?: Parameters<typeof pierced>[5], low = base) =>
        side(k, a, b, (w) => {
          if (row) pierced(k, w, low, top, brick, row)
          else quad(k, 0, w, low, top, 0, brick)
          k.box(w / 2, top + 0.025, -0.11, w + 0.05, 0.05, 0.27, coping)
        })
      wall([0, 0], [0.15, -8], high, {
        y: 1.5,
        Y: 2.5,
        holes: [
          [1.2, 2.9],
          [5.1, 6.8],
        ],
      })
      side(k, [0, 0], [0.15, -8], () => {
        k.box(4, 1.9, 0.02, 1.1, 1.6, 0.05, 'metal:#77797a')
        for (let i = 0; i < 9; i++) k.box(4, 1.22 + i * 0.17, 0.055, 1, 0.05, 0.04, 'metal:#8b8d8e', 0.5)
      })
      wall([0.15, -8], [7.9, -7.9], high, {
        y: 1.5,
        Y: 2.5,
        holes: [
          [1.4, 3.1],
          [4.7, 6.4],
        ],
      })
      wall([7.9, -7.9], [8.1, -3.75], high)
      wall([8.1, -3.75], [15.8, -3.7], high, {
        y: 1,
        Y: 2.4,
        holes: [[0.5, 7.2]],
      })
      // Dark boards over the strip of windows behind the bamboo
      side(k, [8.1, -3.75], [15.8, -3.7], (w) => {
        for (let i = 0; i < 7; i++) k.box(w / 2, 2.53 + i * 0.18, 0.02, w - 0.04, 0.165, 0.04, boards)
      })
      wall([15.8, -3.7], [15.9, -7.8], high)
      wall([15.9, -7.8], [23.8, -7.7], high, {
        y: 1.5,
        Y: 2.5,
        holes: [
          [1.1, 2.8],
          [5, 6.7],
        ],
      })
      wall([45.3, -12.1], [51.7, -12.2], west)

      // Blank west face with steel letters and one round window
      wall([51.7, -12.2], [51.7, -1.9], west)
      side(k, [51.7, -12.2], [51.7, -1.9], () => {
        const x = 4.9
        k.cyl(x, 1.5, 0.012, 0.6, 0.6, 0.05, 'metal:#9ba09e', 28, Math.PI / 2)
        k.cyl(x, 1.5, 0.02, 0.53, 0.53, 0.05, 'glass:#33423f', 28, Math.PI / 2)
        k.box(x, 1.5, 0.05, 0.03, 1.05, 0.02, 'metal:#7d8281')
        k.sign(x, 2.95, 0.02, 3.5, 0.46, 'STUDY CENTRE', 'transparent', '#c9cdcc', 0, {
          font: '"Gill Sans","Gill Sans MT",Optima,sans-serif',
          weight: 500,
          height: 0.82,
          border: false,
          tracking: 0.03,
          pixelsPerMetre: 260,
          raised: true,
        })
        for (let i = 0; i < 5; i++) k.box(x - 0.9 + i * 0.45, 3.4, 0.004, 0.16, 0.1, 0.012, 'matte:#2b2523')
        k.box(1.1, 2, 0.05, 0.14, 0.2, 0.1, 'metal:#4d5051')
      })
      // Entrance hall below the end of the glass ridge
      side(k, [51.7, -1.9], [51.7, 3.3], (w) => {
        quad(k, 0, w, base, 0.06, 0, shade)
        const x = 1.9
        quad(k, 0, w, 0.06, 2.6, -0.02, 'glass:#26302f')
        glassDoors(k, x, 0.06, 1.9, 2.15, 'glass:#36423f')
        for (const u of [0.04, 0.88, 2.92, 3.7, 4.48, w - 0.04]) k.box(u, 1.33, 0.01, 0.07, 2.54, 0.09, boards)
        k.box(w / 2, 2.62, 0.01, w, 0.1, 0.1, boards)
        quad(k, 0, w, 2.66, west, 0, boards)
        k.tri([0.35, west, -0.02], [3.45, west, -0.02], [1.9, 5.4, -0.02], 'glass:#5b6f78')
      })

      // Foyer: glazed ends, and a lean-to roof on oak rafters against the Music Centre
      const dark = 'glass:#2d3839',
        frame = 'metal:#2f3335'
      side(k, [23.8, -7.7], [23.9, -14], (w) => {
        quad(k, 0, w, base, 0.12, 0, shade)
        quad(k, 0, w, 0.12, 2.6, -0.03, dark)
        for (let i = 0; i <= 6; i++) k.box(0.04 + i * 0.66, 1.36, 0, 0.06, 2.48, 0.1, frame)
        glassDoors(k, 5.12, 0.12, 1.8, 2.3, 'glass:#3a4746')
        quad(k, 0, w - 1.3, 2.6, mid, 0.01, frame)
        quad(k, w - 1.3, w, 2.6, 3.1, 0.01, frame)
        // Post against the glass of the Music Centre
        k.box(w, 1.6, 0, 0.24, 3, 0.12, frame)
      })
      side(k, [45, -16.1], [45.3, -12.1], (w) => {
        quad(k, 0, w, base, 0.12, 0, shade)
        quad(k, 0, w, 0.12, 2.6, -0.03, dark)
        glassDoors(k, 1.35, 0.12, 1.8, 2.3, 'glass:#3a4746')
        for (const u of [0.04, 2.5, 3.2, w - 0.05]) k.box(u, 1.36, 0, 0.06, 2.48, 0.1, frame)
        k.box(0, 1.6, 0, 0.24, 3, 0.12, frame)
        quad(k, 0, w, 2.6, 3.1, 0.01, frame)
      })
      const eave = -12.7,
        bays = 15
      const party = (t: number): Vec2 => [23.9 + 21.1 * t, -14 - 2.1 * t]
      level(k, [23.9, 45], [-16.1, eave], 0.13, 'matte:#4b4a47')
      for (let i = 0; i <= bays; i++) {
        const [u, v] = party(i / bays)
        k.rod(u, 3.42, -v - 0.02, u, 2.98, -eave, 0.06, oak, 4)
        if (i === bays) continue
        const [U, V] = party((i + 1) / bays),
          tint = 'plateGlass:#b5c9cd'
        k.tri([u, 3.54, -v], [U, 3.1, -eave], [u, 3.1, -eave], tint)
        k.tri([u, 3.54, -v], [U, 3.54, -V], [U, 3.1, -eave], tint)
      }
      side(k, [23.9, eave], [45.2, eave], (w) => quad(k, 0, w, 0.1, mid, 0, white))
      k.box(34.5, 3.08, -eave, 21.3, 0.12, 0.16, frame)

      // Flat roofs, from the lowest to the highest
      level(k, [23.8, 45.3], [eave, -1.5], mid, felt)
      level(k, [0.1, 8], [-7.95, 0], high - 0.12, felt)
      level(k, [8, 15.85], [-3.7, -1.5], high - 0.12, felt)
      level(k, [15.85, 23.8], [-7.75, -1.5], high - 0.12, felt)
      wall([23.8, -7.7], [23.8, -1.5], high, undefined, mid)
      level(k, [45.3, 51.7], [-12.15, -1.5], west - 0.12, felt)
      wall([45.3, -1.5], [45.3, -12.1], west, undefined, mid)
      /** Taller room that stands on the roofs. */
      const upper = ([u, U]: Vec2, [v, V]: Vec2, low: number, top: number) => {
        wall([u, v], [U, v], top, undefined, low)
        wall([U, v], [U, V], top, undefined, low)
        wall([U, V], [u, V], top, undefined, low)
        wall([u, V], [u, v], top, undefined, low)
        level(k, [u, U], [v, V], top - 0.1, felt)
      }
      upper([28.5, 38.5], [eave + 0.02, -4.6], mid, high)
      upper([44, 50.9], [-7.8, -4.6], mid - 0.02, 4.65)
      // Air conditioning above the east wall
      for (const u of [2.1, 4.4]) {
        k.box(u, high + 0.45, 5.4, 1.5, 0.9, 0.9, 'metal:#b4b7b4')
        for (const y of [0.25, 0.45, 0.65]) k.box(u, high + y, 5.4, 1.52, 0.07, 0.92, 'metal:#7f8381')
      }
    })
    return true
  },
}
export default model
