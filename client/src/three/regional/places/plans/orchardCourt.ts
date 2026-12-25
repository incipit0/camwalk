import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Frame of a line: metres along it from its first corner, then towards its open side. */
export const frame = (a: Vec2, b: Vec2) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return { d, at: (x: number, z: number): Vec2 => [a[0] + u * x - v * z, a[1] + v * x + u * z] }
}

/** Covered way from the Library to the west leg of Orchard Court. */
export const cover: [Vec2, Vec2, Vec2, Vec2] = [
  [-682.6, -1187.5],
  [-650.2, -1170.1],
  [-647.2, -1175.7],
  [-679.6, -1193.2],
]
export const way = frame(cover[0], cover[1])
export const columns = Array.from({ length: 11 }, (_, i) =>
  [-0.5, -5.85].map((z) => way.at(3.1 + i * 3.07, z))
).flat()

/** Fronts of the lawn with the doors in each, in metres along it. */
export const fronts: { a: Vec2; b: Vec2; doors: number[]; from: number }[] = [
  { a: [-682.6, -1187.5], b: [-665.3, -1220.1], doors: [8.1, 22.4], from: 9.6 },
  { a: [-665.3, -1220.1], b: [-592.2, -1181.5], doors: [6.2, 20.5, 34.8, 49.1, 63.4, 77.7], from: 2.4 },
  { a: [-592.2, -1181.5], b: [-606.8, -1153.9], doors: [9.4, 23.7], from: 2.4 },
]
/** Planted lengths between the doors. */
export const borders = fronts.map(({ a, b, doors, from }) => {
  const wall = frame(a, b),
    runs: Vec2[] = []
  let start = from
  for (const u of [...doors, wall.d - 0.6 + 1.2]) {
    if (u - 1.2 - start > 2) runs.push([start, u - 1.2])
    start = Math.max(start, u + 1.2)
  }
  return { wall, runs }
})

export const bronze: Vec2 = [-639.3, -1187.4]

/** Two courts side by side. The long lines run along the first side. */
export const tennis = frame([-736.8, -1119.9], [-720, -1150.9])
const court = (x: number, z: number) => tennis.at(x, -z)
/** Mesh fence round the courts, open for a gate towards Pearl House. */
export const mesh: Vec2[][] = [
  [court(17.6, 0), court(0, 0), court(0, 31.1), court(35.2, 31.1), court(35.2, 0), court(19.2, 0)].map(
    (p) => p
  ),
]

export const garden: Vec2[] = [
  [-740.1, -1178.1],
  [-729.6, -1172.6],
]
export const low: Vec2[] = [
  [-692.8, -1116],
  [-709.1, -1124.9],
]
/** Wall between the garden and the lower yard. */
export const retaining: Vec2[] = [
  [-698.1, -1185.5],
  [-703.4, -1188.2],
  [-702.1, -1191.5],
  [-702.5, -1194.5],
  [-704.5, -1197.8],
  [-707, -1199.5],
]
/** Outer side of the west leg, from its north corner. Bins stand against it. */
export const west = frame([-672.4, -1232.8], [-693.8, -1193.4])
export const bins = [24, 25.35, 26.7, 28.05]
/** Fire stairs of Orchard Court: middle of each. */
export const stairs: Vec2[] = [
  [-664.9, -1234],
  [-581.6, -1189.7],
]

type Quad = [Vec2, Vec2, Vec2, Vec2]
const square = ([x, z]: Vec2, r: number): Quad => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [-767, -1240, -590, -1103],
  ways: ['w4195888', 'w155165991', 'w155165993', 'w155165996', 'w155166013'],
  trees: [
    // Crowns in the lidar survey of December 2019
    [-662.3, -1189.7, 20, 10],
    [-656.2, -1190.9, 23.6, 15],
    [-650.2, -1193.1, 12, 7],
    [-660.9, -1200.3, 13, 7],
    [-650.9, -1200.4, 18, 11],
    [-653.4, -1210.1, 16.4, 9],
    [-613, -1213.5, 18, 15, 'Aesculus'],
    [-597, -1205, 17, 16, 'Aesculus'],
    [-615.5, -1220.5, 15, 10],
    [-640, -1226.5, 23, 17, 'Tilia'],
    [-625, -1179.5, 8, 6],
    [-609, -1168, 12, 7],
    [-708, -1184.5, 14, 8],
    [-711, -1176, 8, 7],
    [-722.5, -1181, 9, 7],
    [-721.5, -1160, 6, 5],
    [-716, -1194, 7, 5],
    [-731, -1169.5, 6, 4],
    [-726, -1170, 8, 6],
    [-694, -1155.5, 5, 4],
    [-693.5, -1142, 6, 4],
    // Young trees before the long range
    [-646, -1204, 5, 2.5],
    [-640, -1201.5, 5, 2.5],
    [-631, -1196.5, 4.5, 2],
  ],
  walls: [
    ...borders.flatMap(({ wall, runs }, i) =>
      runs.map(([l, r], j): [string, Vec2[], number, number] => [
        'border-' + i + '-' + j,
        [wall.at(l + 0.1, 1), wall.at(r - 0.1, 1)],
        1.4,
        0.9,
      ])
    ),
    ...mesh.map((line, i): [string, Vec2[], number, number] => ['mesh-' + i, line, 0.12, 2.8]),
    ['garden', garden, 0.24, 1.8],
    ['low', low, 0.3, 0.5],
    ['retaining', retaining, 0.24, 1.1],
    ['bins', [west.at(bins[0] - 0.6, 0.9), west.at(bins[3] + 0.6, 0.9)], 1, 1.3],
  ],
  solids: [
    ...columns.map((p, i): [string, Quad, number] => ['column-' + i, square(p, 0.2), 3]),
    ['bronze', square(bronze, 0.56), 2],
    // The bridge and the lowest treads of each stair leave its house side open.
    ...stairs.map((p, i): [string, Quad, number] => ['stair-' + i, square(p, 1.25), 3]),
  ],
} satisfies PlacePlan
