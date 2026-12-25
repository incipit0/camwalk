import type { Vec2 } from '../../geo'
import { yawOf } from '../roadPlan'
import { frameAt, solidBox, solidLine, solidPost, type Solid } from './solidSpans'

// Walls, railings, posts and stems of Castle End and the Magdalene village.
// The painters and the route planner both read these figures. Heights are to
// the top of the masonry or ironwork, above the ground at its foot.
type Panel = { at: Vec2; yaw: number; w: number }

// Boundary of St Giles’ churchyard on Castle Street and Chesterton Lane.
// Dimensions and the height of the taller stretch by the east end are
// estimates. The sources stand in stGilesYard.ts.
export const castleStreetWall: Vec2[] = [
  [-200.9, -798.1],
  [-174.4, -769.9],
  [-169.6, -767.4],
]
export const castleStreetHeight = 1.12
export const chestertonLaneWall: Vec2[] = [
  [-165.3, -767.15],
  [-161.4, -767.75],
  [-158.6, -769.05],
  [-151.7, -777.2],
  [-146.2, -786.2],
]
export const chestertonLaneHeight = 1.22
export const eastWall: Vec2[] = [
  [-146.2, -786.2],
  [-140.9, -795.1],
  [-133.4, -808.9],
]
export const eastHeight = 2.15
export const gilesDepth = 0.33
const [westGate, eastGate] = [castleStreetWall.at(-1)!, chestertonLaneWall[0]]
/** Square piers at the gate and at both ends of the lower walls. */
export const gilesPiers: { at: Vec2; along: [Vec2, Vec2]; h: number }[] = [
  { at: eastWall[0], along: [eastWall[0], eastWall[1]], h: 2.3 },
  { at: westGate, along: [westGate, eastGate], h: 1.95 },
  { at: eastGate, along: [westGate, eastGate], h: 1.95 },
  { at: castleStreetWall[0], along: [castleStreetWall[0], castleStreetWall[1]], h: 1.25 },
]
/** Open leaves folded back into the churchyard, from the hinge to the tip. */
export const gilesLeaves = [
  { at: westGate, side: 1, turn: 1.45 },
  { at: eastGate, side: -1, turn: 1.72 },
].map(({ at, side, turn }): [Vec2, Vec2] => {
  const yaw = yawOf(westGate, eastGate),
    hinge = frameAt(at, yaw)(side * 0.36, -0.1)
  return [hinge, frameAt(hinge, yaw + turn)(1.5, 0)]
})
export const memorialPlace = { at: [-160.6, -770.6] as Vec2, yaw: -0.55 }
export const noticeboards: Panel[] = [
  { at: [-172.3, -770.6], yaw: 0.52, w: 1.62 },
  { at: [-156.6, -773.2], yaw: 0.72, w: 1.5 },
]
/** Clipped hedge between the red house and the north aisle. */
export const aisleHedge = { at: [-198.2, -808.5] as Vec2, yaw: -0.72, w: 2.7, d: 0.8, h: 2.35 }
/** Ball-topped bollards each side of the west drive. */
export const driveBollards: Vec2[] = [
  [-202.2, -799.1],
  [-205.4, -804.6],
]

// A picket fence and a tall clipped hedge follow the north side of the drive
// between the street and the church. Gravel lies inside the wall.
// https://www.geograph.org.uk/photo/7797447 (28 April 2024)
// https://www.geograph.org.uk/photo/6939693 (3 October 2020)
export const driveFence: Vec2[] = [
  [-197.1, -806.9],
  [-200, -807.1],
  [-205.3, -804],
]

// St Peter’s churchyard is held behind a tall wall of mixed old brick that
// curves from Honey Hill around to the Kettle’s Yard steps. The pavement runs
// up to its foot. The line and height are estimates from these views.
// https://www.geograph.org.uk/photo/6958080 and /6949911 (October 2020)
// https://www.geograph.org.uk/photo/3969306 (15 March 2014)
// https://www.geograph.org.uk/photo/5905322 (24 August 2018, the south end)
export const peterWall: Vec2[] = [
  [-206.6, -785.8],
  [-219.7, -798.9],
  [-222.9, -801.3],
  [-225.6, -802.2],
  [-232.8, -803.1],
  [-240, -803.1],
  [-248.6, -801.9],
  [-251.1, -798.1],
]
export const peterHeight = 1.55

// Low cheek beside the broad steps up from Castle Street.
// https://www.geograph.org.uk/photo/5905399 (24 August 2018)
export const peterCheek: Vec2[] = [
  [-209.9, -784.75],
  [-206.6, -785.8],
]
export const cheekHeight = 0.5
/** Tapered stone posts along the back of the pavement at Honey Hill. */
export const honeyPosts: Vec2[] = [
  [-247.2, -804.5],
  [-249.2, -804.85],
  [-251.2, -805.2],
  [-253, -804.6],
]
/** Timber bench facing the lane. */
export const honeyBench: Panel = { at: [-250.4, -801.6], yaw: Math.PI + 0.12, w: 1.44 }
/** Cast nameplates on short posts. */
export const streetPlates: (Panel & { text: string })[] = [
  // This one stands against the wall on the St Peter’s Street side.
  { at: [-229.6, -803.05], yaw: Math.PI + 0.12, w: 1.3, text: 'ST PETERS STREET' },
  { at: [-254.9, -803.2], yaw: Math.PI - 0.35, w: 0.95, text: 'HONEY HILL' },
]

// Open green beside Kettle’s Yard. A low wall of coursed stone divides it
// from the broad pavement, with a gap for the steps.
// https://www.geograph.org.uk/photo/783920 (14 April 2008)
// https://www.geograph.org.uk/photo/5874210 (15 August 2018, cycles and laurel)
// https://www.geograph.org.uk/photo/4435706 (18 April 2015, lamp and shrubs)
export const greenWalls: Vec2[][] = [
  [
    [-268.9, -736.6],
    [-264, -737.62],
    [-253.1, -740],
    [-253, -741.3],
    [-248.3, -741.5],
    [-248.2, -740.2],
    [-223.5, -741],
    [-224, -743.4],
  ],
  [
    [-221.2, -744],
    [-220.5, -741.1],
    [-217.7, -741.25],
  ],
]
/** Sheffield stands between the walking line and the kerb. */
export const greenStands: Vec2[] = [0, 1, 2, 3, 4, 5].map((i) => [-238.3 - i * 1.05, -737.05])
/** The third and the last stand are empty. */
export const standInUse = (i: number) => i !== 2 && i !== 5
export const greenLamp: Vec2 = [-231.9, -755.7]

// The low wall that divides the visitor yard from St Peter’s churchyard.
export const gardenWall: Vec2[] = [
  [-209.9, -781.9],
  [-216.6, -777.3],
  [-223.4, -772.7],
  [-225.6, -771.6],
]
export const gardenHeight = 0.55
// Brick planter with the old fig, fitted between the cottage wall and the
// mapped steps. The treads are left out, because the shared ground hardly
// rises between the yard and the House.
export const figPlanter: Vec2[] = [
  [-225.2, -768.1],
  [-224.5, -769.2],
  [-226.6, -768.6],
]
export const planterHeight = 0.8

// Front garden of the House: railings and a brick gate pier beside the paths
// across the green, with clipped hedges and loose shrubs behind them.
// https://www.geograph.org.uk/photo/5905342 (24 August 2018)
// https://www.geograph.org.uk/photo/6308667 (29 October 2019)
export const gardenRail: Vec2[] = [
  [-248.4, -763.6],
  [-245.2, -762.5],
  [-239.9, -761.6],
  [-235.9, -758],
  [-233.1, -763],
]
export const railHeight = 1.1
/** Clipped hedges behind the railings. */
export const houseHedges: { a: Vec2; b: Vec2; h: number }[] = [
  { a: [-239.2, -762.4], b: [-236.4, -759.9], h: 0.95 },
  { a: [-247.6, -764.4], b: [-244.8, -763.6], h: 0.8 },
]

// The yard between the wing and the old inn keeps a tall wall of worn gault
// brick to the street, with an iron gate beside the Museum.
// https://www.geograph.org.uk/photo/6939678 (3 October 2020)
export const yardWall: Vec2[] = [
  [-197.35, -743.85],
  [-191.6, -745.95],
  [-186.7, -748.15],
]
export const yardEnd: [Vec2, Vec2] = [
  [-185.5, -748.75],
  [-184.05, -750.15],
]
export const yardHeight = 2.2
/** The iron gate is shut. */
export const yardGate: [Vec2, Vec2] = [yardWall.at(-1)!, yardEnd[0]]

/** Open leaves of the village gate, folded against the walls. */
export const villageGates: [Vec2, Vec2][] = [
  [
    [-139.52, -710.24],
    [-140.88, -708.83],
  ],
  [
    [-142, -710.45],
    [-140.7, -711.75],
  ],
]
/** The way between them, from the middle of one leaf to the middle of the other. */
export const villageGate = villageGates.map(([a, b]): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) as [
  Vec2,
  Vec2,
]

/** Foot and radius of each stem drawn in castleEndTrees.ts. */
export const stems = {
  giles: { at: [-151.4, -809.4], girth: 0.24 },
  beech: { at: [-222.3, -795], girth: 0.3 },
  maple: { at: [-231.4, -794], girth: 0.24 },
  sycamore: { at: [-246.4, -797.3], girth: 0.42 },
  birch: { at: [-226.3, -752], girth: 0.14 },
  cherry: { at: [-246, -752], girth: 0.13 },
  mallory: { at: [-167.6, -679.5], girth: 0.075 },
} satisfies Record<string, { at: Vec2; girth: number }>
// Pollarded limes inside the Castle Street wall, seen from both sides.
// https://www.geograph.org.uk/photo/6674864 (24 September 2019)
// https://www.geograph.org.uk/photo/6252633 (31 August 2019)
// https://www.geograph.org.uk/photo/5777091 (10 February 2018, bare)
// https://www.geograph.org.uk/photo/492182 (4 July 2007)
export const limes: Vec2[] = [
  [-190.9, -789.5],
  [-186.5, -785.2],
  [-181.5, -780.5],
  [-177, -775.5],
]

const panel = (id: string, { at, yaw, w }: Panel, d: number, h: number) =>
  solidBox(id, frameAt(at, yaw), 0, 0, w, d, h)
const wall = (id: string, line: Vec2[], h: number, depth = gilesDepth) => solidLine(id, line, depth, h)

export const castleEndSolids: Solid[] = [
  ...wall('giles-castle-street', castleStreetWall, castleStreetHeight + 0.15),
  ...wall('giles-chesterton-lane', chestertonLaneWall, chestertonLaneHeight + 0.15),
  ...wall('giles-east', eastWall, eastHeight + 0.15),
  ...gilesPiers.map(({ at, along, h }, i) => solidPost('giles-pier-' + i, at, 0.58, h + 0.2, yawOf(...along))),
  ...gilesLeaves.flatMap((leaf, i) => solidLine('giles-leaf-' + i, leaf, 0.06, 1.9)),
  // The lower of the two octagonal steps can be walked on.
  solidPost('giles-memorial-step', memorialPlace.at, 1.8, 0.38, memorialPlace.yaw),
  solidPost('giles-memorial', memorialPlace.at, 0.98, 1.26, memorialPlace.yaw),
  ...noticeboards.map((o, i) => panel('giles-notice-' + i, o, 0.12, 2.1)),
  ...solidLine('giles-fence', driveFence, 0.16, 1.05),
  panel('giles-hedge', aisleHedge, aisleHedge.d, aisleHedge.h),
  ...driveBollards.map((p, i) => solidPost('giles-bollard-' + i, p, 0.21, 1.25)),
  ...wall('peter-wall', peterWall, peterHeight + 0.08),
  ...wall('peter-cheek', peterCheek, cheekHeight + 0.08, 0.42),
  ...honeyPosts.map((p, i) => solidPost('honey-post-' + i, p, 0.24, 1.11)),
  panel('honey-bench', honeyBench, 0.52, 0.92),
  ...streetPlates.map((o, i) => panel('honey-plate-' + i, o, 0.09, 0.73)),
  ...greenWalls.flatMap((line, i) => wall('green-wall-' + i, line, 0.56, 0.34)),
  ...greenStands.map((p, i) =>
    standInUse(i)
      ? solidBox('green-stand-' + i, frameAt(p, 0), 0.12, 0, 0.42, 1.6, 1)
      : solidBox('green-stand-' + i, frameAt(p, 0), 0, 0, 0.06, 0.78, 0.78)
  ),
  solidPost('green-lamp', greenLamp, 0.2, 3.9),
  ...wall('kettles-wall', gardenWall, gardenHeight + 0.07, 0.3),
  ...wall('kettles-planter', figPlanter, planterHeight + 0.07, 0.3),
  ...solidLine('kettles-rail', gardenRail, 0.1, railHeight),
  solidPost('kettles-pier', gardenRail[3], 0.46, 1.63, yawOf(gardenRail[2], gardenRail[3])),
  ...houseHedges.flatMap(({ a, b, h }, i) => solidLine('kettles-hedge-' + i, [a, b], 0.7, h)),
  ...wall('museum-wall', yardWall, yardHeight + 0.09, 0.34),
  ...wall('museum-wall-end', yardEnd, yardHeight + 0.09, 0.34),
  ...solidLine('museum-gate', yardGate, 0.06, 2.05),
  ...villageGates.flatMap((leaf, i) => solidLine('village-leaf-' + i, leaf, 0.06, 2.1)),
  ...Object.entries(stems).map(([id, { at, girth }]) => solidPost('castle-tree-' + id, at, 2.2 * girth, 3)),
  ...limes.map((p, i) => solidPost('giles-lime-' + i, p, 0.55, 3)),
].map((s) => ({ ...s, id: 'castle-end-' + s.id }))
