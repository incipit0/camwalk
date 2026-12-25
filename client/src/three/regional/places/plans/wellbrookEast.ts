import type { PlacePlan } from '../../places'

type Point = [number, number]
type Quad = [Point, Point, Point, Point]
/** Metres along a line, then metres to the right of it. */
const beside =
  (x: number, z: number, dx: number, dz: number) =>
  (t: number, o: number): Point => [x + dx * t - dz * o, z + dz * t + dx * o]
export const lane = beside(-1840, -2866.2, 0.6186, -0.7857), // w4076046, north-east from the crossroads
  edge = beside(-1783.5, -2918.4, 0.7914, 0.6115), // w1369938893, south-east from the bend
  court = beside(-1778.4, -2860.3, 0.605, -0.7963), // w486138220, out of the rear court
  bend = beside(-1804.4, -2920.8, 0.5915, -0.8063) // front of w486138198
type Line = typeof lane

/** Outline of a level object turned towards the line it stands beside. */
const box = (at: Line, t: number, o: number, w: number, d: number): Quad => [
  at(t - w / 2, o - d / 2),
  at(t + w / 2, o - d / 2),
  at(t + w / 2, o + d / 2),
  at(t - w / 2, o + d / 2),
]

/**
 * Garages without a mapped outline. Each has its middle along the line, the
 * offset of its doors, its width and its depth. The ends that stand free are
 * given left to right from the doors.
 */
type Garage = {
  at: Line
  t: number
  o: number
  w: number
  d: number
  doors: number
  gable?: boolean
  open?: [boolean, boolean]
  paint?: string
}
export const garages: Record<string, Garage> = {
  courtWestNorth: { at: court, t: -6.79, o: -8, w: 3.05, d: 5.3, doors: 1, open: [true, false] },
  courtWestLink: { at: court, t: 6.4, o: -8.45, w: 4.36, d: 5.3, doors: 2, open: [false, false] },
  courtWestSouth: { at: court, t: 19.93, o: -8.85, w: 3.05, d: 5.3, doors: 1, open: [false, true] },
  courtEastNorth: { at: court, t: -6.89, o: 5.1, w: 3.05, d: 5.3, doors: 1, open: [false, true] },
  courtEastLink: { at: court, t: 6.78, o: 5.2, w: 3.46, d: 5.2, doors: 1, open: [false, false] },
  courtEastSouth: { at: court, t: 20.13, o: 4.75, w: 3.05, d: 5.3, doors: 1, open: [true, false] },
  laneWest: { at: lane, t: 36.7, o: -15.5, w: 5.6, d: 5.4, doors: 2, paint: '#e4e0d4' },
  laneNorth: { at: lane, t: 61.5, o: -15.9, w: 5.6, d: 5.4, doors: 2 },
  laneEast: { at: lane, t: 54, o: 10.4, w: 3.3, d: 4.9, doors: 1, gable: true },
  edgeWest: { at: edge, t: 6.98, o: 10.6, w: 3, d: 5.1, doors: 1, gable: true, paint: '#3f4a45' },
  edgeEast: { at: edge, t: 20.2, o: 10.9, w: 3.1, d: 5, doors: 1, gable: true },
}

/** Parked cars. `turn` is 1 when the bonnet points away from the line. */
export const cars: Record<string, { at: Line; t: number; o: number; turn: Side; paint: number }> = {
  courtFront: { at: court, t: 1.1, o: -4.35, turn: 1, paint: 3 },
  courtSide: { at: court, t: 13.4, o: -4.9, turn: -1, paint: 1 },
  laneDrive: { at: lane, t: 38.1, o: -9.6, turn: 1, paint: 6 },
  edgeDrive: { at: edge, t: 20.3, o: 7.6, turn: 1, paint: 4 },
}
type Side = -1 | 1

/** Clipped hedges, with the street to the right of each line. Then depth and height. */
export const hedges: Record<string, [line: Point[], depth: number, height: number]> = {
  terraceA: [[lane(31.7, 4.85), lane(28.7, 4.85)], 0.5, 0.65],
  terraceB: [[lane(38.6, 4.85), lane(35.6, 4.85)], 0.5, 0.6],
  terraceC: [[lane(43, 4.85), lane(40.4, 4.85)], 0.5, 0.7],
  corner226: [[lane(31.1, -4.9), lane(34.2, -4.9)], 0.55, 0.75],
  front227a: [[lane(41, -4.9), lane(43.9, -4.9)], 0.55, 0.7],
  front227b: [[lane(45.9, -4.9), lane(49, -4.9)], 0.55, 0.7],
  front201a: [[lane(50.6, -4.9), lane(53.8, -4.9)], 0.6, 0.9],
  front201b: [[lane(55.9, -4.9), lane(59.2, -4.9)], 0.6, 0.9],
  front186: [[edge(3, 5.3), edge(-0.4, 5.6)], 0.55, 0.7],
  front672a: [[edge(12, 4.9), edge(9, 4.9)], 0.55, 0.7],
  front672b: [[edge(17.3, 4.9), edge(14.2, 4.9)], 0.55, 0.7],
  front671a: [[edge(26.6, 4.95), edge(22.9, 4.95)], 0.6, 0.85],
  front671b: [[edge(33.2, 7.4), edge(32.8, 4.95), edge(28.8, 4.95)], 0.6, 0.85],
}
/** Low planting: along a line from and to, its offset, then its height. */
export const beds: [at: Line, t: number, T: number, o: number, size: number][] = [
  [lane, 28.9, 31.6, 6.2, 0.65],
  [lane, 35.4, 38.4, 5.9, 0.7],
  [lane, 40.6, 43, 5.8, 0.75],
  [lane, 56.8, 61.2, 5.5, 0.6],
  [lane, 25.8, 28.6, -7.4, 0.7],
  [lane, 31.6, 34.3, -7.4, 0.65],
  [lane, 41.1, 43.6, -6.4, 0.6],
  [lane, 46.2, 48.8, -6.4, 0.7],
  [lane, 50.9, 53.4, -6.6, 0.75],
  [lane, 56.4, 58.9, -6.6, 0.6],
  [edge, -5.8, -3.2, 7.4, 0.65],
  [edge, 0, 2.7, 7.3, 0.7],
  [edge, 9.2, 11.8, 6.3, 0.6],
  [edge, 14.6, 17.2, 6.1, 0.7],
  [edge, 23.2, 26, 7, 0.7],
  [edge, 33.9, 36.3, 10.2, 1.3],
  [bend, 0.4, 4, 0.8, 0.7],
  [bend, 7.2, 11, 0.8, 0.75],
  [court, -3.2, 2.9, 3.1, 0.75],
  [court, 10.6, 16.5, 3, 0.8],
  [court, -2.8, 1.8, -6.7, 0.5],
  [court, 11, 15.9, -7.6, 0.55],
  [court, 22.6, 30.5, -4.6, 1.05],
]
/** Shrubs behind the railings, towards the green and the footpath: line, depth and height. */
export const edging: [line: Point[], depth: number, height: number][] = [
  [[lane(24.75, -19.2), lane(24.75, -5.7)], 0.8, 0.75],
  [[bend(12.15, -13), bend(12.15, 1.4)], 0.8, 0.8],
]
/** Bow-top railings of the corner homes. */
export const rails: Record<string, Point[]> = {
  corner186: [lane(56.5, 4.85), lane(61.6, 4.85), lane(61.6, 5.95)],
  corner226: [lane(29.1, -4.9), lane(24, -4.9), lane(24, -19.6)],
  corner198: [bend(7.4, 2.3), bend(12.9, 2.3), bend(12.9, -13.5)],
}
/** Boarded fences that close the yards from the lanes. */
export const fences: Record<string, Point[]> = {
  courtNorth: [court(-8.45, 5.3), court(-8.45, -8.2)],
  courtWest: [court(21.5, -9.2), court(27.7, -6.7)],
  courtEast: [court(21.7, 5), court(23.5, 2.4)],
  lane232: [lane(50.3, 10.7), lane(52.3, 10.7)],
  lane186: [lane(55.7, 11), lane(56.2, 11)],
  lane226: [lane(34.65, -14.2), lane(34.65, -15.6)],
  lane227: [lane(40.45, -14.1), lane(39.55, -15.7)],
  // From the railings to the tall hedge
  green226: [lane(24, -19.7), lane(24, -24.2)],
  path198: [lane(77.3, -19.8), lane(77.3, -22.7)],
  lane198: [lane(64.35, -16), lane(64.7, -11.6)],
  edge186: [edge(3.2, 11.1), edge(5.45, 11.1)],
  edge672: [edge(17.6, 11.3), edge(18.6, 11.3)],
  edge671: [edge(21.8, 11.3), edge(22.6, 11.3)],
}
/** Plainer fences between the gardens behind the terrace and the rear court. */
export const divisions: Point[][] = [
  [lane(23, 27), lane(52, 27)],
  [lane(28.4, 17.2), lane(28.4, 27)],
  [lane(33.4, 17.2), lane(33.4, 27)],
  [lane(38.5, 16.1), lane(38.5, 27)],
  [lane(43.4, 16.1), lane(43.4, 27)],
  [lane(32.7, 37.4), lane(32.7, 27)],
  [lane(39, 37.4), lane(39, 27)],
  [lane(46.7, 36.5), lane(46.7, 27)],
  [lane(49.75, -15.6), lane(49.75, -22.6)],
  [court(-8.4, 10.5), court(-8.4, 22), court(21.6, 22), court(21.6, 10.1)],
  [court(-0.1, 11.2), court(-0.1, 22)],
  [court(6.8, 10.5), court(6.8, 22)],
  [court(13.6, 11.4), court(13.6, 22)],
]
/** Unclipped hedge between these gardens and Girton Green, 3 to 4.5 m high in the survey. */
export const screen: [line: Point[], depth: number, height: number] = [
  [lane(79.2, -23.4), lane(60, -23.8), lane(37, -24.2), lane(22, -25.2)],
  1.9,
  3.1,
]
/** Young garden trees: place, height and crown. Heights are from the 2019 survey. */
export const saplings: [x: number, z: number, height: number, crown: number][] = [
  [-1791.4, -2896.4, 2.8, 2.2],
  [-1806.2, -2875, 3.2, 2.6],
  [-1786.4, -2895.6, 3.1, 2.4],
]
/** Lamp columns with the side of the street that their arms reach over. */
export const lamps: [at: Line, t: number, o: number][] = [
  [lane, 21.3, -4.8],
  [lane, 50.9, 4.85],
  [edge, 13, -4.85],
  [edge, 35.4, 4.85],
  [court, -8, 2.6],
]

const wall = (kind: string, name: string, line: Point[], depth: number, height: number) =>
  [kind + '-' + name, line, depth, height] as [string, Point[], number, number]

export default {
  bounds: [-1849, -2945, -1747, -2840],
  homes: [
    'w885569946',
    'w486138189',
    'w486138233',
    'w1098930169',
    'w486138232',
    'w486138186',
    'w486138226',
    'w486138227',
    'w486138201',
    'w486138198',
    'w259787672',
    'w259787671',
    'w616595466',
    'w486138225',
    'w616595465',
    'w486138185',
    'w616595463',
    'w486138203',
    'w616595464',
    'w486138219',
  ],
  ways: ['w4076046', 'w1369938894', 'w1369938893', 'w486138220'],
  walls: [
    ...Object.entries(hedges).map(([name, [line, depth, height]]) => wall('hedge', name, line, depth, height)),
    ...Object.entries(rails).map(([name, line]) => wall('rails', name, line, 0.12, 1)),
    ...Object.entries(fences).map(([name, line]) => wall('fence', name, line, 0.14, 1.8)),
    ...divisions.map((line, i) => wall('division', String(i), line, 0.14, 1.8)),
    wall('screen', 'girton', ...screen),
    ...edging.map((shrubs, i) => wall('edging', String(i), ...shrubs)),
    ...beds.map(([at, t, T, o, size], i) => wall('bed', String(i), [at(t, o), at(T, o)], size * 0.95, size)),
  ],
  solids: [
    ...Object.entries(garages).map(([name, { at, t, o, w, d }]): [string, Quad, number] => [
      'garage-' + name,
      box(at, t, o + (Math.sign(o) * d) / 2, w, d),
      2.5,
    ]),
    ...Object.entries(cars).map(([name, { at, t, o }]): [string, Quad, number] => [
      'car-' + name,
      box(at, t, o, 1.8, 4.3),
      1.4,
    ]),
    ...lamps.map(([at, t, o], i): [string, Quad, number] => ['lamp-' + i, box(at, t, o, 0.24, 0.24), 3]),
    ...saplings.map(([x, z], i): [string, Quad, number] => [
      'sapling-' + i,
      box(beside(x, z, 1, 0), 0, 0, 0.3, 0.3),
      2,
    ]),
  ],
} satisfies PlacePlan
