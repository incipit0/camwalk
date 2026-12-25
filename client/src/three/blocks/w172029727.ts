import { plane } from '../regional/conduitShell'
import { face, fronted } from '../regional/trumpingtonRowParts'
import { buff, dark, even, part, ranks } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Low teaching block of the Stephen Perse Senior School between its hall and the music rooms, under
// one slope of blue-grey metal.
// Seen from the air in https://cdcstudio.co.uk/projects/stephen-perse-foundation/ (about 2018).
// Measured: 7.5 m at the south and 6.5 m at the north side, from the Environment Agency 1 m height survey
// flown on 11 December 2019. Estimated: all walls, which cannot be seen from a street.
const model: BuildingDetail = {
  id: 'w172029727',
  name: 'Stephen Perse Senior School, teaching block',
  partOf: 'w172029694',
  view: [563.5, 798, 559.5, 799.5, 4],
  wall: buff,
  roof: 'metal:#74818c',
  eaves: 6.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 0, (ring) => {
      const w = ring[1][0],
        deep = -(ring[2][1] + ring[3][1]) / 2,
        [low, high] = [6.4, 7.5]
      const look = { across: 3, frame: dark }
      part(k, {
        at: [0, w, 0, deep],
        top: low,
        wall: buff,
        roof: false,
        front: (n) => ({ holes: ranks(even(0.6, n - 0.6, 5), 1.8, [[4.2, 5.6]], 0.15), look }),
        back: (n) => ({
          holes: ranks(
            even(0.6, n - 0.6, 5),
            2.2,
            [
              [0.9, 2.5],
              [4, 5.6],
            ],
            0.15
          ),
          look,
        }),
        right: (n) => ({
          holes: ranks(
            [n * 0.5],
            2,
            [
              [0.9, 2.5],
              [4, 5.6],
            ],
            0.15
          ),
          look,
        }),
      })
      face(k, [0, 0], [w, 0], (n) => k.box(n / 2, (low + high) / 2, -0.12, n, high - low, 0.24, buff))
      face(k, [w, 0], [w, -deep], (n) => k.tri([0, low, 0], [n, low, 0], [0, high, 0], buff))
      face(k, [0, -deep], [0, 0], (n) => k.tri([0, low, 0], [n, low, 0], [n, high, 0], buff))
      plane(
        k,
        [
          [-0.2, high + 0.05, 0.25],
          [w + 0.2, high + 0.05, 0.25],
          [w + 0.2, low, -deep - 0.3],
          [-0.2, low, -deep - 0.3],
        ],
        'metal:#74818c'
      )
      const n = Math.round(w / 0.9)
      for (let i = 0; i <= n; i++)
        k.rod((i * w) / n, high + 0.07, 0.2, (i * w) / n, low + 0.03, -deep - 0.28, 0.025, 'metal:#66727c', 4)
    })
    return true
  },
}
export default model
