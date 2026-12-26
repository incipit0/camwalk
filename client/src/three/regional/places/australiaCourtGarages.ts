import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Behind Australia Court (w158283576), the five doors of w166944067 face
// a gap of just under 6 m. Return around the end wall to the private apron
// at w1421972116 in huntingdonGarageCourt. No through drive to Oxford Road
// appears on the 16 December 2026 map. The width, turn and concrete finish
// are estimated from the space between the garage rows.
export default {
  paint(k) {
    pave(
      k,
      [
        [-944.894, -1560.747],
        [-935.201, -1572.338],
        [-935.309, -1572.872],
        [-939.901, -1577.046],
        [-937.477, -1580.227],
        [-928.916, -1573.705],
        [-928.79, -1572.452],
        [-940.708, -1558.199],
        [-941.737, -1558.107],
      ],
      -0.027,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
