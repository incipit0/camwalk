import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The garden ends come from the mapped fronts in w1576150867.ts and
// w4008109.ts. The shared walk and drive edges between those ends and
// the back of each footway are estimated. Keep them under both surfaces.
const flags = 'flags:#cfc8ba',
  block = 'herringbone:#b9a493'

export default {
  *paint(k) {
    // Whytford Close. Turn in to the last door at the west end. Follow
    // the four deeper plots and return to the kerb across the green.
    pave(
      k,
      [
        [1362.764, -1078.621],
        [1352.2, -1071.165],
        [1351.11, -1069.4],
        [1350.15, -1068.74],
        [1350.02, -1068.93],
        [1350.02, -1071.327],
        [1361.374, -1079.342],
        [1361.411, -1083.114],
        [1362.797, -1083.1],
      ],
      -0.031,
      flags
    )
    yield
    // The last two drives on the loop have straight ends. Follow the
    // bend of w4008110 at w803111689, then the turn onto w4008109 at
    // w131414424. A rectangular extension would reach the carriageway.
    pave(
      k,
      [
        [1440.807, -1134.107],
        [1437.943, -1132.257],
        [1436.543, -1134.424],
        [1436.427, -1134.349],
        [1436.154, -1130.768],
        [1440.959, -1133.872],
      ],
      -0.031,
      block
    )
    pave(
      k,
      [
        [1436.076, -1128.29],
        [1435.919, -1127.944],
        [1433.298, -1124.352],
        [1433.391, -1121.389],
        [1434.544, -1121.133],
        [1438.887, -1123.938],
      ],
      -0.031,
      block
    )
    yield
    // The park-side doorway of w131414428 meets the recreation path
    // at a slight angle. Slip the last flag under the asphalt of w4008138.
    pave(
      k,
      [
        [1391.084, -1206.581],
        [1389.918, -1205.902],
        [1390.074, -1205.634],
        [1391.24, -1206.313],
      ],
      -0.033,
      flags
    )
  },
} satisfies Place
