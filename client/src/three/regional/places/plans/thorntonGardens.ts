import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

// Metres along the last segment of w4076056, then metres to its right. The even
// homes stand on the right. Openings and heights follow a 1 m lidar strip.
export const origin: Vec2 = [-2056.3, -2851.8]
const end: Vec2 = [-1667.5, -2552.4]
const run = Math.hypot(end[0] - origin[0], end[1] - origin[1])
const ux = (end[0] - origin[0]) / run,
  uz = (end[1] - origin[1]) / run
export const yaw = Math.atan2(-uz, ux)
export const at = (s: number, r: number): Vec2 => [origin[0] + ux * s - uz * r, origin[1] + uz * s + ux * r]

/** The dressed length of the street. */
export const reach: Vec2 = [222, 400]

// The first word gives the form: a clipped hedge, a low wall, or a hedge
// behind a low wall. The last number picks a brick or a leaf tint.
export type Front = [form: 'hedge' | 'wall' | 'both', from: number, to: number, height: number, tint: number]
export const even: Front[] = [
  ['wall', 227.4, 232.1, 0.45, 0],
  ['hedge', 232.3, 238.5, 1.85, 1],
  ['hedge', 241.5, 244.7, 1.3, 0],
  ['wall', 244.9, 249, 0.5, 1],
  ['hedge', 252.4, 254.1, 1.9, 2],
  ['both', 254.3, 261, 0.95, 0],
  ['hedge', 268.2, 270.7, 1.4, 0],
  ['hedge', 270.7, 273.6, 2.4, 2],
  ['both', 275.4, 279.3, 1.3, 1],
  ['hedge', 285.4, 294.1, 1.35, 1],
  ['hedge', 294.1, 297, 2.2, 2],
  ['hedge', 297, 298.8, 1.3, 1],
  ['hedge', 304.3, 308, 0.95, 0],
  ['hedge', 308, 313, 1.65, 2],
  ['both', 313.2, 318.5, 1, 1],
  ['hedge', 323, 328.7, 1.35, 0],
  ['hedge', 339.8, 341.7, 1.1, 1],
  ['both', 344.8, 348.6, 0.95, 0],
  ['hedge', 353.9, 355.5, 1.35, 1],
  ['hedge', 368.2, 370.1, 1.1, 0],
  ['hedge', 370.1, 372.6, 1.8, 0],
  ['both', 374.4, 376, 1, 1],
  ['both', 382.9, 386.9, 0.95, 0],
  ['wall', 387.1, 390, 0.55, 0],
  ['hedge', 398, 399.6, 0.7, 1],
]
export const odd: Front[] = [
  ['hedge', 271.6, 278, 2.25, 2],
  ['hedge', 281, 286, 1.4, 0],
  ['wall', 286.2, 291.6, 0.6, 1],
  ['hedge', 294.6, 296.8, 1.15, 1],
  ['wall', 303, 305.2, 0.5, 0],
  ['hedge', 305.4, 308, 1.45, 1],
  ['hedge', 308, 310.4, 2.2, 1],
  ['hedge', 310.4, 312.3, 0.9, 1],
  ['hedge', 317.5, 324.2, 1.5, 2],
  ['hedge', 324.2, 329.8, 1.9, 0],
  ['wall', 334.4, 335.7, 0.7, 1],
  ['wall', 339, 345.6, 0.5, 1],
  ['both', 349, 351.6, 0.95, 0],
  ['hedge', 351.6, 354.9, 1.25, 0],
  ['hedge', 354.9, 356.5, 1.75, 2],
  ['hedge', 359.6, 366.8, 1.1, 1],
]

/** Hedges and fences square to the road, from the front gardens to the drives. */
export type Party = [form: 'hedge' | 'fence', s: number, from: number, to: number, height: number]
export const parties: Party[] = [
  ['hedge', 233.2, 6.7, 10.6, 1],
  ['hedge', 241.9, 6.5, 10.4, 1.3],
  ['fence', 253.3, 6.5, 13.5, 1.2],
  ['fence', 273.9, 6, 9.6, 0.95],
  ['hedge', 291.9, 6.7, 10.8, 1.15],
  ['fence', 301.5, 6, 10.8, 0.8],
  ['fence', 311.3, 6.7, 11.4, 1.1],
  ['hedge', 330.7, 6.2, 11, 0.8],
  ['hedge', 340.9, 6.7, 11, 1.1],
  ['fence', 360.4, 6.2, 11.6, 0.95],
  ['fence', 379.65, 6, 11.2, 1],
  ['hedge', 390, 6.4, 10.4, 0.95],
  ['fence', 399.2, 6.4, 13.8, 1.2],
  ['hedge', 281.3, -11.6, -9.4, 1.1],
  ['hedge', 296.3, -16.3, -6.7, 1.2],
  ['hedge', 305.3, -12.8, -6.5, 1],
  ['fence', 324.2, -12.4, -8.4, 1],
  ['hedge', 335, -13.4, -6.2, 0.85],
  ['fence', 345.5, -12.8, -6.2, 0.95],
  ['hedge', 356.1, -13.4, -6.7, 1.3],
]

/** Gate leaves standing open at right angles to the road. */
export const leaves: [form: 'iron' | 'timber', s: number, from: number, to: number][] = [
  ['timber', 238.8, 6, 7.2],
  ['timber', 241.2, 6, 7.2],
  ['iron', 275.15, 6, 6.95],
  ['iron', 330.15, 6, 6.95],
  ['timber', 342.05, 6, 7.25],
  ['timber', 344.5, 6, 7.25],
  ['iron', 374.1, 6, 6.95],
  ['iron', 380.05, 6, 7.25],
  ['iron', 382.6, 6, 7.25],
  ['timber', 346, -7.3, -6],
  ['timber', 348.7, -7.3, -6],
]

/** A tall fence between two homes, with its gate centred at the last number. */
export const gates: [from: number, to: number, r: number, gate: number][] = [
  [223.5, 225.75, 21, 224.5],
  [241.05, 242.75, 14, 241.8],
  [252.75, 254.1, 14.2, 253.4],
  [280.4, 282.05, 20.8, 280.95],
  [282.05, 283.75, 20.8, 283.22],
  [378.4, 380.35, 14, 379.4],
  [397.4, 401, 14.4, 398.1],
  [279.9, 281.65, -16, 280.7],
  [294.75, 297.5, -17, 295.4],
  [354.3, 357.55, -20, 355.1],
]
/** Short returns from the back of a home to its garage. */
export const returns: [s: number, r: number, S: number, R: number][] = [
  [299.5, 21.6, 299.2, 24.1],
  [319.2, 21.6, 319.2, 24.1],
  [321.9, 24.2, 322.75, 23.1],
  [338.3, 21.1, 339.05, 24.1],
  [341.85, 24.2, 342.65, 24.2],
  [358.5, 20.7, 359.6, 24.1],
  [332.6, -24.3, 332.6, -23.2],
  [335.9, -24.4, 336.2, -25.4],
]

// Garages found down the drives in the survey. A few sit up to 2 m from the
// surveyed place, clear of the mapped homes.
export type Garage = [from: number, to: number, r: number, R: number, height: number, style: number]
export const garages: Garage[] = [
  [262.7, 265.2, 26.3, 31, 2.5, 1],
  [299.1, 301.25, 24, 29, 2.5, 0],
  [301.25, 303.4, 24, 29, 2.5, 2],
  [319.2, 321.9, 24, 28.2, 2.25, 1],
  [339, 341.9, 24, 28.2, 2.3, 0],
  [359.55, 362.1, 24, 31, 2.35, 2],
  [313.9, 316.45, -27.7, -23.9, 2.5, 1],
  [332.75, 335.95, -30, -24.2, 2.65, 0],
  [336.05, 338.4, -31, -26, 2.65, 1],
]

/** Refuse, recycling and garden bins by the side gates. */
export const bins: [s: number, r: number, count: number][] = [
  [281.87, 20.1, 2],
  [399.75, 13.6, 2],
  [296.95, -16.4, 1],
  [356.1, -19.2, 2],
]
/** Cars on the open fronts, 1 facing the home and -1 the road. Occupancy is illustrative. */
export const cars: [s: number, r: number, turn: 1 | -1, paint: number][] = [
  [266.5, 8.5, 1, 3],
  [336.9, 8.7, -1, 6],
  [364.4, 8.6, 1, 0],
  [394.4, 8.5, 1, 7],
  [300.6, -9.9, 1, 2],
]
/** Slim grey columns at the back of the footway. Their places are estimated. */
export const lamps: [s: number, r: number][] = [
  [246.4, 5.38],
  [326, 5.38],
  [288.5, -5.38],
  [364, -5.38],
]
/** Open crown below the height of the shared trees, with its trunk at the first pair. */
export const low: [s: number, r: number, height: number, crown: number] = [325.2, 7.2, 4.2, 5.6]
/** Dense evergreen on the shared line of two gardens. */
export const evergreen = { from: 349.6, to: 353, r: 8.1, depth: 3.4, height: 3.7 }

// Borders under the front windows. The last number is the share of bloom.
export const beds: [s: number, S: number, r: number, height: number, leaf: number, bloom: number][] = [
  [230.4, 232.6, 11, 0.7, 0, 0],
  [233.8, 236.2, 11, 0.6, 1, 1],
  [242.9, 244.4, 11.6, 0.9, 1, 0],
  [254.6, 257, 11.2, 0.7, 0, 1],
  [270.2, 272.5, 10.8, 0.8, 2, 0],
  [273.6, 276.1, 10.8, 0.55, 0, 1],
  [289, 291.4, 11.2, 0.9, 1, 0],
  [292.4, 294.8, 11.2, 0.6, 0, 1],
  [308.4, 310.7, 11.8, 0.8, 0, 0],
  [311.7, 314, 11.8, 0.65, 1, 1],
  [328, 330.3, 11.2, 0.6, 0, 1],
  [347.3, 349.8, 11.1, 0.75, 2, 0],
  [371, 373.4, 10.8, 0.7, 0, 0],
  [387, 389.4, 10.8, 0.6, 1, 1],
  [390.5, 392.8, 10.8, 0.85, 2, 0],
  [273.2, 275.6, -12.6, 0.9, 2, 0],
  [283.6, 286.4, -13.1, 0.65, 0, 1],
  [302.9, 304.8, -13.5, 0.7, 1, 0],
  [305.9, 308.3, -13.4, 0.6, 0, 1],
  [322, 324, -13, 0.8, 2, 0],
  [325.4, 327.8, -13, 0.65, 1, 1],
  [341.2, 343.8, -13.1, 0.75, 1, 0],
  [364.7, 366.5, -13.5, 0.6, 0, 1],
  // Behind the low front walls.
  [228, 231.6, 6.6, 0.7, 0, 1],
  [245.4, 248.5, 6.6, 0.75, 1, 1],
  [387.6, 389.5, 6.6, 0.75, 0, 0],
  [287, 291, -6.65, 0.75, 0, 1],
  [303.4, 304.8, -6.6, 0.7, 1, 0],
  [339.6, 345, -6.6, 0.7, 0, 1],
]
/** Clipped or loose shrubs standing in the lawns. */
export const shrubs: [s: number, r: number, size: number, leaf: number][] = [
  [236.6, 8.7, 1.1, 1],
  [247.4, 9, 1.3, 2],
  [257.2, 8.8, 1.5, 0],
  [287.6, 8.6, 1.2, 2],
  [294.4, 8.9, 1.4, 0],
  [306.6, 9.2, 1.1, 1],
  [315.6, 9, 1.5, 2],
  [370.4, 8.6, 1.3, 1],
  [386.2, 8.4, 1.2, 0],
  [275.4, -9.6, 1.5, 0],
  [288.6, -10, 1.3, 1],
  [308.2, -9.6, 1.4, 2],
  [319.6, -10.2, 1.1, 0],
  [327.6, -9.4, 1.3, 1],
  [341.8, -9.6, 1.2, 2],
  [352.6, -9.4, 1.4, 0],
  [363.6, -9.8, 1.3, 1],
]

const line = (s: number, r: number, S: number, R: number): Vec2[] => [at(s, r), at(S, R)]
const block = (s: number, S: number, r: number, R: number): [Vec2, Vec2, Vec2, Vec2] => [
  at(s, R),
  at(s, r),
  at(S, r),
  at(S, R),
]
type Wall = [name: string, line: Vec2[], depth: number, height: number]
type Solid = [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number]
const fronts = (list: Front[], side: 1 | -1) =>
  list.map(([form, s, S, height]): Wall => {
    const r = form === 'hedge' ? 6.05 : form === 'wall' ? 5.82 : 6.15
    const depth = form === 'hedge' ? 0.7 : form === 'wall' ? 0.28 : 0.9
    return ['front-' + side * Math.round(s * 10), line(s, side * r, S, side * r), depth, height]
  })

export default {
  bounds: [-1893, -2721, -1735, -2595],
  trees: [
    // Front gardens. The first is the tallest in the street.
    [-1828.3, -2686.9, 11.5, 4.4],
    // Dense in both lidar returns. The genus only selects a dark evergreen tint.
    [-1796.7, -2660.7, 7.6, 6, 'Taxus'],
    // Behind the even homes.
    [-1903, -2653.9, 7.6, 3.8],
    [-1894.4, -2648.6, 15, 8.4],
    [-1871.6, -2667.6, 15.8, 11.6],
    [-1877.7, -2635.1, 13.3, 10.4],
    [-1868.4, -2634.8, 14.2, 7],
    [-1851.9, -2642.3, 10.2, 4.4],
    [-1853.1, -2616.1, 13.7, 10.4],
    [-1836.8, -2625, 9.1, 6],
    [-1846.2, -2612.1, 7.8, 8],
    [-1840.3, -2608.2, 7.6, 8],
    [-1832, -2618.2, 10.7, 7],
    [-1820.9, -2617.8, 7.1, 3.4],
    [-1818.9, -2613.1, 7.8, 5],
    [-1812.4, -2601.8, 13.9, 13.6],
    [-1783, -2584.3, 10.7, 5],
    [-1768, -2578.4, 17.3, 10.4],
    // Behind the odd homes, up to the belt that screens Wellbrook Way.
    [-1780.3, -2705.8, 14.9, 6.4],
    [-1787.6, -2696.3, 8.6, 3.2],
    [-1788.9, -2683, 7.2, 4],
    [-1774.8, -2699.1, 13.6, 9.6],
    [-1779.1, -2688.5, 11.6, 10.4],
    [-1747.9, -2684, 11, 9],
    [-1744.3, -2670.6, 7.9, 7.6],
    [-1734.2, -2655.8, 13, 6],
    [-1723.6, -2664.7, 16.9, 15],
    [-1704.9, -2652.2, 15.6, 8],
    [-1707.9, -2648.2, 15.2, 11.6],
  ],
  walls: [
    ...fronts(even, 1),
    ...fronts(odd, -1),
    ...parties.map(
      ([form, s, r, R, height]): Wall => [
        'party-' + s,
        line(s, r, s, R),
        form === 'hedge' ? 0.55 : 0.14,
        height,
      ]
    ),
    ...gates.map(([s, S, r]): Wall => ['gate-' + s, line(s, r, S, r), 0.16, 1.8]),
    ...leaves.map(([, s, r, R]): Wall => ['leaf-' + s, line(s, r, s, R), 0.08, 1]),
    ...returns.map(([s, r, S, R]): Wall => ['return-' + s, line(s, r, S, R), 0.14, 1.8]),
    [
      'evergreen',
      line(evergreen.from, evergreen.r, evergreen.to, evergreen.r),
      evergreen.depth * 0.85,
      evergreen.height,
    ],
  ],
  solids: [
    ...garages.map(([s, S, r, R, height]): Solid => ['garage-' + s, block(s, S, r, R), height]),
    ...bins.map(
      ([s, r, n]): Solid => ['bins-' + s, block(s - 0.31, s + 0.62 * n - 0.31, r - 0.37, r + 0.37), 1.05]
    ),
    ...cars.map(([s, r]): Solid => ['car-' + s, block(s - 0.9, s + 0.9, r - 2.2, r + 2.2), 1.45]),
    ...lamps.map(([s, r]): Solid => ['lamp-' + s, block(s - 0.08, s + 0.08, r - 0.08, r + 0.08), 6]),
    ...beds.map(([s, S, r, height]): Solid => ['bed-' + s + '-' + r, block(s, S, r - 0.3, r + 0.3), height]),
    ...shrubs.map(
      ([s, r, size]): Solid => [
        'shrub-' + s,
        block(s - size * 0.42, s + size * 0.42, r - size * 0.42, r + size * 0.42),
        size * 0.95,
      ]
    ),
    ['low-tree', block(low[0] - 0.15, low[0] + 0.15, low[1] - 0.15, low[1] + 0.15), 3],
  ],
} satisfies PlacePlan
