import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { boundarySpan } from './boundarySpan'
import { studies } from './streetStudies'

// Grass verges and their birches from the street files. The trunks are solid
// for walkers, who need them before any street is drawn. So keep drawing code
// and streetPlan.ts out of here.
/** From the road axis to the kerb of a residential street. */
export const kerb = 2.95
/** From the kerb: both edges of the grass and the trunk of a birch. */
export const verge = { near: 0.17, far: 0.84, trunk: 0.44 }
export const verges = [...studies].flatMap(([id, { verges: rows }]) => {
  if (!rows) return []
  const { points } = region.roads.find((f) => f.id === id)!
  return rows.map(([segment, side, from, to, height], i) => {
    const [[x, z], [u, v]] = [points[segment], points[segment + 1]]
    const d = Math.hypot(u - x, v - z),
      dx = (u - x) / d,
      dz = (v - z) / d
    if (!(from >= 0 && to > from + 1 && to <= d))
      throw new Error(id + ': verge ' + i + ' runs from ' + from + ' to ' + to + ' of ' + d.toFixed(1) + ' m')
    /** Point over the footway, by metres along the segment and metres behind the kerb. */
    const at = (along: number, behind: number): Vec2 => {
      const out = side * (kerb + behind)
      return [x + dx * along - dz * out, z + dz * along + dx * out]
    }
    const birch = height ? { height, at: at((from + to) / 2, verge.trunk) } : undefined
    return { way: id, segment, side, from, to, at, birch }
  })
})
export type Verge = (typeof verges)[number]
type Trunk = Feature & { height: number }
export const vergeTrunks: Trunk[] = verges.flatMap(({ way, birch }, i) => {
  if (!birch) return []
  const [x, z] = birch.at
  return [{ ...boundarySpan([x - 0.15, z], [x + 0.15, z], 'square'), id: way + '-birch-' + i, height: 3 }]
})
