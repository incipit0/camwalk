import type { PlacePlan } from '../../places'

// Each Sheffield stand sits in the strip between the River Lane pavement
// and the separate path along the centre. Keep the gaps open between them.
export default {
  bounds: [1680, -731, 1688, -703],
  walls: [
    [
      'stand-north',
      [
        [1683.02, -727.793],
        [1683.738, -728.336],
      ],
      0.07,
      0.78,
    ],
    [
      'stand-middle',
      [
        [1683.683, -726.915],
        [1684.401, -727.458],
      ],
      0.07,
      0.78,
    ],
    [
      'stand-south',
      [
        [1684.347, -726.038],
        [1685.064, -726.581],
      ],
      0.07,
      0.78,
    ],
  ],
} satisfies PlacePlan
