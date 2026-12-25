import type { Vec2 } from '../../geo'
import {
  court,
  deck,
  dormer,
  eaves,
  fawcettWest,
  grey,
  level,
  mansard,
  mapped,
  run,
  stack,
} from '../regional/newnhamFawcett'
import { course, wall } from '../regional/newnhamGarrod'
import type { BuildingDetail } from './types'

// West end of the Fawcett Building, 1938. The rest of its court front is
// drawn by the Garrod Building, from the same helper. The street side was
// rebuilt by 2018 and only its dormers show above the entrance block.
// Its lower wall is an estimate. See tools/buildings/sites/w121541626.json.
const model: BuildingDetail = {
  id: 'w121541626',
  name: 'Fawcett Building',
  partOf: 'w628604790',
  view: [-606.4, 461.6, -613.6, 432.9, 5.2],
  eaves,
  roofRise: deck - eaves,
  mass(k, site) {
    const { west, join } = court
    const north: [Vec2, Vec2] = [
      [-606.9, 426.5],
      [-620.8, 425.3],
    ]
    fawcettWest(k, site)
    wall(k, site, mapped, ...north, eaves, ({ w, base }) => {
      course(k, -w / 2 + 0.004, w / 2 - 0.004, base, eaves, grey)
      mansard(k, -w / 2, w / 2, 0)
      for (const x of [-4.4, 0, 4.4]) dormer(k, x, false)
    })
    // Sidgwick Hall adjoins the west end. Close the brickwork up to the roof.
    wall(k, site, mapped, north[1], west, eaves, ({ w, base }) => {
      course(k, -w / 2 + 0.004, w / 2 - 0.004, base, eaves, grey)
      const l = -w / 2,
        r = w / 2
      k.tri([l, eaves, 0], [r, eaves, 0], [r - run, deck, 0], grey)
      k.tri([l, eaves, 0], [r - run, deck, 0], [l + run, deck, 0], grey)
    })
    level(
      k,
      [
        [-620.8, 425.3 + run],
        [-606.98, 426.5 + run],
        [join[0] - 0.08, join[1] - run],
        [west[0], west[1] - run],
      ],
      deck
    )
    const axis = Math.atan2(-0.9, 13.5)
    stack(k, [-619.9, 428.7], axis)
    stack(k, [-613.1, 429.2], axis)
    return true
  },
}
export default model
