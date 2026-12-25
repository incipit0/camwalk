import {
  brick,
  clerestory,
  downpipe,
  dress,
  glazedDoor,
  hood,
  opening,
  slate,
} from '../regional/buckinghamCourt'
import { iron, wall } from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// The single-storey guest rooms opposite the Buckingham Room. A 2010 view
// across the lawn shows the blank south-east end below its hipped roof.
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Buckingham_Court.jpg
export const eaves = 3.55,
  ridge = 4.95

const model: BuildingDetail = {
  id: 'w137983100',
  name: 'Buckingham Court guest rooms',
  partOf: 'w137992302',
  view: [-205, -681, -219.4, -687.2, 2.4],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    wall(k, site, p[0], p[1], eaves, brick, [], (_, w, base, grade) => dress(k, w, base, grade, 2.9, [2.2, 6]))
    wall(
      k,
      site,
      p[1],
      p[2],
      eaves,
      brick,
      [2.6, 7.9, 13.2, 18.5].map((x) => opening(x, 1.9, 2.55, eaves - 0.3, 0.14)),
      (holes, w, base, grade) => {
        for (const o of holes) clerestory(k, o, 3)
        dress(k, w, base, grade, 2.44, [5.2, 15.8])
        for (const u of [0.4, 10.55]) downpipe(k, u - w / 2, eaves, base, iron, 0.08)
      }
    )
    wall(
      k,
      site,
      p[2],
      p[3],
      eaves,
      brick,
      [opening(4.1, 1.9, 2.3, eaves - 0.3, 0.14)],
      ([o], w, base, grade) => {
        clerestory(k, o, 3)
        dress(k, w, base, grade, 2.2, [])
      }
    )
    // Four rooms open in handed pairs on to the court.
    wall(
      k,
      site,
      p[3],
      p[0],
      eaves,
      brick,
      [4.3, 6.2, 14.9, 16.8]
        .map((x) => opening(x, 1.02, 0.05, 2.4, 0.5))
        .concat([1.9, 8.6, 12.5, 19.2].map((x) => opening(x, 2, 0.95, 2.4, 0.16))),
      (holes, w, base, grade) => {
        for (const o of holes) {
          if (o.sill < 0.5) glazedDoor(k, o, base, grade)
          else clerestory(k, o, 3)
        }
        dress(k, w, base, grade, 2.52, [])
        for (const u of [0.4, 10.55]) downpipe(k, u - w / 2, eaves, base, iron, 0.08)
      }
    )
    hood(k, [p[1], p[2], p[3], p[0]], eaves, ridge)
    return true
  },
}
export default model
