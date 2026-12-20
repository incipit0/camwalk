import type { Feature, Vec2 } from '../../geo'
import { length, nearest, streetAxes } from '../streetPlan'

type StreetSpan = { f: Feature; index: number }

// Choose a front from the measured outline and nearby carriageways. Test
// which side faces the road to avoid doors on the back of terraced rows.
function facing({ points }: Feature, nearby: readonly StreetSpan[], partyWalls: WeakSet<Vec2>, range: number) {
  const orientation = Math.sign(
    points.reduce((total, [x, z], i) => {
      const [u, v] = points[(i + 1) % points.length]
      return total + x * v - u * z
    }, 0)
  )
  let best = range ** 2,
    front: Vec2 | undefined,
    road: StreetSpan | undefined
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      w = length(a, b)
    if (w < 2.41 || partyWalls.has(a)) continue
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const nx = (orientation * (b[1] - a[1])) / w,
      nz = (orientation * (a[0] - b[0])) / w
    for (const span of nearby) {
      const { f, index } = span
      const p = f.points[index],
        q = f.points[index + 1]
      const d = nearest(x, z, p, q)
      if (d < best && nearest(x + nx, z + nz, p, q) < d - Math.sqrt(d)) {
        front = a
        road = span
        best = d
      }
    }
  }
  return { front, road }
}

// Allow about 2.5 m of footway beyond the usual 2.5 m half-width.
const walkRange = 5
function pedestrianStreets() {
  const spans: StreetSpan[] = []
  let west = Infinity,
    east = -Infinity,
    north = Infinity,
    south = -Infinity
  for (const f of streetAxes) {
    const { highway, name, bridge, tunnel, access } = f.tags
    if (highway !== 'pedestrian' || !name || bridge || tunnel || access === 'private' || access === 'no')
      continue
    for (const [i, [x, z]] of f.points.entries()) {
      west = Math.min(west, x - walkRange)
      east = Math.max(east, x + walkRange)
      north = Math.min(north, z - walkRange)
      south = Math.max(south, z + walkRange)
      if (i) spans.push({ f, index: i - 1 })
    }
  }
  return { spans, west, east, north, south }
}

let walks: ReturnType<typeof pedestrianStreets> | undefined

// St John's Street continues as a core pedestrian way past regional shops.
// Use the axis only to select an elevation. Ground, kerbs and the walking
// route stay with the road's owner. Keep the search close to the shop row
// so a shared wall cannot move an entrance onto a long rear return.
export function streetFrontage(
  b: Feature,
  nearby: readonly StreetSpan[],
  partyWalls: WeakSet<Vec2>,
  hasDetail: (id: string) => boolean
) {
  const local = facing(b, nearby, partyWalls, 24)
  if (local.front || b.tags.building !== 'retail' || hasDetail(b.id)) return local
  const { spans, west, east, north, south } = (walks ??= pedestrianStreets())
  if (
    b.points.every(([x]) => x < west) ||
    b.points.every(([x]) => x > east) ||
    b.points.every(([, z]) => z < north) ||
    b.points.every(([, z]) => z > south)
  )
    return local
  return facing(b, spans, partyWalls, walkRange)
}
