import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// From the front left corner of the community centre. U runs to the right
// along Wellbrook Way. V runs back towards the changing rooms.
export const at = (u: number, v: number): Vec2 => [
  -2036.2 - 0.811534 * u - 0.584305 * v,
  -3017.4 - 0.584305 * u + 0.811534 * v,
]

export const screens = [
  [at(35.31, 2.3), at(35.31, 11.6)],
  [at(35.31, 20.8), at(35.31, 29.6)],
]
export const cars = [
  { v: 8.87, paint: 2, reverse: false },
  { v: 16.39, paint: 1, reverse: true },
  { v: 23.9, paint: 4, reverse: false },
]

export default {
  bounds: [-2084, -3039, -2035, -2998],
  ways: [
    // Continue the finishes of wellbrookGround around the western loop
    // and to the two short courts either side of the street.
    'w1369947965',
    'w220488078',
    'w1369947949',
    'w4076044',
    'w1369947960',
    'w1369947963',
  ],
  walls: screens.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['screen-' + i, line, 0.74, 1.23]),
  solids: cars.map(({ v }, i): NonNullable<PlacePlan['solids']>[number] => [
    'car-' + i,
    [at(29.73, v - 0.9), at(34.13, v - 0.9), at(34.13, v + 0.9), at(29.73, v + 0.9)],
    1.46,
  ]),
} satisfies PlacePlan
