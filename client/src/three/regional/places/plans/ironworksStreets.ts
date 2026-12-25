import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Spot = readonly [s: number, r: number]
/** Metres along a straight street, then to its right. */
const street =
  (x: number, z: number, u: number, v: number) =>
  (s: number, r: number): Vec2 => [x + u * s - v * r, z + v * s + u * r]
/** Headly Street north from Hazell Street, Hazell Street east from there, and both parts of Eagle Street. */
export const headly = street(1552.8, 482, 0.26265, -0.96489),
  hazell = street(1552.8, 482, 0.96573, 0.25954),
  corner = street(1600.8, 494.9, 0.28703, -0.95792),
  eagle = street(1609.1, 467.2, 0.25449, -0.96707)
type At = typeof headly

const box = (at: At, s: number, r: number, long: number, wide: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(s - long / 2, r - wide / 2),
  at(s + long / 2, r - wide / 2),
  at(s + long / 2, r + wide / 2),
  at(s - long / 2, r + wide / 2),
]
const line = (at: At, ...spots: Spot[]) => spots.map(([s, r]) => at(s, r))

/** Place along its street, whether it faces back along it, and its paint. */
export const cars: [at: At, s: number, r: number, turned: boolean, paint: number][] = [
  [hazell, 14.5, 1.95, true, 2],
  [hazell, 20.1, 1.95, true, 6],
  [hazell, 30.2, 1.95, true, 1],
  [hazell, 39.6, 1.95, false, 4],
  [corner, 25, 1.95, true, 2],
  [eagle, 2.8, 1.95, true, 6],
  [eagle, 8.4, 1.95, true, 5],
  [eagle, 19.6, 1.95, false, 7],
  [eagle, 24.5, 1.95, true, 2],
  [eagle, 45.4, 1.95, true, 0],
  [eagle, 51, 1.95, true, 3],
  // In front of the homes, clear of their doors
  [eagle, 5.6, -5.95, false, 3],
  [eagle, 13.1, -5.95, true, 4],
  [eagle, 33.6, -5.95, false, 6],
  [eagle, 55.3, -5.95, false, 1],
]
export const lamps: [at: At, s: number, r: number, side: 1 | -1][] = [
  ...[26.9, 56.3, 85.6, 115].map((s): [At, number, number, 1] => [headly, s, -4.24, 1]),
  [hazell, 24.9, -4.24, 1],
  [corner, 17.4, -5.8, 1],
  [eagle, 24, -4.2, 1],
  [eagle, 50.6, -4.2, 1],
]
export const planters = [6.6, 8.3, 12.1, 14.4]
export const stands = [10.1, 11.1, 12.1, 13.1]
/** Boarded fences and gates between the homes, a little behind their fronts. The rails are on the right. */
export const fences: [name: string, line: Vec2[]][] = [
  ['yard', line(headly, [13.7, 3.98], [24.7, 5.06])],
  ['headly-1', line(headly, [36.4, 5.55], [38.2, 5.55])],
  ['headly-2', line(headly, [50.4, 5.6], [52.1, 5.6])],
  ['headly-3', line(headly, [64.3, 5.6], [66.3, 5.6])],
  ['headly-end', line(headly, [19, -5.6], [17.2, -5.6])],
  // Closes the back gardens of Kingston Street, from their old wall to the corner unit
  [
    'headly-south',
    [
      [1541.15, 473.9],
      [1537.75, 473.4],
      [1535.65, 481.2],
    ],
  ],
  ['eagle-1', line(eagle, [10.9, -9], [7.9, -9])],
  ['eagle-2', line(eagle, [24.8, -9], [21.8, -9])],
  ['eagle-3', line(eagle, [39.3, -9], [35.8, -9])],
  ['eagle-4', line(eagle, [53.1, -8.8], [50.3, -8.8])],
  ['hazell', line(hazell, [29.5, -5.6], [28.4, -5.6])],
]
/** Brick wall across the gardens, from the flank in Hazell Street to the first home in Eagle Street. */
export const gardenEnd: Vec2[] = [
  [1596.8, 480.2],
  [1600.4, 468.1],
]
/** Fences between the back gardens, along the middle and out to each home. */
export const gardens: Vec2[][] = [
  line(headly, [24.9, 25.4], [86, 25.4]),
  ...[24.9, 30.9, 37.4, 44.9, 51.3, 58.9, 65.2, 73.1, 79.2].map((s) => line(headly, [s, 17.9], [s, 25.35])),
  ...[25.8, 31.3, 38.3, 45.2, 52.2, 59.2, 66.4, 73.6, 80.5].map((s) => line(headly, [s, 25.45], [s, 32.4])),
]
export const gardenHeight = 1.6
/** Middle of each bed between the pairs in Eagle Street. */
export const beds = [9.35, 23.3, 37.5, 51.7]

export default {
  bounds: [1535, 369, 1633, 500],
  ways: ['w854064691'],
  trees: [
    [1550.6, 470.8, 3.8, 2, 'Photinia'],
    // By the garden wall in Eagle Street
    [1599.3, 474, 4.5, 2.2],
    [1598, 478.6, 4.5, 2.2],
    ...beds.map((s, i): [number, number, number, number] => [...eagle(s, -6.1), 4.6 + (i % 2) * 0.5, 2.2]),
  ],
  walls: [
    ['garden', gardenEnd, 0.3, 1.9],
    ...fences.map(([name, run]): [string, Vec2[], number, number] => [name, run, 0.12, 1.8]),
    ...gardens.map((run, i): [string, Vec2[], number, number] => ['yard-' + i, run, 0.1, gardenHeight]),
  ],
  solids: [
    ...cars.map(([at, s, r], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'car-' + i,
      box(at, s, r, 4.2, 1.81),
      1.45,
    ]),
    ...lamps.map(([at, s, r], i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'lamp-' + i,
      box(at, s, r, 0.16, 0.16),
      6,
    ]),
    ...planters.map((s, i): [string, [Vec2, Vec2, Vec2, Vec2], number] => [
      'planter-' + i,
      box(headly, s, -4.72, 0.68, 0.68),
      0.6,
    ]),
    ['cycles', box(corner, 11.6, -6.95, 3.6, 1.7), 1],
    ['eagle-plate', box(corner, 22.4, 5.4, 0.1, 0.95), 0.9],
    ['hazell-plate', box(hazell, 3.4, 4.75, 0.95, 0.1), 0.9],
  ],
} satisfies PlacePlan
