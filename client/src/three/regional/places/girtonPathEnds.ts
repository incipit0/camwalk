import { region } from '../../../geo/region'
import type { Place } from '../placePainters'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'

const finish = 'asphalt:#c6c1b7'
const y = -0.021

// Both paths turn left (OpenStreetMap, 16 December 2026). Continue each
// edge to the mitre, then follow the existing square end of the next path.
// This fills the outside corner without double paving the inside corner.
export default {
  ribbon(k, f, i, s) {
    const { half } = s
    if (i + 2 < f.points.length) return strip(k, s, -half, half, finish, y)

    const id = f.id === 'w1369938876' ? 'w679235525' : 'w26370626'
    const next = region.roads.find((way) => way.id === id)!
    const end = roadSection(next, 0)
    const bend = roadSection({ ...f, points: [...f.points, next.points[1]] }, i)
    const edge = [
      s.point(0, half, y),
      s.point(0, -half, y),
      bend.point(1, -half, y),
      end.point(0, -half, y),
      end.point(0, half, y),
      bend.point(1, half, y),
    ]
    for (let j = 2; j < edge.length; j++) k.tri(edge[0], edge[j], edge[j - 1], finish)
  },
} satisfies Place
