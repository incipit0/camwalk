import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** A frame in metres on the map: along a line from its first point, then to its right. */
export const frame =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (s: number, o: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z)
    return [x + ((X - x) * s - (Z - z) * o) / d, z + ((Z - z) * s + (X - x) * o) / d]
  }
type Frame = ReturnType<typeof frame>
type Solid = NonNullable<PlacePlan['solids']>[number]
export const block = (at: Frame, name: string, [s, S]: Vec2, [o, O]: Vec2, height: number): Solid => [
  name,
  [at(s, o), at(S, o), at(S, O), at(s, O)],
  height,
]

/** Hills Road from the bend at Charter House, south, then to its west side. */
export const hills = frame([850.9, 836.6], [898.8, 925])
/** The yard of No. 37, from the rear wall of No. 35 at the street, then south. */
export const yard = frame([857.3, 837.4], [872.6, 827.7])
/** The road into Highsett, east from Hills Road, then to its south side. */
export const mouth = frame([873.4, 877.7], [890.1, 869.3])
export const lane = frame([890.1, 869.3], [947.3, 834.8])
/** Fronts of Nos 39 and 41 from their north corners, then out into the front garden. */
export const felbrigge = frame([873.6, 846.8], [878.6, 854.6])
export const beechwood = frame([880.5, 856.8], [885.9, 865.3])
/** Car park of 2 Glisson Road, west along the street, then back from it. */
export const glisson = frame([864.1, 813], [876, 802.9])

/** Face of the garden walls. */
export const face = -7.35
export const cars: [at: Vec2, yaw: number, paint: number][] = [
  [yard(9.5, 2.75), 0.565, 4],
  [yard(11.95, 2.6), 0.565, 6],
  [yard(19.3, 2.7), 0.565, 1],
]
export const lanes = {
  hedge: [lane(15.4, -5.4), lane(52.5, -5.4)],
  beside: [mouth(7.8, -5), mouth(15.9, -5)],
}
const wall = (name: string, a: Vec2, b: Vec2, depth = 0.25, height = 1.3) =>
  [name, [a, b], depth, height] as NonNullable<PlacePlan['walls']>[number]

export default {
  bounds: [842, 801, 935, 873],
  homes: ['w134806821', 'w134799585', 'w134806809', 'w134806819', 'w134806811', 'w134806826'],
  trees: [
    [878.1, 867.9, 13, 14, 'Fagus'],
    [871.4, 856.9, 8, 8, 'Prunus'],
    [909.3, 835, 13, 11],
    [924, 840.3, 9.5, 9],
  ],
  walls: [
    wall('left', hills(4.7, face), hills(9, face), 0.25, 1.8),
    wall('yard', hills(16.1, face), hills(29, face), 0.25, 1.8),
    wall('bins', hills(22.4, face), felbrigge(0, 0), 0.25, 1.7),
    wall('drive', hills(33.9, face), hills(42.2, face)),
    wall('gate', yard(32.3, 13.4), yard(32.9, 16.6), 0.1, 1.8),
    wall('north', [884.6, 820.7], [886.6, 817.8], 0.2, 1.8),
    ['lane', lanes.hedge, 0.8, 1.6],
    ['beside', lanes.beside, 1, 1.2],
    wall('area', felbrigge(0.2, 1.2), felbrigge(3.75, 1.2), 0.1, 1),
    wall('area2', felbrigge(5.55, 1.2), felbrigge(9.1, 1.2), 0.1, 1),
    ['privet', [felbrigge(0.6, 1.9), felbrigge(3.6, 1.9)], 0.7, 0.8],
    ['laurel', [hills(24, -8.7), hills(26.4, -8.7)], 1.6, 1.8],
    ['holly', [hills(35.2, -8.6), hills(38.4, -8.7)], 1.5, 1.7],
  ],
  solids: [
    ...cars.map(([[x, z], yaw], i): Solid => {
      const at = (u: number, v: number): Vec2 => [
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        z - u * Math.sin(yaw) + v * Math.cos(yaw),
      ]
      return ['car-' + i, [at(-0.9, -2.2), at(0.9, -2.2), at(0.9, 2.2), at(-0.9, 2.2)], 1.45]
    }),
    block(yard, 'cycles', [20.5, 26.7], [13.7, 16.1], 2.4),
    block(hills, 'refuse', [16.8, 21.6], [-9.3, -8], 1.3),
    block(felbrigge, 'steps', [3.8, 5.5], [0, 2.2], 1.2),
    block(yard, 'post', [2, 2.35], [6, 6.35], 1.3),
  ],
} satisfies PlacePlan
