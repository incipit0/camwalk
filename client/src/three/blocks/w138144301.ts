import type { Vec2 } from '../../geo'
import { bays, hallDoor, slate, volume, white, wing, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// School House of the Leys School. The school says that the house moved to its
// present building in 1989. The 1 m survey gives two parallel roofs with ridges
// near 12.7 m and a lower part on the west. No close photograph was found, so the
// brick, windows and doors are estimates in the manner of the 1980s.
// https://www.theleys.net/about-us/explore-the-leys
const skin: Skin = {
  wall: 'brick:#b39384',
  dress: 'stone:#d9c4a4',
  bars: white,
  bands: [
    [3.45, 0.12],
    [6.55, 0.12],
  ],
}
const rows = (at: number | number[]): Light[] =>
  [1, 4.1, 7.2].map((y) => ({ y, h: 1.4, w: 1.35, at, lights: 2, plain: true }))

export default {
  id: 'w138144301',
  name: 'School House, The Leys School',
  partOf: 'w138144307',
  view: [185.9, 815.8, 176.2, 805.5, 5],
  wall: skin.wall,
  eaves: 10.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[2], 176, 812.8)) return false
    const w: Vec2 = [155.2, 804.8],
      e: Vec2 = [176.15, 805.5],
      nw: Vec2 = [155.5, 797.6],
      roof = { finish: slate, cope: skin.dress, over: 0.2 },
      // The door takes the place of the middle window.
      beside = bays(0.5, Math.hypot(p[3][0] - nw[0], p[3][1] - nw[1]) - 0.5, 7).filter((_, i) => i !== 3)
    wing(k, site, {
      at: [p[1], p[2], e, w],
      eaves: 10.4,
      ridge: 12.8,
      skin,
      sides: [{ rows: rows(7) }, { rows: rows(2) }, null, 8],
      roof,
    })
    wing(k, site, {
      at: [w, e, p[3], nw],
      eaves: 10.4,
      ridge: 12.7,
      skin,
      sides: [
        null,
        { rows: rows(2) },
        {
          rows: [{ ...rows(7)[0], at: beside }, ...rows(7).slice(1)],
          paint: (s) => hallDoor(k, s / 2, 0.1, 1.9, 2.2, white, skin.dress),
        },
        8,
      ],
      roof,
    })
    volume(
      k,
      site,
      [p[5], p[0], nw, p[4]],
      9.9,
      [{ rows: rows(3) }, null, { rows: rows(3) }, { rows: rows(4) }],
      skin
    )
    return true
  },
} satisfies BuildingDetail
