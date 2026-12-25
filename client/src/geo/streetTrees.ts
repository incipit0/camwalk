import type { Vec2 } from './index'

// On Sidgwick Avenue several of the imported tree points fall in
// the traffic lane. Keep the along-street spacing and the original seed,
// estimating stem positions on the verge beyond the 1.88 m footways.
// Each row is the source X and Z, optionally followed by the stem Z and the stem X.
const positions: [number, number, number?, number?][] = [
  // w3997769, then w1590428804, west to east
  [-601, 393.6],
  [-593.9, 402.1, 405.8],
  [-575.3, 401.5, 405.97],
  [-557.6, 401.7, 406.07],
  [-548.8, 394.8],
  [-539.1, 403.6, 405.8],
  [-529.8, 394.3],
  [-521.6, 402.2, 405.41],
  [-512.7, 393.6],
  [-506.2, 402.4, 405.07],
  [-497, 393.3],
  [-485.8, 403.8, 404.61],
  [-477.5, 394, 393.22],
  [-468.8, 403.2, 404.23],
  [-461.7, 392.4],
  [-452.5, 402.4, 403.69],
  [-442.2, 393.5, 392.09],
  [-433.3, 402.5, 402.95],
  [-424.8, 393, 391.42],
  [-415.8, 401.4, 402.28],
  [-400, 401.4, 401.67],
  // w134757107, in the pedestrian paving on Burleigh Street
  [1050, -217.3],
  [1077, -196.7],
  // w4040907. The mapped points fall in the traffic lane of Perne Road. The
  // stems are estimated on the verge behind its west footway.
  [2450.2, 1661.9, 1661.1, 2446.2],
  [2454.1, 1644, 1643.1, 2449.6],
  // w3959599. Likewise at the north end of Vinery Road, behind the east footway.
  [2432, 138.3, 139.75, 2434.1],
]

const key = (x: number, z: number) => Math.round(x * 10) * 131072 + Math.round(z * 10)
export const streetTrees = new Map<number, Vec2>(
  positions.map(([x, z, stem, across]) => [key(x, z), [across ?? x, stem ?? z]])
)
export function streetTree(x: number, z: number) {
  return streetTrees.get(key(x, z))
}
