import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Metres along the south front of the Hall from its west corner, then towards the garden. */
export const court = (u: number, v: number): Vec2 => [
  -807.2 + 0.8752 * u - 0.4838 * v,
  -1268.2 + 0.4838 * u + 0.8752 * v,
]
const line = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => court(flat[i * 2], flat[i * 2 + 1]))
const box = (u: number, v: number, w: number, d: number): [Vec2, Vec2, Vec2, Vec2] => [
  court(u - w / 2, v - d / 2),
  court(u + w / 2, v - d / 2),
  court(u + w / 2, v + d / 2),
  court(u - w / 2, v + d / 2),
]

export const lamps = line(
  ...[57.1, -12.3, 57.1, -22, 59.9, -13.5, 57, -43.6, 59.95, -3.2],
  ...[37.8, -16, 37.8, -26, 37.8, -36, 37.8, -45, 42, -11.3, 51.5, -11.3, 44, 1.7, 54.2, 3.9],
  ...[5, 2.9, 15, 2.9, 25, 2.9, 33.6, 2.9, -4.5, 22.4, -0.8, 13.1],
  ...[-15.4, 9, -15.4, 18, -15.4, 27, -26.9, -17, -26.9, -27, -26.9, -37],
  ...[45.2, 31.3, 49.6, 22.6]
)
export const boards = line(57, -8.1, 57, -45.2)
export const planters = line(-21, -11.8, -16.6, -11.8)
export const benches = line(38.4, -21, 29, 3.4)
export const beds = line(-10.6, 7.4, -6, 7.4, -10.6, 12, -6, 12)
export const sphere = court(42, -2.7)
/** Brick wall beside the terrace, on both sides of its steps. */
export const walls = { west: line(-26.4, -12.35, -20.1, -12.35), east: line(-17.5, -12.35, -10.6, -12.35) }
export const berberis = line(39.9, -0.35, 47.7, -1.55, 52.4, -0.85, 55.3, 0.7)
export const screen = line(32.6, -33.6, 32.6, -44.8)
export const raised = { bed: line(59.85, -40, 59.85, -27.2), lavender: line(57.35, -39.6, 57.35, -27.2) }
export const chain = line(-1.3, -18.5, -1.3, -12.9)

const square = ([u, v]: Vec2, s: number): [Vec2, Vec2, Vec2, Vec2] => [
  [u - s, v - s],
  [u + s, v - s],
  [u + s, v + s],
  [u - s, v + s],
]
export default {
  bounds: [-852, -1325, -723, -1206],
  ways: [
    ...['w100307857', 'w1240760092', 'w1240760093', 'w1532421682', 'w1532421707', 'w155187235', 'w155187240'],
    ...['w155187241', 'w155187242', 'w155187243', 'w155187245', 'w155187247', 'w155187248', 'w155187249'],
    ...['w155187251', 'w155187253', 'w155187256', 'w155187259', 'w93411675', 'w93411680', 'w93411681'],
    ...['w93411690', 'w93411692', 'w93411702', 'w93411704', 'w93411706', 'w112374513'],
  ],
  trees: [
    [-799.1, -1224.3, 27.5, 22, 'Platanus'],
    [-769.8, -1236.6, 25, 20],
    [-759.8, -1262.3, 9.5, 9],
    [-742.6, -1278.7, 13.4, 13, 'Quercus'],
    [-792.1, -1305.9, 6.2, 8],
    [-747.6, -1262.7, 7.4, 7, 'Betula'],
    [-808.1, -1254.5, 14, 10],
    [-815.7, -1297.6, 5, 4],
    [-822.8, -1246.9, 5, 4],
    [-819.2, -1263.6, 5, 4],
    [-787.5, -1233.2, 14.3, 12],
    [-793.5, -1239.2, 14.2, 12],
    [-802.5, -1241.2, 10.2, 11],
    [-797.5, -1249.2, 13, 7],
    [-762.5, -1231.8, 20, 11],
    [-764.8, -1259.4, 11.8, 8, 'Betula'],
    [-740.9, -1251.6, 6.8, 6, 'Betula'],
    [-841.5, -1220.2, 16.4, 11],
  ],
  walls: [
    ['terrace-w', walls.west, 0.3, 0.5],
    ['terrace-e', walls.east, 0.3, 0.5],
    ['berberis', berberis, 0.6, 0.85],
    ['screen', screen, 0.12, 1.8],
    ['bed', raised.bed, 0.25, 0.5],
    ['lavender', raised.lavender, 0.2, 0.3],
    ['chain', chain, 0.1, 0.6],
  ],
  solids: [
    ['sphere', square(sphere, 0.6), 1.6],
    ...lamps.map((p, i): NonNullable<PlacePlan['solids']>[number] => ['lamp-' + i, square(p, 0.09), 1]),
    ...boards.map((p, i): NonNullable<PlacePlan['solids']>[number] => ['board-' + i, square(p, 0.2), 2]),
    ['planter-0', box(-21, -11.8, 1.3, 0.5), 0.6],
    ['planter-1', box(-16.6, -11.8, 1.3, 0.5), 0.6],
    ['bench-0', box(38.4, -21, 0.6, 1.8), 0.9],
    ['bench-1', box(29, 3.4, 1.8, 0.6), 0.9],
    ['box-0', box(-10.6, 7.4, 3, 3), 0.45],
    ['box-1', box(-6, 7.4, 3, 3), 0.45],
    ['box-2', box(-10.6, 12, 3, 3), 0.45],
    ['box-3', box(-6, 12, 3, 3), 0.45],
  ],
} satisfies PlacePlan
