import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { bridgeSection, deckSteps, silverFlagsEdge, silverFootway } from './bridgeProfile'
import type { Kit } from './kit'

type Point = [number, number, number]
type Edge = (offset: number, y: number) => Point
type Start = { point: Vec2; left: Edge; right: Edge }

// The bridge includes both overland ramps. End the last land span at the
// actual joint, not the OSM water's edge another 10.8 m along the road.
// Each strip connects a mitred street cross section to a deck cross section.
export function silverApproach(k: Kit, end: 'east' | 'west', start: Start) {
  const bridge = bridgeSection({ id: 'w13488289' })
  const { point, approach, height } = bridge
  const { centre, half, flags, kerb } = silverFootway
  const west = end === 'west'
  const t = west ? 1 + approach / deckSteps : -approach / deckSteps
  const deck = height(t)
  function at(v: number, layer: number): Point {
    const [x, z] = point(t, v)
    return [x, deck + layer - terrainHeight(x, z), z]
  }
  function panel(a: Point, b: Point, c: Point, d: Point, color: string) {
    k.tri(a, b, c, color)
    k.tri(a, c, d, color)
  }
  // Continue the bridge flag courses in the same metric coordinates.
  function uv(p: Point): Vec2 {
    const x = p[0] - bridge.x,
      z = p[2] - bridge.z
    return [x * bridge.s + z * bridge.c, x * bridge.c - z * bridge.s + bridge.half]
  }
  for (const side of [-1, 1]) {
    const street = side > 0 ? start.right : start.left
    const s = west ? -side : side
    const edge = centre + s * half
    const join: Edge = (offset, y) => at(edge + s * offset, y)
    const road: Point = [start.point[0], -0.008, start.point[1]]
    // Sample the end seam across the carriageway. A single long edge would
    // follow the terrain's crossfall between its two endpoints, opening
    // millimetre gaps against the straight underside of the deck.
    const tar = 'asphalt:#a7a49e'
    let last = join(0, 0.005)
    k.tri(road, street(0, -0.008), last, tar)
    for (let i = 1; i <= 8; i++) {
      const q = at(edge - (s * half * i) / 8, 0.005)
      k.tri(road, last, q, tar)
      last = q
    }
    panel(street(-0.21, -0.003), street(-0.065, -0.003), join(0, 0.008), join(-0.23, 0.008), 'stone:#858079')
    for (const [from, to] of [
      [0.31, 0.27],
      [0.445, 0.383],
    ])
      panel(
        street(-from - 0.025, 0.001),
        street(-from + 0.025, 0.001),
        join(-to, 0.012),
        join(-to - 0.042, 0.012),
        'marking:#d7b660'
      )
    const stone = 'stone:#b5aea5'
    panel(street(-0.065, -0.009), street(-0.065, 0.066), join(0.018, kerb), join(0, 0.007), stone)
    k.tri(street(-0.065, 0.066), street(-0.048, kerb), join(0.018, kerb), stone)
    panel(street(-0.048, kerb), street(0.135, kerb), join(0.182, kerb), join(0.018, kerb), stone)
    const back = side > 0 ? 2.18 : west ? 6.12 : 2.25
    const outer = silverFlagsEdge(t, s)
    const p = street(back, 0.059)
    const q = at(outer, flags)
    const a = street(0.135, 0.08),
      b = join(0.182, flags)
    k.tri(a, p, q, 'york:#d7cbb6', [uv(a), uv(p), uv(q)])
    k.tri(a, q, b, 'york:#d7cbb6', [uv(a), uv(q), uv(b)])
    panel(p, street(back, -0.086), at(outer, -0.086), q, stone)
  }
}
