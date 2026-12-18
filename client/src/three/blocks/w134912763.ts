import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { iron, slate } from '../regional/millNorth'
import { guestPair, guestRoof, quoins, rearWing } from '../regional/millGuestVillas'

// The second pair retain their leaf capitals, slightly arched window
// heads and corbelled sills. Compare both obliques in April 2026.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=KSRiDCDXsVSSsxljsgWJNQ&heading=34&pitch=9
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=0&pitch=12
// June 2011 https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=47
const wall = 'stock:#bcaf94'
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
    guestRoof(k, b, h, wall)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1150.4, 305)) guestPair(k, w, h, 31, wall)
    else if (near(a, 1167.6, 297.2) || near(a, 1163.2, 303.8) || near(a, 1161.5, 293.1)) rearWing(k, w, h, 2)
    else if (near(a, 1160.3, 311.6) || near(a, 1155, 298.3)) {
      const side = near(a, 1160.3, 311.6) ? -1 : 1
      quoins(k, (side * w) / 2, h, -side)
      k.cyl(-side * (w / 2 - 0.157), h / 2, 0.081, 0.051, 0.051, h, iron, 8)
    }
    return true
  },
}
export default model
