import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The hall of Robinson College for meetings and teaching, by R H Partnership, 2015. Its
// row in regional/streets/w3997909.ts draws the walls and the two flat roofs. This file
// adds the window box over the forecourt and the fins and canopies.
//
// Seen: brick in lime mortar, dark zinc above, oak doors, a stair drum in brick, and
// nine bays between brick piers towards the garden:
// https://rhpartnership.co.uk/projects/crausaz-wordsworth-building
// https://www.cambridge2000.com/cambridge2000/html/2015/P9064520m.html (September 2015)
// Measured: 7.9 m to the main roof and 10 m to the upper one, from the Environment
// Agency 1 m survey of 11 December 2019.
//
// Estimates: the west and south sides, the depth of the window box, and the rooms.
const zinc = 'zinc:#4b5054',
  bronze = 'metal:#a08c70',
  steel = 'metal:#33383b'
/** North-east corner and the street front, as mapped. */
const east: Vec2 = [-964.3, -220],
  west: Vec2 = [-974.5, -222.2]

/** A box over the forecourt with metal linings which close in on a wide window. */
function box(k: Kit) {
  const [l, r, low, top, out] = [0.05, 9.2, 3.55, 7.98, 0.75]
  const x = (l + r) / 2
  k.box(x, top - 0.08, out / 2, r - l, 0.16, out, zinc)
  k.box(x, low + 0.08, out / 2, r - l, 0.16, out, zinc)
  for (const u of [l + 0.09, r - 0.09]) k.box(u, (low + top) / 2, out / 2, 0.18, top - low, out, zinc)
  const outer = [l + 0.18, r - 0.18, low + 0.16, top - 0.16],
    inner = [1.35, 8.1, 4.55, 7.15],
    z = 0.12
  const [a, b, c, d] = outer,
    [e, f, g, h] = inner
  const front = out - 0.02
  sheet(
    k,
    [
      [a, c, front],
      [b, c, front],
      [f, g, z],
      [e, g, z],
    ],
    bronze
  )
  sheet(
    k,
    [
      [b, d, front],
      [a, d, front],
      [e, h, z],
      [f, h, z],
    ],
    bronze
  )
  sheet(
    k,
    [
      [a, d, front],
      [a, c, front],
      [e, g, z],
      [e, h, z],
    ],
    bronze
  )
  sheet(
    k,
    [
      [b, c, front],
      [b, d, front],
      [f, h, z],
      [f, g, z],
    ],
    bronze
  )
  k.box((e + f) / 2, (g + h) / 2, z - 0.02, f - e, h - g, 0.03, 'glass:#46525a')
  for (let i = 0; i <= 5; i++) k.box(e + ((f - e) * i) / 5, (g + h) / 2, z + 0.02, 0.06, h - g, 0.07, steel)
}

const model: BuildingDetail = {
  id: 'w371339432',
  name: 'Crausaz Wordsworth Building',
  view: [-972.9, -240, -969.4, -221.1, 3.8],
  eaves: 7.9,
  roofRise: 0,
  extra(k) {
    k.at(east[0], 0, east[1], yawOf(east, west), () => {
      box(k)
      // The name stands on the brick beside the oak doors.
      k.sign(5.6, 2.15, 0.02, 2.7, 0.3, 'Robinson College', 'transparent', '#f3f1ea', 0, {
        font: 'Georgia,serif',
        height: 0.8,
        border: false,
      })
      k.sign(5.6, 1.82, 0.02, 2.7, 0.2, 'Crausaz Wordsworth Building', 'transparent', '#f3f1ea', 0, {
        font: 'Georgia,serif',
        height: 0.8,
        border: false,
      })
    })
    // The garden front, from its south end.
    const a: Vec2 = [-967.6, -189],
      b: Vec2 = [-961.5, -218.2],
      long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      bay = long / 9
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (let i = 0; i < 9; i++) k.box((i + 0.5) * bay, 2.72, 0.3, bay - 0.62, 0.06, 0.6, steel)
      k.box(5.5 * bay, 7.2, 0.4, 5 * bay, 0.08, 0.8, steel)
      for (let i = 0; i <= 10; i++) k.box((3 + i / 2) * bay, 5.95, 0.16, 0.05, 2.5, 0.32, steel)
    })
  },
}
export default model
