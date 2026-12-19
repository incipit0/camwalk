import type { Feature, Vec2 } from '../geo'
import { bridges, length, roadWidth, yawOf } from './streetPlan'

// The river and banks share a datum in this model. These are estimated
// rises above it, with space for a standing punter at each crown.
export const woodenRise = 3.12
const rises: Record<string, number> = {
  w12727892: 3.23, // King's
  w13488289: 3.13, // Silver Street
  w25757308: 3.28, // Clare
  w143623493: 3.04, // Garret Hostel
  w148215555: woodenRise,
  w166155996: 3.32, // Trinity
}
export const raised = (f: Feature) => f.id in rises
export const deckSteps = 20
// Carry the road gradient onto land. A 12 m bus cannot follow a 3 m
// rise and fall within the 15 m between the mapped abutments.
const silverApproach = 14

// Pure coordinates shared by the physical deck, meshes and fixtures.
// Keep this independent of CitySurface, which assembles fixture collisions.
export function bridgeSection(f: Feature) {
  const a = f.points[0],
    b = f.points[f.points.length - 1]
  const silver = f.id === 'w13488289',
    wood = f.id === 'w148215555',
    garret = f.id === 'w143623493'
  const w = silver ? 4.73 : roadWidth(f) / 2,
    h = rises[f.id]
  const angle = yawOf(a, b)
  const point = (t: number, v: number): Vec2 => [
    a[0] + (b[0] - a[0]) * t + Math.sin(angle) * (v - (silver ? 0.54 : 0)),
    a[1] + (b[1] - a[1]) * t + Math.cos(angle) * (v - (silver ? 0.54 : 0)),
  ]
  function height(t: number) {
    const u = Math.abs(2 * t - 1)
    if (wood) return 0.036 + h * (1 - u * u)
    if (silver) {
      // Two tangent parabolas, flatter where the overhang reaches the
      // ground. The crest meets the descent a third of the way along.
      const v = u / (1 + (2 * silverApproach) / deckSteps)
      return 0.036 + h * (v < 1 / 3 ? 1 - 3 * v * v : 1.5 * (1 - v) ** 2)
    }
    // Round off the crown while limiting the grades near the banks.
    const r = 0.45
    return 0.036 + h * (u < r ? 1 - (u * u) / (r * (2 - r)) : (2 * (1 - u)) / (2 - r))
  }
  // Bottom of the arch. The stonework deepens towards the springings.
  const soffit = (t: number) => height(t) - (wood ? 0.31 : garret ? 0.29 : 0.41 + 1.25 * (2 * t - 1) ** 2)
  const approach = silver ? silverApproach : 0
  return { point, w, height, soffit, angle, approach }
}

// Project onto each local span once per query. Interpolate the actual
// facets, so a player can never fit through the smooth curve but clip the
// chord below it. No per-frame allocation or searches through the map.
const spans = bridges.filter(raised).map((f) => {
  const { point, w, height, soffit, angle, approach } = bridgeSection(f)
  const [x, z] = point(0.5, 0)
  const half = length(f.points[0], f.points.at(-1)!) / 2
  return { x, z, c: Math.cos(angle), s: Math.sin(angle), half, w, height, soffit, approach }
})

function elevation(x: number, z: number, below: boolean, margin: number) {
  for (const span of spans) {
    const dx = x - span.x,
      dz = z - span.z
    if (Math.abs(dx * span.s + dz * span.c) > span.w + margin + (below ? 0.3 : 1e-8)) continue
    const u = (dx * span.c - dz * span.s) / span.half
    const end = below ? 1 : 1 + (2 * span.approach) / deckSteps
    if (Math.abs(u) > end + margin / span.half + 1e-8) continue
    if (below && Math.abs(u) >= 1) return 0
    const step = ((1 + u) * deckSteps) / 2
    const i = Math.floor(step)
    const sample = below ? span.soffit : span.height
    const a = sample(i / deckSteps),
      b = sample((i + 1) / deckSteps)
    return Math.max(0, a + (b - a) * (step - i))
  }
}

export const camDeckHeight = (x: number, z: number) => elevation(x, z, false, 0)
// Includes the overhanging rails and optional extra margin around the span.
export const camHeadroom = (x: number, z: number, margin = 0) => elevation(x, z, true, margin) ?? Infinity

// The mapped steps w165371915 leave Silver Street beside The Anchor.
// Keep the top flush at the footway centreline and the bottom clear of
// the existing landing. The tread count and width are estimates.
export const anchorSteps = (() => {
  const { point, w, height } = bridgeSection(bridges.find((f) => f.id === 'w13488289')!)
  const middle = -0.2,
    run = 2.1
  const side = (v: number, progress: number) => point(middle + v * 0.05, -w - run * progress)
  return { side, rise: height(middle), run }
})()
