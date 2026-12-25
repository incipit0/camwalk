import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Points from a plain list of X and Z. */
export const line = (...n: number[]) =>
  Array.from({ length: n.length / 2 }, (_, i): Vec2 => [n[2 * i], n[2 * i + 1]])
/** Metres along a frontage from its left end as seen outdoors, then out from it. */
export const front =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, out: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z)
    return [x + ((X - x) * u - (Z - z) * out) / d, z + ((Z - z) * u + (X - x) * out) / d]
  }
type Front = ReturnType<typeof front>
type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]

/** Court side of St Paul's Walk. Its other sides are measured from here. */
export const terrace = front([853.8, 720.6], [879.8, 699.2])
/** Cambridge Place from the south: Dazeley House, the yard, Nos 14, 16 and 20, then the flats and Arena House. */
export const dazeley = front([832.9, 777], [845.6, 766.5])
export const yard = front([845.6, 766.5], [867.7, 746.3])
export const norman = front([867.7, 746.3], [872.7, 741.8])
export const no14 = front([885.4, 732.3], [896.1, 722.8])
export const no16 = front([896.8, 722.3], [904, 715.9])
export const no20 = front([909.1, 711.7], [926.3, 696.8])
export const arena = front([933.4, 688.4], [945, 678.2])
/** The other side from the north: Nos 35 to 40, 43 to 48, 50 and 51. */
export const no35 = front([958, 674], [923.1, 705.4])
export const no43 = front([918.4, 708.6], [888.4, 735.8])
export const no50 = front([885.2, 739.4], [871.6, 750.8])
/** The private walk from its gate, then along the wood. Out is towards the houses. */
const walk = front([828.8, 725.6], [884.2, 681.3])

export const cars: [at: Vec2, yaw: number, paint: number][] = [
  [[856.4, 730.2], 0.12, 5],
  [[859.6, 730.1], 0.12, 1],
  [[868.4, 729.6], 0.05, 3],
  // Noses to the street in the gap beside No. 20.
  [[903.4, 712.2], 0.71, 1],
  [[905.7, 710.1], 0.71, 6],
  [yard(3.6, -8.2), 2.31, 4],
  [yard(3.7, -13.6), -0.83, 7],
]
/** Wheelie bins against the walls: frontage, station of the first, colours. */
export const bins: [at: Front, u: number, colours: string[]][] = [
  [no20, 5.7, ['#2b5aa8', '#3f4346']],
  [arena, -7.4, ['#3f4346', '#3f4346', '#2b5aa8']],
  [no35, 13.6, ['#55306f', '#2b5aa8']],
  [no35, 18.2, ['#2b5aa8']],
  [no35, 27, ['#55306f', '#2b5aa8']],
  [no43, -2.4, ['#3f4346', '#2b5aa8']],
]
/** Iron bollards in front of the mews houses. */
export const bollards = Array.from({ length: 6 }, (_, i) => no43(11 + i * 5.85, 0.4))
export const globes: Vec2[] = line(850.2, 723.6, 866.2, 722.6, 876.4, 721.4)
/** Railed garden of the court, from the terrace. The gap is its west gate. */
export const garden = { x: [10, 28] as Vec2, z: [3, 9] as Vec2, gate: [5.2, 6.8] as Vec2 }
const [l, r] = garden.x,
  [near, far] = garden.z

const box = (at: Front, name: string, [u, U]: Vec2, [o, O]: Vec2, height: number): Solid => [
  name,
  [at(u, o), at(U, o), at(U, O), at(u, O)],
  height,
]
/** Each name starts with what ../cambridgePlace.ts draws there. */
const walls = [
  // The private walk, between a brick wall and the houses.
  ['brick-walk', line(845.2, 710.9, 859.3, 699.6, 883.4, 680.3), 0.24, 2],
  ['hedge-walk', [walk(2.6, -1.75), walk(22, -1.75)], 0.8, 1.6],
  ['board-wood', line(883.4, 680.3, 885.4, 680.6, 898.5, 696.9, 902.6, 702), 0.1, 1.8],
  ['iron-west', [terrace(0, -10.08), terrace(43.5, -10.08)], 0.72, 1],
  ['iron-north', [terrace(43.88, -9.7), terrace(43.88, 14.8)], 0.72, 1],
  // The court.
  [
    'rail-garden',
    [
      terrace(l, garden.gate[0]),
      terrace(l, near),
      terrace(r, near),
      terrace(r, far),
      terrace(l, far),
      terrace(l, garden.gate[1]),
    ],
    0.1,
    1,
  ],
  ['hedge-drive', line(839.8, 731.9, 848.4, 725.9), 0.9, 1.8],
  ['gate-lane', line(841.3, 736.9, 842.9, 735.5), 0.08, 1.7],
  ['gate-link', line(877, 731.8, 875.6, 730.5), 0.08, 1.7],
  ['gate-link2', line(880.6, 729.9, 879.2, 728.5), 0.08, 1.7],
  // The yard between Dazeley House and Atlas House.
  ['brick-yard', line(832.3, 745.3, 840.9, 737.9), 0.24, 1.9],
  ['board-yard', line(832.3, 745.5, 833.2, 753.5), 0.1, 1.9],
  ['board-side', line(836.8, 758, 838.4, 757.6), 0.1, 1.9],
  ['low-bed', [yard(0.4, -0.35), yard(9.2, -0.35), yard(9.2, -3.6)], 0.24, 0.5],
  // Gates between the buildings of Cambridge Place.
  ['timber-35', line(920.8, 711.2, 925.4, 708), 0.1, 1.9],
  ['timber-50', line(886.9, 741.4, 890.2, 737.8), 0.1, 1.9],
  ['timber-20', line(922.1, 692, 924.5, 690.4), 0.1, 1.9],
  ['low-cars', line(897.6, 708.8, 902.8, 704.4), 0.24, 0.9],
] satisfies Wall[]

export default {
  bounds: [825, 645, 984, 787],
  homes: [
    'w134805843',
    'w1436920872',
    'w134799582',
    'w134799571',
    'w134799589',
    'w134799586',
    'w134799573',
    'w134805844',
    'w134802641',
    'w134802639',
    'w134802637',
    'w134802640',
    'w134802635',
  ],
  ways: ['w4235426', 'w318853038', 'w318853039', 'w318541764'],
  unraised: ['w318853038', 'w318853039'],
  // Crowns from the survey. The first two lean over the mews.
  trees: [
    [849.4, 760.6, 13.5, 10],
    [875, 737, 12, 8.5],
    [869, 716, 5, 4.5],
    [878, 708, 5.5, 5],
    [848.5, 721.5, 5.6, 4.5],
    [857, 734.4, 8.3, 5],
    [903.5, 697, 14, 7],
    [909, 688, 15, 8],
    [915, 685.6, 14, 7],
    [889.5, 682.5, 10, 7],
  ],
  walls,
  solids: [
    // Parts of the buildings outside the mapped outlines.
    box(terrace, 'pavilion', [0, 8.5], [-0.1, 1.8], 8),
    box(arena, 'flats', [-7.9, 0.1], [-10.4, 0.2], 9),
    box(no14, 'link', [14.2, 15.4], [-10.4, -0.5], 3),
    box(yard, 'bed', [0.4, 9], [-3.4, -0.4], 0.8),
    ...cars.map(([[x, z], yaw], i): Solid => {
      const [s, c] = [Math.sin(yaw), Math.cos(yaw)]
      const at: Front = (u, v) => [x + u * c + v * s, z - u * s + v * c]
      return box(at, 'car-' + i, [-0.9, 0.9], [-2.2, 2.2], 1.45)
    }),
    ...bins.map(([at, u, { length }], i) => box(at, 'bins-' + i, [u, u + length * 0.66], [0, 0.85], 1.1)),
    ...[...bollards, [855.6, 722.4] as Vec2, ...globes].map(([x, z], i): Solid => {
      const at: Front = (u, v) => [x + u, z + v]
      return box(at, 'post-' + i, [-0.07, 0.07], [-0.07, 0.07], 1)
    }),
  ],
} satisfies PlacePlan
