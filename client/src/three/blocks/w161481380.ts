import { hole, type Hole } from '../regional/wychfieldParts'
import {
  cowl,
  fill,
  grey,
  openWall,
  pale,
  plane,
  quad,
  seams,
  slab,
  slate,
  white,
  wires,
} from '../regional/clareHallParts'
import { surveyFrame } from '../regional/surveyFrame'
import type { BuildingDetail } from './types'

// Robert Honeycombe Building, West Court, Clare Hall. Nicholas Ray Associates, 1999 to 2000.
//   Garden front, October 2021: https://commons.wikimedia.org/wiki/File:Robert_Honeycombe_Building,_Clare_Hall.jpg
//   East end and West Court, October 2021: https://commons.wikimedia.org/wiki/File:West_Court,_Clare_Hall_2.jpg
//   13 rooms off a double height gallery which is lit from above and at each end:
//   https://www.e-architect.com/cambridge/clare-hall-west-court
// Seen: the south front and its colours, the slates, the metal lantern and the glazed east end.
// Measured in the height survey of December 2019: eaves 5.1, slates to 7.3, lantern 8.5, rooms
// behind it 6.5 and 3.2 m. Estimates: the north and west walls.
const mint = 'matte:#86c6ae',
  steel = 'metal:#989d9f'
const long = 22.4,
  bays = 7,
  bay = long / bays,
  lantern = 6.2

const model: BuildingDetail = {
  id: 'w161481380',
  name: 'Robert Honeycombe Building',
  partOf: 'w161481375',
  view: [-1262, -46, -1268, -64, 3.5],
  wall: white,
  eaves: 5.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    surveyFrame(k, site, 7, (wall) => {
      // Garden front: white brick below, boarded rooms with balconies above, between white piers.
      wall([0, 0], [long, 0], (w, base) => {
        const mid = (i: number) => (i + 0.5) * bay - w / 2
        const low = Array.from({ length: bays - 1 }, (_, i) => hole(mid(i), 1.15, 0.95, 1.2))
        const door = hole(mid(bays - 1), 1.9, 0.12, 2.1)
        openWall(k, w, base, 2.62, [...low, door], white)
        fill(k, low, { lights: 2, sill: steel })
        fill(k, [door], { lights: 2 })
        for (let i = 0; i < bays; i++) {
          k.at(0, 0, -0.42, 0, () => {
            const open = hole(mid(i) - 0.15, 1.75, 2.78, 2.05)
            quad(k, mid(i) - bay / 2, open.l, 2.62, 5.1, 0, mint)
            quad(k, open.r, mid(i) + bay / 2, 2.62, 5.1, 0, mint)
            quad(k, open.l, open.r, open.Y, 5.1, 0, mint)
            fill(k, [open], { lights: 2, deep: 0.02 })
            for (let y = 2.95; y < 4.9; y += 0.32)
              k.box(
                (open.r + mid(i) + bay / 2) / 2,
                y,
                0.004,
                mid(i) + bay / 2 - open.r,
                0.02,
                0.012,
                'matte:#6fae97'
              )
          })
          k.box(mid(i), 2.68, -0.05, bay, 0.12, 0.8, steel)
          wires(k, mid(i) - bay / 2 + 0.2, mid(i) + bay / 2 - 0.2, 2.74, 0.3)
        }
        for (let i = 0; i <= bays; i++) {
          const x = Math.min(w / 2 - 0.2, Math.max(0.2 - w / 2, i * bay - w / 2))
          k.box(x, (5.05 + base) / 2, 0.02, 0.4, 5.05 - base, 0.84, white)
        }
      })
      // Slates over the rooms, with a thin eaves board.
      plane(
        k,
        [
          [-0.25, -0.95, 4.98],
          [long + 0.25, -0.95, 4.98],
          [long + 0.25, lantern, 7.35],
          [-0.25, lantern, 7.35],
        ],
        slate
      )
      slab(k, long / 2, -0.98, 4.84, 5.02, long + 0.5, 0.06, '#e6e8e4')
      plane(
        k,
        [
          [-0.25, -0.95, 4.86],
          [-0.25, 0.4, 4.86],
          [long + 0.25, 0.4, 4.86],
          [long + 0.25, -0.95, 4.86],
        ],
        'zinc:#d6d8d4'
      )
      k.box(long / 2, 4.95, 1.05, long + 0.5, 0.1, 0.12, 'metal:#6d7276')

      // The lantern over the gallery.
      wall(
        [0, lantern],
        [long, lantern],
        (w) => {
          const lights = [-7.2, 0.6, 1.75, 2.9].map((x) => hole(x, 1.05, 7.72, 0.42))
          openWall(k, w, 7.2, 8.42, lights, 'metal:#c6c8c6', [], 0.06)
          fill(k, lights, { lights: 1, deep: 0.05 })
          seams(k, -w / 2, w / 2, 7.3, 8.42, 0, 'metal:#b5b8b6')
        },
        7.2
      )
      plane(
        k,
        [
          [-0.2, 9.1, 8.35],
          [long + 0.2, 9.1, 8.35],
          [long + 0.2, lantern - 0.25, 8.6],
          [-0.2, lantern - 0.25, 8.6],
        ],
        pale
      )
      slab(k, long / 2, lantern - 0.25, 8.4, 8.6, long + 0.4, 0.05, '#dcdedb')
      wall([long, 8.95], [0, 8.95], (w) => quad(k, -w / 2, w / 2, 6.2, 8.38, 0, 'metal:#c6c8c6'), 6.2)

      // East end: slope of the slates over white brick, then the glazed end of the gallery.
      wall([long, 0], [long, lantern], (w, base) => {
        const small = [hole(-1.2, 0.6, 1, 1), hole(-1.2, 0.6, 3.5, 1)]
        openWall(k, w, base, 5, small, white, [[w / 2, 7.3]])
        fill(k, small, { lights: 1 })
      })
      wall([long, lantern], [long, 8.95], (w, base) => {
        quad(k, -w / 2, w / 2, base, 0.1, 0, white)
        const tall: Hole = { l: 0.1 - w / 2, r: w / 2 - 0.1, y: 0.1, Y: 8.4 }
        fill(k, [tall], { lights: 2, bars: [0.27, 0.36, 0.62, 0.86], deep: 0, tint: 'glass:#8ea3a6' })
        for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) k.box(x, 4.2, 0, 0.12, 8.4, 0.12, grey)
      })
      wall([0, 8.95], [0, 0], (w, base) => {
        const small = [hole(-2.8, 1, 2.9, 5.2), hole(1.6, 0.6, 1, 1), hole(1.6, 0.6, 3.5, 1)]
        openWall(k, w, base, 5, [{ ...small[0], y: 0.9, Y: 4.9 }, small[1], small[2]], white, [
          [w / 2 - lantern, 7.3],
          [w / 2 - lantern, 8.4],
          [-w / 2, 8.4],
        ])
        fill(k, [{ ...small[0], y: 0.9, Y: 4.9 }], { lights: 1, bars: [0.33, 0.66] })
        fill(k, small.slice(1), { lights: 1 })
      })

      // Rooms and bathrooms behind the gallery, and the low entrance beside them.
      const back = 14.85
      for (const [l, r, y] of [
        [4.3, 14.6, 6.45],
        [14.6, 23.8, 3.2],
      ]) {
        const from = r > 20 ? 7.9 : 8.9
        plane(
          k,
          [
            [l, back, y - 0.12],
            [r, back, y - 0.12],
            [r, from, y],
            [l, from, y],
          ],
          pale
        )
        slab(k, (l + r) / 2, back + 0.02, y - 0.3, y - 0.06, r - l + 0.1, 0.1, '#dcdedb')
      }
      wall([23.8, back], [14.6, back], (w, base) => {
        const lights = [hole(-1.6, 1.4, 1, 1.15), hole(2.4, 1.4, 1, 1.15)]
        openWall(k, w, base, 3.1, lights, white)
        fill(k, lights, { sill: steel })
      })
      wall([14.6, back], [4.3, back], (w, base) => {
        const lights = [-3.4, 0, 3.4].flatMap((x) => [hole(x, 0.95, 1, 1.15), hole(x, 0.95, 3.7, 1.15)])
        openWall(k, w, base, 6.35, lights, white)
        fill(k, lights, { sill: steel })
      })
      wall([23.8, 7.9], [23.8, back], (w, base) => {
        const door = hole(-1.4, 1.7, 0.1, 2.15)
        openWall(k, w, base, 3.1, [door], white)
        fill(k, [door], { lights: 2, tint: 'glass:#5d7174' })
        k.box(-1.4, 2.5, 0.5, 2.4, 0.08, 1, steel)
      })
      wall([14.6, 8.95], [14.6, back], (w) => quad(k, -w / 2, w / 2, 3, 6.4, 0, white), 3)
      wall([long, 7.9], [23.8, 7.9], (w, base) => quad(k, -w / 2, w / 2, base, 3.1, 0, white))
      wall([4.3, back], [4.3, 8.9], (w, base) => {
        const lights = [hole(0.4, 1.1, 1, 1.15), hole(0.4, 1.1, 3.7, 1.15)]
        openWall(k, w, base, 6.35, lights, white)
        fill(k, lights, { sill: steel })
      })
      // The lantern turns the corner to the flats behind.
      plane(
        k,
        [
          [5, back, 8.1],
          [8.2, back, 8.1],
          [8.2, 8.9, 8.25],
          [5, 8.9, 8.25],
        ],
        pale
      )
      for (const [a, b] of [
        [
          [5, back],
          [5, 8.9],
        ],
        [
          [8.2, 8.9],
          [8.2, back],
        ],
        [
          [8.2, back],
          [5, back],
        ],
      ] as [[number, number], [number, number]][])
        wall(
          a,
          b,
          (w) => {
            quad(k, -w / 2, w / 2, 6.3, 8.15, 0, 'metal:#c6c8c6')
            seams(k, -w / 2, w / 2, 6.4, 8.12, 0, 'metal:#b5b8b6')
          },
          6.3
        )
      cowl(k, 17, 7.6, 8.4, 0.6, 0.9, 'metal:#a9adae')
    })
    return true
  },
}
export default model
