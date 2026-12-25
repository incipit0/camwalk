import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]
type Frame = (s: number, o: number) => Vec2

// The mapped axis from Hyde Park Corner to Glisson Road, then one leg of the next way.
const axis: Vec2[] = [
  [735.1, 629.6],
  [801.6, 747.2],
  [823.5, 786.7],
  [833, 806.2],
  [838.8, 816.5],
  [842.7, 823.3],
]
const legs = axis.slice(1).map((b, i) => {
  const a = axis[i],
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { a, b, d, x: (b[1] - a[1]) / d, z: (a[0] - b[0]) / d }
})
export const south = legs.slice(0, 4).reduce((s, { d }) => s + d, 0)
/** A point s metres south along Hills Road and v metres east of the mapped axis. */
export function hills(s: number, v: number): Vec2 {
  let i = 0
  while (i < 3 && s > legs[i].d) s -= legs[i++].d
  const { a, b, d } = legs[i],
    t = s / d
  // Legs share the normal at their joint. The last joint takes that of the next street.
  const [p, q] = [i, i + 1].map((j): Vec2 => {
    const [m, n] = [legs[j === 4 ? 4 : Math.max(0, j - 1)], legs[j]]
    return [(m.x + n.x) / 2, (m.z + n.z) / 2]
  })
  return [
    a[0] + (b[0] - a[0]) * t + (p[0] + (q[0] - p[0]) * t) * v,
    a[1] + (b[1] - a[1]) * t + (p[1] + (q[1] - p[1]) * t) * v,
  ]
}
/** Metres along a heading from a point, then to its right. */
const arm =
  ([x, z]: Vec2, [u, w]: Vec2): Frame =>
  (d, r) => [x + u * d - w * r, z + w * d + u * r]
export const union = arm([744.3, 646.2], [-0.8701, 0.493])
export const coronation = arm([790.3, 727.1], [-0.8626, 0.5059])
export const russell = arm([833, 806.2], [-0.9594, 0.282])
/** St Paul's Road east from Hills Road, then from its bend. */
export const stPauls = arm([780.9, 710.4], [0.8604, -0.5097])
export const stPaulsEast = arm([802, 697.9], [0.8643, -0.5029])
/** St Paul's Walk east from Hills Road, and St Paul's Place. */
export const walk = arm([801.6, 747.2], [0.7831, -0.6219])
export const lane = arm([809.6, 761.9], [0.7496, -0.6618])

/** Metres along a front from a corner, then out from it: the church and the old vicarage. */
const site =
  ([x, z]: Vec2, yaw: number): Frame =>
  (u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]
export const church = site([808, 725.4], 0.5352)
export const college = site([858.6, 678.7], -2.6168)

const quad = (at: Frame, name: string, [s, S]: Vec2, [o, O]: Vec2, height: number): Solid => [
  name,
  [at(s, o), at(S, o), at(S, O), at(s, O)],
  height,
]
const post = (name: string, [x, z]: Vec2, height: number, r = 0.08): Solid =>
  quad((u, v) => [x + u, z + v], name, [-r, r], [-r, r], height)

// Street furniture along Hills Road.
export const lamps = {
  east: [104, 172, 199].map((s) => hills(s, 3.3)),
  west: [124, 158, 190].map((s) => hills(s, -7.9)),
}
/** The first two stop traffic from the north, the others from the south. */
export const signals = [hills(137.6, 3.35), hills(137.8, -7.9), hills(143.4, -7.9), hills(143.2, 3.35)]
export const cabinets: [at: Vec2, height: number][] = [
  [[803.8, 739.7], 1.4],
  [hills(120, 5.75), 0.9],
  [hills(121.2, 5.75), 0.9],
]
export const litter: Vec2 = [838.2, 806.5]

// Churchyard.
/** Brick walls. The first gap is the gate on Hills Road, the second the one on the walk. */
export const boundary: Vec2[][] = [
  [
    [790.6, 712],
    [789.8, 712.4],
    [789.5, 713.2],
    [794.25, 721.63],
  ],
  [[795.04, 723.02], [798.6, 729.3], [804.3, 739.4], [804.9, 740.1], [805.7, 740.2], walk(13.6, -2.25)],
  // The low hall stands beside the walk, so the wall ends at its two corners.
  [walk(15.2, -2.25), walk(20.6, -2.25), church(4.35, 9.1)],
  [church(13, 9), walk(33.9, -1.9)],
]
export const flint: Vec2[] = [
  [790.6, 712],
  [804.8, 703.8],
  [808.7, 701.6],
]
export const oak: Vec2 = [805, 733]
export const seat: Vec2 = [794.6, 715]
export const boards: Vec2[] = [
  [792.4, 716.6],
  [800.6, 731],
  [804, 737],
]
export const hoops: Vec2[] = [
  [791.2, 714.2],
  [802.8, 731.6],
]
export const walkLamp: Vec2 = [826.4, 729.4]
export const parked: [at: Vec2, yaw: number, paint: number][] = [
  [stPaulsEast(25.4, 8), 0.527, 6],
  [stPaulsEast(28.1, 8.1), 0.55, 2],
]
export const bin = stPaulsEast(30.9, 8.8)

/** Fence of the pub garden along the lane. */
export const pubFence: Vec2[] = [
  [819.2, 754.8],
  [820.3, 755.1],
  [831.9, 744.9],
]
/** Wall of the house beside the church, with a pair of gates in its middle. */
export const houseWall: Vec2[] = [
  [842.5, 680.7],
  [833.5, 686],
]
/** Beds and boundary of the old vicarage, 6.4 m out from its front. */
export const front = 6.36
export const beds: Vec2[] = [
  [-13, -0.1],
  [1.75, 6.3],
]
const wall = (name: string, line: Vec2[], depth: number, height: number): Wall => [name, line, depth, height]

export default {
  bounds: [727, 625, 870, 821],
  homes: ['w134805842', 'w134805841', 'w225443054', 'w171233691', 'w1495917003'],
  ways: ['w4276099', 'w4235424', 'w4235425'],
  unraised: ['w4276099'],
  // The west kerb lies 3.4 m further out than half the mapped width. In the east,
  // the round corners of St Paul's Road need the room.
  mouths: { w4040778: 3.9, w4040781: 3.9, w4040802: 3.9, w513367070: 1.6 },
  // The spreading tree with the bench first. Crowns from the survey.
  trees: [
    [...oak, 10.3, 8.5],
    [795.6, 710.9, 9.4, 6],
    [803.4, 705.8, 8.8, 5],
    [845, 707, 15.2, 9],
    [832.6, 729.4, 7, 4.5],
    [853, 694.5, 6.5, 4.5],
  ],
  walls: [
    ...boundary.map((line, i) => wall('churchyard' + i, line, 0.35, 1)),
    wall('flint', flint, 0.35, 1.55),
    wall('parking', [stPaulsEast(24.1, 10.4), stPaulsEast(29.4, 10.6)], 0.1, 1.6),
    wall('pub', pubFence, 0.12, 2),
    wall('house', houseWall, 0.24, 1.85),
    wall('college-flint', [college(7.95, front - 0.05), college(12.9, front - 0.05)], 0.35, 1.75),
    wall('college-gate', [college(6.4, front), college(7.95, front)], 0.1, 1.2),
  ],
  solids: [
    // Parts of the buildings outside the mapped outlines.
    [
      'north-rooms',
      [
        [816.4, 696.1],
        [825.3, 690.9],
        [827.2, 694.2],
        [818.3, 699.4],
      ],
      3.6,
    ],
    quad(church, 'south-hall', [4.2, 13.14], [0, 9.2], 3.1),
    [
      'pub-wing',
      [
        [825.9, 766.6],
        [836.7, 758.2],
        [833.1, 753.6],
        [822.3, 762],
      ],
      6,
    ],
    [
      'store',
      [
        [818, 735.7],
        [821.6, 740.6],
        [826.8, 736.7],
        [823.6, 732.3],
      ],
      2.7,
    ],
    quad(site([846.1, 685], -2.6266), 'house-front', [0, 14.82], [0, 1.2], 2.7),
    quad(college, 'porch', [0, 2.1], [0, 2], 3),
    quad(college, 'bay', [3.9, 6.9], [0, 0.9], 3),
    // Raised beds, with their front wall.
    quad(college, 'bed-east', [-13.05, -0.05], [5.15, 6.5], 0.7),
    quad(college, 'bed-corner', [-9.75, -5.8], [1.55, 5.15], 0.7),
    quad(college, 'bed-west', [1.7, 6.4], [2.4, 6.5], 0.7),
    quad((u, v) => [oak[0] + u, oak[1] + v], 'bench', [-1.1, 1.1], [-1.1, 1.1], 0.5),
    quad(site(seat, -0.97), 'seat', [-0.8, 0.8], [-0.3, 0.3], 0.8),
    ...boards.map((at, i) => quad(site(at, -1.055), 'board-' + i, [-0.65, 0.65], [-0.06, 0.06], 2)),
    ...hoops.map((at, i) => quad(site(at, -1.055), 'hoops-' + i, [-0.6, 0.9], [-0.9, 0.9], 1)),
    ...parked.map(([at, yaw], i) => quad(site(at, yaw), 'car-' + i, [-0.9, 0.9], [-2.2, 2.2], 1.45)),
    post('bin', bin, 1.1, 0.33),
    ...[...lamps.east, ...lamps.west, ...signals, walkLamp].map((at, i) => post('post-' + i, at, 3)),
    ...cabinets.map(([at, height], i) =>
      quad(site(at, -1.055), 'cabinet-' + i, [-0.35, 0.35], [-0.25, 0.25], height)
    ),
    post('litter', litter, 1, 0.25),
  ],
} satisfies PlacePlan
