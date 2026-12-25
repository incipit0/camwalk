import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/**
 * Metres on the avenue. U runs north from the south-east corner of the Ray
 * Dolby Centre and V runs west, so the road lies at negative V.
 */
export type UV = [u: number, v: number]
export const at = ([u, v]: UV): Vec2 => [
  -1821.5 + 0.25375 * u - 0.96727 * v,
  -800.1 - 0.96727 * u - 0.25375 * v,
]
const post = ([u, v]: UV, r = 0.1): [Vec2, Vec2, Vec2, Vec2] => [
  at([u - r, v - r]),
  at([u - r, v + r]),
  at([u + r, v + r]),
  at([u + r, v - r]),
]

// Mapped limes. The shared tree list already draws them.
export const limes: UV[] = [
  [-138, -23.4],
  [-137, -10.5],
  [-128.5, -23.4],
  [-126.1, -10.1],
  [-119.3, -10.1],
  [-119, -23.5],
  [-109.5, -23.5],
  [-102.4, -10],
  [-100, -23.5],
  [-91.7, -9.9],
  [-90.8, -23],
  [-74.3, -10],
  [-72.8, -23.6],
  [-49.8, -23.3],
  [-49.4, -10.1],
  [-41.2, -23.3],
  [-41.1, -10.1],
  [-32.7, -10],
  [-32.6, -23.3],
  [-24.4, -10.1],
  [-24.2, -23.4],
  [-16.1, -10.1],
  [-15.6, -23.4],
  [-7.8, -10.1],
  [-7, -23.3],
  [0.5, -10.1],
  [1.6, -23.4],
  [8.9, -10.2],
  [10.1, -23.4],
  [22.8, -9.7],
  [24.5, -23.7],
  [30.6, -9.9],
  [31.1, -23.4],
  [41.1, -10],
  [47.5, -10.2],
  [55.5, -10.2],
  [55.7, -23.5],
  [71.3, -23.9],
  [72.2, -11.2],
  [84.7, -25.7],
  [86, -11.3],
  [95.1, -26.6],
  [96.4, -11.3],
  [104.9, -26.8],
  [107.1, -11.2],
  [115.2, -10.9],
  [116, -26.8],
  [122.6, -27.1],
]
/** Columns stand just behind the kerb. Those on the west side continue to Madingley Road. */
export const lamps: UV[] = [
  [-160, -11.9],
  [-132.5, -11.9],
  [-106, -11.9],
  [-81, -11.9],
  [-54, -11.9],
  [-28.5, -11.9],
  [-3.6, -11.9],
  [16.5, -11.9],
  [44.3, -12],
  [80, -14.4],
  [101.5, -14],
  [124.5, -12.7],
  [-161.5, -21.2],
  [-133.4, -21.2],
  [-104.7, -21.2],
  [-81.5, -21.2],
]
/** Bus shelters by their centre, open towards the kerb at `kerb`. */
export const shelters: { u: number; v: number; kerb: number; path: number }[] = [
  { u: -131.3, v: -9.4, kerb: -12.7, path: -7 },
  { u: -143.5, v: -22.4, kerb: -20.3, path: -26.6 },
]
export const flags: UV[] = [
  [-127.8, -12.1],
  [-147, -20.9],
]
/** Runs of planting and cycle hoops along the front of the Ray Dolby Centre. */
export const frontRuns: [from: number, to: number][] = [
  [0.8, 56.8],
  [67.2, 78.6],
]
/** Low light posts, one before each fin. */
export const frontLights = Array.from({ length: 21 }, (_, i): UV => [4.68 + i * 3.581, -0.7])

export default {
  bounds: [-1864, -957, -1740, -620],
  ways: [
    'w265166590',
    'w972034161',
    'w1388399072',
    'w32943348',
    'w1307754974',
    'w1104719925',
    'w1104719926',
    'w4195853',
    'w537990972',
    'w1307754975',
    'w1307754973',
    'w1307754971',
    'w1307754972',
    'w502764238',
    'w1236614967',
    'w164348396',
    'w164365680',
  ],
  // Both footways of the avenue are separate mapped paths behind the verges.
  unraised: ['w265166590', 'w972034161', 'w1388399072'],
  mouths: { w4195859: 5, w53600490: 5 },
  walls: [
    ...shelters.map(({ u, v, kerb }, i): [string, Vec2[], number, number] => {
      const s = Math.sign(kerb - v)
      const line: UV[] = [
        [u - 1.8, v + 0.6 * s],
        [u - 1.8, v - 0.65 * s],
        [u + 1.8, v - 0.65 * s],
        [u + 1.8, v + 0.6 * s],
      ]
      return ['shelter-' + i, line.map(at), 0.12, 2.4]
    }),
    ...frontRuns.map(([a, b], i): [string, Vec2[], number, number] => [
      'front-' + i,
      [at([a, -2.95]), at([b, -2.95])],
      1.7,
      0.8,
    ]),
  ],
  solids: [
    ...limes.map((p, i): [string, ReturnType<typeof post>, number] => ['lime-' + i, post(p, 0.2), 3]),
    ...lamps.map((p, i): [string, ReturnType<typeof post>, number] => ['lamp-' + i, post(p), 3]),
    ...flags.map((p, i): [string, ReturnType<typeof post>, number] => ['stop-' + i, post(p, 0.07), 2.8]),
    ...frontLights.map((p, i): [string, ReturnType<typeof post>, number] => ['light-' + i, post(p, 0.08), 0.9]),
  ],
} satisfies PlacePlan
