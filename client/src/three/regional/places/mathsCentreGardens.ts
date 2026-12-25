import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { hedge, pave } from '../placeParts'
import { front, sides } from './plans/mathsCentreGardens'

// Front gardens on the south side of Madingley Road, from the cycle way to
// No. 31. Trees: Environment Agency 1 m first return survey, 11 December 2019.
// No open photograph shows this stretch, so the hedges, gateways and gravel
// drives are estimates in the manner of the gardens to the east. The house
// behind has no way in on the map. It shares the western drive here.
const drives: Vec2[][] = [
  [
    [-971.7, -812.3],
    [-968.3, -812.2],
    [-967.6, -807],
    [-968.4, -802.2],
    [-978.4, -803.9],
    [-978.3, -801.2],
    [-981, -801.7],
    [-982, -807.4],
    [-973, -807.6],
  ],
  [
    [-1001.7, -813.5],
    [-998.3, -813.3],
    [-996.9, -806],
    [-997.2, -798.2],
    [-1001.8, -799.1],
    [-1001.9, -802.2],
    [-1008, -803.5],
    [-1008.2, -807.5],
    [-1002.4, -807],
  ],
  [
    [-1032.7, -815.9],
    [-1029.3, -815.6],
    [-1028.6, -809],
    [-1029.4, -803],
    [-1037.5, -804.3],
    [-1038, -809.4],
    [-1033, -809.6],
  ],
  [
    [-1057.2, -820.9],
    [-1053.8, -820.1],
    [-1052.6, -800],
    [-1051.4, -785.8],
    [-1038, -783.6],
    [-1038.4, -777.7],
    [-1052.2, -779.8],
    [-1055.2, -783],
    [-1056, -800],
    [-1056.5, -810.4],
    [-1060.6, -809],
    [-1074.2, -810.2],
    [-1075, -807.6],
    [-1078.6, -808.2],
    [-1079.3, -813.4],
    [-1058, -814.9],
  ],
]

export default {
  *paint(k) {
    for (const drive of drives) {
      pave(k, drive, -0.034, 'aggregate:#cdb892')
      yield
    }
    for (const line of front) {
      hedge(k, line, 1.9, 1)
      yield
    }
    for (const line of sides) {
      hedge(k, line, 1.7, 0.8)
      yield
    }
  },
} satisfies Place
