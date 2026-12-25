import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Front of Westfield House: metres along it from its left end, then out towards Huntingdon Road. */
export const front = (u: number, v: number): Vec2 => [
  -592.5 + 0.7665 * u - 0.6422 * v,
  -1246 + 0.6422 * u + 0.7665 * v,
]
/** The boundary stands behind the mapped footway, whose middle is 11.3 m out. */
export const edge = 9.7
export const gate: Vec2 = [5.3, 9.1]
export const fence: Vec2[][] = [
  [front(0.3, edge), front(gate[0], edge)],
  [front(gate[1], edge), front(20.5, edge)],
]
export const side = [front(0.3, edge), front(0.3, 0.6)]

// Forecourt of Westfield House.
export default {
  bounds: [-600, -1248, -574, -1224],
  walls: [
    ['fence-left', fence[0], 0.12, 1.1],
    ['fence-right', fence[1], 0.12, 1.1],
    ['side', side, 0.6, 1.3],
  ],
  trees: [[...front(17.6, 7.6), 9, 7, 'Tilia']],
} satisfies PlacePlan
