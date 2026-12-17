import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { cream, iron, rearWindows, slate } from '../regional/millNorth'
import { frontRoof, villas } from '../regional/millMackenzie'

const wall = 'stock:#d7bd99'
const model: BuildingDetail = {
  id: 'w134912764',
  name: '27–29 Mill Road',
  aliases: ['27 Mill Road', '29 Mill Road'],
  view: [1137.79, 310.02, 1143.1, 300.95, 4.18],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.39,
  extra(k, b, h) {
    frontRoof(k, b, h, wall, [0.53, 5.81, 11.04])
  },
  facade(k, { a, w, h }) {
    if (near(a, 1138.3, 297.7))
      villas(k, w, h, [
        [27, 1, '#6c3230', cream],
        [29, -1, '#395353', 'portland:#ddcdac'],
      ])
    else if (near(a, 1143, 290.8)) {
      k.sign(w / 2 - 1.183, 3.19, 0.066, 1.389, 0.226, 'GUEST ROAD', '#f5eeda', '#302c26')
      k.cyl(w / 2 - 0.318, h / 2, 0.102, 0.058, 0.058, h, iron, 8)
    } else if (near(a, 1157.8, 286.1)) rearWindows(k, w, 3)
    else if (near(a, 1151.3, 295.7) || near(a, 1151.4, 281.8)) rearWindows(k, w, 3)
    return true
  },
}
export default model
