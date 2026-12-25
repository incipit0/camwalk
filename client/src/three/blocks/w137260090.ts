import type { Kit } from '../kit'
import { brick, deck, felt, from, lead, range, rect, ribbon, shell } from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Alborada Building of Wolfson College, blocks A and B, beside the front court. Ferrey and
// Mennim, 1977. Seen: east end with its red doors in the college guide to accommodation of
// 2026 (section 4.1), south side in December 2020.
// https://www.wolfson.cam.ac.uk/sites/default/files/2026-11/accommodation_guide_2026-2027_new_version_0.pdf
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Measured: roof 5.9 m. Environment Agency lidar, December 2019.
// Estimated: the north side and the glazed link.
const h = 5.95
const model: BuildingDetail = {
  id: 'w137260090',
  name: 'Alborada Building',
  partOf: 'w24620505',
  view: [-1138.5, 624.5, -1147, 622.5, 3],
  wall: brick,
  roof: felt,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 8) return false
    from(k, site.points[1], site.points[2], (w) => {
      const low = { h, floors: 2, edge: 0.45 }
      const ring = rect(0, w, -10.95, 0)
      shell(k, ring, [-0.35, h], brick, [
        (d) => range(k, d, 'wwwwww', low),
        (d) => range(k, d, 'wDw', low),
        (d) => range(k, d, 'wwwwww', low),
        (d) => range(k, d, '.w', low),
      ])
      deck(k, ring, h - 0.05, felt)
      for (const x of [5, 7.4, 13]) k.box(x, h + 0.2, -5.6, 1.1, 0.5, 1.1, 'glass:#5b666c')
      const link = rect(-2.4, 0, -9.95, -7.3)
      shell(k, link, [-0.35, 2.9], brick, [
        (d) => ribbon(k, 0.1, d - 0.1, 0.1, 2.6, 2),
        null,
        (d) => ribbon(k, 0.1, d - 0.1, 0.1, 2.6, 2),
        null,
      ])
      k.box(-1.2, 2.95, -8.62, 2.5, 0.24, 2.9, lead)
    })
    return true
  },
}
export default model
