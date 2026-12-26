import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Behind Histon Road, OSM 16 December 2026. The long face of workshop
// w136200505 stands about 3.2 m back from driveway w116970450. Follow
// the stepped corner to the side door beside parking area w116970458.
// The concrete finish and width of this return are estimates.
export default {
  paint(k) {
    pave(
      k,
      [
        [-560.09, -1653.58],
        [-522, -1637.29],
        [-520.29, -1641.18],
        [-518.49, -1640.48],
        [-511.75, -1656.19],
        [-510.7, -1655.74],
        [-509.89, -1654.98],
        [-519.43, -1632.67],
        [-561.42, -1650.47],
      ],
      -0.029,
      'asphalt:#b7b4aa'
    )
  },
} satisfies Place
