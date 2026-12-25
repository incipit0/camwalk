import type { Vec2 } from '../../geo'
import { along, foot, groundAt, lead } from '../regional/burrellsParts'
import { brown, canted, dormer, red, rows, sash, stack, tile, timber, white } from '../regional/burrellsVillas'
import { pitched } from '../regional/placeParts'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Staircase V at Burrell's Field, the house of about 1908 at 58 Grange Road.
//   Front from the crossing, 4 March 2000: https://www.cambridge2000.com/cambridge2000/html/0003/P3040220.html
//   Staircase letters: https://www.trin.cam.ac.uk/download/burrell-s-field-map/
// The map and the 1 m lidar of December 2019 give the plan and the heights of its parts.
// Estimated: the back and both ends.
const front: [Vec2, Vec2] = [
  [-695.5, -315.1],
  [-675.7, -332.3],
]
const wood = { paint: timber, bars: 2, rows: 2 }
const eaves = 5.6
const model: BuildingDetail = {
  id: 'w133762406',
  name: 'Burrell’s Field, staircase V',
  partOf: 'w133762415',
  view: [-679.7, -316.9, -685.6, -323.7, 3.5],
  eaves,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    along(k, ...front, () => {
      /** Walls round a rectangle given from left to right and from front to back. */
      const block = (
        l: number,
        r: number,
        f: number,
        b: number,
        high: number,
        paint: (side: number, w: number) => void
      ) => {
        const corners: Vec2[] = [
          [l, -f],
          [r, -f],
          [r, -b],
          [l, -b],
        ]
        corners.forEach((a, i) =>
          along(k, a, corners[(i + 1) % 4], (w) => {
            quad(k, 0, w, low, high, 0, brown)
            paint(i, w)
          })
        )
      }
      const roof = (
        l: number,
        r: number,
        f: number,
        b: number,
        top: number,
        ridge: number,
        deep: boolean,
        hips: Vec2
      ) =>
        k.at((l + r) / 2, 0, -(f + b) / 2, deep ? Math.PI / 2 : 0, () =>
          pitched(k, {
            w: (deep ? b - f : r - l) / 2,
            d: (deep ? r - l : b - f) / 2,
            eaves: top,
            ridge,
            finish: tile,
            wall: brown,
            hips,
            over: 0.35,
            verge: 0.14,
            trim: white,
          })
        )
      block(0, 19.5, 0, 7.7, eaves, (side, w) => {
        if (side === 1) return
        if (side === 3) return rows(k, 1, w - 1, 2, [[3.6, 1.3]], 1.1, wood)
        if (side === 2)
          return rows(
            k,
            11,
            w,
            3,
            [
              [1, 1.4],
              [3.7, 1.3],
            ],
            1.2,
            wood
          )
        // Canted bays below, then casements, with the garden door beside the middle.
        const plinth = low
        canted(k, 3.8, plinth, 3.5, 0.75, 3.05, [[0.85, 2.05]], brown, timber)
        canted(k, 16.3, plinth, 3.1, 0.75, 3.05, [[0.85, 2.05]], brown, timber)
        const step = groundAt(k, site, [-689.6, -319.4]) + 0.1
        k.box(8.5, step + 1.35, 0.03, 1.25, 2.7, 0.08, timber)
        quad(k, 8, 9, step + 0.5, step + 1.95, 0.08, 'glass:#4a5a66')
        quad(k, 8, 9, step + 2.1, step + 2.6, 0.08, 'glass:#4a5a66')
        k.box(8.5, step - 0.06, 0.4, 1.7, 0.16, 0.8, 'stone:#d8ceb8')
        for (const x of [11.2, 13.5]) {
          sash(k, x, 0.55, 1.15, 2.25, { ...wood, rows: 4 })
          k.box(x, 2.94, 0.02, 1.6, 0.26, 0.05, red)
        }
        sash(k, 3.8, 3.75, 3.2, 1.2, { ...wood, bars: 7 })
        for (const x of [8.5, 11.2, 13.7]) sash(k, x, 3.75, 1.2, 1.2, wood)
        sash(k, 16.3, 3.75, 2.8, 1.2, { ...wood, bars: 7 })
        k.box(w / 2, eaves - 0.16, 0.05, w, 0.34, 0.12, white)
      })
      roof(0, 19.5, 0, 7.7, eaves, 9.2, false, [0, 0])
      for (const x of [3.8, 8.5, 12.4, 16.6])
        dormer(k, x, -1.15, 6.35, 1.35, 1.25, 1.7, { paint: timber, cheek: brown, bars: 1 })
      for (const [x, y, pots] of [
        [0.45, 11, 1],
        [9.3, 11, 3],
        [19.05, 11, 2],
      ])
        k.at(x, 0, -3.85, x === 9.3 ? 0 : Math.PI / 2, () => stack(k, 0, 0, 8, y, brown, pots))
      block(19.5, 26.2, 0.5, 10.3, 5.2, (side, w) => {
        if (side === 3) return
        sash(k, w * 0.35, 3.45, 1.2, 1.25, wood)
        sash(k, w * 0.35, 0.95, 1.5, 1.35, wood)
        if (side)
          rows(
            k,
            w / 2,
            w,
            1,
            [
              [0.95, 1.35],
              [3.45, 1.25],
            ],
            1.2,
            wood
          )
      })
      roof(19.5, 26.2, 0.5, 10.3, 5.2, 7.7, true, [3.2, 3.2])
      block(16.9, 21.6, 7.7, 13.2, eaves, (side, w) => {
        if (side) rows(k, 0.4, w - 0.4, 1, [[3.7, 1.3]], 1.4, wood)
      })
      roof(16.9, 21.6, 4, 13.2, eaves, 8.4, true, [0, 0])
      block(16.9, 21.6, 13.2, 17.7, 4, (side, w) => side && rows(k, 0.5, w - 0.5, 1, [[1, 1.4]], 1.5, wood))
      block(8.9, 16.9, 7.7, 14.3, 3.4, (side, w) => side && rows(k, 0.5, w - 0.5, 2, [[1, 1.4]], 1.5, wood))
      for (const [l, r, f, b, y] of [
        [16.9, 21.6, 13.2, 17.7, 4],
        [8.9, 16.9, 7.7, 14.3, 3.4],
      ])
        k.box((l + r) / 2, y + 0.05, -(f + b) / 2, r - l + 0.3, 0.16, b - f + 0.3, lead)
    })
    return true
  },
}
export default model
