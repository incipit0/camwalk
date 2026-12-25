import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, yawOf } from '../roadPlan'
import { axis, emmanuelWalls, gardenEdge, northLine, railing, railingHedge } from './emmanuelWalls'
import { frameAt, frameOf, solidBox, solidPost, type Solid } from './solidSpans'

// Piers, buttresses, steps and shelters around Emmanuel College that nobody
// can walk through. The painters and the route planner both read them. The
// long walls and railings are in emmanuelWalls.ts. The sources stand with the
// drawings.
const both = [-1, 1]

/** The west front of North Court, from left to right as seen from the court. */
export const westFront: [Vec2, Vec2] = [
  [398.2, -83.8],
  [426.7, -123.5],
]
/** Rows of plain hoops for bicycles between its doors: start and number. */
export const hoopRows = [
  [12.6, 7],
  [23.4, 6],
  [34.6, 6],
]
export const hoops = { gap: 0.92, out: 1.2, w: 0.72 }
/** Both flights down to the oval lawn have a pier on either side. */
export const lawnSteps: { centre: Vec2; inner: Vec2 }[] = [
  { centre: [433.2, -107.35], inner: [432.6, -105.9] },
  { centre: [412.7, -78.75], inner: [413.8, -80] },
]
export const lawnPier = { out: 1.2, w: 0.64, h: 1.6 }

/** New Court Passage. Metres along its courtyard wall from the left. */
export const buttresses = [4.45, 8.75, 12.95, 17.1, 21.5, 26.35]
export const buttress = { half: 0.25, depth: 0.52 }

// Master’s Lodge. West corner of the outline. X runs along the court front to
// the garage and Z runs back to the Master’s Garden.
export const lodgeCorner: Vec2 = [462.2, -20],
  lodgeTurn = 0.674
/** Outside stair: both flights fall away from a landing between front and back. */
export const lodgeStair = { left: -2.65, right: 0.3, front: -0.3, back: 3.1, risers: 7, going: 0.31, rise: 1.1 }

/** Two litter bins side by side at the gate, in metres along the wall. */
export const northBins = { at: 10.4, half: 0.34, out: 0.3 }
/** Rear corners of the two bus shelters, from left to right as seen from the road. */
export const [drummerStop, streetStop] = [
  { line: axis([519.6, -93.4], [500.6, -98.4]), from: 5, to: 11.6, out: 0.62 },
  { line: axis(gardenEdge[0], gardenEdge[1]), from: 5.2, to: 11.8, out: 0.55 },
].map(({ line, from, to, out }): [Vec2, Vec2] => [line.at(from, out), line.at(to, out)])
/** The flag of each stop stands past the end of its shelter, near the kerb. */
export const stopPole = ([a, b]: [Vec2, Vec2]) => axis(a, b).at(length(a, b) + 0.9, 0.8)

function shelter(id: string, stop: [Vec2, Vec2]): Solid[] {
  const at = frameOf(...stop)
  return [
    // The screen, and the rail to perch on in front of it.
    solidBox(id, at, 0, 0.25, length(...stop), 0.6, 2.5),
    solidPost(id + '-pole', stopPole(stop), 0.08, 2.75),
  ]
}

function courtSolids(): Solid[] {
  const [a, b] = westFront,
    west = frameAt(a, yawOf(a, b))
  const [, library, yard] = region.buildings.find((f) => f.id === 'w161131059')!.points
  const passage = frameAt(library, yawOf(library, yard))
  const lodge = frameAt(lodgeCorner, lodgeTurn),
    { left, right, front, back, risers, going, rise } = lodgeStair,
    // The lowest two steps of each flight are low enough to step on.
    run = (risers - 3) * going
  const bins = frameAt(northLine.at(northBins.at), yawOf(northLine.at(northBins.at), northLine.at(11)))
  return [
    ...lawnSteps.flatMap(({ centre: [x, z], inner: [u, v] }, i) => {
      const yaw = Math.atan2(u - x, v - z)
      return both.map((s) =>
        solidPost(`lawn-pier-${i}-${s}`, frameAt([x, z], yaw)(s * lawnPier.out, 0), lawnPier.w, lawnPier.h, yaw)
      )
    }),
    ...hoopRows.map(([from, n], i) =>
      solidBox(
        'hoops-' + i,
        west,
        from + ((n - 1) * hoops.gap) / 2,
        hoops.out,
        (n - 1) * hoops.gap,
        hoops.w,
        0.79
      )
    ),
    solidBox('bins', bins, 0, northBins.out, 2 * northBins.half + 0.52, 0.5, 1.15),
    ...buttresses.map((s, i) =>
      solidBox('buttress-' + i, passage, s, buttress.depth / 2, 2 * buttress.half, buttress.depth, 2.55)
    ),
    ...railing.slice(1).map((b, i) => {
      const a = railing[i],
        w = length(a, b),
        from = i ? 0 : railingHedge.start,
        { back, d, h } = railingHedge
      return solidBox('railing-hedge-' + i, frameOf(a, b), from / 2, back, w - from, d, h)
    }),
    solidBox(
      'lodge-stair',
      lodge,
      (left - 0.1 + right) / 2,
      (front + back) / 2,
      right - left + 0.1,
      back - front + 2 * run,
      rise
    ),
    ...shelter('drummer-stop', drummerStop),
    ...shelter('street-stop', streetStop),
  ]
}

export const emmanuelSolids: Solid[] = [
  ...emmanuelWalls,
  ...courtSolids().map((s) => ({ ...s, id: 'emmanuel-' + s.id })),
]
