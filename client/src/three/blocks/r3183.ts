import { residence } from '../regional/churchillCollegeCourts'
import { brick, felt } from '../regional/churchillCollegeParts'
import type { BuildingDetail } from './types'

// East Court, Churchill College, by Richard Sheppard, Robson and Partners, 1959 to 1968.
// Brick panels on concrete lips, copper hoods, timber lights and the stair tower on
// Storey's Way: "Churchill College from Madingley Road", 16 October 2021, Wikimedia
// Commons, and Geograph 5631397, 19 December 2017.
// Open walk below the ranges: Geograph 5273955 of North Court, 2 February 2017.
// Heights, stair heads and the low link: Environment Agency 1 m lidar, December 2019.
// Estimated: which study has which window, the ways into the small court and all inner walls.
const model: BuildingDetail = {
  id: 'r3183',
  name: 'East Court, Churchill College',
  view: [-938, -868, -957, -886, 4],
  wall: brick,
  roof: felt,
  eaves: 9.1,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    residence(k, site, {
      grid: { at: [-1004.7, -865.3], yaw: -0.3792 },
      seed: 1,
      ranges: [
        [[0, -6.9, 36.5, 0], 9.05],
        [[0, -29.5, 7, -6.9], 9.05],
        [[29.9, -29.5, 36.5, -6.9], 9.05],
        [[0, -36.8, 36.5, -29.5], 9.05],
        [[28.85, -52.3, 36.5, -36.8], 9.05],
        [[6.5, -52.3, 13.15, -36.8], 6],
        [[6.5, -59.9, 42.5, -52.3], 9.05],
        [[6.5, -82, 13.15, -59.9], 9.05],
        [[35.25, -82, 42.5, -59.9], 9.05],
        [[6.5, -88.9, 42.5, -82], 9.05],
      ],
      towers: [
        [-0.35, -21.9, 2.3, -18.8],
        [34.2, -17.9, 36.95, -14.8],
        [34.9, -69.8, 37.6, -66.8],
        [25.3, -7.25, 28.3, -4.6],
      ],
      heads: [
        [35, -87.6, 37.6, -85],
        [31.7, -56.6, 34.3, -54],
        [29, -34.6, 31.6, -32],
        [10.7, -57.6, 13.1, -55],
        [3.5, -4.6, 6.1, -2],
      ],
      ways: [
        [[6.5, -50.8, 13.15, -45.2], 'u'],
        [[6.5, -44, 13.15, -38.6], 'u'],
        [[19, -59.9, 22, -52.3], 'v'],
        [[19, -36.8, 22, -29.5], 'v'],
      ],
    })
    return true
  },
}
export default model
