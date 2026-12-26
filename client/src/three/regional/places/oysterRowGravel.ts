import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Oyster Row. OpenStreetMap at 60b48e4c ends the gravel spur w3875396
// opposite the last pair of houses, about six metres short of the gates.
// Estimate a shared apron for the path and drive of w137334538, curving
// off the end of the gravel and clear of the garage backs.
export default {
  paint(k) {
    pave(
      k,
      [
        [1968.399, -1177.646],
        [1971.76, -1180.799],
        [1972.964, -1179.532],
        [1974.325, -1178.437],
        [1975.596, -1177.881],
        [1977.08, -1177.555],
        [1975.227, -1176.11],
        [1977.386, -1173.342],
        [1976.992, -1173.035],
        [1976.283, -1172.723],
        [1975.321, -1172.721],
        [1974.227, -1173.035],
        [1973.027, -1173.532],
        [1971.76, -1174.344],
        [1970.232, -1175.702],
      ],
      -0.027,
      'aggregate:#cdb892'
    )
  },
} satisfies Place
