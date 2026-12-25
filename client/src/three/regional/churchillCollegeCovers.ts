import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { posts, ranges, spread, type Cover } from './churchillCollegeGrids'
import { concrete, lid, shaded, within } from './churchillCollegeParts'

// Covered ways between the buildings of Churchill College: a concrete slab with deep edge
// beams on two rows of square posts. Geograph 5273968, 2 February 2017, 7819019 and
// 7819024, 6 July 2024, all on Wikimedia Commons. The height and the distance between the
// posts are estimates from people and doors in these photographs.
const under = 2.5,
  deep = 0.42

export function canopy(k: Kit, cover: Cover) {
  const { from, to, level } = cover
  const along = Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]) ? 0 : 1,
    out = spread + 0.16
  const a: Vec2 = [Math.min(from[0], to[0]), Math.min(from[1], to[1])],
    b: Vec2 = [Math.max(from[0], to[0]), Math.max(from[1], to[1])]
  a[1 - along] -= out
  b[1 - along] += out
  const [w, d] = [b[0] - a[0], b[1] - a[1]],
    [u, v] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  rigid(k, level, () =>
    within(k, ranges, () => {
      lid(k, [a[0], a[1], b[0], b[1]], under + deep - 0.08, 'matte:#7b7973')
      lid(k, [a[0], a[1], b[0], b[1]], under + 0.2, shaded, true)
      for (const s of [-1, 1])
        if (along) k.box(u + s * (out - 0.13), under + deep / 2, v, 0.26, deep, d, concrete)
        else k.box(u, under + deep / 2, v + s * (out - 0.13), w, deep, 0.26, concrete)
      for (const [p, q] of posts(cover)) k.box(p, (under - 0.8) / 2, q, 0.28, under + 0.8, 0.28, concrete)
    })
  )
}
