import type { Vec2 } from '../../geo'
import { hallDoor, lean, slate, volume, white, zinc, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Low workshops and stores south of West House at the Leys School. The outline is
// mapped. The 1 m survey gives a long roof with a ridge near 6.9 m and low eaves
// on the east, a flat link near 5.9 m and a lower flat part. No photograph was
// found, so the use, brick, windows and doors are estimates.
// https://www.theleys.net/about-us/explore-the-leys
const skin: Skin = { wall: 'brick:#b39384', dress: zinc, bars: white }
const wide = (y: number, n: number): Light => ({ y, h: 1.2, w: 1.8, at: n, lights: 3, plain: true })

export default {
  id: 'w138144306',
  name: 'Workshops, The Leys School',
  partOf: 'w138144307',
  view: [68.4, 1021.9, 59.5, 1017.5, 3],
  wall: skin.wall,
  eaves: 4.7,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12 || !near(p[0], 55.5, 1025.3)) return false
    const m0: Vec2 = [58.3, 996.3],
      m1: Vec2 = [46.4, 1021],
      e: Vec2 = [67.4, 1000.6]
    lean(
      k,
      site,
      [p[10], p[11], m1, m0],
      [4.6, 6.8],
      [{ rows: [wide(1.4, 8)] }, { rows: [wide(1.4, 1)] }, null, { rows: [wide(1.4, 1)] }],
      skin,
      slate
    )
    lean(
      k,
      site,
      [p[0], e, m0, m1],
      [2.6, 6.8],
      [
        { rows: [{ ...wide(1, 8), h: 0.95 }] },
        { rows: [{ ...wide(1, 2), h: 0.95 }] },
        null,
        { paint: (w) => hallDoor(k, w - 2.6, 0.08, 2.4, 2.3, '#3c5563') },
      ],
      skin,
      slate
    )
    const cut: Vec2 = [75.4, 1012.1],
      far: Vec2 = [82.8, 998.5]
    volume(
      k,
      site,
      [p[1], p[2], p[3], cut, far, p[6], p[7], p[8], p[9], e],
      5.7,
      [
        { rows: [wide(1.2, 3), wide(3.7, 3)] },
        {},
        {},
        { from: 3 },
        {},
        {},
        {},
        { rows: [wide(1.2, 3), wide(3.7, 3)] },
        {},
        null,
      ],
      skin
    )
    volume(
      k,
      site,
      [cut, p[4], p[5], far],
      3,
      [
        { rows: [wide(1.2, 1)] },
        { rows: [wide(1.2, 4)], paint: (w) => hallDoor(k, w / 2, 0.08, 1.7, 2.2, '#3c5563') },
        { rows: [wide(1.2, 1)] },
        null,
      ],
      skin
    )
    return true
  },
} satisfies BuildingDetail
