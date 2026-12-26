import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// French's Road. The 16 December 2026 map places two banks of garages,
// w167062632 and w167062635, 6.9 m apart. Estimate a tarmac apron
// between the facing doors. The map shows no drive through the gap
// to w4076027, so stop at the ends of the banks.
export default {
  paint(k) {
    pave(
      k,
      [
        [-159.5, -1537.8],
        [-145, -1534.6],
        [-146, -1527.8],
        [-160.5, -1531],
      ],
      -0.028,
      'asphalt:#aaa6a0'
    )
  },
} satisfies Place
