import { terrain, type Kit } from '../../kit'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { gardenWall, pave } from '../placeParts'
import { cheeks, deep, post, tables, yards } from './plans/canterburyForecourts'

// In front of the workshop and the public house: https://www.geograph.org.uk/photo/7796845
// and https://www.geograph.org.uk/photo/7796847, both of 27 April 2024. The concrete, low
// red walls, tables and hanging sign are in the pictures. Their exact places are estimates.
const wood = 'matte:#8b6f4d',
  black = '#25282a'

function table(k: Kit, x: number, z: number) {
  k.at(x, 0, z, Math.PI / 2, () => {
    k.box(0, 0.72, 0, 1.6, 0.05, 0.7, wood)
    for (const s of [-1, 1]) {
      k.box(0, 0.44, s * 0.6, 1.6, 0.05, 0.24, wood)
      k.box(s * 0.55, 0.4, 0, 0.08, 0.08, 1.4, wood)
      for (const t of [-1, 1]) k.box(s * 0.55, 0.36, t * 0.42, 0.08, 0.78, 0.08, wood, t * 0.42)
    }
  })
}

export default {
  *paint(k) {
    for (const [i, [[x, z], [X, Z]]] of yards.entries()) {
      pave(
        k,
        [
          [x - 0.1, z],
          [x + deep[i], z],
          [X + deep[i], Z],
          [X - 0.1, Z],
        ],
        -0.012,
        i ? 'aggregate:#a9a396' : 'asphalt:#a39f95'
      )
      yield
    }
    for (const line of cheeks) gardenWall(k, line, 0.8, coat('brick:#80574a').tint, 'stone:#a49c8c', 0.24)
    terrain(k, () => {
      for (const [x, z] of tables) table(k, x, z)
      const [x, z] = post
      k.box(x, 2.3, z, 0.12, 4.6, 0.12, black)
      k.box(x + 0.05, 4.35, z, 0.9, 0.07, 0.07, black)
      k.box(x + 0.5, 3.65, z, 0.86, 1.15, 0.06, black)
      for (const s of [-1, 1])
        k.sign(x + 0.5, 3.65, z + s * 0.036, 0.78, 1.05, 'GRAPES', '#5c2f4a', '#e8dcb5', s > 0 ? 0 : Math.PI, {
          height: 0.16,
          border: true,
        })
    })
  },
} satisfies Place
