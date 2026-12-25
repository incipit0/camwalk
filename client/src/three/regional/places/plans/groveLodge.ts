import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

/** The wall to Trumpington Street, then the lower one to Grove Lane. They meet at the corner. */
export const street: Vec2[] = [
  [221.5, 478.1],
  [237.6, 496.6],
  [247.8, 511],
  [248.4, 520.9],
]
export const lane: Vec2[] = [
  [248.4, 520.9],
  [231.6, 529.7],
  [214.7, 538.6],
  [200.6, 546],
]
export const hedge: Vec2[] = [
  [195.2, 533.2],
  [200.2, 543.9],
]
export const phone: Vec2 = [251.5, 517]
export const cabinets: Vec2[] = [
  [250.45, 519.25],
  [249.6, 519.7],
]
/** Middle of each parked car in the entrance court. */
export const cars: Vec2[] = [
  [196.4, 540.4],
  [193.7, 541.9],
]
/** Turn that points local +Z out of the garden across the lane, then along the court. */
export const across = 0.483,
  parked = 0.42

const box = ([x, z]: Vec2, w: number, d: number, yaw: number): [Vec2, Vec2, Vec2, Vec2] => {
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)]
}

export default {
  bounds: [167, 473, 262, 562],
  ways: ['w3993102'],
  unraised: ['w3993102'],
  trees: [
    [215, 485.5, 10, 6],
    [221, 489, 13, 9],
    [229, 490, 10, 8, 'Taxus'],
    [218, 493, 8, 6],
    [224, 493.5, 8, 6],
    [232.6, 496, 9, 7, 'Taxus'],
    [239, 503, 12, 8],
    [242.4, 506.4, 9, 6, 'Taxus'],
    [241.5, 511, 12, 7],
    [236, 514, 10, 5],
    [246.4, 514.6, 13, 6],
    [245.2, 518.6, 11, 5, 'Taxus'],
    [240, 523, 10, 8, 'Taxus'],
    [232, 525, 9, 8],
    [226, 528, 10, 7],
    [212, 532, 26, 11, 'Taxus'],
    [209, 538, 12, 7],
    [204, 529, 8.4, 5],
    [202, 541, 7.5, 6],
    [192, 549, 9, 6],
  ],
  walls: [
    ['street', street, 0.34, 2],
    ['lane', lane, 0.3, 1.7],
    ['hedge', hedge, 0.8, 1.2],
  ],
  solids: [
    ['pier', box([200.3, 546.15], 0.5, 0.5, across), 1.9],
    ['phone', box(phone, 0.92, 0.92, across), 2.4],
    ...cabinets.map((p, i): [string, ReturnType<typeof box>, number] => [
      'cabinet-' + i,
      box(p, 0.8, 0.5, across),
      1.2,
    ]),
    ...cars.map((p, i): [string, ReturnType<typeof box>, number] => [
      'car-' + i,
      box(p, 1.8, 4.3, parked),
      1.4,
    ]),
  ],
} satisfies PlacePlan
