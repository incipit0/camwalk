import type { Vec2 } from '../../geo'
import {
  brick,
  dark,
  foot,
  glass,
  groundAt,
  along,
  leadRoof,
  pavilion,
  stairDoor,
  stone,
} from '../regional/burrellsParts'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Staircases P and Q at Burrell's Field, by MacCormac Jamieson Prichard, 1995. Two squares meet
// at a third one behind them. The sources are in burrellsParts.ts. The photograph of
// 10 November 2011 shows P from the crossing. Estimated: Q, the back and the shared entrance.
const front: [Vec2, Vec2] = [
  [-663.2, -327.4],
  [-658.5, -331.4],
]
const model: BuildingDetail = {
  id: 'w780388997',
  name: 'Burrell’s Field, staircases P and Q',
  partOf: 'w133762415',
  view: [-680.2, -319.2, -673.3, -325, 5],
  eaves: 11,
  roofRise: 0,
  mass(k, site) {
    const both = { yaw: 0.694, base: 2.9, floors: 3, tower: 13.3 }
    pavilion(k, site, { ...both, at: [-667.7, -325.6], sides: ['bay', 'stair', 'bay', 'bay'], out: -1.2 })
    pavilion(k, site, { ...both, at: [-655.85, -335.5], sides: ['bay', 'bay', 'bay', 'stair'], out: -1.2 })
    pavilion(k, site, { ...both, at: [-663.6, -332.6], sides: ['plain', 'plain', 'bay', 'plain'], base: 1.55 })
    // Glazed landing between the two entrances
    along(k, ...front, (w) => {
      const low = foot(k, site)
      quad(k, 0, w, low, 9.6, 0.02, brick)
      quad(k, w / 2 - 1, w / 2 + 1, 3.2, 9, 0.05, glass)
      for (const x of [-1, 0, 1]) k.box(w / 2 + x, 6.1, 0.07, 0.09, 5.8, 0.06, dark)
      for (const y of [3.2, 5.6, 8.2, 9]) k.box(w / 2, y, 0.08, 2.1, 0.12, 0.08, dark)
      k.box(w / 2, 9.4, 0.04, w, 0.4, 0.08, stone)
      const sill = groundAt(k, site, [-660, -328.6]) + 0.08
      for (const x of [w / 2 - 1.5, w / 2 + 1.5]) stairDoor(k, x, sill, 1.2)
    })
    leadRoof(
      k,
      [
        [-664, -326.8],
        [-658.6, -331.6],
        [-660.4, -333.6],
        [-665.8, -329],
      ],
      9.6
    )
    return true
  },
}
export default model
