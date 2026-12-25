import type { Vec2 } from '../../geo'
import { face, fronted, hipped } from '../regional/trumpingtonRowParts'
import { buff, clerestory, eavesBoard, tiles } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Music rooms of the Stephen Perse Senior School beside the octagon on Coronation Street, by Saunders
// Boston, 1979: one long low range and a short one, with hipped tiles and a strip of glass on the ridge.
// Seen: https://cdcstudio.co.uk/projects/stephen-perse-foundation/ (view from the air, about 2018) and,
// past the octagon, https://www.cambridge2000.com/cambridge2000/html/2007/P41919865e.html of 2007.
// Measured: eaves 6.2 m and ridges 7.8 m from the Environment Agency 1 m height survey flown on 11
// December 2019. Estimated: the walls, like those of the octagon.
const model: BuildingDetail = {
  id: 'w172029715',
  name: 'Stephen Perse Senior School, music rooms',
  partOf: 'w172029694',
  view: [597, 816, 597, 809, 5],
  wall: buff,
  roof: tiles,
  eaves: 6.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 15) return false
    fronted(k, site, 10, (ring) => {
      ring.forEach((p, i) => {
        face(k, p, ring[(i + 1) % ring.length], (n) => {
          clerestory(k, n, [-0.6, 4.9, 6.1])
          if (n > 3) eavesBoard(k, n, 6.05, 0.4)
        })
      })
      const slopes = ([l, r, f, b]: [number, number, number, number], across: boolean) => {
        const o = 0.4,
          corners: [Vec2, Vec2, Vec2, Vec2] = [
            [l - o, -b - o],
            [l - o, -f + o],
            [r + o, -f + o],
            [r + o, -b - o],
          ],
          [x, z, half] = [(l + r) / 2, -(f + b) / 2, (across ? r - l : b - f) / 2]
        if (across)
          hipped(
            k,
            [corners[3], corners[0], corners[1], corners[2]],
            [
              [x, -b + half],
              [x, -f - half],
            ],
            [6.1, 7.85],
            tiles
          )
        else
          hipped(
            k,
            corners,
            [
              [l + half, z],
              [r - half, z],
            ],
            [6.1, 7.85],
            tiles
          )
        // Glazed ridge
        const [w, d] = across ? [1, b - f - 2 * half] : [r - l - 2 * half, 1]
        k.box(x, 7.85, z, w, 0.3, d, 'glass:#93a7ae')
      }
      slopes([0, 24.2, 0, 9.6], false)
      slopes([-1.7, 8, 0.2, 14.6], true)
    })
    return true
  },
}
export default model
