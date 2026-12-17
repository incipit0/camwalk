import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { cream, houses, iron, rearWindows, red, rowRoof, slate } from '../regional/millNorth'

// The appraisal identifies eight plots between Willis and the surgery.
// Two flats at 19A/B share a plot. A red glazed door, deep-blue door and
// contrasting bay mouldings at 15 and 17 appear on printed page 42.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=46
const wall = 'stock:#b9b9b3',
  sandstone = 'portland:#d9b778'
const model: BuildingDetail = {
  id: 'w134912769',
  name: '11–23 Mill Road',
  aliases: [
    '11 Mill Road',
    '13 Mill Road',
    '15 Mill Road',
    '17 Mill Road',
    '19 Mill Road',
    '19A Mill Road',
    '19B Mill Road',
    '21 Mill Road',
    '23 Mill Road',
    'Laurel Villa',
  ],
  view: [1091, 278.91, 1095.69, 270.54, 4.21],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.31,
  extra(k, b, h) {
    rowRoof(k, b, h, wall, 2.846, [0.479, 12.56, 25.09, 37.63, 49.628], 4)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1079.9, 260.3)) {
      // A lighter patch of stock and red courses starts alongside No. 17.
      k.box(w / 8, h / 2, 0.008, w / 4, h, 0.018, 'stock:#ecce95')
      for (const y of [2.971, 5.879]) k.box(w / 8, y, 0.025, w / 4, 0.126, 0.028, red)
      houses(
        k,
        w,
        h,
        wall,
        [
          { number: '11', doorSide: 1, paint: '#57403b', trim: cream, hedge: 0 },
          { number: '13', doorSide: -1, paint: '#364747', trim: 'portland:#e4d5ac', hedge: 0.35, glazed: true },
          { number: '15', doorSide: 1, paint: '#913036', trim: 'portland:#f6f0e4', hedge: 0.787, glazed: true },
          { number: '17', doorSide: -1, paint: '#152f60', trim: sandstone, hedge: 1.544 },
          { number: '19', doorSide: 1, paint: '#403938', trim: cream, hedge: 0.422 },
          { number: '19A/B', doorSide: -1, paint: '#3c554b', trim: sandstone, hedge: 0.227, glazed: true },
          { number: '21', doorSide: 1, paint: '#704134', trim: 'portland:#ede7d5', hedge: 0.65 },
          { number: '23', doorSide: -1, paint: '#383b42', trim: cream, hedge: 0.428, glazed: true },
        ],
        false
      )
      k.box(-w / 8 + 2.424, 0.792, 0.116, 0.494, 0.671, 0.169, '#d6d2c3')
    } else if (near(a, 1084.4, 253.4)) {
      // A blind gable in the 2023 photograph from the Waverley House page.
      k.box(w / 2 - 0.134, h / 2, 0.012, 0.276, h, 0.071, red)
      k.sign(w / 2 - 1.494, 3.442, 0.069, 1.184, 0.193, 'WILLIS ROAD', '#eee4d0', '#332f2c')
      k.cyl(w / 2 - 0.367, h / 2, 0.102, 0.059, 0.059, h, iron, 8)
    } else if (near(a, 1126.5, 280.6)) rearWindows(k, w, 8)
    // No lights or door against the shared west wall of Palm Villa.
    return true
  },
}
export default model
