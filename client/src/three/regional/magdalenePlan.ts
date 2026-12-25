import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, yawOf } from '../roadPlan'
import { roadSection } from './roadSection'
import { frameAt, frameOf, solidBox, solidLine, solidPost, type Solid } from './solidSpans'

// Lines and sizes of the garden walls, gates, bollards and lamps at Magdalene
// College. The painters and the route planner both read them. The sources
// stand with the drawings.
const both = [-1, 1]

export const along = (a: Vec2, b: Vec2, d: number): Vec2 => {
  const t = d / length(a, b)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
// A point set back from the wall line by a distance measured square to it.
export function inward(a: Vec2, b: Vec2, q: Vec2, d: number): Vec2 {
  const w = length(a, b)
  return [q[0] + ((b[1] - a[1]) / w) * d, q[1] - ((b[0] - a[0]) / w) * d]
}

// Each line runs from left to right as seen from its public side.
/** Chesterton Lane and the head of Magdalene Street, as far as the lodge gates. */
export const laneWall: Vec2[] = [
  [-30.9, -877.6],
  [-76.4, -848.7],
  [-93.2, -835.3],
  [-103.8, -825.9],
  [-110.1, -817.7],
  // The wall takes in the corner of the lodge annexe.
  [-120.72, -801.57],
  [-129.44, -786.48],
  [-137.5, -773.4],
  [-150.5, -755.8],
  [-152.7, -750.5],
  [-152.7, -747.8],
  [-151.3, -744.7],
  [-145.55, -739.35],
]
/** From the north corner of the Hall to the garden path behind the Pepys Building. */
export const mastersWall: Vec2[] = [
  [-76.5, -735.9],
  [-59.7, -752.5],
  [-62.1, -754.7],
  [-58.5, -758.6],
]
/** From the Pepys Building to the kitchens, in front of Bright’s Building. */
export const kitchenWall: Vec2[] = [
  [-34.75, -731.34],
  [-50.35, -715.05],
]
/** Open gateway over the mapped path to the river. */
export const riverDoor: [Vec2, Vec2] = [
  [-33.28, -734.05],
  [-34.75, -731.34],
]
/** Low walls of the garden court, below the terrace of the New Library and
 * beside the path, as drawn on the architects’ site plan. */
export const courtWall: Vec2[] = [
  [-73.2, -776.15],
  [-59.45, -785.95],
  [-48.3, -770.75],
  [-52.4, -765.8],
]
/** Low wall between the two gardens, up to the entrance of the New Library. */
export const libraryWall: Vec2[] = [
  [-58.5, -758.6],
  [-75.9, -775.9],
]
/** Two lamps stand by the drive, one by the kitchens and two at the river. */
export const lamps: Vec2[] = [
  [-62.4, -682.7],
  [-65.1, -688.7],
  [-44.9, -687.5],
  [-32.1, -699.72],
  [-25.31, -711.59],
]

/** Left to right as seen from the river, with the height above the ground. */
export const riverWall: [Vec2, number][] = [
  [[-64, -665.14], 0.45],
  [[-62.9, -666.3], 0.45],
  [[-60.83, -668.83], 0.45],
  [[-53.62, -677.62], 0.45],
  [[-50.6, -681.3], 0.45],
  [[-45.67, -685.67], 0.4],
  [[-34.1, -695.9], 0.4],
  [[-29.3, -702.1], 0.4],
  [[-24.13, -712.13], 0.4],
  [[-18.7, -722.7], 0.4],
  [[-17, -726], 1],
  [[-13.11, -736], 1.05],
  [[-9.44, -745.44], 1.05],
  [[-8.6, -747.6], 0.5],
  [[-3.92, -755.92], 0.5],
  [[-2.3, -758.8], 0.5],
]
/** Small street maples beside the drive, and one on the lawn of River Court. */
export const maples: [number, number, number, number][] = [
  [-33, -698.77, 1.5, 1],
  [-28.75, -705.12, 1.6, 2],
  [-26.38, -709.63, 1.45, 3],
  [-23.4, -715.46, 1.5, 4],
  [-56.3, -682.7, 1.7, 5],
]
/** The spreading yew of the garden court. */
export const yew: [number, number] = [-63.02, -771.48]

// The outer face of the dwarf wall stays on the lawn side of the pavement.
export const west: Vec2[] = [
  [-87.95, -675.75],
  [-81.1, -670.55],
  [-80.3, -670.45],
  [-79.65, -670.72],
  [-79.0, -670.6],
]
export const east: Vec2[] = [
  [-75.02, -667.2],
  [-74.72, -666.55],
  [-74.72, -665.85],
  [-74.2, -665.2],
  [-69.5, -661.35],
]
export const gateLine: [Vec2, Vec2] = [
  [-78.3, -670],
  [-75.7, -667.8],
]

/** Paired flues on the two garden fronts and square groups of four inside. */
export const chimneys: { at: Vec2; group: boolean }[] = [
  ...[6.15, 12.93, 19.7, 26.47].map((x) => ({ at: [x, 0.035] as Vec2, group: false })),
  ...[6.15, 12.93].map((x) => ({ at: [x, 19.045] as Vec2, group: false })),
  ...(
    [
      [6.15, 6.3],
      [12.93, 6.3],
      [19.7, 6.3],
      [6.15, 12.88],
      [12.93, 12.88],
    ] as Vec2[]
  ).map((at) => ({ at, group: true })),
]
/** Two flues side by side: width, half the distance between them and depth. */
export const flues = { w: 0.655, off: 0.383, d: 0.63 }

const street = region.roads.find((f) => f.id === 'w3992970')!
const segment = 1
/** Metres from the axis, just behind the face of either kerb. */
export const collegeKerb = 3.09,
  shopKerb = -3.24
const row = (from: number, to: number, gap: number) =>
  Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => from + i * gap)
// Leave the college gate and the carriageway beside No. 25 open.
export const narrowRow = row(5.6, 15.4, 1.95),
  wideRow = row(22.9, 47.8, 1.95)
export const collegeRow = [...narrowRow, ...wideRow]
export const lowerRow = row(12.9, 24.4, 3.7),
  upperRow = row(32.4, 58.4, 3.7)

export function kerbPoint(along: number, offset: number): Vec2 {
  const { point, d } = roadSection(street, segment)
  const [x, , z] = point(along / d, offset, 0)
  return [x, z]
}

/** Low rough walls stand about waist high under a wide coping. */
const lowTop = 0.75
/** Heights over the ground: the lane wall, higher beside the lodge gates, then
 * the two walls of Second Court. */
export const laneHigh = (i: number) => (i > 8 ? 2.5 : 2.2)
export const mastersHigh = 2.78,
  kitchenHigh = 3.08
/** The two piers of the river gateway: middle from its end, and width. */
export const riverPiers = [
  { end: -1, in: 0.16, w: 0.32 },
  { end: 1, in: 0.12, w: 0.46 },
]
export const riverPierDepth = 0.52

/** The priority sign has two poles, 0.24 m either side of this point. */
export const signAt = kerbPoint(50.2, 3.46),
  signTo = kerbPoint(51.2, 3.46)
export const signTurn = Math.atan2(signTo[0] - signAt[0], signTo[1] - signAt[1])

/** Each iron leaf of River Court turns back this far from the gate line. */
export const riverLeaf = { turn: 1.46, back: -0.1 }

// Benson Hall and its forecourt.
const benson = region.buildings.find((f) => f.id === 'w137975128')!.points
/** The forecourt wall runs from the corner of the house to First Court. */
export const forecourtWall: [Vec2, Vec2] = [benson[0], [-116.12, -704.32]]
export const forecourtDeep = 0.36,
  /** Metres from the First Court end to the green cabinet, and out from the wall. */
  cabinet = { along: 4.6, out: 0.27, w: 1.15, d: 0.4 }
// Brick piers, open leaves and a short wall beside the private drive. Metres
// count back from the corner of the house. Depths count from its front.
export const driveGate = {
  piers: [2.35, 6.75],
  pier: 0.84,
  back: -0.42,
  short: { at: 0.97, w: 1.95, back: -0.3, d: 0.34 },
  /** Small painted posts at the foot of each pier. */
  posts: [2.98, 6.12],
  out: 0.12,
  /** Hinge and turn of each leaf, folded back beside the drive. */
  leaves: [
    [2.86, -0.12],
    [6.24, 0.12],
  ],
  leaf: 1.6,
  hinge: -0.7,
}

function streetSolids(): Solid[] {
  const [a, b] = forecourtWall,
    w = length(a, b),
    front = frameAt(a, yawOf(a, b))
  const turn = yawOf(benson[13], benson[0]),
    street = frameAt(benson[13], turn),
    g = driveGate
  return [
    ...solidLine(
      'forecourt',
      [front(0, -forecourtDeep / 2), front(w, -forecourtDeep / 2)],
      forecourtDeep,
      2.95
    ),
    solidBox('cabinet', front, w - cabinet.along, cabinet.out, cabinet.w, cabinet.d, 1.16),
    ...g.piers.map((d, i) => solidBox('drive-pier-' + i, street, -d, g.back, g.pier, g.pier, 2.9)),
    solidBox('drive-wall', street, -g.short.at, g.short.back, g.short.w, g.short.d, 2.64),
    ...g.posts.map((d, i) => solidPost('drive-post-' + i, street(-d, g.out), 0.28, 0.52)),
    ...g.leaves.map(([d, lean], i) =>
      solidBox(
        'drive-leaf-' + i,
        frameAt(street(-d, g.hinge), turn + Math.PI / 2 + lean),
        g.leaf / 2,
        0,
        g.leaf,
        0.06,
        2.4
      )
    ),
    // Below First Court only 0.60 to 0.76 m of pavement is left behind the
    // bollards, and 0.4 m between the cabinet and the poles of the sign. Leave
    // both out. A walker needs 0.67 m and would get stuck behind them.
    ...[
      ...wideRow.map((s) => kerbPoint(s, collegeKerb)),
      ...[...lowerRow, ...upperRow].map((s) => kerbPoint(s, shopKerb)),
    ].map((p, i) => solidPost('street-post-' + i, p, 0.13, 1)),
  ]
}

function riverSolids(): Solid[] {
  const court = region.buildings.find((f) => f.id === 'w1204142217')!.points
  const [a, b] = gateLine,
    w = length(a, b),
    yaw = yawOf(a, b),
    at = frameAt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yaw)
  return [
    ...solidLine('river-rail-west', west, 0.32, 2.3),
    ...solidLine('river-rail-east', east, 0.32, 2.3),
    ...both.flatMap((s) => {
      const hinge = frameAt(at(s * (w / 2 - 0.04), riverLeaf.back), yaw - s * riverLeaf.turn),
        leaf = w / 2 - 0.06
      return [
        solidBox('river-pier-' + s, at, s * (w / 2 + 0.38), 0, 0.98, 0.98, 3.05),
        solidBox('river-stone-' + s, at, s * (w / 2 + 0.22), 0.72, 0.36, 0.36, 0.64),
        solidBox('river-leaf-' + s, hinge, (-s * leaf) / 2, 0, leaf, 0.06, 2.84),
      ]
    }),
    // The parapet on the bank, a little behind the mapped shore.
    ...riverWall.slice(1).flatMap(([q, next], i) => {
      const [p, rise] = riverWall[i]
      const line = [p, q].map((v) => inward(p, q, v, 0.1))
      return solidLine('river-wall-' + i, line, 0.36, Math.abs(rise - next) > 0.3 ? rise : (rise + next) / 2)
    }),
    // The wall of the garden court on this bank, down to its lower middle.
    solidBox('river-court', frameOf(court[0], court[5]), 0, -0.18, length(court[0], court[5]), 0.36, 2.25),
    ...lamps.map((p, i) => solidPost('lamp-' + i, p, 0.28, 3.6)),
    ...maples.map(([x, z], i) => solidPost('maple-' + i, [x, z], 0.21, 2.5)),
  ]
}

function gardenSolids(): Solid[] {
  const [a, b] = riverDoor,
    gap = length(a, b),
    door = frameAt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yawOf(a, b))
  // The wall of the New Library that faces the river path.
  const [, p, q] = region.buildings.find((f) => f.id === 'w1204142218')!.points,
    library = frameAt(p, yawOf(p, q))
  return [
    ...laneWall.slice(1).flatMap((q, i) => solidLine('lane-' + i, [laneWall[i], q], 0.34, laneHigh(i) + 0.07)),
    solidPost('lane-pier', laneWall[0], 0.56, 2.7, yawOf(laneWall[0], laneWall[1])),
    ...solidLine('masters', mastersWall, 0.42, mastersHigh),
    ...solidLine('kitchen', kitchenWall, 0.42, kitchenHigh),
    ...solidLine('court', courtWall, 0.42, lowTop),
    ...solidLine('library', libraryWall, 0.42, lowTop),
    ...riverPiers.map((r) =>
      solidBox('river-door-' + r.end, door, r.end * (gap / 2 - r.in), 0, r.w, riverPierDepth, 2.65)
    ),
    // Only the chimneys on the two garden fronts stand outside the walls.
    ...chimneys
      .filter((c) => !c.group)
      .map(({ at: [x, d] }, i) =>
        solidBox('library-chimney-' + i, library, x, -d, 2 * flues.off + flues.w, flues.d, 14)
      ),
    solidPost('yew', yew, 0.9, 3),
  ]
}

export const magdaleneSolids = [...streetSolids(), ...riverSolids(), ...gardenSolids()].map((s) => ({
  ...s,
  id: 'magdalene-' + s.id,
}))
