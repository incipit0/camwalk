import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { cheek, level, on, pane, pierced, sash, shelf, type Hole } from '../regional/groveParts'
import type { BuildingDetail } from './types'

// Gordon Cameron Lecture Theatre beside Wilson Court, by van Heyningen and
// Haward, 1991 to 1994. The front follows the architects' photograph of the new
// building: https://vhh.co.uk/project/wilson-court-fitzwilliam-college/
// Outline: OpenStreetMap. Wall height: Environment Agency 1 m lidar.
// Estimated: the three sides that the photograph does not show.

const brick = 'stock:#e9cdb9',
  burnt = 'stock:#c0a694',
  coping = 'stock:#a99a90',
  black = '#1f1f1f',
  glass = 'glass:#36424b'
const foot = -0.4,
  low = 2.7,
  ledge = 3.6,
  sides = 6,
  top = 6.6
const panes = { cols: 1, rows: 3, paint: black, rail: false, glass, frame: 0.06 }

// Plan in metres along the front from its left end (u) and out from it (v).
const plan: Vec2[] = [
  [-1.3, -1.34],
  [0, 0],
  [7.07, 0],
  [7, -7.83],
  [-1.41, -7.78],
]
const band: Vec2[] = [[-1.32, 0], ...plan.slice(2)]
// The upper storey is a cross. Its front and back stand in the wall below.
const [l, r, back] = [-0.12, 6, -7.8],
  [L, R] = [-0.74, 6.62],
  [near, far] = [-1.05, -6.75]

function front(k: Kit) {
  const slits = Array.from(
    { length: 10 },
    (_, i): Hole => ({ x: 3.33 + i * 0.215, w: 0.09, y: 0.1, h: 2.2 - i * 0.215, deep: 0.16, back: black })
  )
  pierced(k, [0, 7.07], [foot, low], brick, [
    ...slits,
    { x: 6.3, w: 0.85, y: 0.35, h: low - 0.35, deep: 1, back: '#2a2624', lining: burnt },
  ])
  k.box(6.3, 0.2, 0.06, 0.95, 0.3, 0.3, 'stone:#ebe5d8')
}

const model: BuildingDetail = {
  id: 'w100307861',
  name: 'Gordon Cameron Lecture Theatre, Fitzwilliam College',
  view: [-789.3, -1151.8, -795.6, -1157.4, 3],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    k.at(-797.3, 0, -1154.3, 1.06919, () => {
      on(k, plan[1], plan[2], () => front(k))
      // Dark glazed door across the corner, under the overhang and the name.
      on(k, plan[0], plan[1], (w) => {
        const door: Hole = { x: w / 2 + 0.05, w: 1.2, y: 0, h: 2.05, deep: 0.25 }
        pierced(k, [0, w], [foot, low], brick, [door])
        sash(k, door.x, 0.02, door.w, 2.03, -0.25, { ...panes, cols: 2 })
        k.rod(door.x + 0.1, 0.8, -0.13, door.x + 0.1, 1.4, -0.13, 0.016, 'metal:#d0d1ce', 6)
        for (const [y, text] of [
          [2.42, 'GORDON CAMERON'],
          [2.23, 'LECTURE THEATRE'],
        ] as const)
          k.sign(door.x, y, 0.015, 1.35, 0.13, text, 'transparent', '#23211f', 0, {
            border: false,
            height: 0.85,
          })
      })
      for (const [i, holes] of [
        [2, []],
        [3, [{ x: 6.9, w: 0.75, y: 0.9, h: 1.5, deep: 0.15 }]],
        [4, [{ x: 0.9, w: 0.75, y: 0.9, h: 1.5, deep: 0.15 }]],
      ] as [number, Hole[]][])
        on(k, plan[i], plan[(i + 1) % 5], (w) => {
          pierced(k, [0, w], [foot, low], brick, holes)
          for (const h of holes) sash(k, h.x, h.y, h.w, h.h, -0.15, panes)
        })

      // Brick band on the full square, with a pale soffit over the corner door.
      band.forEach((a, i) => on(k, a, band[(i + 1) % 4], (w) => pane(k, 0, w, low, ledge, 0, brick)))
      k.tri([-1.32, low, 0], [-1.3, low, -1.34], [0, low, 0], '#e6e2d8')
      level(k, band, ledge, coping)

      const upper = (a: Vec2, b: Vec2, Y: number, holes: Hole[] = []) =>
        on(k, a, b, (w) => {
          pierced(k, [0, w], [ledge, Y], brick, holes)
          k.box(w / 2, Y, -0.12, w + 0.02, 0.08, 0.28, coping)
        })
      const squares = [1.45, 3.1, 4.72].map(
        (x): Hole => ({ x, w: 0.65, y: 4.5, h: 0.65, deep: 0.3, back: black })
      )
      upper([l, 0], [r, 0], top, squares)
      upper([r, back], [l, back], top)
      upper([R, near], [R, far], sides)
      upper([L, far], [L, near], sides)
      for (const [u, U, v, turn] of [
        [L, l, near, 1],
        [r, R, near, 1],
        [L, l, far, -1],
        [r, R, far, -1],
      ]) {
        const [a, b]: Vec2[] = [
          [turn > 0 ? u : U, v],
          [turn > 0 ? U : u, v],
        ]
        // A tall black window stands in each notch.
        on(k, a, b, (w) => {
          const window: Hole = { x: w / 2, w: 0.42, y: ledge + 0.05, h: 1.15, deep: 0.1 }
          pierced(k, [0, w], [ledge, sides], brick, [window])
          sash(k, window.x, window.y, window.w, window.h, -0.1, panes)
        })
      }
      for (const [v, V] of [
        [0, near],
        [far, back],
      ]) {
        cheek(k, l, ledge, top, v, V, brick, -1)
        cheek(k, r, ledge, top, v, V, brick)
      }
      for (const [u, turn] of [
        [l, -1],
        [r, 1],
      ])
        cheek(k, u, sides, top, near, far, brick, turn)
      shelf(k, l, r, top - 0.2, 0, back, 'matte:#6f6e6a')
      shelf(k, L, l, sides - 0.1, near, far, 'matte:#6f6e6a')
      shelf(k, r, R, sides - 0.1, near, far, 'matte:#6f6e6a')
    })
    return true
  },
}
export default model
