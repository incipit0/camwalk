import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, nearest } from '../streetPlan'

// The generated reserves leave openings for bridges in the 2D map.
// Restore the missing stretches of fence at track level only. Match
// the offsets used by tools/region/build.py for roads, paths and rail.
const half = 2.15
const bridges = new Set([
  'w53664089',
  'w1558210078', // Hills Road
  'w4241931', // Mill Road
  'w4276093',
  'w4276095',
  'w1408673477', // Coldhams Lane
  'w3709356', // Carter Bridge
])
const crossings = region.roads
  .filter((way) => bridges.has(way.id))
  .flatMap((way) => {
    const path = ['cycleway', 'footway', 'steps', 'path'].includes(way.tags.highway)
    const width = (path ? 3 : 6) + half + 1
    return way.points.slice(1).map((b, i) => {
      const a = way.points[i]
      return { a, b, width }
    })
  })
type Segment = [Vec2, Vec2]
const tracks: Segment[] = []
for (const way of region.railways) {
  if (way.tags.bridge) continue
  for (let i = 1; i < way.points.length; i++) {
    const a = way.points[i - 1],
      b = way.points[i]
    const span = length(a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const candidates = crossings.filter(({ a, b, width }) => nearest(x, z, a, b) <= (span / 2 + width) ** 2)
    if (!candidates.length) continue
    // Clip to the cut with a metre of overlap beyond the reserve edge.
    const steps = Math.ceil(span)
    const point = (j: number): Vec2 => [a[0] + ((b[0] - a[0]) * j) / steps, a[1] + ((b[1] - a[1]) * j) / steps]
    let start = -1
    for (let j = 0; j <= steps; j++) {
      const [x, z] = point(j + 0.5)
      if (j < steps && candidates.some(({ a, b, width }) => nearest(x, z, a, b) <= width * width)) {
        if (start < 0) start = j
      } else if (start >= 0) {
        tracks.push([point(start), point(j)])
        start = -1
      }
    }
  }
}

const points = tracks.flat()
const left = Math.min(...points.map((p) => p[0])) - half,
  right = Math.max(...points.map((p) => p[0])) + half
const back = Math.min(...points.map((p) => p[1])) - half,
  front = Math.max(...points.map((p) => p[1])) + half
export function onRailwayBelowDeck(x: number, z: number, margin = 0) {
  if (x < left - margin || x > right + margin || z < back - margin || z > front + margin) return false
  return tracks.some(([a, b]) => nearest(x, z, a, b) < (half + margin) ** 2)
}

export const railFenceJoins: Segment[] = []
for (const [a, b] of tracks) {
  for (const side of [1, -1]) {
    const k = (side * half) / length(a, b)
    const dx = k * (b[1] - a[1]),
      dz = k * (a[0] - b[0])
    // Omit internal dividers between adjacent tracks in one reserve.
    if (onRailwayBelowDeck((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dz, -0.01)) continue
    railFenceJoins.push([
      [a[0] + dx, a[1] + dz],
      [b[0] + dx, b[1] + dz],
    ])
  }
}
