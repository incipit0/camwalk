import type { Vec2 } from '../../geo'
import { length, yawOf } from '../roadPlan'
import { frameAt, frameOf, solidBox, solidLine, solidPost, type Solid } from './solidSpans'

// Walls, screens, stairs and planters at Selwyn College that nobody can walk
// through. The painters and the route planner both read these figures. The
// sources stand with the drawings.
const both = [-1, 1]

// Old Court, measured in metres east (u) and south (v) of its middle.
export const courtSlope = Math.atan(0.0778)
export const courtCentre: Vec2 = [-776, 328]
/** Map position from metres east (u) and south (v) of the middle of the court. */
export const courtPoint = frameAt(courtCentre, -courtSlope)

/** Half barrels stand on the cobbles at the two western corners of the lawn. */
export const tubs: Vec2[] = [
  [-22.55, -24.95],
  [-23.45, -24.3],
  [-24.0, -23.35],
  [-22.35, 28.75],
  [-23.3, 28.05],
  [-23.95, 27.05],
]

// The dark conifer beyond the gate stands above the screen in every view of
// 2005 to 2014. Its place and height were found from two photographs of
// 2010, good to about 1.5 m. The spreading tree by the Chapel is placed from
// one of them and the 2014 view. The 2023 map draws one large tree here.
export const conifer: Vec2 = [-732.7, 320.4],
  spreading: Vec2 = [-733.9, 326]

// Garden screen between F staircase and the Chapel, listed grade II.
// Historic England 1106253 gives Blomfield, 1882 to 1889. The college history
// gives T. H. Lyon and 1932. The screen is not in the survey, so its line
// follows the garden side of the two mapped borders and crosses w138996692
// where the steps start. Sizes were scaled from David Iliff's photograph.
// https://historicengland.org.uk/listing/the-list/list-entry/1106253
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff_(crop_gate,_railings).jpg
const north: Vec2 = [-737.65, 304.9],
  south: Vec2 = [-739.85, 331.2]
export const screenLine = {
  north,
  south,
  /** Middle of the gateway in metres along the screen from its north end. */
  gate: 12.44,
  span: length(north, south),
  /** From the middle of the gateway to its piers, then to the opening. */
  half: 1.27,
  clear: 0.62,
  /** One leaf is pinned open towards the garden. */
  leaf: { turn: Math.PI / 2 + 0.12, w: 1.16 },
}
/** Clear opening between the fixed panels beside that gateway. */
export const screenGate = [-1, 1].map((s): Vec2 => {
  const t = (screenLine.gate + s * screenLine.clear) / screenLine.span
  return [north[0] + (south[0] - north[0]) * t, north[1] + (south[1] - north[1]) * t]
}) as [Vec2, Vec2]
function screenSolids(): Solid[] {
  const { gate, span, half, clear, leaf } = screenLine,
    t = gate / span
  const centre: Vec2 = [north[0] + (south[0] - north[0]) * t, north[1] + (south[1] - north[1]) * t],
    yaw = yawOf(north, south),
    at = frameAt(centre, yaw)
  const start = -gate - 0.24,
    end = span - gate + 0.03,
    hinge = -clear + 0.02
  return [
    ...solidLine('screen-north', [at(start, 0), at(-half, 0)], 0.08, 3.04),
    ...solidLine('screen-south', [at(half, 0), at(end, 0)], 0.08, 3.04),
    ...both.flatMap((s) => [
      solidBox('screen-pier-' + s, at, s * half, 0, 0.56, 0.56, 4.3),
      // Fixed panels narrow the opening to 1.24 m.
      solidBox('screen-panel-' + s, at, (s * (clear + half)) / 2, 0, half - clear, 0.06, 2.6),
    ]),
    ...[-gate, span - gate - 0.95].map((u, i) => solidBox('screen-brick-' + i, at, u, 0, 0.5, 0.5, 2.92)),
    solidBox('screen-leaf', frameAt(at(hinge, 0), yaw + leaf.turn), leaf.w / 2, 0, leaf.w, 0.05, 2.04),
  ]
}

// A garden wall with an arched iron gate fills the gap between C staircase and
// the entrance range. A lower wall runs in front of the west gable. Both show
// in N Chadwick's view of April 2016. Neither is mapped, so the 2 m strip
// between them and all sizes are estimates. The library path stays open.
// https://www.geograph.org.uk/photo/5011043
export const westWalls = {
  // The iron gate in this one is shut.
  link: [
    [-802.2, 296.7],
    [-803.05, 298.9],
  ] as Vec2[],
  low: [
    [-804.0, 287.7],
    [-804.75, 297.2],
  ] as Vec2[],
  linkTop: 2.7,
  lowTop: 1.34,
  /** Slatted bin beside the low wall, along it and out from it. */
  bin: [1.1, 0.42] as Vec2,
}

// Panelled brick wall beside the kitchens, with a splayed end at the drive,
// and the close-boarded fence that continues east of it. The corner, gate,
// panels and height were placed from N Chadwick's view of 30 April 2016, whose
// camera follows from four corners of the Bursary and kitchens. That view stops
// about 8 m west of the gate. The rest runs on to the mapped yard entrance, and
// the pier which ends it there is an estimate. He also shows the fence from
// here to beyond the Chapel. Its east end is not recorded.
// https://www.geograph.org.uk/photo/5011593
export const avenueWall = {
  yard: [-790.3, 391.55] as Vec2,
  // Dark boarded gate, shut.
  gate: [
    [-771.2, 392.15],
    [-769.5, 392.2],
  ] as Vec2[],
  corner: [-757.4, 392.4] as Vec2,
  drive: [-755.7, 388.6] as Vec2,
  top: 2.6,
  /** The masonry stands this far behind the line. */
  back: -0.15,
}
export const avenueFence: Vec2[] = [
  [-749.6, 380],
  [-749.6, 392.9],
  [-698, 394.2],
]
/** Iron gates across the drive, folded back so the mapped way stays open. */
export const driveLeaves = { at: [-754.28, -751.75], z: 374.2, turn: Math.PI / 2, w: 1.24 }
function avenueSolids(): Solid[] {
  const { yard, gate, corner, drive, top, back } = avenueWall
  const wall = (id: string, a: Vec2, b: Vec2, h: number) => {
    const at = frameOf(a, b),
      half = length(a, b) / 2
    return solidLine(id, [at(-half, back), at(half, back)], 0.38, h)
  }
  return [
    ...wall('avenue-west', yard, gate[0], top - 0.03),
    ...solidLine('avenue-gate', gate, 0.5, top - 0.35),
    ...wall('avenue-east', gate[1], corner, top + 0.11),
    ...wall('avenue-splay', corner, drive, top + 0.11),
    solidPost('avenue-pier', [yard[0], yard[1] - 0.15], 0.6, top + 0.05),
    ...solidLine('avenue-fence', avenueFence, 0.14, 1.88),
    ...driveLeaves.at.map((x, i) =>
      solidBox(
        'drive-leaf-' + i,
        frameAt([x, driveLeaves.z], driveLeaves.turn),
        driveLeaves.w / 2,
        0,
        1.31,
        0.07,
        1.96
      )
    ),
  ]
}

// The east end of the four Hall bays. X follows the front west along the
// court, positive Z points north into it. The other walls are square to
// this line within a few centimetres of the mapped outline.
export const hallOrigin: Vec2 = [-765.4, 364.8]
export const hallAxis = yawOf(hallOrigin, [-782.4, 363.5])
// The outside stair of the Hall. Nobody can climb it here, so walkers go
// round the two flights that stand clear of the mapped outline.
export const stair = {
  centre: -2.27,
  /** Half the landing, then the outer face of the foot piers. */
  landing: 1.45,
  foot: 6.15,
  front: 6.42,
  rear: 4.24,
  level: 2.1,
  /** The Hall threshold stands on a level step in front of the arch. */
  door: 3.06,
  head: 1.2,
  risers: 14,
  upper: 7,
}
/** The Hall front has a buttress between each pair of bays. */
export const hallBay = 4.262
/** Rails to a ramp in front of the Old Senior Combination Room: from, to, and
 * the height of each end, 95 cm out from its wall. */
export const roomFront = -1.31
export const rampRails = [
  [26.2, 27.0, 0.05, 0.9],
  [27.4, 29.0, 0.45, 1.05],
]
function stairSolids(): Solid[] {
  const { centre, landing, foot, front, rear, level } = stair,
    at = frameAt(hallOrigin, hallAxis),
    v = (front + rear) / 2,
    n = 4,
    run = (foot + 0.21 - landing) / n
  return [
    ...[1, 2, 3].map((i) => solidBox('hall-buttress-' + i, at, i * hallBay, 0.4, 1.02, 0.82, 3.1)),
    ...rampRails.map(([a, b, , high], i) =>
      solidBox('hall-ramp-rail-' + i, at, (a + b) / 2, roomFront + 0.95, b - a, 0.05, high)
    ),
    solidBox('hall-landing', at, centre, v, landing * 2, front - rear, level + 1),
    // The balustrade falls with each flight.
    ...both.flatMap((s) =>
      Array.from({ length: n }, (_, i) =>
        solidBox(
          `hall-flight-${s}-${i}`,
          at,
          centre + s * (landing + (i + 0.5) * run),
          v,
          run,
          front - rear,
          level * (1 - (i + 0.5) / n) + 1
        )
      )
    ),
  ]
}

// The Chapel lies about four degrees off the grid. Work in its own frame:
// u runs east from the west wall, v runs south from the middle of the roof.
export const chapelTurn = Math.atan(0.0713)
export const chapelOrigin: Vec2 = [-746.244, 337.015]
export const chapelHalf = 5.1
export const chapelPoint = frameAt(chapelOrigin, -chapelTurn)
/** Middles of the buttresses along both long walls. */
export const buttresses = [5.5, 10.12, 14.75, 19.38, 24]
/** The east wall, the pair of buttresses against it, and the last one of the
 * south wall. The vestry takes the place of its partner on the north side. */
export const chapelEast = { wall: 31, pair: 4.55, last: 30.45 }
/** The eight-sided turret on the outer corner of the vestry. */
export const vestryTurret = { u: 30.9, v: -9.28, r: 0.78 }
export const chapelPorch = { front: 0.86, wide: 1.42 }
/** Clipped shrubs and stone urns each side of the porch, from the west wall. */
export const chapelShrub = { u: -1.05, v: 2.42, size: [1.8, 1.95, 1.5] as [number, number, number] }
export const chapelUrn = { u: -1.5, v: 4.9 }
/** Lyon’s garden wall, from the first south buttress to the Lodge. */
export const chapelGarden = {
  ends: [chapelPoint(5.75, chapelHalf + 0.85), [-740.93, 348.45]] as [Vec2, Vec2],
  top: 2.45,
}
function chapelSolids(): Solid[] {
  const { front, wide } = chapelPorch
  return [
    ...both.flatMap((s) => [
      ...buttresses.map((u, i) =>
        solidBox(`chapel-buttress-${s}-${i}`, chapelPoint, u, s * (chapelHalf + 0.51), 0.85, 1.02, 8)
      ),
      solidBox('chapel-porch-' + s, chapelPoint, -(front + 0.2) / 2, s * (wide + 0.02), front + 0.2, 0.36, 3.6),
      solidBox(
        'chapel-shrub-' + s,
        chapelPoint,
        chapelShrub.u,
        s * chapelShrub.v,
        chapelShrub.size[2] - 0.1,
        chapelShrub.size[0] - 0.1,
        chapelShrub.size[1]
      ),
      solidBox('chapel-urn-' + s, chapelPoint, chapelUrn.u, s * chapelUrn.v, 0.42, 0.42, 1.15),
    ]),
    ...both.map((s) =>
      solidBox('chapel-east-' + s, chapelPoint, chapelEast.wall + 0.51, s * chapelEast.pair, 1.02, 1.02, 8)
    ),
    solidBox('chapel-east-corner', chapelPoint, chapelEast.last, chapelHalf + 0.51, 1.02, 1.02, 8),
    solidPost(
      'chapel-vestry',
      chapelPoint(vestryTurret.u, vestryTurret.v),
      vestryTurret.r * 1.6,
      6.8,
      -chapelTurn
    ),
    // The low iron gate under its arch is shut.
    ...solidLine('chapel-garden', chapelGarden.ends, 0.36, chapelGarden.top + 0.24),
  ]
}

// The Master’s Lodge and the present G staircase were built as one house.
// Both models use this frame, with u east of the court front and v south
// of the wing beside the Chapel, so their walls and roofs meet exactly.
export const lodgeTurn = Math.atan(0.0745)
export const lodgeOrigin: Vec2 = [-746, 348.1]
export const lodgePoint = frameAt(lodgeOrigin, -lodgeTurn)
/** Half barrels in front of the corridor. */
export const lodgeTubs: Vec2[] = [
  [-3.55, 15.7],
  [-3.7, 17],
  [-3.8, 18.3],
]
export const staircase = { west: -2.94, east: 8.3, south: 24.04, eaves: 10.6, ridge: 14.2 }
/** The wide chimney on the Chapel side of the Lodge. */
export const lodgeStack = { u: 8.9, w: 2.7, out: 0.59 }
/** Middle of the shared wall between the Lodge and the staircase. */
export const party = 17.07
/** The ramp to the staircase door, along the west gable and out from it. */
export const ramp = { from: -1.5, to: 2.95, out: 1.12 }

/** Planters under the link of the 1964 range, in its own frame. */
export const barOrigin: Vec2 = [-801.8, 362.5]
export const barAxis = yawOf(barOrigin, [-808, 362.1])
export const barTubs: Vec2[] = [0, 1, 2].map((i) => [-1.95 + i * 0.86, -0.85])

const tub = (id: string, p: Vec2) => solidPost(id, p, 0.6, 0.47)
const westLow = frameOf(...(westWalls.low as [Vec2, Vec2]))
const rampAt = frameOf(lodgePoint(staircase.west, party), lodgePoint(staircase.west, staircase.south))

export const selwynSolids: Solid[] = [
  ...screenSolids(),
  ...solidLine('west-link', westWalls.link, 0.36, westWalls.linkTop + 0.1),
  ...solidLine('west-low', westWalls.low, 0.3, westWalls.lowTop),
  solidBox('west-bin', westLow, ...westWalls.bin, 0.78, 0.46, 0.82),
  ...avenueSolids(),
  ...stairSolids(),
  ...chapelSolids(),
  solidPost('conifer', conifer, 0.5, 3),
  solidPost('spreading-tree', spreading, 0.4, 3),
  ...tubs.map((p, i) => tub('court-tub-' + i, courtPoint(...p))),
  solidBox('lodge-stack', lodgePoint, lodgeStack.u, -lodgeStack.out / 2, lodgeStack.w, lodgeStack.out, 7.4),
  ...lodgeTubs.map((p, i) => tub('lodge-tub-' + i, lodgePoint(...p))),
  ...barTubs.map((p, i) => tub('bar-tub-' + i, frameAt(barOrigin, barAxis)(...p))),
  ...solidLine(
    'lodge-ramp-rail',
    [rampAt(ramp.from, ramp.out - 0.06), rampAt(ramp.to - 0.05, ramp.out - 0.06)],
    0.06,
    1.45
  ),
].map((s) => ({ ...s, id: 'selwyn-' + s.id }))
