import type { Vec2 } from './index'

// In w3993061 the clear line passes west of the bikes and trade bins in
// MarketLanes.ts. Use the checked diagonals only here, inside Parsons Court.
export const parsonsPassage: Vec2[] = [
  [138.5, -35.1],
  [140.9, -32.7],
]

// The mapped gate n1443478323 is a point. Estimate its span between the
// corner of No. 4 (w131662342) and the wall return at the hall (w780634447).
export const parsonsGate: [Vec2, Vec2] = [
  [146.25, -13.21],
  [150.26, -8.08],
]
export const parsonsGateHeight = 1.9

export const coreJunctions: Record<string, Vec2> = {
  // Junction of w93900102 and w3993061, before the private gate n1443478323.
  "Dead Man's Alley": [152.9, -13.36],
}
