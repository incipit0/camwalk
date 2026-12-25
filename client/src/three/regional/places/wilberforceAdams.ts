import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import { band, onWall, rails } from '../wilberforceParts'
import plan, { adams } from './plans/wilberforceAdams'

// The west end of Adams Road: hedges, drives and trees of 9 to 18, up to the place `adamsRoad`.
//
// Seen: the hedges on both sides, the tall one round the corner, blossom before 9 and the
// white fence beside 10, in the views of 2008 to 2015 named in ../streets/w1210617017.ts and
// https://www.geograph.org.uk/photo/773747. The drives of 10 and 17 are in the same views.
// Measured: heights and places of the trees, height survey of 11 December 2019. A few in the
// front gardens stand up to 3 m further back, clear of the footway.
// Estimates: all other drives, the way to the door of 15, the kinds of trees except the two
// giant redwoods, and the shrubs.
const gravel = 'aggregate:#c2ad8a',
  tarmac = 'asphalt:#a9a6a0',
  under = -0.034

/** From the footway to the house: middle and width along the road, near and far edge, finish. */
const drives: [s: number, wide: number, near: number, far: number, finish: string][] = [
  [30.4, 5.4, 4.5, 17.5, gravel],
  [54.5, 5.6, 4.5, 17, gravel],
  [78.4, 5, 4.5, 13.8, tarmac],
  [60.5, 5.2, -4.5, -20.9, tarmac],
  [91.5, 5.2, -4.5, -30.6, tarmac],
  [129.1, 4.8, -4.5, -18.9, gravel],
  [178.5, 5.2, -4.5, -19.5, gravel],
]
/** Turning spaces: from and to along the road, near and far edge. */
const courts: [from: number, to: number, near: number, far: number, finish: string][] = [
  [23, 38, 11.6, 17.4, gravel],
  [94.1, 101.4, -24.6, -30.7, tarmac],
  [166, 175.9, -13, -18.4, gravel],
  // The drive goes on past 18 to the garages of 15, with a path to its door
  [138.4, 146, -66.6, -72, gravel],
  [138.4, 143.9, -72, -112.6, gravel],
  [118, 138.4, -81.4, -83.4, gravel],
  [116, 120, -83.4, -85.4, gravel],
]
const strip = (from: number, to: number, near: number, far: number): Vec2[] => [
  adams(from, near),
  adams(to, near),
  adams(to, far),
  adams(from, far),
]

const place: Place = {
  *paint(k) {
    for (const [s, wide, near, far, finish] of drives)
      pave(k, strip(s - wide / 2, s + wide / 2, near, far), under, finish)
    yield
    for (const [from, to, near, far, finish] of courts)
      pave(k, strip(from, to, near, far), under - 0.004, finish)
    yield
    // The drive of 11 leaves Wilberforce Road and runs to the door on its west side.
    band(k, [adams(5.4, -26.8), adams(31.9, -29.4)], 4.6, under, gravel)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('rails')) rails(k, line, height, '#e4e1d8')
      else hedge(k, line, height, depth, name.startsWith('tall') ? '#55793f' : '#6a9150')
      yield
    }
    // Round stone arch over the door of 10
    onWall(k, 'w153051899', 1, () =>
      k.at(3.05, 0, 0, 0, () => {
        const stone = 'portland:#e9dfca'
        const dome = (r: number, z: number, tint: string) => {
          for (let i = 0; i < 10; i++) {
            const [a, b] = [i, i + 1].map((n) => (n / 10) * Math.PI)
            k.tri(
              [0, 2.66, z],
              [r * Math.cos(a), 2.66 + r * Math.sin(a), z],
              [r * Math.cos(b), 2.66 + r * Math.sin(b), z],
              tint
            )
          }
        }
        for (const s of [-1, 1]) k.box(s * 0.86, 1.35, 0.07, 0.26, 2.7, 0.16, stone)
        dome(1, 0.1, stone)
        dome(0.72, 0.13, '#d8cfbd')
        k.box(0, 2.7, 0.09, 2, 0.14, 0.18, stone)
      })
    )
    const greens = ['#5d7f45', '#6d8a4a', '#4f7140']
    for (const [s, r, size] of [
      [18.6, 15.8, 1.1],
      [24.4, 16.3, 1],
      [28.2, 16.3, 1.2],
      [20.4, 16.2, 0.8],
      [39.8, 15.4, 1],
      [47.6, 15.4, 0.9],
      [62.4, 12.2, 1],
      [70, 12, 0.8],
      [35.4, -18, 1],
      [43.4, -18.2, 0.9],
      [67.6, -18.8, 1.1],
      [71, -22, 0.9],
      [104, -28.8, 1],
      [123, -17.4, 0.9],
      [162.6, -16.6, 1.1],
      [164.4, -16.9, 0.8],
      [110, -83, 0.9],
      [126.6, -83.8, 0.9],
    ]) {
      shrub(k, ...adams(s, r), size, greens[Math.round(s) % 3])
      yield
    }
  },
}
export default place
