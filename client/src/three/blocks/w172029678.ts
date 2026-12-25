import type { Vec2 } from '../../geo'
import { plane } from '../regional/conduitShell'
import { face, fronted, wall } from '../regional/trumpingtonRowParts'
import { dark, even, light, like, part, ranks } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Four-storey block of the Stephen Perse Senior School on Union Road, of about 1980, in dark
// red-brown brick with recessed bays between piers.
// Seen: https://cdcstudio.co.uk/projects/stephen-perse-foundation/ (street front, about 2017) and
// https://www.geograph.org.uk/photo/6524205 of 2 July 2020.
// Measured: eaves and ridge from the Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the back and the stair at the Bentinck Street end.
const brick = like('brick:#80503f'),
  slate = 'slate:#6d7075',
  eaves = 10.7,
  ridge = 15.6
const look = { across: 3, bars: [0.7], frame: dark, glass: 'glass:#45525b' }

const model: BuildingDetail = {
  id: 'w172029678',
  name: 'Stephen Perse Senior School, Union Road block',
  partOf: 'w172029694',
  view: [581.5, 726.5, 577, 735.2, 6],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 15) return false
    fronted(k, site, 9, () => {
      const [w, deep] = [15, 16.6],
        rows: Vec2[] = [
          [0.9, 2.8],
          [4.3, 6.2],
          [7.7, 9.6],
        ]
      part(k, {
        at: [0, w, 0, deep],
        top: eaves,
        wall: brick,
        roof: false,
        front: (n) => ({
          holes: ranks(even(0.5, n - 0.5, 5), 2, rows, 0.3),
          look,
          more() {
            for (let i = 0; i <= 5; i++) k.box(0.5 + (i * (n - 1)) / 5, 5, 0.14, 0.62, 11, 0.3, brick)
          },
        }),
        back: false,
        left: false,
        right: false,
      })
      // The corner towards the service yard is cut off, and the slope runs down to it.
      const over = 0.45,
        half = deep / 2,
        fall = (ridge - eaves) / half,
        [cut, turn] = [11, 4.6],
        side = ridge - (cut - half) * fall
      const at = (x: number, v: number): [number, number, number] => [x, ridge - Math.abs(v - half) * fall, -v]
      plane(k, [at(-0.2, -over), at(w + 0.2, -over), at(w + 0.2, half), at(-0.2, half)], slate)
      plane(k, [at(w + 0.2, cut), at(-0.2, cut), at(-0.2, half), at(w + 0.2, half)], slate)
      plane(k, [at(w + 0.2, deep + over), at(turn - 0.2, deep + over), at(-0.2, cut), at(w + 0.2, cut)], slate)
      k.box(w / 2, eaves - over * fall - 0.06, over, w + 0.4, 0.2, 0.12, dark)
      const windows = (p: Vec2, q: Vec2, xs: (n: number) => number[], size: number) =>
        face(k, p, q, (n) => {
          const holes = ranks(xs(n), size, rows, 0.2)
          wall(k, [0, n], [-0.5, eaves], brick, holes, '#8d7b6e')
          for (const o of holes) light(k, o, look)
        })
      windows([w, -deep], [turn, -deep], (n) => even(0.4, n - 0.4, 3), 2)
      windows([turn, -deep], [0, -cut], (n) => [n / 2], 1.4)
      windows([0, -cut], [0, 0], (n) => [n * 0.3, n * 0.75], 1.4)
      face(k, [turn, -deep], [0, -cut], (n) => k.tri([0, eaves, 0], [n, eaves, 0], [n, side, 0], brick))
      face(k, [0, -cut], [0, 0], (n) => {
        k.tri([0, eaves, 0], [n, eaves, 0], [n - half, ridge, 0], brick)
        k.tri([0, eaves, 0], [n - half, ridge, 0], [0, side, 0], brick)
      })
      face(k, [w, 0], [w, -deep], (n) => k.tri([0, eaves, 0], [n, eaves, 0], [n / 2, ridge, 0], brick))
      const pitch = Math.atan2(ridge - eaves, half)
      for (const x of even(1, w - 1, 4))
        k.box(x, (eaves + ridge) / 2 + 0.05, -half / 2, 1.3, 0.1, 1.6, 'glass:#8193a0', pitch)
      // Link to the new building and the stair beside the service yard
      face(k, [w, -5.7], [w + 1.5, -5.7], (n) => wall(k, [0, n], [-0.5, eaves], brick))
    })
    return true
  },
}
export default model
