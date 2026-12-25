import { region } from '../../../geo/region'
import type { Vec2 } from '../../../geo'
import { along } from '../placeParts'
import type { Place } from '../placePainters'
import { roadSection } from '../roadSection'
import { thicket } from '../ruralParts'

// The A14 north of Girton, at least 150 m beyond the walk, so only its broad form.
//
// Carriageway edges and bushes: Environment Agency 1 m LiDAR, 11 December 2019.
// Three lanes each way since 2015: Highways England, 17 September 2015.
// Lines, concrete central barrier and steel verge barriers: Hugh Venables,
// 25 October 2025, about 700 m to the west, assumed to continue here.
// https://www.geograph.org.uk/photo/8179748
// No lamp columns stood on this length in 2012, so none are drawn.
// https://www.geograph.org.uk/photo/3154151

/**
 * Metres to the right of each mapped line, in its direction of travel: the inner
 * and outer edges of the asphalt, the two edge lines and the verge barrier.
 */
const sections: Record<string, { edges: Vec2; lines: Vec2; barrier: number }> = {
  w307777357: { edges: [-10, 6], lines: [-6.5, 4.6], barrier: -10.6 }, // Westbound
  w142059456: { edges: [-12.8, 3.1], lines: [-9.3, 1.8], barrier: -13.4 }, // Eastbound
}
/** The mapped line of a way, moved to its right. */
const line = (id: string, r: number): Vec2[] => {
  const f = region.roads.find((f) => f.id === id)!
  return f.points.map((_, i) => {
    const last = i === f.points.length - 1,
      [x, , z] = roadSection(f, last ? i - 1 : i).point(last ? 1 : 0, r, 0)
    return [x, z]
  })
}

const place: Place = {
  at: [-1842, -3236],
  reach: 120,
  ribbon(k, f, _, { point, d }) {
    const { edges, lines } = sections[f.id]
    const band = (t: number, u: number, l: number, r: number, y: number, finish: string) => {
      const p = point(t, l, y),
        q = point(u, r, y)
      k.tri(p, point(t, r, y), q, finish)
      k.tri(p, q, point(u, l, y), finish)
    }
    // Lines stand higher than on a street, so that they stay clear at a distance.
    band(0, 1, ...edges, -0.009, 'asphalt:#8f8e8d')
    for (const r of lines) band(0, 1, r - 0.1, r + 0.1, 0.02, 'marking:#dcdad0')
    for (const lane of [1, 2])
      for (let s = 0; s + 2 < d; s += 9) {
        const r = lines[0] + (lane / 3) * (lines[1] - lines[0])
        band(s / d, (s + 2) / d, r - 0.08, r + 0.08, 0.02, 'marking:#dcdad0')
      }
  },
  *paint(k) {
    along(k, line('w307777357', 7.3), 20, (size) => k.box(0, 0.35, 0, size, 1.1, 0.45, 'matte:#a9aaa5'))
    for (const [id, { barrier }] of Object.entries(sections))
      along(k, line(id, barrier), 20, (size) => {
        k.box(0, 0.58, 0, size, 0.32, 0.08, 'metal:#9fa3a4')
        k.box(-size / 2, 0.2, 0, 0.14, 1, 0.12, 'metal:#8b8f90')
      })
    yield
    // Bushes along the foot of the southern verge
    for (const [a, b, depth, height] of [
      [[-1724, -3222], [-1738, -3221], 3, 1.6],
      [[-1757, -3222], [-1771, -3219.5], 4, 3],
      [[-1784, -3211], [-1797, -3212], 5, 3],
    ] as [Vec2, Vec2, number, number][])
      thicket(k, [a, b], depth, height, { sprays: 1.1, size: 1.7, rough: 0.25 })
  },
}
export default place
