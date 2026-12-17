import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { cream, rearWindows, slate } from '../regional/millNorth'
import { frontRoof, villas } from '../regional/millMackenzie'

const wall = 'stock:#cab18e'
const model: BuildingDetail = {
  id: 'w134912763',
  name: '31–33 Mill Road',
  aliases: ['31 Mill Road', '33 Mill Road', 'Dorset House'],
  view: [1146.24, 315.58, 1153.22, 306.88, 4.16],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.45,
  extra(k, b, h) {
    frontRoof(k, b, h, wall, [0.53, 5.94, 11.34])
  },
  facade(k, { a, w, h }) {
    if (near(a, 1150.4, 305))
      villas(k, w, h, [
        [31, 1, '#283944', 'portland:#e4d2ae'],
        [33, -1, '#513431', cream],
      ])
    else if (near(a, 1167.6, 297.2) || near(a, 1163.2, 303.8) || near(a, 1161.5, 293.1)) rearWindows(k, w, 2)
    return true
  },
}
export default model
