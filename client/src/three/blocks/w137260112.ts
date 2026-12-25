import type { Kit } from '../kit'
import { brick, cap, from, gardenRoom, lead, metal, range, rect, shell } from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// KSJ Room of Wolfson College, between the dining hall and Bredon House. Ferrey and
// Mennim, 1977. Seen: court side and yard side, December 2020.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Measured: roof 6.6 m. Environment Agency lidar, December 2019.
const model: BuildingDetail = {
  id: 'w137260112',
  name: 'KSJ Room, Wolfson College',
  partOf: 'w24620505',
  view: [-1107, 600, -1111, 588.2, 3],
  wall: brick,
  roof: lead,
  eaves: 6.5,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 6) return false
    from(k, site.points[5], site.points[0], (w) => {
      const link = w - 1.7
      shell(k, rect(0.1, link, -12.3, 0), [-0.35, 5.4], brick, [
        (d) => gardenRoom(k, d, { open: 3, n: 7, h: 6.4 }),
        null,
        (d) => gardenRoom(k, d, { open: 0, n: 6, h: 6.4 }),
        null,
      ])
      cap(k, [0.4, link - 0.3, -11.8, -0.5], 'x', {
        eaves: 6.38,
        ridge: 6.62,
        finish: metal,
        wall: lead,
        hips: [2, 2],
        over: 0.06,
        trim: lead,
      })
      // Brick joint to the old house
      shell(k, rect(link, w, -12.3, -0.5), [-0.35, 5.6], brick, [
        (d) => range(k, d, 'n', { h: 5.6, floors: 1, bare: true, edge: 0.3 }),
        null,
        undefined,
        null,
      ])
      shell(k, rect(link, w, -12.3, -0.5), [5.6, 5.62], lead, [])
      k.box(link + 0.85, 5.6, -6.4, 1.7, 0.08, 11.8, lead)
    })
    return true
  },
}
export default model
