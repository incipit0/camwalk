import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { fronted } from '../regional/trumpingtonRowParts'
import { dark, even, like, part, ranks } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Built as the Unilever Centre for Molecular Informatics in 1999 to 2000 by Erik Sorensen.
// Seen: the west side and the end on Union Road in
// https://www.cambridge2000.com/cambridge2000/html/0010/PA042670.html of 4 October 2000.
// Measured: the tall west part, the lower strip on the street and the glass pyramid from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the doors and the openings of the lower strip and of the north and east sides.
const brick = like('brick:#a8745b')
const glass = 'glass:#6f8796'

/** Glazed box on the wall with a pale frame. */
function oriel(k: Kit, x: number, low: number, w: number, h: number) {
  k.box(x, low + h / 2, 0.3, w, h, 0.6, glass)
  for (const y of [low, low + h]) k.box(x, y, 0.32, w + 0.1, 0.1, 0.7, '#dfe2df')
  for (const s of [-1, 0, 1]) k.box(x + (s * w) / 2, low + h / 2, 0.61, 0.06, h, 0.05, '#dfe2df')
}
const small = (xs: number[], y: number) => ranks(xs, 0.62, [[y, y + 0.7]], 0.3)
const look = { across: 1, frame: dark, glass: 'glass:#39444c' }
/** Tall frame with a small grid in its upper half. */
const large = (x: number) => ({ x, w: 1.9, sill: 4.3, head: 7.6, depth: 0.25 })

const model: BuildingDetail = {
  id: 'w136293790',
  name: 'Centre for Molecular Informatics',
  partOf: 'w127718988',
  view: [547.2, 741.7, 541, 737.5, 6.5],
  wall: brick,
  roof: 'matte:#77797a',
  eaves: 13.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 7) return false
    fronted(k, site, 0, () => {
      const coping = 'portland:#d2cab8'
      part(k, {
        at: [0, 9.6, 0, 23.3],
        top: 13.9,
        wall: brick,
        coping,
        front: () => ({
          holes: [large(4.2), ...small([2.4], 9.6), ...small([8.2], 8.5)],
          look: { ...look, across: 3, bars: [0.45, 0.72] },
          more: () => oriel(k, 5.7, 10.4, 1.3, 2.3),
        }),
        left: (n) => ({
          holes: [
            ...ranks(even(0.8, n - 1.2, 30), 0.32, [[10.9, 13]], 0.25),
            ...small(even(0.4, n - 1.6, 6), 9),
            large(3.2),
            large(17.4),
          ],
          look: { ...look, glass },
        }),
      })
      part(k, {
        at: [9.6, 28.6, 6.4, 23],
        top: 14.9,
        wall: brick,
        coping,
        left: false,
        front: (n) => ({ holes: small(even(1, n - 1, 6), 12.3), look }),
        right: (n) => ({ holes: [...small(even(1, n - 1, 5), 9), ...small(even(1, n - 1, 5), 5)], look }),
        back: (n) => ({ holes: small(even(1, n - 1, 6), 9), look }),
      })
      part(k, {
        at: [9.6, 33.8, 0, 6.4],
        top: 10.4,
        wall: brick,
        coping,
        left: false,
        front: () => ({
          holes: [
            ...small([1.6, 5.2, 9, 16.4, 20.8], 7.9),
            { x: 5.2, w: 1.7, sill: 1, head: 3.2, depth: 0.25 },
            { x: 20.6, w: 2.6, sill: -0.1, head: 2.7, depth: 0.5 },
          ],
          look: { ...look, across: 2 },
          more() {
            for (const x of [10.4, 13.6]) oriel(k, x, 3.4, 1.3, 2.4)
            k.box(20.6, 2.85, 0.35, 3.4, 0.16, 1, '#c9cdca')
          },
        }),
        right: () => ({ holes: small([1.6, 4.6], 7.9), look }),
      })
      // Glass pyramid over the stair in the middle
      const [x, z, r] = [15.4, -13, 2.6]
      const ring: Vec2[] = [
        [x - r, z + r],
        [x + r, z + r],
        [x + r, z - r],
        [x - r, z - r],
      ]
      ring.forEach(([a, b], i) => {
        const [c, d] = ring[(i + 1) % 4]
        k.tri([a, 14.8, b], [c, 14.8, d], [x, 18.2, z], glass)
        k.rod(a, 14.8, b, x, 18.2, z, 0.05, '#dfe2df', 4)
      })
    })
    return true
  },
}
export default model
