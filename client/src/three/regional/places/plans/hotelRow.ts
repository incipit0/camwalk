import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Points on the pavement before the hotel, by their distance along its front and out from it. */
export const before = (u: number, out: number): Vec2 => [
  271.6 + 0.43955 * u - 0.89821 * out,
  520.6 + 0.89821 * u + 0.43955 * out,
]
/** Spear railings round the basement areas. Each line starts and ends at the front. */
export const railings: Vec2[][] = [
  [
    [0.12, 0],
    [0.12, 1],
    [3.4, 1],
    [3.4, 0],
  ],
  [
    [9.95, 0],
    [9.95, 1],
    [19, 1],
    [19.75, 0.85],
    [20.25, 0.45],
    [20.4, 0],
  ],
  [
    [23.6, 0],
    [23.75, 0.45],
    [24.25, 0.85],
    [25, 1],
    [26.75, 1],
    [26.75, 0],
  ],
]
/** Tall planters by the walls. Two more stand on the main steps. */
export const tubs = [7.35, 27.85, 31.12, 41.35]
/** Middle and half width of each flight, then how far it reaches out. */
export const steps: [u: number, half: number, out: number][] = [
  [22, 1.45, 1.5],
  [9.2, 0.7, 0.62],
]
/** Red telephone box on the street side of the railings beside Browns. */
export const phone: Vec2 = [252.75, 486.05]
export const phoneTurn = -1.117

/** Olive tubs before the colonnade of Browns, then the two tubs at the door of the Judge. */
const pots: Vec2[] = [
  [257.3, 493.65],
  [258.47, 496.03],
  [260.24, 499.68],
  [281.08, 447.3],
  [283.48, 452.31],
]

type Quad = [Vec2, Vec2, Vec2, Vec2]
const box = ([a, b]: Vec2, [near, far]: Vec2): Quad => [
  before(a, near),
  before(b, near),
  before(b, far),
  before(a, far),
]
const [c, s] = [0.47 * Math.cos(phoneTurn), 0.47 * Math.sin(phoneTurn)]

export default {
  bounds: [250, 483, 292, 561],
  homes: ['w166254836', 'w134053930', 'w166254835'],
  solids: [
    ['area-0', box([0.05, 3.45], [0, 1.1]), 1.2],
    ['area-1', box([9.9, 19.9], [0, 1.1]), 1.2],
    ['area-2', box([24.1, 26.85], [0, 1.1]), 1.2],
    ...steps.map(([u, half, out], i): [string, Quad, number] => [
      'steps-' + i,
      box([u - half, u + half], [0, out]),
      0.9,
    ]),
    ...tubs.map((u, i): [string, Quad, number] => ['tub-' + i, box([u - 0.3, u + 0.3], [0.05, 0.65]), 1.2]),
    ...pots.map(([x, z], i): [string, Quad, number] => [
      'pot-' + i,
      [
        [x - 0.3, z],
        [x, z - 0.3],
        [x + 0.3, z],
        [x, z + 0.3],
      ],
      1.2,
    ]),
    [
      'phone',
      [
        [phone[0] - c - s, phone[1] + s - c],
        [phone[0] + c - s, phone[1] - s - c],
        [phone[0] + c + s, phone[1] - s + c],
        [phone[0] - c + s, phone[1] + s + c],
      ],
      2.5,
    ],
  ],
} satisfies PlacePlan
