import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { iron, red, rowRoof, slate } from '../regional/millNorth'
import { willisFront, willisRear } from '../regional/millWillisTerrace'
import { face } from '../regional/millWillisJoinery'
import { paintedLine } from '../regional/millWillisLettering'

// The 2011 appraisal shows the gabled pair at 15–17. Skipper's July
// 2021 survey and the letting photograph at 19A locate three hipped
// bays, then a pale pair at 23 and 25 with single-storey bays.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=8
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=9
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=46
// https://www.rightmove.co.uk/house-prices/details/65b89961-243f-4a6e-b208-79ecc0c60d19
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
const wall = 'stock:#c3beb0'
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
    if (near(a, 1079.9, 260.3)) willisFront(k, w, h, wall)
    else if (near(a, 1084.4, 253.4)) {
      // Blind end facing Willis Road. Alternating red headers run up
      // the corner beside the small enamel street name plate.
      const end = w / 2
      k.box(end - 0.124, h / 2, 0.012, 0.238, h, 0.069, red)
      for (let i = 0; i < 20; i++) k.box(end - 0.292, 0.153 + i * 0.312, 0.011, 0.115, 0.142, 0.052, red)
      k.box(end - 1.494, 3.442, 0.034, 1.582, 0.242, 0.07, iron)
      face(k, end - 1.494, 3.442, 0.075, 1.542, 0.207, '#fff5df')
      paintedLine(k, end - 1.494, 3.442, 0.082, 1.29, 0.119, 'WILLIS ROAD', '#332f2c')
      k.cyl(end - 0.371, h / 2, 0.102, 0.049, 0.049, h, iron, 8)
      for (const y of [1.03, 3.051, 5.224, 6.165]) k.box(end - 0.371, y, 0.101, 0.163, 0.043, 0.136, iron)
    } else if (near(a, 1126.5, 280.6)) willisRear(k, w, h)
    // East wall shared with Palm Villa.
    return true
  },
}
export default model
