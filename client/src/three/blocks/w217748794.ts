import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { downpipe, fan, inCollege, panel, roof, tints, wall } from '../regional/hughesHall'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Low rooms between the Wileman Building, the Pavilion Room and the library.
// Entrance, roof glazing and level roof: Cambridge 2000, photograph of 11 August 2000,
// and an aerial photograph, Feilden Fowles, Hughes Hall.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8112039.html
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Ridge and eaves: Environment Agency 1 m lidar. Openings away from the entrance are
// estimated, because no photograph shows them.
const { white } = tints,
  brick = 'brick:#c4a68c',
  metal = 'metal:#9aa19d',
  seam = 'metal:#b4bab6',
  edge = 'metal:#6d7678',
  glass = 'glass:#54626a'
const ridge = 70.2,
  low = 66.6,
  slope = 0.48,
  peak = 5.2,
  level = 3.2,
  foot = -0.35
const over = (u: number) => peak - slope * Math.abs(u - ridge)

/** White-framed glazing with a rail at door height. Doors are double panes with a handle. */
function glazing(k: Kit, x: number, X: number, y: number, Y: number, n: number, doors: number[] = []) {
  k.box((x + X) / 2, (y + Y) / 2, 0.02, X - x, Y - y, 0.05, white)
  const s = (X - x) / n
  for (let i = 0; i < n; i++) {
    const [a, b] = [x + i * s + 0.05, x + (i + 1) * s - 0.05]
    const door = doors.includes(i),
      cut = 2.15
    if (door) {
      panel(k, a + 0.05, b - 0.05, y + 0.12, 0.85, 0.05, glass)
      panel(k, a + 0.05, b - 0.05, 0.97, cut - 0.08, 0.05, glass)
    } else panel(k, a, b, y + 0.08, cut - 0.04, 0.05, glass)
    panel(k, a, b, cut + 0.06, Y - 0.08, 0.05, glass)
    if (door) k.box(doors[0] === i ? b - 0.06 : a + 0.06, 1.1, 0.09, 0.03, 0.4, 0.04, 'metal:#8d9292')
  }
}

const model: BuildingDetail = {
  id: 'w217748794',
  name: 'Seminar Rooms A and B, Hughes Hall',
  partOf: 'w135921496',
  view: [1097.5, 392, 1104.9, 387.7, 1.8],
  wall: brick,
  roof: metal,
  eaves: 3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    inCollege(k, () => {
      // Glazed entrance between the drive and the pavilion.
      wall(k, [58.58, 1.77], [62.19, -1.75], (w) => {
        panel(k, 0, w, foot, level, 0, brick)
        glazing(k, 0.3, w - 0.3, 0.02, 2.75, 5, [2, 3])
        k.box(w / 2, level - 0.12, 0.04, w + 0.1, 0.34, 0.2, white)
        k.box(w / 2, level + 0.08, 0.04, w + 0.16, 0.08, 0.28, edge)
      })
      const outer: Vec2[] = [
        [73.48, -0.04],
        [73.36, 5.66],
        [75.12, 6.99],
        [75.24, 15.89],
        [73.3, 17.51],
      ]
      outer.slice(1).forEach((b, i) => {
        const a = outer[i]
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
          for (const x of i === 0 ? [1.6, 4] : i === 2 ? [1.5, 4.45, 7.4] : []) {
            k.box(x, 1.65, 0.02, 1.5, 1.3, 0.05, white)
            for (const s of [-1, 1]) panel(k, x + s * 0.36 - 0.31, x + s * 0.36 + 0.31, 1.08, 2.22, 0.05, glass)
            k.box(x, 0.97, 0.05, 1.6, 0.08, 0.14, 'stone:#cfc5b4')
          }
          if (i === 2) downpipe(k, 0.4, 2.75, 0, 0.12)
          // Gutter along the eaves.
          if (i % 2 === 0) k.box(w / 2, over(a[0]) - 0.03, 0.12, w + 0.1, 0.12, 0.2, edge)
        })
      })
      // Garden doors at the end of the path behind the Wileman Building.
      wall(k, [63.44, 17.42], [63.35, 12.47], (w) => {
        panel(k, 0, w, foot, level, 0, brick)
        glazing(k, 0.55, w - 0.35, 0.02, 2.75, 4, [2, 3])
        k.box(w / 2, level - 0.02, 0.06, w + 0.1, 0.2, 0.24, edge)
      })
      // Clerestory wall between the level roof and the pitched one.
      wall(k, [low, 17.4], [low, -0.2], (w) => {
        panel(k, 0, w, level - 0.05, over(low), 0, edge)
      })
      const plan: Vec2[] = [
        [62.19, -1.75],
        [64.26, -0.35],
        [low, -0.27],
        [low, 17.42],
        [63.44, 17.42],
        [63.2, 1.79],
        [58.58, 1.77],
      ]
      roof(
        k,
        [plan[6], plan[0], plan[1], plan[2]].map(([u, v]): P3 => [u, level, v]),
        'metal:#a4abab'
      )
      roof(
        k,
        [plan[6], plan[2], plan[5]].map(([u, v]): P3 => [u, level, v]),
        'metal:#a4abab'
      )
      roof(
        k,
        [plan[5], plan[2], plan[3], plan[4]].map(([u, v]): P3 => [u, level, v]),
        'metal:#a4abab'
      )

      const [near, far] = [-0.25, 17.45],
        west: P3[] = [
          [low - 0.15, over(low - 0.15), far],
          [low - 0.15, over(low - 0.15), near],
          [ridge, peak, near],
          [ridge, peak, far],
        ]
      roof(k, west, metal)
      const drop = (u: number, v: number): P3 => [u, over(u), v]
      roof(k, [drop(73.55, near), drop(73.45, 5.6), drop(ridge, 5.6), drop(ridge, near)], metal)
      roof(k, [drop(73.45, 5.6), drop(75.25, 6.95), drop(ridge, 6.95), drop(ridge, 5.6)], metal)
      roof(k, [drop(75.25, 6.95), drop(75.38, 15.95), drop(ridge, 15.95), drop(ridge, 6.95)], metal)
      roof(k, [drop(75.38, 15.95), drop(73.4, 17.5), drop(ridge, 17.5), drop(ridge, 15.95)], metal)
      k.rod(ridge, peak + 0.02, -near, ridge, peak + 0.02, -far, 0.07, seam, 6)
      const angle = Math.atan(slope),
        run = (a: number, b: number, v: number) =>
          k.box(
            (a + b) / 2,
            over((a + b) / 2) + 0.02,
            -v,
            (b - a) / Math.cos(angle),
            0.05,
            0.035,
            seam,
            0,
            0,
            b > ridge ? -angle : angle
          )
      for (let v = 0.4; v < 17.2; v += 0.9) {
        run(ridge, v < 6.4 ? 73.4 : 75.1, v)
        if (v > 5.5) run(low, ridge, v)
      }
      // Roof glazing beside the pavilion.
      const light = (u: number, v: number): P3 => [u, over(u) + 0.05, v]
      for (let i = 0; i < 5; i++) {
        const v = 0.2 + i * 1.02
        roof(k, [light(67.1, v + 0.96), light(67.1, v), light(69.6, v), light(69.6, v + 0.96)], glass)
      }
    })
    return true
  },
}
export default model
