import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** The curved court of the house at the end of Fuller Way, open to the south. */
export const court: Vec2[] = [
  [-781.6, -960.3],
  [-780.2, -962.3],
  [-778.3, -963.2],
  [-776.3, -963.9],
  [-773.5, -963.4],
  [-771.4, -962],
  [-770.5, -960.2],
  [-770.2, -957.9],
  [-770.9, -955.8],
]

export default {
  bounds: [-783, -965, -769, -954],
  homes: ['w148315468'],
} satisfies PlacePlan
