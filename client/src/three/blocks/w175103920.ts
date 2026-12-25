import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Barton Road Day Nursery, 26 Barton Road, a gault villa with red dressings.
//
// The walls, slates, bays and stacks are a row of the street file w48549550.ts, set out on
// the Environment Agency height survey of 11 December 2019. This file adds the stone
// portico and the red quoins of the front.
//
// Front, with the name on its board, in a photograph of December 2025:
// https://wigwamnurseries.co.uk/our-nurseries/barton-road-cambridge/
//
// Estimates: every measure of the portico and the quoins, and the place of the board. The
// ramp with black rails at the right of the door is left out.
const stone = 'render:#d9d2bf'
const quoin = 'brick:#a4573f'
// Front wall in map metres, from the viewer's left.
const [x, z, X, Z] = [-833.2, 770.8, -821.1, 771.9]
const wide = Math.hypot(X - x, Z - z)
/** Middle of the door along the front. */
const door = 5.95

function portico(k: Kit) {
  k.box(door, 0.09, 0.8, 2.9, 0.2, 1.7, stone)
  for (const s of [-1, 1]) {
    k.box(door + s * 1.08, 0.3, 1.3, 0.38, 0.24, 0.38, stone)
    k.cyl(door + s * 1.08, 1.55, 1.3, 0.125, 0.15, 2.3, stone, 12)
    k.box(door + s * 1.08, 2.76, 1.3, 0.36, 0.14, 0.36, stone)
    k.box(door + s * 1.08, 1.5, 0.05, 0.26, 2.65, 0.12, stone)
  }
  k.box(door, 2.98, 0.76, 2.6, 0.3, 1.46, stone)
  k.box(door, 3.18, 0.8, 2.86, 0.12, 1.66, stone)
}
/** Red bricks in long and short steps, turned round a corner of the front. */
function quoins(k: Kit, at: number, side: -1 | 1) {
  for (let i = 0; i < 20; i++) {
    const long = i % 2 ? 0.36 : 0.24
    const y = 0.2 + i * 0.31
    if (y > 6.2) break
    k.box(at - side * (long / 2 - 0.025), y, -(0.6 - long) / 2 + 0.025, long, 0.285, 0.6 - long, quoin)
  }
}

export default {
  id: 'w175103920',
  name: 'Barton Road Day Nursery',
  view: [-827.8, 793.5, -827.2, 771.3, 3.6],
  extra(k) {
    k.at(x, 0, z, Math.atan2(z - Z, X - x), () => {
      portico(k)
      quoins(k, 0, -1)
      quoins(k, wide, 1)
      // Name board on two posts beside the path.
      for (const s of [-1, 1]) k.box(2.2 + s * 0.85, 0.75, 3.4, 0.07, 1.6, 0.07, '#3b3f43')
      k.box(2.2, 1.2, 3.42, 2, 0.62, 0.05, '#f1efe8')
      k.sign(2.2, 1.2, 3.452, 1.9, 0.5, 'Barton Road Day Nursery', '#f1efe8', '#2f4a42')
    })
  },
} satisfies BuildingDetail
