import { curve, face, onSide } from '../regional/judgeParts'
import { coat } from '../regional/homeFinish'
import type { P3 } from '../regional/placeParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The hotel at the south corner of Parker's Piece. The row in regional/streets/w3384051.ts draws its
// walls, windows and mansard. This file adds the glazed restaurant at the left, the arches of the older
// gault house in the middle and the canopy over the entrance.
//
// Seen: geograph.org.uk photos 743861 (March 2008), 2812263 (2012), 5781337 and 6003634 (2018) and
// 6544235 (February 2019). Traveller reviews of
// 2025 and 2026 keep the name: https://www.tripadvisor.co.uk/Hotel_Review-g186225-d192791
// Measured: the restaurant is 3.4 m high and comes about 1.5 m in front of the mapped wall, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: panes, posts, arches and all colours. The courtyard behind is filled in at full height.
const steel = 'metal:#7f8588',
  pale = 'enamel:#e6e2d8',
  dark = 'glass:#41535b'

export default {
  id: 'w137148787',
  name: 'Gonville Hotel',
  aliases: ['The Gonville Hotel'],
  view: [743, 447.5, 760, 452, 4.5],
  wall: 'brick:#806656',
  eaves: 5.9,
  extra(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[4], 775.2, 437.5)) return
    onSide(k, p[4], p[5], (w) => {
      // Restaurant.
      const [x, X, out] = [0.3, 13, 1.4]
      k.box((x + X) / 2, 1.5, out / 2, X - x, 3.4, out, dark)
      k.box((x + X) / 2, 0.1, out / 2, X - x + 0.1, 0.8, out + 0.1, coat('gault:#a99b77').tint)
      k.box((x + X) / 2, 3.3, out / 2 + 0.05, X - x + 0.3, 0.42, out + 0.3, pale)
      for (let i = 0; i <= 10; i++) k.box(x + (i / 10) * (X - x), 1.8, out + 0.02, 0.09, 2.7, 0.08, pale)
      k.box((x + X) / 2, 2.45, out + 0.02, X - x, 0.07, 0.07, pale)
      // Round heads over the three openings of the gault house.
      for (const i of [4, 5, 6]) {
        const c = ((i + 0.5) * w) / 10
        const [inner, outer] = [curve(c, 2.3, 0.95, 0.72, 8), curve(c, 2.3, 1.2, 0.97, 8)]
        for (let j = 1; j < inner.length; j++)
          face(
            k,
            [
              [...inner[j - 1], 0.05],
              [...inner[j], 0.05],
              [...outer[j], 0.05],
              [...outer[j - 1], 0.05],
            ] as P3[],
            coat('brick:#9a5f48').tint
          )
        for (const s of [-1, 1]) k.box(c + s * 1.08, 1.2, 0.025, 0.24, 2.4, 0.05, coat('gault:#a08f68').tint)
      }
      // Flat canopy on four posts, with the name on its edge.
      const c = 0.55 * w
      k.box(c, 3.38, 1.6, 6.4, 0.16, 3.2, pale)
      k.box(c, 3.5, 1.6, 6.6, 0.1, 3.4, steel)
      for (const s of [-1, 1])
        for (const z of [0.35, 2.95]) k.cyl(c + s * 2.95, 1.65, z, 0.06, 0.06, 3.4, steel, 8)
      k.sign(c, 3.42, 3.32, 3.4, 0.34, 'THE GONVILLE HOTEL', '#e6e2d8', '#2e3336', 0, {
        border: false,
        height: 0.7,
      })
    })
  },
} satisfies BuildingDetail
