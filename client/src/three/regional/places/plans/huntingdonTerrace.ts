import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres along the front of the terrace from No. 24, then out towards the road. */
export const front = (u: number, v: number): Vec2 => [
  -564.1 + 0.7751 * u - 0.6319 * v,
  -1210.7 + 0.6319 * u + 0.7751 * v,
]
const line = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => front(flat[i * 2], flat[i * 2 + 1]))
type Solid = NonNullable<PlacePlan['solids']>[number]
const block = (name: string, l: number, r: number, b: number, f: number, height: number): Solid => [
  name,
  [front(l, b), front(r, b), front(r, f), front(l, f)],
  height,
]

/** Low front walls on the inner edge of the footway, broken at each door. */
export const walls: Vec2[][] = [
  line(0.1, 1.02, 0.95, 1.03),
  line(2.05, 1.03, 8.45, 1.09),
  line(9.55, 1.1, 13.05, 1.13),
  line(14.15, 1.14, 20.45, 1.2),
  line(21.55, 1.21, 22.25, 1.21),
  line(23.35, 1.22, 29.5, 1.28),
  line(30.9, 1.3, 38.5, 1.32),
  line(39.9, 1.33, 41.5, 1.34),
  line(42.9, 1.34, 47.4, 1.36, 47.4, 0.15),
]
/** Middles of the flights up to Nos 14, 12 and 10. */
export const flights = [30.2, 39.2, 42.2]
export const bays = [15.9, 18.75, 28.1, 32.3]
export const fences: Vec2[][] = [
  line(8.95, -15.6, 8.95, -21.5),
  line(17.3, -13.8, 17.3, -21.5),
  line(26.5, -15.6, 26.5, -21.5),
  line(33.9, -8.7, 33.9, -21.5),
  line(40.7, -12.3, 40.7, -21.5),
  line(47.9, -12, 47.9, -21.5),
  line(0.2, -21.5, 47.9, -21.5),
]
/** Rear wings that the map leaves out: left, right, back, front and height at the back. */
export const wings: [number, number, number, number, number][] = [
  [9.5, 18.5, -13.6, -8.45, 3.9],
  [20.6, 26.5, -15.4, -8.5, 3.5],
]

export default {
  bounds: [-567, -1229, -512, -1176],
  homes: ['w158290861'],
  trees: [
    [-536.2, -1211.4, 6, 4],
    [-533, -1220, 13, 10],
  ],
  walls: [
    ...walls.map((at, i): NonNullable<PlacePlan['walls']>[number] => ['front-' + i, at, 0.24, 0.7]),
    ...fences.map((at, i): NonNullable<PlacePlan['walls']>[number] => ['fence-' + i, at, 0.1, 1.8]),
  ],
  solids: [
    ...flights.map((u, i) => block('steps-' + i, u - 0.68, u + 0.68, 0, 1.22, 1)),
    ...bays.map((u, i) => block('bay-' + i, u - 1.15, u + 1.15, 0, 0.72, 3)),
    ...wings.map(([l, r, b, f, h], i) => block('wing-' + i, l, r, b, f, h)),
  ],
} satisfies PlacePlan
