import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { boundarySpan } from './boundarySpan'
import { studies } from './streetStudies'

// Grass verges with their birches, telegraph poles and lamps from the street
// files. Trunks and posts are solid for walkers, who need them before any
// street is drawn. So keep drawing code
// and streetPlan.ts out of here.
/** From the road axis to the kerb of a residential street. */
export const kerb = ({ tags }: Feature) => Number.parseFloat(tags.width) / 2 || 2.95
/** Behind the kerb: both edges of the grass and the trunk of a birch. The rest of the footway is for walkers. */
export const verge = (footway: number) => ({ near: 0.17, far: footway * 0.55, trunk: footway * 0.23 })
function kerbLine(id: string, segment: number, side: -1 | 1) {
  const road = region.roads.find((f) => f.id === id)!
  const { points } = road
  const [[x, z], [u, v]] = [points[segment], points[segment + 1]]
  const d = Math.hypot(u - x, v - z),
    dx = (u - x) / d,
    dz = (v - z) / d
  /** Point over the footway, by metres along the segment and metres behind the kerb. */
  const at = (along: number, behind: number): Vec2 => {
    const out = side * (kerb(road) + behind)
    return [x + dx * along - dz * out, z + dz * along + dx * out]
  }
  return { at, d, yaw: Math.atan2(-dz, dx) }
}
export const verges = [...studies].flatMap(([id, { verges: rows = [], footway = 1.48 }]) =>
  rows.map(([segment, side, from, to, height, stem = (from + to) / 2], i) => {
    const { at, d } = kerbLine(id, segment, side)
    if (!(from >= 0 && to > from + 1 && to <= d && stem > from + 0.3 && stem < to - 0.3))
      throw new Error(id + ': verge ' + i + ' runs from ' + from + ' to ' + to + ' of ' + d.toFixed(1) + ' m')
    const birch = height ? { height, at: at(stem, verge(footway).trunk) } : undefined
    return { way: id, segment, side, from, to, footway, at, birch }
  })
)
export type Verge = (typeof verges)[number]
/** Telegraph poles and lamps. Their X axis runs along the street and Z to the right of it. */
export const kerbPosts = [...studies].flatMap(([id, { posts = [] }]) =>
  posts.map(([segment, side, along, kind]) => {
    const { at, yaw } = kerbLine(id, segment, side)
    return { way: id, segment, side, kind, at: at(along, 0.32), yaw }
  })
)
export type KerbPost = (typeof kerbPosts)[number]

type Trunk = Feature & { height: number }
const trunk = (id: string, [x, z]: Vec2): Trunk => ({
  ...boundarySpan([x - 0.15, z], [x + 0.15, z], 'square'),
  id,
  height: 3,
})
export const vergeTrunks: Trunk[] = [
  ...verges.flatMap(({ way, birch }, i) => (birch ? [trunk(way + '-birch-' + i, birch.at)] : [])),
  ...kerbPosts.map(({ way, kind, at }, i) => trunk(way + '-' + kind + '-' + i, at)),
]
