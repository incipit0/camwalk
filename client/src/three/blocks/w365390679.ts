import type { Vec2 } from '../../geo'
import { hallDoor, volume, white, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Low link between Fen House and the cricket pavilion of the Leys School.
// Cambridge 2000 P8292237 (29 August 2000) shows its dark brick, wide windows and
// creeper from the playing field. The 1 m survey gives a flat roof near 5.4 m with
// a lower corner. The other sides are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8292237.html
const skin: Skin = { wall: 'stock:#a8988f', dress: '#c9c3b2', bars: white }
const wide = (n: number): Light => ({ y: 1, h: 2.4, w: 1.7, at: n, lights: 2, rails: [0.3], plain: true })

export default {
  id: 'w365390679',
  name: 'Pavilion rooms, The Leys School',
  partOf: 'w138144307',
  view: [139, 887.5, 139.7, 877.5, 3],
  wall: skin.wall,
  eaves: 5.2,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[0], 135, 872.9)) return false
    const nw: Vec2 = [135.2, 869.5]
    volume(
      k,
      site,
      [p[1], p[2], p[3], nw],
      5.2,
      [
        { rows: [wide(4)] },
        { rows: [wide(2)] },
        { rows: [{ ...wide(3), at: [2, 8] }], paint: (w) => hallDoor(k, w / 2, 0.1, 1.6, 2.2, white) },
        2.6,
      ],
      skin
    )
    volume(k, site, [p[5], p[0], nw, p[4]], 3, [{}, null, {}, { rows: [{ ...wide(1), h: 1.4 }] }], skin)
    return true
  },
} satisfies BuildingDetail
