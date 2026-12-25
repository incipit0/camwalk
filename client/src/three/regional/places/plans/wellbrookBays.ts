import type { PlacePlan } from '../../places'

type Point = [number, number]
/** Metres along a street, then metres to the right of its centre line. */
const street =
  (x: number, z: number, dx: number, dz: number) =>
  (t: number, o: number): Point => [x + dx * t - dz * o, z + dz * t + dx * o]
export const bays = street(-1830.8, -2859, 0.7838, 0.621), // w4076045, south-east from the crossroads
  main = street(-1902.1, -2915.4, 0.7848, 0.6198), // w1369947957, up to the crossroads
  south = street(-1840, -2866.2, -0.6192, 0.7852), // w375554318
  north = street(-1840, -2866.2, 0.6186, -0.7857) // w4076046

type Street = typeof bays
const box = (at: Street, t: number, o: number, w: number, d: number): [Point, Point, Point, Point] => [
  at(t - w / 2, o - d / 2),
  at(t + w / 2, o - d / 2),
  at(t + w / 2, o + d / 2),
  at(t - w / 2, o + d / 2),
]

/** Middle of each rendered bay along the row, then its front from the centre line. */
const bayFronts: Point[] = [
  [16.74, -5.05],
  [25.28, -5.2],
  [28.54, -5.4],
  [36.06, -5.55],
  [40.44, -5.88],
  [48.16, -5.8],
]
/** Cars on the drives: street, metres along, metres to the right, then the paint. */
export const cars = {
  tall: { at: main, t: 41, o: 9.3, paint: 2 },
  corner: { at: south, t: 25.3, o: -8.6, paint: 5 },
  drive: { at: main, t: 59.6, o: 13.5, paint: 0 },
}

export const hedges: Record<string, [line: Point[], depth: number, height: number]> = {
  corner: [[main(67.3, 5.15), main(74, 5.15), south(26.6, 5.15)], 0.8, 1.05],
  front: [[main(61.8, 5.15), main(65.9, 5.15)], 0.8, 1.05],
  attic: [[main(45.4, 5.2), main(49.4, 5.2)], 0.8, 1.3],
  atticEast: [[main(50.9, 5.2), main(54.9, 5.2)], 0.8, 1.3],
  pair: [[main(33.1, 5.1), main(36.6, 5.1)], 0.6, 0.8],
  rowWest: [[bays(12.2, -4.72), bays(17.9, -4.72)], 0.4, 0.6],
  rowMiddle: [[bays(24.1, -4.72), bays(29.7, -4.72)], 0.4, 0.6],
  rowEast: [[bays(34.9, -4.8), bays(41.6, -4.8)], 0.45, 0.6],
  rowEnd: [[bays(47, -4.8), bays(52.9, -4.8)], 0.45, 0.6],
}
export const rails: Record<string, Point[]> = {
  // The seen corner house. The rails return part of the way along its front.
  seen: [bays(8, 9.7), bays(-6.2, 9.7), south(16.4, -5.75)],
  // Its partner, with an opening for the front door.
  partner: [bays(7.3, -4.8), north(4.75, 4.75), north(11.1, 4.75)],
  partnerNorth: [north(12.8, 4.75), north(17.7, 4.75)],
}
export const fences: Record<string, Point[]> = {
  seenYard: [bays(7.7, 14.2), bays(12.2, 14.2)],
  seenDrive: [south(22.9, -12.6), south(27.4, -12.6)],
  rowWest: [bays(7.3, -8.4), bays(10, -8.4)],
  rowMiddle: [bays(26.5, -7.6), bays(27.3, -7.6)],
  rowEast: [bays(37.3, -8.2), bays(39.3, -8.2)],
  partnerYard: [north(17.8, 9.6), north(22.3, 9.6)],
  hedgeYard: [south(27, 9.4), south(30.9, 9.4)],
  attic: [main(54.8, 21.8), main(55.1, 24.4)],
  hedgeGarden: [main(61.7, 19.9), main(60.9, 24.4)],
  side: [main(42.6, 16.6), main(45.3, 16.6)],
}
/** Plain divisions between back gardens. Their lines are estimated from the plots. */
export const divisions: Record<string, Point[]> = {
  partner: [north(22.4, 13.5), north(22.4, 26.9)],
  rowBack: [bays(15.3, -23.1), bays(15.3, -25.1), bays(32, -25.1)],
  rowBackEast: [bays(45.7, -25.1), bays(54.9, -25.1), bays(54.9, -15)],
  ...Object.fromEntries(
    [
      [10, -14.7],
      [15.4, -14.7],
      [20.9, -14.9],
      [26.9, -15],
      [32.2, -15],
      [38.2, -15.2],
      [44.5, -15.1],
      [49.5, -15],
    ].map(([t, o], i) => ['row' + i, [bays(t, o), bays(t, t < 11 ? -22.4 : -25.1)]])
  ),
  mainBack: [main(26.8, 20.7), main(26.8, 33), main(66, 33)],
  mainPair: [main(34.7, 20.7), main(34.7, 33)],
  mainAttic: [main(43.9, 16.6), main(43.9, 33)],
  mainDrive: [main(58, 29.6), main(58, 33)],
}
export const garages = {
  double: box(main, 58, 26.9, 5.8, 5.3),
  link: box(south, 44.5, 10.6, 5.6, 5.2),
}

export default {
  bounds: [-1902, -2896, -1772, -2828],
  homes: [
    'w1098930173',
    'w1098930174',
    'w486138210',
    'w1098930172',
    'w486138231',
    'w1098930171',
    'w486138217',
    'w486138204',
    'w486142394',
    'w259788620',
    'w486142367',
    'w1098930181',
    'w486142366',
    'w486142408',
    'w486142415',
  ],
  trees: [
    [...main(30.8, 6.7), 5, 2.6, 'Carpinus'],
    [...main(38.8, 7), 4.6, 2.4, 'Carpinus'],
    [...main(44.4, 8.2), 4.2, 2.6],
    [...main(63.4, 8.8), 3.6, 2.6, 'Malus'],
    [...south(32.4, 15.8), 4, 3],
    [...bays(4.8, -12.6), 4.2, 3],
  ],
  walls: [
    ...Object.entries(hedges).map(
      ([name, [line, depth, height]]) => ['hedge-' + name, line, depth, height] as const
    ),
    ...Object.entries(rails).map(([name, line]) => ['rails-' + name, line, 0.12, 1] as const),
    ...Object.entries(fences).map(([name, line]) => ['fence-' + name, line, 0.14, 1.8] as const),
    ...Object.entries(divisions).map(([name, line]) => ['garden-' + name, line, 0.14, 1.75] as const),
  ].map(([...wall]) => wall as [string, Point[], number, number]),
  solids: [
    ...bayFronts.map(([t, o], i): [string, [Point, Point, Point, Point], number] => [
      'bay-' + (i + 1),
      box(bays, t, o - 0.45, 2.42, 0.95),
      5,
    ]),
    ['garage-double', garages.double, 2.5],
    ['garage-link', garages.link, 2.5],
    ...Object.entries(cars).map(([name, { at, t, o }]): [string, [Point, Point, Point, Point], number] => [
      'car-' + name,
      box(at, t, o, 1.8, 4.3),
      1.45,
    ]),
  ],
} satisfies PlacePlan
