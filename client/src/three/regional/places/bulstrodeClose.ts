import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Gravel from the mapped end of Bulstrode Gardens to the drives of Nos. 7, 8 and 9. The view from the
// air of about 2003 at https://www.cullinanstudio.com/project-cms has gravel at the drives of the
// close. The shape of this end is an estimate.
export default {
  *paint(k) {
    pave(
      k,
      [
        [-1304.1, -717.9],
        [-1295.6, -715.2],
        [-1293.1, -706.6],
        [-1295, -704.4],
        [-1299.6, -709.2],
        [-1300.8, -700.2],
        [-1303.2, -701.4],
        [-1304.6, -707.2],
        [-1311.6, -708.6],
        [-1319.2, -710.8],
        [-1321.4, -712.2],
        [-1318.4, -713.9],
        [-1311.6, -711.8],
        [-1306.2, -714.4],
      ],
      -0.034,
      'aggregate:#cdb892'
    )
    yield
  },
} satisfies Place
