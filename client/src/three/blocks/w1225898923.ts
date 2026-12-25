import { archDoor, slate, white, wing, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Medical Centre of the Leys School. The outline is mapped and the 1 m survey
// gives a gabled roof with eaves near 7.4 m and a ridge near 10.8 m. No close
// photograph was found, so the brick, the casements and the door are estimates.
// https://www.theleys.net/about-us/explore-the-leys
const skin: Skin = { wall: 'brick:#b39384', dress: 'stone:#d9c4a4', bars: white }
const rows = (n: number): Light[] =>
  [1, 4.2].map((y) => ({ y, h: 1.35, w: 1.4, at: n, lights: 2, plain: true }))

export default {
  id: 'w1225898923',
  name: 'Medical Centre, The Leys School',
  partOf: 'w138144307',
  view: [157, 795.8, 146.8, 801.3, 4],
  wall: skin.wall,
  eaves: 7.3,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[0], 146.3, 810.8)) return false
    wing(k, site, {
      at: [p[3], p[0], p[1], p[2]],
      eaves: 7.3,
      ridge: 10.8,
      along: 1,
      skin,
      sides: [
        { rows: rows(2) },
        { rows: rows(5) },
        { rows: rows(2), paint: (w) => archDoor(k, w / 2, 0.08, 1.1, 2.2, '#2f4a55') },
        { rows: rows(5) },
      ],
      roof: { finish: slate, cope: false, over: 0.35 },
    })
    return true
  },
} satisfies BuildingDetail
