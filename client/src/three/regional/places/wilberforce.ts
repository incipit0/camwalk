import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { hedge, pave, sheet, shrub } from '../placeParts'
import { band, bars, onWall, rails } from '../wilberforceParts'
import plan, { road } from './plans/wilberforce'

// Wilberforce Road between 7 and 21: hedges and drives of the gardens on the east side, the
// railings of the Emmanuel College sports ground, the yard of its pavilion, and the open room
// on the roof of 9.
//
// Seen: the hedges and drives before 7 and 9 and the railings, in the views of 2015 to 2026
// named in ../streets/w3997927.ts, and https://www.geograph.org.uk/photo/8297976 (April 2026)
// for the tall hedge towards Adams Road. The roof of 9 in October 2021.
// Measured: trees and the hedges of the yard, height survey of 11 December 2019.
// Estimates: the drives of the other houses and all shrubs.
const gravel = 'aggregate:#c2ad8a',
  tarmac = 'asphalt:#a9a6a0',
  under = -0.034

/** From the footway to the house: middle and width along the road, how far, and the finish. */
const drives: [s: number, wide: number, to: number, finish: string][] = [
  [50.6, 5.4, 15.5, tarmac],
  [83.1, 4.6, 14.6, gravel],
  [119.7, 6.2, 24.6, gravel],
  [149.4, 5.4, 21, tarmac],
  [184.9, 4.6, 24.5, gravel],
  [195, 4.4, 22.5, gravel],
  [240.7, 5, 27.6, tarmac],
]
/** Turning space before a door: from and to along the road, near and far edge. */
const courts: [from: number, to: number, near: number, far: number, finish: string][] = [
  [77.4, 90.4, 9.4, 14.6, gravel],
  [112, 130, 17.6, 24.6, gravel],
  [142.6, 159, 15.4, 21.2, tarmac],
  [174, 187, 21, 28, gravel],
  [190.8, 199, 17.6, 23, gravel],
]
const strip = (from: number, to: number, near: number, far: number): Vec2[] => [
  road(from, -near),
  road(to, -near),
  road(to, -far),
  road(from, -far),
]

/** Slab on thin steel posts over the north-west quarter of the roof, open to the west and the south. */
function roofRoom(k: Kit) {
  const paint = 'matte:#efeee8'
  onWall(k, 'w153058577', 4, () => {
    const [l, r, foot, top, deep] = [0.1, 7, 5.5, 8.15, 6.8]
    // North and east walls
    k.box(l + 0.1, (foot + top) / 2, -deep / 2, 0.2, top - foot, deep, paint)
    k.box((l + r) / 2, (foot + top) / 2, -deep + 0.1, r - l, top - foot, 0.2, paint)
    k.box((l + r) / 2, top + 0.02, -deep / 2, r - l + 0.1, 0.16, deep + 0.1, paint)
    sheet(
      k,
      [
        [l + 0.2, top - 0.075, -deep + 0.2],
        [r, top - 0.075, -deep + 0.2],
        [r, top - 0.075, -0.05],
        [l + 0.2, top - 0.075, -0.05],
      ],
      'matte:#c79a5c'
    )
    k.box((l + r) / 2, foot + 0.35, -0.08, r - l, 0.5, 0.14, paint)
    for (const [x, z] of [
      [2.5, -0.1],
      [4.8, -0.1],
      [r - 0.08, -0.1],
      [r - 0.08, -3.4],
    ])
      k.cyl(x, (foot + top) / 2, z, 0.035, 0.035, top - foot, 'metal:#6d7579', 6)
    k.box(3.5, foot + 1.05, -deep + 0.22, 2.4, 2, 0.04, 'glass:#46505a')
  })
}

const place: Place = {
  *paint(k) {
    for (const [s, wide, to, finish] of drives)
      pave(k, strip(s - wide / 2, s + wide / 2, 4.3, to), under, finish)
    yield
    for (const [from, to, near, far, finish] of courts)
      pave(k, strip(from, to, near, far), under - 0.004, finish)
    yield
    // The way round the pavilion and its yard
    band(
      k,
      [
        [-1244.6, -432.4],
        [-1249.4, -409.6],
        [-1265.4, -412],
      ],
      3.4,
      under,
      tarmac
    )
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'bars-pitch') bars(k, line, height)
      else if (name === 'rails-meadow') rails(k, line, height)
      else hedge(k, line, height, depth, name.startsWith('yard') ? '#5c8246' : '#63874a')
      yield
    }
    roofRoom(k)
    yield
    // Shrubs below the walls, clear of every door
    const greens = ['#5d7f45', '#6d8a4a', '#4f7140']
    for (const [s, r, size] of [
      [56.6, 12.8, 1.1],
      [58.4, 13.2, 0.8],
      [66, 13.4, 1],
      [92.4, 12.6, 1.1],
      [94, 13, 0.8],
      [108.8, 21.5, 1],
      [133.4, 21.6, 0.9],
      [162.6, 19.8, 1],
      [165, 20, 0.8],
      [171, 26, 1],
      [201.4, 21, 1.1],
      [231, 26, 0.9],
      [233, 26.4, 1.1],
    ]) {
      shrub(k, ...road(s, -r), size, greens[Math.round(s) % 3])
      yield
    }
  },
}
export default place
