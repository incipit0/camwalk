import type { Vec2 } from '../../geo'
import { cap, chimney, deck, face, grid, rect, seen } from '../regional/cranmerParts'
import { panel } from '../regional/hughesHall'
import { garageDoor, glazed, houseDoor, sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Dining hall and service wings of Leckhampton House. The hall is by Haysom Ward
// Miller, 2015 and 2016. The wings round the yard are older.
// Garden side: Cambridge 2000, photograph of 22 April 2017.
// http://www.cambridge2000.com/cambridge2000/html/2017/P4229010m.html
// The hall while it was built, and its place on the site:
// https://corpus-christi-college.shorthandstories.com/leckhampton-buildings/index.html
// Heights: Environment Agency lidar, December 2019. Hall 3.0 to 6.5 m, the house west
// of it 4.3 to 7.7 m, west wing 2.9 to 5.2 m, kitchen 3.4 m, yard ranges 2.7 to 3.6 m.
// Estimated: every opening on the north and west sides and in the yard.
const red = seen('brick:#9c6450'),
  old = seen('brick:#a87058'),
  newTile = seen('plain:#8a5a48'),
  tile = seen('plain:#5d483d'),
  post = 'matte:#d6cfbd',
  frame = 'metal:#3b4046',
  white = '#e9e6dc'

const model: BuildingDetail = {
  id: 'w148617053',
  name: 'Leckhampton Dining Hall',
  partOf: 'w148617052',
  view: [-1130, 288, -1128, 278.8, 2.5],
  wall: red,
  eaves: 3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 18) return false
    grid(k, [-1148.8, 270.3], 10.6, () => {
      const wall = (a: Vec2, b: Vec2, top: number, finish: string, paint?: (w: number) => void) =>
        face(k, a, b, (w) => {
          panel(k, 0, w, -0.45, top, 0, finish)
          paint?.(w)
        })
      // Garden front of the hall: brick, then five glass doors between pale posts.
      wall([12.97, 4.58], [29.5, 4.58], 3, red, (w) => {
        const from = 4,
          n = 5,
          bay = (w - from - 0.25) / n
        k.box((from + w) / 2, 2.83, 0.04, w - from, 0.3, 0.12, post)
        for (let i = 0; i < n; i++) {
          const x = from + 0.2 + (i + 0.5) * bay
          k.box(x, 1.33, 0.02, bay - 0.4, 2.7, 0.04, 'glass:#323c40')
          for (const s of [-1, 0, 1]) k.box(x + (s * (bay - 0.46)) / 2, 1.33, 0.05, 0.08, 2.7, 0.06, frame)
          for (const y of [0.06, 1.05, 2.64]) k.box(x, y, 0.05, bay - 0.42, 0.07, 0.06, frame)
          k.box(x - 0.1, 1.05, 0.1, 0.03, 0.34, 0.04, 'metal:#c3c5c4')
        }
        for (let i = 0; i <= n; i++)
          for (const s of i === n ? [-1] : [-1, 1]) {
            k.box(from + 0.2 + i * bay + s * 0.11, 1.34, 0.08, 0.16, 2.72, 0.18, post)
            k.box(from + 0.2 + i * bay + s * 0.11, 0.1, 0.1, 0.2, 0.36, 0.24, post)
          }
        k.box(2.9, 2.5, 0.08, 0.14, 0.2, 0.16, 'metal:#2f3133')
      })
      wall([29.5, 4.58], [29.5, -3.5], 3, red)
      wall([12.97, 2.1], [12.97, 4.58], 3, red)
      cap(k, [12.97, 29.5, -3.93, 4.58], 'x', {
        eaves: 3,
        ridge: 6.5,
        finish: newTile,
        wall: red,
        hips: [4.1, 0],
        over: 0.4,
        verge: 0.05,
        trim: '#5b4b43',
      })
      // Kitchen with a flat roof behind the hall.
      const kitchen = rect(18.3, 28.1, -7.55, -3.6)
      wall([28.1, -7.55], [18.3, -7.55], 3.5, old, (w) => {
        for (const x of [1.6, 6.2, 8.4]) glazed(k, x, 1.3, 1.1, 1.1, { frame: white })
        houseDoor(k, 3.9, 0.05, '#4a5a52', white, false)
      })
      wall([18.3, -7.55], [18.3, -3.6], 3.5, old, (w) => glazed(k, w / 2, 1.3, 1.2, 1.1, { frame: white }))
      wall([28.1, -3.6], [28.1, -7.55], 3.5, old)
      deck(k, kitchen, 3.4, 'matte:#77797a')
      k.box(23.2, 3.5, -7.5, 9.9, 0.14, 0.24, 'stone:#c6bda9')
      k.box(21.5, 3.75, -5.5, 1.6, 0.7, 1.4, 'metal:#a9adad')
      for (const x of [24, 26]) k.box(x, 3.5, -5.6, 1.2, 0.24, 1.2, 'glass:#66747a')

      // House of two low storeys at the corner, below a steep hipped roof.
      wall([8.42, 2.1], [12.97, 2.1], 4.3, old, () => {
        glazed(k, 1.3, 1, 1.4, 1.2, { frame: white, lights: 3 })
        glazed(k, 3.3, 1, 1.1, 1.2, { frame: white })
      })
      wall([12.97, 2.1], [12.97, -3.93], 4.3, old)
      wall([18.3, -3.93], [8.42, -3.93], 3, old, () => {
        for (const x of [1.4, 3.6]) glazed(k, x, 1, 1.2, 1.2, { frame: white })
      })
      wall([12.97, -3.93], [8.42, -3.93], 4.3, old, () =>
        glazed(k, 2.3, 2.9, 1.6, 0.95, { frame: white, lights: 3 })
      )
      wall([8.42, -3.93], [8.42, 2.1], 4.3, old, () => glazed(k, 4.95, 1, 1.1, 1.2, { frame: white }))
      cap(k, [8.42, 12.97, -3.93, 2.1], 'z', {
        eaves: 4.3,
        ridge: 7.6,
        finish: tile,
        wall: old,
        hips: [1.7, 1.7],
        over: 0.35,
        trim: white,
      })
      // Dormer in its garden slope.
      k.box(10.7, 5.35, 1.5, 1.7, 1.1, 1.6, tile)
      k.at(10.7, 0, 2.31, 0, () => glazed(k, 0, 4.95, 1.4, 0.8, { frame: white, lights: 3, sill: '' }))
      k.box(10.7, 5.94, 1.5, 1.95, 0.1, 1.9, 'metal:#8f9698')
      chimney(k, [12.4, -1.4], [0.7, 1.1], [5.2, 9], old, 2)

      // West wing.
      wall([0, 0.05], [8.42, 0.05], 2.9, old, () => {
        for (const x of [1.4, 3.7]) glazed(k, x, 0.95, 1.3, 1.2, { frame: white, lights: 3 })
        houseDoor(k, 6, 0.05, '#34506b', white)
      })
      wall([0, -7.04], [0, 0.05], 2.9, old, (w) =>
        glazed(k, w / 2, 0.95, 1.5, 1.2, { frame: white, lights: 3 })
      )
      wall([8.42, -3.9], [8.42, -7.04], 2.9, old)
      wall([8.42, -7.04], [0, -7.04], 2.9, old, () => {
        for (const x of [1.6, 4.2, 6.8]) glazed(k, x, 0.95, 1.2, 1.2, { frame: white, lights: 2 })
      })
      cap(k, [0, 9.8, -7.04, 0.05], 'x', {
        eaves: 2.9,
        ridge: 5.2,
        finish: tile,
        wall: old,
        hips: [3.2, 0],
        over: 0.35,
        verge: 0.05,
        trim: white,
      })

      // Two ranges side by side along the drive, under a roof with a valley.
      const [w0, w1, mid, n0, s0] = [28.11, 37.97, 32.8, -14.87, -3.48]
      wall([w1, s0], [w1, n0], 2.7, old, () => {
        for (const x of [1.6, 8.7]) glazed(k, x, 1, 1.3, 1.15, { frame: white, lights: 3 })
        houseDoor(k, 3.9, 0.05, '#3f5a48', white)
        glazed(k, 6.1, 1, 1.3, 1.15, { frame: white, lights: 3 })
      })
      wall([w1, n0], [mid, n0], 2.7, old, () => garageDoor(k, 2.6, 0.02, 2.5, '#4b5a50', white))
      wall([mid, n0], [mid, -13.38], 2.7, old)
      wall([mid, -13.38], [w0, -13.38], 2.7, old, (w) => garageDoor(k, w / 2, 0.02, 2.5, '#4b5a50', white))
      wall([w0, -13.38], [w0, -7.5], 2.7, old, () => {
        for (const x of [1.5, 4.2]) glazed(k, x, 1, 1.1, 1.1, { frame: white })
      })
      wall([29.6, s0], [w1, s0], 2.7, old, () => glazed(k, 5.8, 1, 1.4, 1.15, { frame: white, lights: 3 }))
      for (const [x, X, z] of [
        [w0, 33, -13.38],
        [33, w1, n0],
      ]) {
        cap(k, [x, X, z, s0], 'z', {
          eaves: 2.7,
          ridge: 4.1,
          finish: tile,
          wall: old,
          over: 0.02,
          verge: 0.12,
          trim: white,
        })
      }
      const gutter: P3[] = [
        [32.9, 2.72, s0],
        [33.1, 2.72, s0],
        [33.1, 2.72, n0],
        [32.9, 2.72, n0],
      ]
      sheet(k, gutter, 'metal:#5b5e60')
    })
    return true
  },
}
export default model
