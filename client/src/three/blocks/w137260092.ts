import type { Kit } from '../kit'
import { brick, deck, felt, from, lead, range, rect, ribbon, shell } from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Jack King Building of Wolfson College: Lee Room above, seminar room below. It mirrors the
// Alborada Building across the front court. Ferrey and Mennim, 1977.
// Seen: south and west side in an air photograph of about 2018.
// https://www.wolfson.cam.ac.uk/about/our-history
// Rooms: college plan of July 2023.
// https://www.wolfson.cam.ac.uk/sites/default/files/2023-07/college_plan_colour_latest.pdf
// Measured: roof 6.5 m. Environment Agency lidar, December 2019.
// Estimated: the court side, both ends of the link and the doors.
const h = 6.5
const model: BuildingDetail = {
  id: 'w137260092',
  name: 'Jack King Building',
  partOf: 'w24620505',
  view: [-1125, 628, -1117.3, 628.4, 3.2],
  wall: brick,
  roof: felt,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 8) return false
    from(k, site.points[7], site.points[0], (w) => {
      const low = { h, floors: 2, storey: 3.05, edge: 0.45 }
      const ring = rect(0.1, w, -10.4, 0)
      shell(k, ring, [-0.35, h], brick, [
        (d) => range(k, d, 'wwwwwww', low),
        (d) => range(k, d, 'w..', low),
        (d) => range(k, d, 'wwwwwww', low),
        (d) => range(k, d, 'wDw', low),
      ])
      deck(k, ring, h - 0.05, felt)
      const link = rect(w, w + 2.8, -9.2, -7)
      shell(k, link, [-0.35, 5.6], brick, [
        (d) => ribbon(k, 0.15, d - 0.15, 0.1, 5.3, 2),
        null,
        (d) => ribbon(k, 0.15, d - 0.15, 0.1, 5.3, 2),
        null,
      ])
      k.box(w + 1.4, 5.65, -8.1, 2.8, 0.3, 2.5, lead)
    })
    return true
  },
}
export default model
