import type { Vec2 } from '../../geo'
import { length, yawOf } from '../roadPlan'
import { newnhamBoundary } from './newnhamBoundary'
import { frameAt, solidBox, solidLine, solidPost, type Solid } from './solidSpans'

// Hedges, open gates, seats and cycle stands in the grounds of Newnham
// College. The painters and the route planner both read them. The long walls
// and railings are in newnhamBoundary.ts. The sources stand with the drawings.
export type Rect = [u0: number, u1: number, v0: number, v1: number]
type Line = [from: Vec2, to: Vec2]

// Dorothy Garrod Building. Metres east (u, negative towards the entrance) and
// south (v) of its north-east corner.
export const garrodCorner: Vec2 = [-551.4, 413]
export const garrodTurn = yawOf([-595.4, 411.2], garrodCorner)

/** Hedged gardens facing the neighbour. The outer two come further west. */
export const plots: Rect[] = [
  [9.5, 15.5, 12.5, 22.8],
  [4, 15.5, 24.8, 35.2],
  [9.5, 15.5, 37.2, 47.5],
  [7.7, 15.5, 49.6, 59.9],
  [4, 15.5, 61.8, 67.2],
]
export const plotHedge = { h: 1.25, d: 0.55 }
/** Hedges on three sides of a plot. The side towards the neighbour is open. */
export function plotHedges([u0, u1, v0, v1]: Rect): Line[] {
  const { d } = plotHedge,
    e = d / 2
  return [
    [
      [u0 + e, v0],
      [u0 + e, v1],
    ],
    [
      [u0 + d, v0 + e],
      [u1, v0 + e],
    ],
    [
      [u0 + d, v1 - e],
      [u1, v1 - e],
    ],
  ]
}
/** Laurel hedges between the terrace and the car park. */
export const laurels: Line[] = [
  [
    [11.2, -7.3],
    [11.2, -3],
  ],
  [
    [11.2, -1],
    [11.2, 5.2],
  ],
]
export const laurelHedge = { h: 1.05, d: 0.85 }

export const railHeight = 1.7
/** Railings to the avenue, then both leaves of their gate folded back. */
export const avenueRails: Line[] = [
  [
    [0.15, 5.6],
    [3.2, 5.6],
  ],
  [
    [6.2, 5.6],
    [16.1, 5.6],
  ],
]
export const avenueLeaves: Line[] = [
  [
    [3.2, 5.7],
    [3.0, 7.1],
  ],
  [
    [6.2, 5.7],
    [6.4, 7.1],
  ],
]
/** The gate into the court stands open against the end of the wing. In map metres. */
export const courtLeaves: Line[] = [
  [
    [-587.6, 478.02],
    [-588.9, 475.9],
  ],
  [
    [-583.75, 478.15],
    [-583.7, 475.7],
  ],
]

/** Two rows beside the long front, then the row on the terrace. */
export const gardenStands: [line: Line, count: number][] = [13.4, 38.2].map((v) => [
  [
    [8.6, v],
    [8.6, v + 6.4],
  ],
  7,
])
export const terraceStands: [line: Line, count: number] = [
  [
    [9.5, -6.9],
    [9.5, 1.2],
  ],
  9,
]
/** Stone seats at the edge of the terrace, by their distance along it. */
export const stoneSeats = { at: [-37.5, -32.4, -27.3, -19.8, -14.7, -4], v: -6.2, w: 1.25, d: 0.5 }

type Bench = [u: number, v: number, yaw: number, w: number]
export const courtBenches: Bench[] = [
  [-44.3, 36.4, Math.PI / 2, 2.6],
  [-35.5, 42.8, Math.PI / 2, 3],
  [-30.2, 39.2, 0, 2.2],
  [-26, 44.9, 0, 3],
  [-44, 47.3, 0, 2.6],
]
/** The café tables stand clear of the doors and the line along the front. */
export const cafeTables = [
  [-41.5, 28.7],
  [-38.4, 28.9],
  [-35.3, 28.6],
  [-32.2, 28.8],
  [-38.2, 31.8],
  [-35, 31.7],
  [-31.8, 32],
].map(([u, v]): [u: number, v: number, yaw: number] => [u, v, Math.sin(u * 7) * 0.12])
export const pathLights: Vec2[] = [
  [-51.8, 29.5],
  [-51.8, 39],
  [-51.8, 48.6],
  [-18.1, 36],
  [-18.1, 47],
  [-30, 56.6],
  [-42, 56.6],
]

// Two groups of old yews that have grown together. They hide most of the
// two lower floors of the south part.
// https://newn.cam.ac.uk/about/architecture/the-champneys-buildings
export const yewClumps: [x: number, z: number, h: number, w: number][][] = [
  [
    [-643.1, 503.3, 5.9, 2],
    [-643.5, 505.9, 6.7, 2.3],
    [-643.2, 508.6, 6, 2],
  ],
  [
    [-643.4, 512.2, 5.8, 1.9],
    [-643.1, 514.5, 6.8, 2.1],
    [-643.5, 517.2, 6.2, 2.2],
  ],
]

/** The south front of Sidgwick Hall, from left to right. */
export const sidgwickFront: Line = [
  [-662.2, 457.2],
  [-623.2, 459.9],
]
/** Low hedge under its east gable. Metres back from the right-hand end. */
export const gableHedge = { from: 7, to: 0.4, v: 1.55, h: 0.78, d: 0.85 }
/** Middle of the pool, and the seats at both ends of the path across it. */
export const pool: Vec2 = [-644.9, 482.1]
export const poolBenches: Bench[] = [
  [-8.6, -2.9, Math.PI / 2, 1.8],
  [8.9, 2.9, Math.PI / 2, 1.8],
]

function garrodSolids(): Solid[] {
  const at = frameAt(garrodCorner, garrodTurn)
  const line = (id: string, [a, b]: Line, d: number, h: number) => solidLine(id, [at(...a), at(...b)], d, h)
  return [
    ...plots.flatMap((plot, i) =>
      plotHedges(plot).flatMap((l, j) => line(`plot-${i}-${j}`, l, plotHedge.d, plotHedge.h))
    ),
    ...laurels.flatMap((l, i) => line('laurel-' + i, l, laurelHedge.d, laurelHedge.h)),
    ...[...avenueRails, ...avenueLeaves].flatMap((l, i) => line('avenue-rail-' + i, l, 0.06, railHeight)),
    // The hoops stand across each line. A parked bicycle reaches further.
    ...[...gardenStands, terraceStands].flatMap(([l], i) => line('cycle-stand-' + i, l, 1, 0.8)),
    ...stoneSeats.at.map((u, i) =>
      solidBox('stone-seat-' + i, at, u, stoneSeats.v, stoneSeats.w, stoneSeats.d, 0.43)
    ),
    ...benchSolids('bench', at, garrodTurn, courtBenches),
    ...cafeTables.map(([u, v, yaw], i) => solidPost('table-' + i, at(u, v), 1.7, 0.76, garrodTurn + yaw)),
    ...pathLights.map((p, i) => solidPost('path-light-' + i, at(...p), 0.11, 0.98)),
  ]
}
const benchSolids = (id: string, at: ReturnType<typeof frameAt>, turn: number, benches: Bench[]) =>
  benches.map(([u, v, yaw, w], i) => solidBox(`${id}-${i}`, frameAt(at(u, v), turn + yaw), 0, 0, w, 0.65, 0.46))

function courtSolids(): Solid[] {
  const turn = yawOf(...sidgwickFront),
    w = length(...sidgwickFront),
    front = frameAt(sidgwickFront[0], turn),
    g = gableHedge
  return [
    ...courtLeaves.flatMap((line, i) => solidLine('court-leaf-' + i, line, 0.06, railHeight)),
    // Each crown is as solid as a wall almost to its outer twigs.
    ...yewClumps.flat().map(([x, z, h, w], i) => solidPost('yew-clump-' + i, [x, z], 1.5 * w, h * 0.5)),
    ...solidLine('gable-hedge', [front(w - g.from, g.v), front(w - g.to, g.v)], g.d, g.h),
    ...benchSolids('pool-bench', frameAt(pool, turn), turn, poolBenches),
  ]
}

export const newnhamSolids: Solid[] = [
  ...newnhamBoundary,
  ...[...garrodSolids(), ...courtSolids()].map((s) => ({ ...s, id: 'newnham-' + s.id })),
]
