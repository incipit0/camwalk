import { buckinghamAlley } from '../regional/magdaleneVillageGround'
import {
  balcony,
  brick,
  clerestory,
  cornerBalcony,
  downpipe,
  dress,
  glazedDoor,
  hood,
  opening,
  slate,
} from '../regional/buckinghamCourt'
import { iron, wall } from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// The Buckingham Room and staircase F on the south-west side of the
// court. Height comes from the 2019 surface. The open corner and shaded
// balconies follow photographs of the neighbouring ranges.
// https://cambridge2000.com/cambridge2000/html/0008/P8092011.html
export const eaves = 5.9,
  ridge = 7.5

const model: BuildingDetail = {
  id: 'w137992302',
  name: 'Buckingham Court',
  aliases: ['Buckingham Court, Magdalene College', 'Buckingham Room'],
  view: [-216.5, -680, -225.4, -683.6, 3.4],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    const sill = 3.75,
      floor = sill - 0.95
    // The corner opens on both walls. Its lining is drawn from the court.
    wall(
      k,
      site,
      p[0],
      p[1],
      eaves,
      brick,
      [opening(7.64 - 0.7, 1.4, sill, eaves, 0.005), opening(1.6, 1.8, 0.05, 2.35, 0.7)],
      ([o, entry], w, base, grade) => {
        k.box(o.x, sill - 0.6, 0.015, o.w, 0.08, 0.03, '#8e959b')
        glazedDoor(k, entry, base, grade)
        dress(k, w, base, grade, 2.9, [4.2])
      }
    )
    const bays = [3.7, 5.7, 11.2, 13.2, 15.2]
    wall(
      k,
      site,
      p[1],
      p[2],
      eaves,
      brick,
      [
        opening(1.15, 2.3, sill, eaves, 0.005),
        ...bays.map((x) => opening(x, 1.45, sill, eaves - 0.35, 0.85)),
        opening(8.4, 1.5, 0.05, 2.4, 0.9),
        opening(8.4, 1.1, 3.4, eaves - 0.35, 0.12),
      ],
      (holes, w, base, grade) => {
        cornerBalcony(k, w, 2.3, 1.4, sill, eaves)
        for (const o of holes.slice(1, 6)) balcony(k, o, floor)
        glazedDoor(k, holes[6], base, grade)
        clerestory(k, holes[7], 1)
        dress(k, w, base, grade, 2.9, [1.2, 4.7, 11.2, 14.2])
        for (const u of [2.65, 9.8]) downpipe(k, u - w / 2, eaves, base, iron, 0.08)
      }
    )
    wall(
      k,
      site,
      p[2],
      p[3],
      eaves,
      brick,
      [opening(5.4, 2.4, 4.7, eaves - 0.3, 0.14), opening(1.9, 1, 0.05, 2.35, 0.4)],
      ([light, door], w, base, grade) => {
        clerestory(k, light, 3)
        glazedDoor(k, door, base, grade)
        dress(k, w, base, grade, 2.9, [4.6])
      }
    )
    wall(
      k,
      site,
      p[3],
      p[0],
      eaves,
      brick,
      [1.6, 4.4, 8.8, 11.6, 16].flatMap((x, i) =>
        i === 2
          ? [opening(x, 2.9, 1.1, 2.55, 0.14), opening(x, 2.9, 4.65, eaves - 0.3, 0.14)]
          : [opening(x, 1.7, sill, eaves - 0.35, 0.85)]
      ),
      (holes, w, base, grade) => {
        for (const o of holes) {
          if (o.depth > 0.5) balcony(k, o, floor)
          else clerestory(k, o, 4)
        }
        dress(k, w, base, grade, 2.9, [1.6, 4.4, 14, 16])
        for (const u of [6.1, 13.8]) downpipe(k, u - w / 2, eaves, base, iron, 0.08)
      }
    )
    hood(k, [p[1], p[2], p[3], p[0]], eaves, ridge)
    if (k.scope !== 'building') buckinghamAlley(k)
    return true
  },
}
export default model
