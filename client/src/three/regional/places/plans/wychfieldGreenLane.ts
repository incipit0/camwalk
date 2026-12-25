import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]

/** Metres up the straight of Storey's Way, then north of its middle. */
export const at = (s: number, q: number): Vec2 => [
  -946.5 - 0.8947 * s + 0.4466 * q,
  -1157.3 - 0.4466 * s - 0.8947 * q,
]

// Both ranges have one design. Bays stand at these distances from the street gable.
type Bay = [d: number, kind: 'stair' | 'window']
export const eastBays: Bay[] = [
  [6.5, 'stair'],
  [17, 'stair'],
  [41.6, 'window'],
  [45.4, 'stair'],
  [55.8, 'stair'],
]
export const westBays: Bay[] = [
  [12.6, 'window'],
  [18.8, 'window'],
  [25.7, 'stair'],
  [31.3, 'window'],
  [36.2, 'stair'],
  [43.1, 'window'],
  [49.4, 'window'],
]
/** Projection of a stair bay, less beside the narrow path east of K to P. */
export const reach = (range: 'kp' | 'ej', side: 1 | -1) => (range === 'kp' && side > 0 ? 1.15 : 1.5)
export const shallow = 0.8
/** Length of a landing with its steps. */
export const flight = 1.95

const ranges = {
  kp: { a: [-932.9, -1167.65], u: [0.4419, -0.897], half: 5.79 },
  ej: { a: [-959.65, -1180.8], u: [0.4595, -0.8882], half: 5.63 },
}
/** Metres from the street gable of a range, then out from its east (1) or west (-1) wall. */
export const beside = (range: 'kp' | 'ej', side: 1 | -1, d: number, out: number): Vec2 => {
  const {
      a: [x, z],
      u: [ux, uz],
      half,
    } = ranges[range],
    r = side * (half + out)
  return [x + ux * d - uz * r, z + uz * d + ux * r]
}

const solids: [string, Four, number][] = (['kp', 'ej'] as const).flatMap((range) =>
  ([1, -1] as const).flatMap((side) =>
    (side > 0 ? eastBays : westBays).flatMap(([d, kind]): [string, Four, number][] => {
      const box = (from: number, to: number, near: number, far: number): Four => [
        beside(range, side, from, near),
        beside(range, side, to, near),
        beside(range, side, to, far),
        beside(range, side, from, far),
      ]
      const name = range + (side > 0 ? '-east-' : '-west-') + d,
        p = kind === 'stair' ? reach(range, side) : shallow
      const bay: [string, Four, number] = [name, box(d - 1.5, d + 1.76, 0, p + 0.2), 3]
      return kind === 'stair' ? [bay, [name + '-steps', box(d + 0.35, d + 1.7, p, p + flight), 0.9]] : [bay]
    })
  )
)

/** Corners of the Round Court stair and the two posts below the entrance box. */
const round = (s: number, t: number): Vec2 => [-980.5 + 0.887 * s - 0.462 * t, -1208.5 + 0.462 * s + 0.887 * t]
const roundBox = (s: number, S: number, t: number, T: number): Four => [
  round(s, t),
  round(S, t),
  round(S, T),
  round(s, T),
]
export const roundPosts: Vec2[] = [
  [-12.3, -1.1],
  [-12.3, -5.4],
]

// The first word of each name tells ../wychfieldGreenLane.ts what to draw.
export default {
  bounds: [-1015, -1239, -897, -1149],
  homes: ['w165746360', 'w165746361', 'w165746362'],
  ways: [
    'w103374558',
    'w103374558.2',
    'w103374555',
    'w165746370',
    'w165746371',
    'w165746372',
    'w165746380',
    'w165746381',
    'w4938287',
    'w4938295',
    'w4938296',
  ],
  closed: ['w165746372'],
  trees: [
    // East of K to P
    [-897.5, -1204.6, 10, 9],
    [-899.7, -1196.6, 8.6, 8],
    [-906, -1186.8, 8.7, 8],
    [-910.3, -1177.9, 6.1, 6],
    [-915.5, -1170.1, 8.4, 7],
    // Behind the front hedge
    [-926, -1156.6, 12, 9],
    [-937.3, -1162.9, 12.5, 9],
    [-967, -1176.4, 13, 9],
    [...at(47.8, 7.5), 10, 7],
    [-1001.5, -1196, 10.5, 8],
    // Honey locust in the garden, then two in the court
    [-946.4, -1176, 5.6, 5],
    [-960.3, -1212.4, 4.3, 4],
    [-965.3, -1213.5, 4.5, 4],
  ],
  walls: [
    ['beech-east', [at(3.3, 6.4), at(-23, 6.4)], 1.2, 2.05],
    ['beech-stone', [at(18.65, 6.4), at(12.3, 6.4)], 1.2, 2.05],
    ['beech-west', [at(70.5, 6.4), at(19.35, 6.4)], 1.2, 2.05],
    ['yew-east', [at(3.8, 5.9), at(3.8, 9.7)], 1, 2],
    ['yew-west', [at(11.8, 5.9), at(11.8, 9.7)], 1, 2],
    ['gate', [at(4.3, 9.5), at(11.3, 9.5)], 0.4, 2],
    ['rail', [at(64.6, 7), at(64.6, 10.85)], 0.15, 1.9],
    // Low walls where the garden begins, and across the head of the middle lawn
    ['low-ej', [at(11.6, 14.3), at(15.6, 14.3)], 0.35, 0.5],
    ['low-kp', [at(4.1, 14.3), at(-0.6, 14.3)], 0.35, 0.5],
    ['low-lawn', [at(9.5, 14.5), at(6.2, 14.5)], 0.35, 0.4],
  ],
  solids: [
    ...solids,
    ['milestone', [at(18.65, 5.7), at(19.35, 5.7), at(19.35, 7), at(18.65, 7)], 1.4],
    ['pier', [at(64.4, 10.85), at(64.8, 10.85), at(64.8, 11.75), at(64.4, 11.75)], 2.1],
    ['leaf', [at(63.3, 13.62), at(64.7, 13.62), at(64.7, 13.82), at(63.3, 13.82)], 1.9],
    ['round-stair', roundBox(3.1, 4.6, 7.9, 11.1), 3],
    ['round-steps', roundBox(4.6, 6.6, 9.9, 11.3), 0.9],
    ...roundPosts.map(([s, t], i): [string, Four, number] => [
      'post-' + i,
      roundBox(s - 0.2, s + 0.2, t - 0.2, t + 0.2),
      3,
    ]),
  ],
} satisfies PlacePlan
