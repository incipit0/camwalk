import type { Kit } from '../kit'
import { walls } from '../regional/placeParts'
import { brick, cap, deck, from, lead, metal, pipe, range, rect, shell } from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// R Block of Wolfson College, the north side of the Western Field. It keeps to the pattern
// of West Court and adds bays of pale stone under small lead roofs.
// Seen: garden side in the college guides to accommodation of 2023 and 2026 (chapter 5) and
// in photographs of December 2020.
// https://www.wolfson.cam.ac.uk/sites/default/files/2026-11/accommodation_guide_2026-2027_new_version_0.pdf
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Measured: eaves 9 m, ridge 10.8 m. Environment Agency lidar, December 2019.
// Estimated: number of bays, the third stone bay and the north side.
const h = 9.2
const model: BuildingDetail = {
  id: 'w137260099',
  name: 'R Block, Wolfson College',
  partOf: 'w24620505',
  view: [-1201.5, 586.5, -1203.5, 570.3, 4.5],
  wall: brick,
  roof: metal,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 18) return false
    // Knuckle where the range meets the west wing
    const knuckle = [...site.points.slice(6), ...site.points.slice(0, 3)]
    walls(
      k,
      site,
      h,
      ({ w, h: high }, base, i) => {
        if (i === knuckle.length - 1) return
        k.box(0, (high - 0.3 + base) / 2, -0.1, w + 0.02, high - 0.3 - base, 0.2, brick)
        k.box(0, high - 0.36, -0.06, w + 0.2, 0.72, 0.34, lead)
        if (w > 3.5)
          k.at(-w / 2, 0, 0, 0, () => range(k, w, w > 3.8 ? 'e' : 'n', { h: high, storey: 2.7, bare: true }))
      },
      knuckle
    )
    deck(k, knuckle, h, metal)
    from(k, site.points[2], site.points[3], (w) => {
      shell(k, rect(0, w, -13.3, 0), [-0.35, h], brick, [
        (d) => {
          range(k, d, 'wwswwewwsww', { h, storey: 2.7 })
          for (const x of [3.2, 31]) pipe(k, x, h, 0.32)
        },
        (d) => range(k, d, 'w..w', { h, storey: 2.7 }),
        (d) => range(k, d, 'wwwwwswwwww', { h, storey: 2.7 }),
        null,
      ])
      cap(k, [-4, w, -13.3, 0], 'x', {
        eaves: h + 0.02,
        ridge: 10.9,
        finish: metal,
        wall: lead,
        hips: [5, 5],
        over: 0.16,
        trim: lead,
      })
    })
    return true
  },
}
export default model
