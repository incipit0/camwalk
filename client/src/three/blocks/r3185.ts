import { residence } from '../regional/churchillCollegeCourts'
import { brick, felt } from '../regional/churchillCollegeParts'
import type { BuildingDetail } from './types'

// North Court, Churchill College, by Richard Sheppard, Robson and Partners, 1959 to 1968.
// Small paved court, open walk, brick panels, copper hoods and timber lights:
// Geograph 5273955, 2 February 2017. South front and its towers: "3 Linked Residential
// Courts Due West Of Central Buildings", undated, Wikimedia Commons.
// Heights, stair heads and the low link: Environment Agency 1 m lidar, December 2019.
// Estimated: which study has which window, the ways between the courts and the north side.
const model: BuildingDetail = {
  id: 'r3185',
  name: 'North Court, Churchill College',
  view: [-1051, -1010, -1052, -1026.5, 4],
  wall: brick,
  roof: felt,
  eaves: 8.85,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    residence(k, site, {
      grid: { at: [-1074.9, -1028.8], yaw: -0.3748 },
      seed: 2,
      ranges: [
        [[-36.3, -36.4, 16.3, -29.6], 8.85],
        [[-36.3, -29.6, -29.7, -6.95], 8.85],
        [[-6.95, -29.6, -0.2, -6.95], 8.85],
        [[-36.3, -6.95, 0, 0], 8.85],
        [[0, -12.8, 16.3, -6.15], 5.95],
        [[16.3, -42.35, 52.5, -35.55], 8.85],
        [[16.3, -35.55, 23.15, -12.95], 8.85],
        [[45.75, -35.55, 52.5, -12.95], 8.85],
        [[16.3, -12.95, 52.5, -6.15], 8.85],
      ],
      towers: [
        [-22.5, -36.75, -19.5, -34.2],
        [-32, -29, -29.35, -26],
        [30.3, -37.9, 33.3, -35.2],
        [50.2, -17.8, 52.85, -14.8],
        [35.3, -8.4, 38.3, -5.8],
        [-18.2, -2.3, -15.2, 0.35],
      ],
      heads: [
        [-5.6, -34.4, -1.8, -30.4],
        [16.6, -34.8, 19.2, -31.8],
        [47.7, -38.7, 50.3, -36],
        [18.5, -13.7, 21.1, -11],
        [-34.5, -7.6, -31.9, -5],
      ],
      ways: [
        [[1.2, -12.8, 6.8, -6.15], 'v'],
        [[8, -12.8, 14.8, -6.15], 'v'],
        [[-6.95, -26.5, -0.2, -23.5], 'u'],
        [[16.3, -23.5, 23.15, -20.5], 'u'],
      ],
    })
    return true
  },
}
export default model
