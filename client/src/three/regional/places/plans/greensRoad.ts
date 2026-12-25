import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/**
 * Edges of the tarmac, from Victoria Road to the garages. The mapped line runs
 * within a metre of four front doors on the east side, so the surface follows
 * the walls and gardens on both sides instead.
 */
export const west: Vec2[] = [
  [265.6, -1200.4],
  [273.5, -1230.2],
  [273.4, -1235.8],
  [266, -1246.6],
  [264.5, -1251.7],
  [265.1, -1255.5],
  [280.05, -1323.35],
  [283.5, -1337.6],
]
export const east: Vec2[] = [
  [271, -1199.5],
  [279, -1229.5],
  [279, -1237.6],
  [272.2, -1246.6],
  [271.4, -1250],
  [273, -1256.4],
  [276.2, -1268.6],
  [276, -1277],
  [279.2, -1292.5],
  [281.2, -1293.1],
  [287.6, -1321.7],
  [290.6, -1335.7],
]

/**
 * Low walls before the four houses at the end of the lane, from their left
 * corner. Each closes the space under the windows and leaves the doors free.
 */
const before = (s: number, out = 2.6 - 0.074 * s): Vec2 => [
  289.6 - 0.284 * s - 0.959 * out,
  -1318.2 + 0.959 * s - 0.284 * out,
]
export const wallHeight = 0.62
/**
 * Brick walls of the gardens beside the corner houses of Victoria Road, along
 * the lane. The western one turns along the yard of the Artworks.
 */
export const gardens: Vec2[][] = [
  [
    [269.7, -1216.6],
    [273.3, -1230.2],
    [273.2, -1232.7],
    [262.75, -1235],
  ],
  [
    [276.9, -1204.8],
    [272.9, -1205.7],
    [279.15, -1229.4],
    [279.15, -1236.7],
  ],
]
export const gardenHeight = 1.6
/** Tarmac between the two ranges of Albert Mews. */
export const mews: Vec2[] = [
  [279, -1237.6],
  [279.8, -1240.8],
  [281.7, -1242.2],
  [293.5, -1238.6],
  [295.9, -1242.8],
  [279.6, -1247.5],
  [277.8, -1246.2],
  [275.2, -1247],
  [274, -1245.5],
  [272.2, -1246.6],
]
/** Tarmac before the five houses across the end, up to their front gardens. */
export const head: Vec2[] = [
  [273.2, -1347.1],
  [297.2, -1339.9],
  [294.5, -1336],
  [290.6, -1335.7],
  [283.5, -1337.6],
  [271.9, -1341.2],
]
/** Strip between the shop at the corner and the lane. */
export const flank: Vec2[] = [
  [266.93, -1205.4],
  [269.36, -1214.6],
  [269.84, -1216.4],
  [266.4, -1216.4],
  [267.1, -1214.5],
  [264.7, -1206.4],
]
export const lows: Vec2[][] = [
  [before(1.8, 0.1), before(1.8), before(7), before(7, 0.1)],
  [before(10.6, 0.1), before(10.6), before(15.8), before(15.8, 0.1)],
]

export default {
  bounds: [261, -1349, 299, -1197],
  ways: ['w3994587'],
  unraised: ['w3994587'],
  walls: [
    ...lows.map((line, i): [string, Vec2[], number, number] => ['low-' + i, line, 0.22, wallHeight]),
    ...gardens.map((line, i): [string, Vec2[], number, number] => ['garden-' + i, line, 0.22, gardenHeight]),
  ],
} satisfies PlacePlan
