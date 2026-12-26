import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Eights Marina, OSM 16 Dec 2026. The private service lanes give the
// approaches and the four footprints give the limits of the door fronts.
// Estimate the extent of the concrete and the turns past the end bays.
// Leave the grass beside Cutter Ferry Path outside the courts.
const concrete = 'asphalt:#c2bab0'

export default {
  *paint(k) {
    // East face of w179834020 up to the west edge of w272542813.
    pave(
      k,
      [
        [1282.2, -827.1],
        [1274.7, -859.6],
        [1277.64, -860.1],
        [1284.56, -827.65],
      ],
      -0.027,
      concrete
    )
    yield
    // Across the same lane, a narrow lip at w179834035 opens out in
    // front of its northernmost door, just beyond the end of the lane.
    pave(
      k,
      [
        [1280.5, -865],
        [1288.7, -827],
        [1288.26, -826.91],
        [1281.01, -860.88],
        [1277.74, -860.19],
        [1276.98, -863.73],
        [1277.26, -864.28],
      ],
      -0.027,
      concrete
    )
    yield
    // The two west faces of w179834020 step around a recess on the
    // dogleg of w135570375. Follow the turn as far as the short return.
    pave(
      k,
      [
        [1269.5, -858.4],
        [1271.9, -847.8],
        [1264.8, -846.2],
        [1268.9, -828.4],
        [1267.93, -828.18],
        [1263.81, -846.07],
        [1268.17, -857.27],
        [1268.7, -858.22],
      ],
      -0.027,
      concrete
    )
    yield
    // The four bays of w179834021 share a short court opening south to
    // w272542812. Keep a verge between the court and the eastern lane.
    pave(
      k,
      [
        [1259.65, -823.01],
        [1259, -824.2],
        [1253.3, -834.8],
        [1257.65, -837.12],
        [1258.68, -835.95],
        [1264.46, -825.23],
      ],
      -0.027,
      concrete
    )
    yield
    // The short pair w179834024 faces w272542812 directly.
    pave(
      k,
      [
        [1238.6, -815.7],
        [1244.7, -818.6],
        [1245.68, -816.54],
        [1239.55, -813.71],
      ],
      -0.027,
      concrete
    )
  },
} satisfies Place
