import type { BuildingDetail } from './types'
import { near } from './regionalDetails'
import { iron, slate } from '../regional/millNorth'
import { guestGable, guestPair, guestRoof, quoins, rearWing } from '../regional/millGuestVillas'

// The Guest Road elevation has a dark sash on BOTH floors, with a red
// gauged head. The two-storey outrigger is set in from that gable.
// April 2026 https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=124&pitch=14
// 2 November 2016 https://democracy.cambridge.gov.uk/documents/s36409/160822FUL%20-%20Report.pdf#page=2
// April 2026 https://www.google.com/maps/@?api=1&map_action=pano&pano=jY_jTicAreYnreX5ixbnpA&heading=34&pitch=6
const wall = 'stock:#c4b89d'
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
    guestRoof(k, b, h, wall)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1138.3, 297.7)) guestPair(k, w, h, 27, wall)
    else if (near(a, 1143, 290.8)) {
      guestGable(k, w, h)
      k.sign(w / 2 - 1.011, 3.19, 0.053, 1.053, 0.183, 'GUEST ROAD', '#f5eeda', '#302c26')
    } else if (near(a, 1147.9, 304.2)) {
      quoins(k, -w / 2, h, 1)
      const x = w * 0.106
      k.cyl(x, h * 0.399, 0.092, 0.054, 0.054, h * 0.811, iron, 8)
      for (const y of [1.438, 3.205, 4.712]) k.box(x, y, 0.072, 0.141, 0.061, 0.177, iron)
      k.rod(x, 3.605, 0.097, x - 0.522, 3.924, 0.043, 0.037, iron, 8)
    } else if (near(a, 1157.8, 286.1)) rearWing(k, w, h, 2)
    else if (near(a, 1151.3, 295.7)) rearWing(k, w, h, 3)
    else if (near(a, 1151.4, 281.8)) rearWing(k, w, h, 3, true)
    return true
  },
}
export default model
