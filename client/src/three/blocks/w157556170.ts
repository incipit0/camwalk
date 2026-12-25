import { onSide, rect } from '../regional/judgeParts'
import { archDoor, chimney, wing } from '../regional/leysParts'
import { stone, white } from '../regional/leysPeterhouse'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Low range between Gisborne Court, Fen Court and Old Court. The outline is
// mapped and the 1 m survey gives eaves near 4.4 m and a ridge near 7 m. No
// photograph was found, so its brick, windows and door follow Gisborne Court.
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
export default {
  id: 'w157556170',
  name: 'Low range by Fen Court, Peterhouse',
  partOf: 'w157556168',
  view: [9.3, 352.1, 8.5, 350.4, 2],
  wall: white,
  eaves: 4.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[0], 2.2, 353.2)) return false
    wing(k, site, {
      at: [p[0], p[1], p[2], p[3]],
      eaves: 4.4,
      ridge: 7,
      skin: { wall: white, dress: stone, bars: stone },
      sides: [
        {
          rows: [{ y: 1.1, h: 1.5, w: 1.3, at: [2.2, 4.8, 10.6], lights: 2 }],
          paint: () => archDoor(k, 7.8, 0.1, 1.05, 2.2, '#2b2d2b', stone),
        },
        { rows: [{ y: 1.1, h: 1.5, w: 1.3, at: 2, lights: 2 }] },
        { rows: [{ y: 1.1, h: 1.5, w: 1.3, at: 4, lights: 2 }] },
        { paint: (w) => rect(k, w / 2 - 0.5, w / 2 + 0.5, 4.3, 5.4, 0.02, 'glass:#3c4752') },
      ],
      roof: { finish: 'slate:#8d959d', cope: stone },
    })
    onSide(k, p[0], p[1], () => chimney(k, 3.4, -3.6, [6, 8.6], white, 3))
    return true
  },
} satisfies BuildingDetail
