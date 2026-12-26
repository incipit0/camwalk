import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Signet Court offices. The 2017 directions show the turn into the court. Estimate the
// flagged approaches from the office fronts to the service lanes on the 16 December
// 2026 map. Leave both passages and the lawn beside the drive intact.
// https://www.wavefx.co.uk/download/wavefx_map.pdf#page=1
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // w296886729, w296886728 and w296886015 face the bend in w120447050.
    pave(
      k,
      [
        [2223.487, -1100.759],
        [2228.988, -1105.709],
        [2230.557, -1107],
        [2232.962, -1104.328],
        [2232.517, -1104.345],
        [2225.625, -1098.384],
      ],
      -0.026,
      flags
    )
    yield
    // The side entrance of w296886730 turns back to the same court.
    pave(
      k,
      [
        [2210.94, -1102.139],
        [2209.8, -1103.427],
        [2211.659, -1105.075],
        [2221.105, -1094.418],
        [2219.836, -1093.347],
        [2211.558, -1102.687],
      ],
      -0.026,
      flags
    )
    yield
    // w171931900, the office beside the arch and the two side doors on w120447022.
    pave(
      k,
      [
        [2272.433, -1111.933],
        [2273.495, -1110.605],
        [2270.992, -1108.603],
        [2272.048, -1107.283],
        [2270.685, -1106.346],
        [2268.642, -1108.9],
      ],
      -0.026,
      flags
    )
    yield
    pave(
      k,
      [
        [2277.658, -1101.66],
        [2278.496, -1100.615],
        [2277.428, -1099.757],
        [2276.659, -1100.859],
      ],
      -0.026,
      flags
    )
    yield
    pave(
      k,
      [
        [2282.547, -1095.57],
        [2283.38, -1094.533],
        [2281.851, -1093.306],
        [2281.096, -1094.405],
      ],
      -0.026,
      flags
    )
    yield
    // The two short returns to Swann’s Road w51285822.
    pave(
      k,
      [
        [2288.722, -1112.119],
        [2287.89, -1113.156],
        [2290.315, -1115.103],
        [2291.085, -1114.015],
      ],
      -0.026,
      flags
    )
    yield
    pave(
      k,
      [
        [2284.04, -1121.302],
        [2282.941, -1122.69],
        [2284.039, -1123.559],
        [2285.09, -1122.134],
      ],
      -0.026,
      flags
    )
    yield
    // Small landing on w296903515 at the turn in w120447050.
    pave(
      k,
      [
        [2213.648, -1087.614],
        [2214.624, -1088.488],
        [2215.586, -1087.308],
        [2214.661, -1086.481],
      ],
      -0.026,
      flags
    )
  },
} satisfies Place
