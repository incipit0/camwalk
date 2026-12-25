import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along Station Road from Hills Road, then south of its mapped axis. */
export const road = (s: number, o: number): Vec2 => [
  984 + 0.9735 * s - 0.229 * o,
  998.4 + 0.229 * s + 0.9735 * o,
]
/** A point u metres right and v metres behind the front of a thing that faces local +Z. */
export const local = ([x, z]: Vec2, yaw: number, u: number, v: number): Vec2 => [
  x + u * Math.cos(yaw) - v * Math.sin(yaw),
  z - u * Math.sin(yaw) - v * Math.cos(yaw),
]

export const hedgeLine: Vec2[] = [
  [967, 1009.4],
  [974.2, 1011],
  [980.4, 1013.6],
]
/** Low planting in the grass before the columns, in two runs. */
export const shrubs: Vec2[][] = [
  [road(5, 11.7), road(16, 11.9)],
  [road(24, 11.7), road(42.5, 11.8)],
]
/** Up to 2.5 m inside its surveyed line at the hotel, so that the mapped drive behind it stays open. */
export const brickWall: Vec2[] = [
  [995.75, 1057.35],
  [1001.1, 1066],
  [1028.7, 1050.9],
  [1031.8, 1037.1],
  [1036.1, 1021.5],
]
export const substation: Vec2 = [1031.6, 1021.2]
const edge: Vec2[] = [
  [968.6, 1018],
  [970.7, 1021.1],
  [976, 1029.1],
  [983.7, 1040.6],
  [986.6, 1044.6],
]
const every = (line: Vec2[], gap: number, from: number) => {
  const spots: Vec2[] = []
  let next = from
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (; next <= d; next += gap)
      spots.push([a[0] + ((b[0] - a[0]) * next) / d, a[1] + ((b[1] - a[1]) * next) / d])
    next -= d
  })
  return spots
}
export const posts: Vec2[] = [...every([road(2, 8.4), road(44, 8.4)], 3, 0), ...every(edge, 3, 0)]

/** Rows of bays 2.4 m wide: the left front corner, the way that parked noses face, and the count. */
export const bays: [front: Vec2, yaw: number, n: number][] = [
  // Facing the hedge, then the south side of the building
  [[978.3, 1014.9], 2.911, 4],
  [[998, 1031.4], 2.911, 3],
  // Beside Hills Road, with a tree between two pairs
  [[978.7, 1031.3], -0.977, 2],
  [[982.45, 1036.9], -0.977, 2],
  // West side of the wing, then the brick wall
  [[999.2, 1050.2], 1.345, 4],
  [[1017.5, 1056.15], 0.5, 4],
  [[1028.9, 1045.7], 1.351, 3],
]
export const cars: [row: number, bay: number, paint: number][] = [
  [2, 0, 1],
  [2, 1, 4],
  [3, 1, 6],
  [4, 1, 2],
  [5, 2, 0],
]
export const spot = ([row, bay]: readonly number[]): Vec2 => {
  const [front, yaw] = bays[row]
  return local(front, yaw, (bay + 0.5) * 2.4, 2.5)
}
export const tables: [at: Vec2, yaw: number][] = [
  [[979.3, 1063], 1.1],
  [[976.8, 1058], 1.02],
]

/** Window bays that stand in front of the mapped walls: middle of the front, turn, place along it, width and depth. */
const fronts: [name: string, front: Vec2, yaw: number, u: number, w: number, d: number][] = [
  ['claremont-bay', [948.2, 946.35], -2.633, -2.6, 2.2, 0.6],
  ['pub-bay-south', [975.4, 1061.6], 2.054, -2.72, 1.9, 0.55],
  ['pub-bay-north', [975.4, 1061.6], 2.054, 2.72, 1.9, 0.55],
]
const square = (at: Vec2, yaw: number, w: number, d: number): Quad => [
  local(at, yaw, -w / 2, -d / 2),
  local(at, yaw, w / 2, -d / 2),
  local(at, yaw, w / 2, d / 2),
  local(at, yaw, -w / 2, d / 2),
]
export default {
  bounds: [955, 1003, 1039, 1071],
  homes: ['w134806816'],
  // The hotel stands over this drive, so its walls close it with or without the car park.
  closed: ['w1418025544'],
  // A mapped tree at (977.8, 1007.4) stands for the one by the stair.
  trees: [
    [970, 1007.9, 6.3, 4],
    [988.6, 1009.4, 8, 4],
    [995.6, 1012.4, 12.9, 4.5],
    [1000.4, 1012.9, 10.5, 5],
    [983.5, 1034.9, 7, 4],
    [1033, 1055.5, 12, 6.5],
  ],
  walls: [
    ['hedge', hedgeLine, 0.9, 1.6],
    ...shrubs.map((line, i): [string, Vec2[], number, number] => ['shrubs-' + i, line, 1.5, 0.9]),
    ['wall', brickWall, 0.3, 1.8],
  ],
  solids: [
    ['substation', square(substation, -0.231, 2.8, 3.2), 2.3],
    ['stair', square([1002.4, 1054.4], 0, 3, 3), 4],
    ...fronts.map(([name, front, yaw, u, w, d]): [string, Quad, number] => [
      name,
      square(local(front, yaw, u, -d / 2), yaw, w, d),
      3,
    ]),
    ...posts.map((p, i): [string, Quad, number] => ['bollard-' + i, square(p, 0, 0.26, 0.26), 0.9]),
    ...cars.map((car, i): [string, Quad, number] => [
      'car-' + i,
      square(spot(car), bays[car[0]][1], 1.84, 4.4),
      1.4,
    ]),
    ...tables.map(([p, yaw], i): [string, Quad, number] => ['table-' + i, square(p, yaw, 1.8, 1.56), 0.75]),
  ],
} satisfies PlacePlan
