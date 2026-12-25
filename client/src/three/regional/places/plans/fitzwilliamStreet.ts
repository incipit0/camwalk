import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres east along the street from its mapped west end, then south of its axis. */
export const st = (s: number, o: number): Vec2 => [
  185.8 + 0.85593 * s + 0.51711 * o,
  415.4 - 0.51711 * s + 0.85593 * o,
]
type Solid = NonNullable<PlacePlan['solids']>[number]
const block = (name: string, [s, S]: Vec2, [o, O]: Vec2, height: number): Solid => [
  name,
  [st(s, o), st(S, o), st(S, O), st(s, O)],
  height,
]
const post = (name: string, [s, o]: Vec2, height = 3) =>
  block(name, [s - 0.1, s + 0.1], [o - 0.1, o + 0.1], height)

export const lamps: Vec2[] = [
  [15.9, -4.12],
  [44.6, -4.03],
  [79.7, -4.42],
]
/** "No entry" posts at the west mouth. */
export const signs: Vec2[] = [
  [2.3, -2.3],
  [1.9, 3.75],
]
/** Bicycles against the railings, with their distance along the street. */
export const bicycles: Vec2[] = [
  [22.6, -3.5],
  [54.2, -3.92],
  [47.8, 4.02],
]
/** The high garden wall east of No 15, with a return beside Tennis Court Road. */
export const gardenLine: Vec2[] = [st(95.1, -4.63), st(119.4, -4.63), [280, 336.9]]

/** Metres from the Henry Wellcome Building towards No 12, then out to the street. */
export const gate = (x: number, z: number): Vec2 => [
  256.3 - 0.8258 * x - 0.564 * z,
  377.1 + 0.564 * x - 0.8258 * z,
]
/** Along the court side of the same building from the street, then away from its wall. */
export const court = (u: number, v: number): Vec2 => [
  256.3 + 0.4567 * u - 0.8896 * v,
  377.1 + 0.8896 * u + 0.4567 * v,
]
/** Two benches in the court, by the start and end of each. */
export const benches: Vec2[] = [
  [6.4, 8.5],
  [9.6, 11.7],
]
/** Low railings before the Henry Wellcome Building. */
export const lowRail: Vec2[] = [
  [79.9, 3.38],
  [91.4, 3.95],
]

export default {
  bounds: [183, 335, 288, 423],
  homes: [
    'w151554020',
    'w151554018',
    'w151554025',
    'w151554015',
    'w151554021',
    'w151554014',
    'w151554016',
    'w151554013',
    'w151554024',
    'w134022588',
    'w134022594',
    'w134022589',
    'w134022595',
    'w134022593',
    'w134022599',
    'w134022581',
    'w134022586',
    'w134022582',
  ],
  trees: [
    [268.7, 357, 6, 5],
    [279.2, 349.4, 10, 6],
  ],
  walls: [
    // Railings and the steps between them stand up to 0.68 m before each front.
    [
      'north',
      [
        [197.6, 403.6],
        [204.6, 399.2],
        [209.6, 396],
        [215.3, 392.3],
        [225.7, 386],
        [231.5, 382.7],
        [241.9, 376.5],
        [246.95, 373.5],
      ],
      0.66,
      1.2,
    ],
    [
      'south',
      [
        [252, 379.7],
        [242, 386.15],
        [231, 393.3],
        [220.35, 400.1],
      ],
      0.6,
      1.2,
    ],
    ['garden', gardenLine, 0.34, 2.3],
    ['rail', lowRail.map(([s, o]) => st(s, o)), 0.1, 1.05],
    ['gate-east', [gate(0, 0), gate(0.8, 0)], 0.2, 3.6],
    ['gate-west', [gate(3.5, 0), gate(4.97, 0)], 0.24, 2.8],
    ['leaf-east', [gate(0.72, -0.1), gate(0.72, -1.5)], 0.06, 3.6],
    ['leaf-west', [gate(3.58, -0.1), gate(3.58, -1.5)], 0.06, 3.6],
  ],
  solids: [
    block('steps-15', [84.3, 86.1], [-4.62, -3.95], 0.6),
    ...benches.map(
      ([u, U], i): Solid => ['bench-' + i, [court(u, 0.1), court(U, 0.1), court(U, 0.68), court(u, 0.68)], 0.5]
    ),
    ...lamps.map((p, i) => post('lamp-' + i, p, 6)),
    ...signs.map((p, i) => post('sign-' + i, p)),
    ...bicycles.map(([s, o], i) => block('bicycle-' + i, [s - 0.9, s + 0.9], [o - 0.22, o + 0.22], 1.1)),
  ],
} satisfies PlacePlan
