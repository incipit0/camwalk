import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]
type Tree = NonNullable<PlacePlan['trees']>[number]

/** Metres along a mapped line, then to the east of it when it runs south. */
const beside =
  (axis: Vec2[]) =>
  (s: number, v: number): Vec2 => {
    let i = 0
    const long = (j: number) => Math.hypot(axis[j + 1][0] - axis[j][0], axis[j + 1][1] - axis[j][1])
    while (i < axis.length - 2 && s > long(i)) s -= long(i++)
    const [a, b, d] = [axis[i], axis[i + 1], long(i)]
    const [c, t] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return [a[0] + c * s + t * v, a[1] + t * s - c * v]
  }
/** Hills Road from Gonville Place to Harvey Road, and its next way. */
export const hills = beside([
  [673.4, 520.9],
  [696.7, 562.9],
  [716.1, 597],
  [735.1, 629.6],
])
export const south = beside([
  [735.1, 629.6],
  [801.6, 747.2],
])
export const lensfield = beside([
  [673.4, 520.9],
  [668, 535.1],
  [658.4, 549.9],
  [643.1, 569.2],
])
/** East along Harvey Road. Positive distances from the line lie north of it. */
const harveyLine = beside([
  [731.2, 622.7],
  [826.7, 571.5],
])
export const harvey = (d: number, r: number) => harveyLine(d, r)
/** Along the old offices from their corner by the tower, then in from the map outline. */
export const offices = beside([
  [697.9, 539.9],
  [736, 607.4],
])
/** Along the front of the rectory from the right of its porch, then out from it. */
export const front = beside([
  [672.9, 611.7],
  [677.1, 619.1],
])
/** From the gate of the rectory along its drive. */
export const drive = beside([
  [719.8, 603.6],
  [698.2, 613.2],
])

/** Along the street wing of Nine Hills Road, then in from its front. Its court lies at negative lengths. */
export const court = beside([
  [771.9, 647],
  [780.5, 662],
])
/** Tables in that court. */
export const tables: Vec2[] = [court(-5, 7.5), court(-5, 11.5), court(-9, 7.5), court(-9, 11.5)]

const wide = (line: Vec2[], name: string, height: number, depth = 0.4): Wall => [name, line, depth, height]
/** Low walls round the church, open before the west door, the tower and the drive. */
export const churchWalls: Vec2[][] = [
  [lensfield(52, 6.4), lensfield(36.8, 6.4)],
  [lensfield(32.2, 6.4), lensfield(19.5, 6.4), hills(20, -8.7), hills(36.2, -8.7)],
  [hills(40.4, -8.7), hills(48.03, -8.7), hills(87.26, -8.7), hills(92, -8.7)],
  [hills(98.6, -8.7), hills(121.5, -8.7)],
]
export const gate: Vec2[] = [hills(92.3, -8.7), hills(98.3, -8.7)]
/** Low wall of the beds before the offices, round into Harvey Road. */
export const bed: Vec2[] = [
  offices(9, -2),
  offices(78, -2),
  offices(79.8, -0.6),
  harvey(16, 8.7),
  harvey(58, 8.7),
]
/** Old wall round the garden of the tower. */
export const old: Vec2[] = [offices(-0.7, 2.2), offices(-13, 1), [688.4, 517.5], [690.2, 506.5]]
/** Dwarf wall and railing of Wanstead House, with a gap at the door. */
export const railed: Vec2[][] = [
  [south(3.4, -14.9), south(3.4, -10.1), south(9.5, -10.1)],
  [south(11.4, -10.1), south(14.8, -10.1), south(16.4, -11.2), south(17, -14.8)],
]
/** Middles of parked cars and the way they face: [along the front, out from it]. */
export const cars: { at: Vec2; to: Vec2 }[] = [6.2, 11.2, 16.2].map((v) => ({
  at: front(20.6, v),
  to: front(24, v),
}))

const square = ([x, z]: Vec2, r: number): Solid[1] => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]
const tree = ([x, z]: Vec2, height: number, crown: number, genus?: string): Tree => [
  Math.round(x * 10) / 10,
  Math.round(z * 10) / 10,
  height,
  crown,
  genus,
]

export default {
  bounds: [648, 502, 796, 661],
  // Heights and crowns from the 1 m height survey of 2019, where the trees could be told from the roofs.
  trees: [
    tree(offices(14, -1.05), 10, 6),
    tree(offices(31, -1.05), 9, 5, 'Ginkgo'),
    tree(offices(48, -1.05), 9.5, 6),
    tree(offices(66, -1.05), 10, 7),
    tree(harvey(40, 6.4), 18, 13, 'Platanus'),
    tree(harvey(22, -6.4), 18, 13, 'Platanus'),
    tree(hills(112, -10.6), 14, 8),
    tree(hills(116, -14.2), 14, 8),
    tree([687, 611.2], 4.6, 4.4, 'Magnolia'),
  ],
  walls: [
    ...churchWalls.map((line, i) => wide(line, 'church-wall-' + i, 0.95)),
    wide(bed, 'office-bed', 0.7),
    wide(old, 'tower-garden', 1.8),
    ...railed.map((line, i) => wide(line, 'wanstead-' + i, 1.4, 0.3)),
  ],
  solids: [
    ...gate.map((p, i): Solid => ['gate-pier-' + i, square(p, 0.48), 2.6]),
    ...tables.map((p, i): Solid => ['court-table-' + i, square(p, 0.8), 0.76]),
    ['conifer', square(front(16, 9.6), 1.3), 3],
    ...cars.map(({ at, to }, i): Solid => {
      const d = Math.hypot(to[0] - at[0], to[1] - at[1]),
        [c, s] = [(to[0] - at[0]) / d, (to[1] - at[1]) / d]
      const p = (u: number, v: number): Vec2 => [at[0] + c * u - s * v, at[1] + s * u + c * v]
      return ['rectory-car-' + i, [p(-2.1, -0.9), p(2.1, -0.9), p(2.1, 0.9), p(-2.1, 0.9)], 1.5]
    }),
  ],
} satisfies PlacePlan
