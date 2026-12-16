import type { Vec2 } from '../../geo'

// Centreline between the midpoints of the two long elevations of w12688565.
// Historic England 1000624 describes an open gatehall between the two lawns.
export const gibbsId = 'w12688565'
export const gateRadius = 2.786
export const spring = 3.68
export const gateDepth = Math.hypot(14.08, 1.48)
const dx = 14.08 / gateDepth
const dz = -1.48 / gateDepth
export const offset = (x: number, z: number) => dx * (z + 28.75) - dz * (x + 106.36)
export function passageEdge(side: number, extension = 0.24): [Vec2, Vec2] {
  const along = (distance: number): Vec2 => [
    -106.36 + dx * distance - dz * side,
    -28.75 + dz * distance + dx * side,
  ]
  return [along(-gateDepth / 2 - extension), along(gateDepth / 2 + extension)]
}

// Retain the survey's small changes in bearing. Split only edges that
// actually cross a jamb. Used for both the visible skin and Rapier.
export function wallSegments(id: string, a: Vec2, b: Vec2, visit: (a: Vec2, b: Vec2, base: number) => void) {
  if (id !== gibbsId) return visit(a, b, 0)
  const start = offset(...a),
    end = offset(...b)
  const cuts = [0, 1]
  if (end !== start)
    for (const s of [-gateRadius, gateRadius]) {
      const t = (s - start) / (end - start)
      if (t > 0 && t < 1) cuts.push(t)
    }
  cuts.sort((x, y) => x - y)
  let from = a
  for (const t of cuts.slice(1)) {
    const to: Vec2 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
    const open = Math.abs(offset(...from) + offset(...to)) < 2 * gateRadius
    visit(from, to, open ? spring + gateRadius : 0)
    from = to
  }
}
