import { city, type Vec2 } from '../geo'
import patches from '../geo/coreLawns.json'
import type { Kit } from './kit'

// tools/terrain/lawns.py numbers the existing map vertices in source
// order and appends the few intersections created by merging overlaps.
export function coreLawns(k: Pick<Kit, 'convexGround'>) {
  const points: Vec2[] = []
  for (const f of city.grass) {
    points.push(...f.points)
    for (const hole of f.holes ?? []) points.push(...hole)
  }
  points.push(...(patches.extra as Vec2[]))
  const data = atob(patches.rings)
  let ring: Vec2[] = []
  for (let i = 0; i < data.length; i += 2) {
    const word = data.charCodeAt(i) | (data.charCodeAt(i + 1) << 8)
    ring.push(points[word & 0x7fff])
    if (word & 0x8000) {
      k.convexGround(ring, -0.04, 'grass:#70a34e')
      ring = []
    }
  }
}
