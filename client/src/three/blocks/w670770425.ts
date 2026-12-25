import type { Vec2 } from '../../geo'
import { fan, inCollege, panel, roof, tints, wall } from '../regional/hughesHall'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Hughes Hall library, also called the Learning Resource Centre.
// Red brick upper storey, its three groups of windows, the glazed ground storey and
// the pale roof: aerial photograph from the west, Feilden Fowles, Hughes Hall.
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Glazed towards the garden: Bidwells' practice note in the RIBA directory,
// "Hughes Hall Learning Resource Centre".
// Roof levels: Environment Agency 1 m lidar. The two far sides are estimates.
const brick = 'brick:#bfa58f',
  metal = 'metal:#b9bfc0',
  edge = 'metal:#878f91',
  frame = '#737c7e',
  glass = 'glass:#54686a',
  { white } = tints
const [west, east, south, north] = [63.5, 73.5, 17.4, 38.4],
  high = 6.85,
  back = 5.45,
  foot = -0.4,
  floor = 3.15
const over = (u: number) => high + ((back - high) * (u - west)) / (east - west)

const model: BuildingDetail = {
  id: 'w670770425',
  name: 'Hughes Hall Library',
  partOf: 'w135921496',
  view: [1112, 356, 1122.8, 365.6, 3.5],
  wall: brick,
  roof: metal,
  eaves: 5.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    inCollege(k, () => {
      const window = (x: number, X: number, y: number, Y: number, n: number, tint = frame) => {
        k.box((x + X) / 2, (y + Y) / 2, 0.02, X - x, Y - y, 0.05, tint)
        const s = (X - x) / n
        for (let i = 0; i < n; i++)
          panel(k, x + i * s + 0.05, x + (i + 1) * s - 0.05, y + 0.07, Y - 0.07, 0.05, glass)
      }
      // Garden side. X runs from the north end.
      wall(k, [west, north], [west, south], (w) => {
        panel(k, 0, w, floor, high, 0, brick)
        // The ground storey stands back under a pale ledge.
        const end = 16.2,
          deep = -0.32
        panel(k, end, w, foot, floor, 0, brick)
        k.at(end, 0, 0, -Math.PI / 2, () => panel(k, deep, 0, foot, floor, 0, brick))
        panel(k, 0, end, foot, 0.3, deep, 'stone:#a7a49c')
        panel(k, 0, end, 0.3, floor, deep + 0.01, glass)
        const bays = 9
        for (let i = 0; i <= bays; i++)
          k.box(0.05 + (i * (end - 0.1)) / bays, (0.3 + floor) / 2, deep + 0.05, 0.08, floor - 0.3, 0.1, frame)
        for (const y of [0.3, 2.3]) k.box(end / 2, y, deep + 0.05, end, 0.07, 0.09, frame)
        for (const x of [5.4, 10.8])
          k.cyl(x, (foot + floor) / 2, -0.12, 0.09, 0.09, floor - foot, 'metal:#a9aeae', 8)
        k.box(w / 2, floor + 0.02, 0.12, w + 0.1, 0.16, 0.74, metal)
        for (const [x, X, n] of [
          [2.75, 5.1, 2],
          [7.4, 11.9, 4],
          [14.4, 16.5, 2],
        ]) {
          window(x, X, 3.55, 6.1, n)
          k.box((x + X) / 2, 4.6, 0.055, X - x - 0.1, 0.07, 0.03, frame)
        }
        k.box(w / 2, high - 0.02, 0.16, w + 0.5, 0.2, 0.5, edge)
      })
      const gable = (a: Vec2, b: Vec2, paint: (w: number) => void) =>
        wall(k, a, b, (w) => {
          fan(
            k,
            [
              [0, foot],
              [w, foot],
              [w, over(b[0])],
              [0, over(a[0])],
            ],
            0,
            brick
          )
          paint(w)
        })
      gable([west, south], [east, south], () => window(0.7, 2.3, 3.6, 6, 2, white))
      gable([east, north], [west, north], (w) => {
        window(w - 3.4, w - 1.2, 3.6, 5.9, 2)
        k.box(3, 1.05, 0.03, 1.1, 2.1, 0.06, frame)
      })
      wall(k, [east, south], [east, north], (w) => {
        panel(k, 0, w, foot, back, 0, brick)
        for (let i = 0; i < 6; i++) window(2 + i * 3.4, 3.2 + i * 3.4, 3.9, 4.6, 1)
        for (const x of [4, 10.8, 17.6]) window(x - 0.7, x + 0.7, 0.95, 2.25, 2)
        k.box(w / 2, back + 0.02, 0.12, w + 0.4, 0.14, 0.24, edge)
      })
      const corner = (u: number, v: number, y = 0): P3 => [u, over(u) + 0.08 + y, v]
      const [l, r, n, f] = [west - 0.4, east + 0.2, south - 0.2, north + 0.2]
      roof(k, [corner(l, n), corner(r, n), corner(r, f), corner(l, f)], metal)
      for (const v of [n, f])
        k.box(
          (l + r) / 2,
          over((l + r) / 2),
          -v,
          Math.hypot(r - l, over(l) - over(r)),
          0.18,
          0.06,
          edge,
          0,
          0,
          Math.atan((over(r) - over(l)) / (r - l))
        )
      k.box(69.2, over(69.2) + 0.2, -23.4, 0.9, 0.24, 0.9, 'glass:#54626a')
    })
    return true
  },
}
export default model
