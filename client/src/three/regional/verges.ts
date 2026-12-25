import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import type { Kit } from '../kit'
import { broadTree } from './castleEndTrees'
import { studies } from './streetStudies'

// Limes on the verges of a road beyond the walk, named in its street file. They
// are only seen from a distance, so a crown is some 600 sprays of leaves.
// Walkers cannot reach the trunks. Trees inside the walk belong to the map,
// where navigation knows them as well.
const planted = new Map([...studies].flatMap(([id, { trees }]) => (trees ? [[id, trees] as const] : [])))
export const vergeTrees = region.roads.flatMap(({ id: way, points }) =>
  (planted.get(way) ?? []).map(([segment, along, offset, height]) => {
    const [x, z] = points[segment],
      [u, v] = points[segment + 1]
    const d = Math.hypot(u - x, v - z),
      dx = (u - x) / d,
      dz = (v - z) / d
    const at: Vec2 = [x + dx * along - dz * offset, z + dz * along + dx * offset]
    return { way, segment, at, height }
  })
)
const byWay = new Map<string, typeof vergeTrees>()
for (const tree of vergeTrees) byWay.set(tree.way, [...(byWay.get(tree.way) ?? []), tree])

const lime = ['#b2cb7c', '#9dba6b', '#c1d68d', '#8cab5f']
export function paintVerge(k: Kit, way: string, segment: number) {
  for (const { at, height: h, ...tree } of byWay.get(way) ?? [])
    if (tree.segment === segment)
      broadTree(k, {
        at,
        h,
        clear: 1.2 + h * 0.1,
        r: h * 0.36,
        girth: 0.09 + h * 0.013,
        tints: lime,
        bark: '#5d5347',
        limbs: 17,
        sprays: 34,
        size: 0.4 + h * 0.038,
        tight: 0.75,
      })
}
