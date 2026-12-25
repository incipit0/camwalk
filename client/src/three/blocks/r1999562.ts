import { residence } from '../regional/churchillCollegeCourts'
import { brick, felt } from '../regional/churchillCollegeParts'
import type { BuildingDetail } from './types'

// South Court, Churchill College, by Richard Sheppard, Robson and Partners, 1959 to 1968.
// South front in the distance: Geograph 3109000, 26 August 2012. West end and the link
// to West Court: "4 Linked Residential Courts Due South West Of Central Buildings",
// undated, Wikimedia Commons.
// Heights, stair heads and the low links: Environment Agency 1 m lidar, December 2019.
// Estimated: which study has which window, the ways between the courts and the inner walls.
const model: BuildingDetail = {
  id: 'r1999562',
  name: 'South Court, Churchill College',
  view: [-1060, -853, -1055, -871, 4],
  wall: brick,
  roof: felt,
  eaves: 8.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    residence(k, site, {
      grid: { at: [-1116.7, -890.3], yaw: -0.3845 },
      seed: 3,
      ranges: [
        [[0, -36.7, 37.05, -29.5], 8.85],
        [[0, -29.5, 7.1, -6.8], 8.85],
        [[29.95, -29.5, 37.05, -6.8], 8.85],
        [[0, -6.8, 37.05, 0], 8.85],
        [[37.05, -13.5, 90.15, -6.5], 8.85],
        [[37.05, -36.7, 53.5, -29.7], 6],
        [[0, -53.45, 6.5, -36.7], 6],
        [[53.5, -36.1, 60.3, -13.5], 8.85],
        [[53.5, -42.85, 90.15, -36.1], 8.85],
        [[83.25, -36.1, 90.15, -13.5], 8.85],
      ],
      towers: [
        [73.3, -43.2, 76.3, -40.6],
        [87.8, -34.8, 90.5, -31.8],
        [14.8, -2.3, 17.8, 0.35],
        [-0.35, -11.3, 2.3, -8.3],
      ],
      heads: [
        [2.5, -33.6, 5.1, -31],
        [31.5, -33.1, 34.1, -30.5],
        [54, -35.2, 57.6, -31.4],
        [84.5, -14.6, 87.1, -12],
        [56, -14.6, 58.6, -12],
      ],
      ways: [
        [[38.6, -36.7, 44.6, -29.7], 'v'],
        [[45.8, -36.7, 52, -29.7], 'v'],
        [[0, -50.5, 6.5, -45], 'u'],
        [[0, -43.8, 6.5, -38.5], 'u'],
        [[29.95, -26.6, 37.05, -23.6], 'u'],
        [[53.5, -25.5, 60.3, -22.5], 'u'],
      ],
    })
    return true
  },
}
export default model
