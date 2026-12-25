import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  bamboo,
  clear,
  coping,
  glassDoors,
  level,
  music,
  quad,
  side,
  skin,
  within,
} from '../regional/churchillGlass'
import type { BuildingDetail } from './types'

// Music Centre by DSDHA, completed in 2007. Its plan and sections give the bays,
// the recess and the levels. 1 m lidar from about December 2019 agrees.
// https://dsdha.co.uk/projects/the-moller-centre
// Finishes: photographs of 2007 on the same page, 2 April 2008 and 20 February 2019.
// https://www.cambridge2000.com/cambridge2000/html/2008/P40225093e.html
// https://www.geograph.org.uk/photo/6067536
// The map draws the open terrace in front of the east end as part of the
// building. regional/places/churchillTerrace.ts paves it.
// Estimated: the rooms behind the clear bays, which are only a few metres deep.
const long = 47.5,
  deep = 13.9,
  recess = 2.6,
  north = 4.4, // Where the recess begins
  floor = 0.6,
  foot = 0.55,
  soffit = 4.4,
  top = 5
const pale = 'matte:#a9b3a9',
  dark = 'matte:#2b2b2a',
  render = 'matte:#a9adb0'

/** Pale walls, dark floor and lit ceiling behind clear glass. Leave out the sides that are glazed. */
function room(
  k: Kit,
  u: Vec2,
  v: Vec2,
  shut: ('n' | 'e' | 's' | 'w')[],
  { head = top, tint = pale, base = floor } = {}
) {
  const ceiling = head - 0.4
  const [a, b] = u,
    [c, d] = v
  // Seen from inside, so each wall runs the other way.
  const inside: Record<string, [Vec2, Vec2]> = {
    n: [
      [b, c],
      [a, c],
    ],
    e: [
      [a, c],
      [a, d],
    ],
    s: [
      [a, d],
      [b, d],
    ],
    w: [
      [b, d],
      [b, c],
    ],
  }
  for (const name of shut)
    side(k, ...inside[name], (w) => {
      quad(k, 0, w, base, ceiling, 0, tint)
      quad(k, 0, w, ceiling, head, 0, dark)
    })
  level(k, u, v, base, dark)
  level(k, u, v, ceiling, pale, true)
  level(k, u, v, head, dark, true)
  const wide = b - a > d - c
  for (const t of [0.3, 0.7])
    k.box(
      wide ? (a + b) / 2 : a + (b - a) * t,
      ceiling - 0.02,
      wide ? -(c + (d - c) * t) : -(c + d) / 2,
      wide ? b - a - 0.5 : 0.16,
      0.03,
      wide ? 0.16 : d - c - 0.5,
      '!#f0efdc'
    )
}

/** Thin coping that stands 0.1 m proud, then a low upstand set back from it. */
function edge(k: Kit, a: Vec2, b: Vec2) {
  side(k, a, b, (w) => {
    k.box(w / 2, top + 0.045, -0.1, w + 0.2, 0.09, 0.4, coping)
    k.box(w / 2, top + 0.19, -0.33, w - 0.52, 0.22, 0.14, coping)
  })
}

const model: BuildingDetail = {
  id: 'w148247775',
  name: 'Music Centre, Churchill College',
  view: [-1076.5, -1107.6, -1096.5, -1108.6, 2.6],
  wall: 'metal:#24262a',
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    within(k, music, () => {
      side(k, [0, 0], [long, 0], (w) => {
        quad(k, 0, w, -0.35, foot, -0.03, render)
        const bays: [number, number, number][] = [
          [19.7, 24, 4],
          [24, 28.5, 4],
          [35.6, 40.4, 4],
          [44.9, long, 2],
        ]
        let x = 0
        for (const [l, r, n] of bays) {
          if (l > x) skin(k, x, l, foot, top)
          clear(k, l, r, foot, top, n)
          x = r
        }
      })
      side(k, [long, 0], [long, deep], (w) => {
        clear(k, 0, 3.5, foot, top, 3)
        skin(k, 3.5, 11.5, foot, top)
        clear(k, 11.5, w, foot, top, 2)
      })
      side(k, [long, deep], [recess, deep], (w) => {
        const at = (u: number) => long - u
        clear(k, 0, at(45), foot, top, 2)
        skin(k, at(45), at(40.5), foot, top)
        // The foyer of the Study Centre leans on this stretch.
        quad(k, at(40.5), at(19.5), 0.3, 3.95, 0, 'plaster:#d5d7d1')
        skin(k, at(40.5), at(19.5), 3.9, top)
        skin(k, at(19.5), w, foot, top)
        quad(k, at(19.5), w, -0.4, foot, -0.03, render)
      })
      side(k, [0, north], [0, 0], (w) => {
        quad(k, 0, w, -0.35, foot, -0.03, render)
        skin(k, 0, w, foot, top)
      })
      // Deep recess at the east end, below a band of the same glass
      side(k, [0, deep], [0, north], (w) => skin(k, 0, w, soffit, top))
      side(k, [recess, deep], [0, deep], (w) => skin(k, 0, w, soffit, top))
      side(k, [recess, north], [0, north], (w) => skin(k, 0, w, floor, soffit))
      level(k, [0, recess], [north, deep], soffit, 'matte:#17181a', true)
      side(k, [recess, deep], [recess, north], (w) => {
        skin(k, 0, 1.3, floor, soffit, 1.3)
        clear(k, 1.3, 5.9, floor, soffit, 4)
        glassDoors(k, 2.45, floor, 2.2, 2.4)
        k.box(3.6, floor + 3, 0.012, 4.6, 0.05, 0.03, coping)
        skin(k, 5.9, w, floor, soffit)
        k.box(8.35, floor + 1.05, 0.03, 0.03, 0.14, 0.05, 'metal:#a9adae')
      })
      room(k, [recess + 0.001, 6.6], [8, 12.6], ['n', 's', 'w'], { head: soffit, tint: 'matte:#8d8b78' })
      room(k, [24, 28.5], [0.001, 2.4], ['e', 's', 'w'])
      // The lawn outside is higher at the west end.
      room(k, [35.6, 40.4], [0.001, 2.2], ['e', 's', 'w'], { base: 0.74 })
      room(k, [44.9, long - 0.001], [0.001, 3.5], ['e', 's'], { base: 0.8 })
      room(k, [45, long - 0.001], [11.5, deep - 0.001], ['e', 'n'], { base: 0.74 })

      // Court behind the glass, open to the sky
      const court: Vec2 = [19.7, 24]
      level(k, court, [0.001, 4.2], 0.56, 'stone:#a9acab')
      level(k, [20, 23.7], [0.5, 2.4], 0.57, 'aggregate:#4a3c30')
      side(k, [19.7, 4.2], [23.95, 4.2], (w) => skin(k, 0, w, floor, top + 0.3))
      side(k, [19.7, 0], [19.7, 4.2], (w) => skin(k, 0, w, floor, top + 0.3, 1.4))
      side(k, [23.95, 4.2], [23.95, 0], (w) => skin(k, 0, w, floor, top + 0.3, 1.4))
      for (const [i, [u, v]] of [
        [20.5, 1.2],
        [21.5, 1.9],
        [22.4, 1.1],
        [23.2, 1.8],
      ].entries())
        bamboo(k, [u, 0.56, -v], 3.7 - (i % 2) * 0.5, i * 1.7, 5)

      // The roof rises 0.25 m to a crown along the middle.
      const felt = 'matte:#4a4c4e',
        crown = deep / 2
      const fall = (u: number, U: number, v: number, V: number) => {
        const y = (d: number) => 5.45 - (Math.abs(d - crown) / crown) * 0.27
        k.tri([u, y(v), -v], [U, y(v), -v], [U, y(V), -V], felt)
        k.tri([u, y(v), -v], [U, y(V), -V], [u, y(V), -V], felt)
      }
      for (const [u, U] of [
        [0.3, 19.7],
        [24, long - 0.3],
      ])
        fall(u, U, 0.3, crown)
      fall(19.7, 24, 4.2, crown)
      fall(0.3, long - 0.3, crown, deep - 0.3)
      edge(k, [0, 0], [long, 0])
      edge(k, [long, 0], [long, deep])
      edge(k, [long, deep], [0, deep])
      edge(k, [0, deep], [0, 0])
    })
    return true
  },
}
export default model
