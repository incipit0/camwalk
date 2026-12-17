import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { cream, houses, iron, rearWindows, red, rowRoof, sash, slate } from '../regional/millNorth'

// The archive pairs a Cambridgeshire Collection view of the row with a
// Dec 2023 upload. The tall stair light faces Petersfield, not Mill Road.
// https://capturingcambridge.org/mill-road-area/mill-road/3-mill-road/
const wall = 'stock:#c5b59e',
  warm = 'portland:#ddc79f'
const model: BuildingDetail = {
  id: 'w134557069',
  name: '3–9 Mill Road',
  aliases: [
    '3 Mill Road',
    '5 Mill Road',
    '7 Mill Road',
    '9 Mill Road',
    'Plemont House',
    'Waverley House',
    'Mill House, Mill Road',
  ],
  view: [1056, 254.86, 1059.5, 244.25, 4.32],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.31,
  extra(k, b, h) {
    rowRoof(k, b, h, wall, 2.91, [0.47, 13.68, 26.84], 6)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1048, 236.9)) {
      houses(
        k,
        w,
        h,
        wall,
        [
          { number: '3', doorSide: -1, paint: '#354648', trim: cream, hedge: 0.81, glazed: true },
          { number: '5', doorSide: 1, paint: '#773f32', trim: warm, hedge: 0.4 },
          { number: '7', doorSide: -1, paint: '#344959', trim: cream, hedge: 0.88 },
          { number: '9', doorSide: 1, paint: '#3a3029', trim: warm, hedge: 0.26, glazed: true },
        ],
        true
      )
      // The outer privet at No. 3 rounds the low iron fence.
      for (let i = 0; i < 10; i++) k.box(0.092 - w / 2, 0.917, 0.092 + i * 0.128, 0.033, 0.452, 0.035, iron)
      k.box(0.092 - w / 2, 1.128, 0.662, 0.047, 0.045, 1.268, iron)
    } else if (near(a, 1052.7, 229.6)) {
      sash(k, 0.49, h + 0.984, 0.847, 1.592)
      k.box(0.49, h + 0.986, 0.111, 0.042, 1.565, 0.047, cream)
      k.box(w / 2 - 0.14, h / 2, 0.019, 0.292, h, 0.087, red)
    } else if (near(a, 1071, 251.6)) {
      // The Willis side is visible behind the 2012 committee's site photos.
      k.cyl(0.47 - w / 2, h / 2, 0.095, 0.067, 0.067, h, iron, 8)
      for (const y of [1.833, 4.734]) sash(k, w / 2 - 1.955, y, 0.786, 1.65, red)
    } else rearWindows(k, w, 4)
    return true
  },
}
export default model
