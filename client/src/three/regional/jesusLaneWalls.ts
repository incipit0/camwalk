import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Boundary walls along Jesus Lane, the Chimney and the mouth of Malcolm
// Street. Plans only, with no geometry imports, so that a walking guard can
// use the same spans as the masonry. The college walls follow the mapped
// edges of the Fellows’ Garden (w161063723) and the Master’s Garden
// (w161063777). Widths and heights are read from the frontal view of the gate
// of 12 February 2026, taking each pier as 1.2 m wide.
// https://www.geograph.org.uk/photo/8250875 (12 February 2026, Chimney gate)
// https://www.geograph.org.uk/photo/8222012 (26 December 2025, side gate and wall)
// https://www.geograph.org.uk/photo/7906505 (28 July 2023, looking west)
// https://www.geograph.org.uk/photo/4360427 (24 February 2015, beside No. 32)
// https://www.geograph.org.uk/photo/4027707 (24 May 2014, along the Chimney)
export type WallKind =
  | 'sooty'
  | 'red'
  | 'brown'
  | 'gault'
  | 'door'
  | 'sideGate'
  | 'gatePier'
  | 'drivePier'
  | 'grille'
  | 'driveLeaf'
  | 'fence'
  | 'store'
  /** Drawn with a building. Repeated here for the walking guard. */
  | 'drawn'
/** The model that draws a span. */
type Host = 'college' | 'malcolm' | 'westcott' | 'other'
export type LaneWall = ReturnType<typeof boundarySpan> & {
  id: string
  host: Host
  kind: WallKind
  height: number
}
export const jesusLaneWalls: LaneWall[] = []

let host: Host = 'college'
function add(kind: WallKind, a: Vec2, b: Vec2, height: number, depth: number | 'square' = 0.36) {
  jesusLaneWalls.push({
    ...boundarySpan(a, b, depth),
    id: 'jesus-lane-wall-' + jesusLaneWalls.length,
    host,
    kind,
    height,
  })
}

/** Stations along AB, then metres to the right of it, looking from A to B. */
export function axis(a: Vec2, b: Vec2) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length
  const at = (t: number, r = 0): Vec2 => [a[0] + t * dx - r * dz, a[1] + t * dz + r * dx]
  return { length, at }
}
/** Divide a straight wall into bays of about two brick repeats. */
function bays(
  kind: WallKind,
  line: ReturnType<typeof axis>,
  from: number,
  to: number,
  height: number,
  depth?: number
) {
  const n = Math.max(1, Math.round((to - from) / 4))
  for (let i = 0; i < n; i++)
    add(kind, line.at(from + ((to - from) * i) / n), line.at(from + ((to - from) * (i + 1)) / n), height, depth)
}

// The Chimney gate stands where w161063829 meets the mapped garden edge.
export const gateCentre: Vec2 = [390.34, -496.6]
/** Clear width between the piers, and between the two fixed grilles. */
export const gateway = 3,
  gateOpening = 1.76
const pier = 1.2
export const wallTop = 2.35

// No. 32 stands about 2 m behind the garden edge on the map. Turn the wall
// forward from the house, over the length behind the first parked cars.
export const garden: Vec2[] = [
  [329.86, -514.23],
  [333.6, -513.62],
  [340.9, -509.4],
  [386.9, -497.42],
]
const eastward: Vec2 = [gateCentre[0] + 0.9675, gateCentre[1] + 0.2529]
/** Metres east of the gate centre, then towards the road. */
export const gateLine = axis(gateCentre, eastward)

const first = axis(garden[0], garden[1])
export const doorAt = 1.34
add('sooty', first.at(0), first.at(doorAt - 0.5), 2.75)
add('door', first.at(doorAt - 0.5), first.at(doorAt + 0.5), 2.75)
bays('sooty', first, doorAt + 0.5, first.length, 2.55)
bays('sooty', axis(garden[1], garden[2]), 0, axis(garden[1], garden[2]).length, 2.45)
const corner = gateLine.at(-gateway / 2 - pier)
const long = axis(garden[2], corner)
/** Boarded side gate, 9.2 m west of the pier. */
export const sideGate: Vec2 = [long.length - 9.8, long.length - 8.6]
bays('sooty', long, 0, 17.6, wallTop)
bays('red', long, 17.6, sideGate[0], wallTop)
add('sideGate', long.at(sideGate[0]), long.at(sideGate[1]), wallTop)
bays('red', long, sideGate[1], long.length, wallTop)

for (const s of [-1, 1]) {
  const [l, r] = [(s * gateway) / 2, s * (gateway / 2 + pier)].sort((a, b) => a - b)
  add('gatePier', gateLine.at(l), gateLine.at(r), 3.72, 'square')
  const [u, v] = [(s * gateway) / 2, (s * gateOpening) / 2].sort((a, b) => a - b)
  add('grille', gateLine.at(u), gateLine.at(v), 2.08, 0.1)
}

// Both side walls run up to the college. The east wall stops short of the
// lane and steps from the Master’s Lodge, w161063823 and w408899276.
export const passage = {
  west: axis(gateLine.at(-gateway / 2 - pier + 0.18, -0.5), [398.52, -552.6]),
  east: axis(gateLine.at(gateway / 2 + pier - 0.18, -0.5), [405.35, -552.3]),
}
bays('red', passage.west, 0, passage.west.length, 2.4)
bays('brown', passage.east, 0, passage.east.length, 2.3)

// The service entrance w161063833, with its two boarded leaves folded back.
const drive: Vec2 = [398.12, -494.02]
export const driveLine = axis(gateLine.at(gateway / 2 + pier), drive)
const half = 2.2,
  post = 0.7
export const driveMiddle = driveLine.length
bays('red', driveLine, 0, driveMiddle - half - post, wallTop)
add('drivePier', driveLine.at(driveMiddle - half - post), driveLine.at(driveMiddle - half), 2.5, 'square')
const masters: Vec2 = [461.5, -473.2]
const masterLine = axis(drive, masters)
add('drivePier', masterLine.at(half), masterLine.at(half + post), 2.5, 'square')
for (const [a, b] of [
  [driveLine.at(driveMiddle - half - 0.04, -0.25), driveLine.at(driveMiddle - half - 0.18, -2.28)],
  [masterLine.at(half - 0.02, -0.25), masterLine.at(half + 0.35, -2.26)],
] as [Vec2, Vec2][])
  add('driveLeaf', a, b, 1.95, 0.09)
bays('red', masterLine, half + post, 30, wallTop)
bays('brown', masterLine, 30, masterLine.length - 0.18, 2.5)
const back = axis(masters, [461.6, -483.3])
bays('brown', back, 0, back.length, 2.5)
/** Front of the college boundary from No. 32 to Library Court. */
export const collegeLine: Vec2[] = [
  garden[0],
  garden[1],
  garden[2],
  corner,
  gateLine.at(gateway / 2 + pier),
  drive,
  masters,
]

// Gault garden wall between Nos. 34 Jesus Lane and 1 Malcolm Street.
// https://www.geograph.org.uk/photo/8222019 (26 December 2025)
host = 'malcolm'
export const malcolmWall = axis([303.95, -496.9], [302.79, -484.75])
bays('gault', malcolmWall, 0, malcolmWall.length, 2.3, 0.28)

// Between Westcott House and the church stand a store with black doors, an
// older brick wall and a boarded fence. None is mapped. Stations run west
// along the front of Westcott House from its east corner.
// https://commons.wikimedia.org/wiki/File:Westcott_House_-_geograph.org.uk_-_8230854.jpg (2 June 2025)
host = 'westcott'
export const westcottLine = axis([371, -487.4], [334.3, -497.7])
export const store = { width: 3.05, front: 1.9, back: -2.3, height: 2.72 }
const deep = (store.front + store.back) / 2
add(
  'store',
  westcottLine.at(-store.width, deep),
  westcottLine.at(0, deep),
  store.height,
  store.front - store.back
)
add(
  'red',
  westcottLine.at(-store.width + 0.17, store.back),
  westcottLine.at(-store.width + 0.17, -3.9),
  2.2,
  0.34
)
add('fence', westcottLine.at(-6.6, -3.8), westcottLine.at(-store.width + 0.17, -3.8), 1.8, 0.08)

// Pieces drawn with their own buildings. The lines repeat those models.
host = 'other'
const drawn = (a: Vec2, b: Vec2, height: number, depth: number | 'square') => add('drawn', a, b, height, depth)
/** The church plan: X east along its street wall, Z south, from the nave corner. */
export const churchCorner: Vec2 = [376.08, -482.57]
export const churchAxis = -0.2576
export function churchPoint([x, z]: Vec2): Vec2 {
  const c = Math.cos(churchAxis),
    s = Math.sin(churchAxis)
  return [churchCorner[0] + c * x + s * z, churchCorner[1] - s * x + c * z]
}
/** Gault wall round the corner of Manor Street, then the low stone wall to the porch. */
export const churchCurve: Vec2[] = [
  [46.5, 21.15],
  [51.1, 20.6],
  [50.85, 16],
  [50.6, 12],
  [50.35, 8],
  [50.15, 4],
  [49.95, 0.9],
  [49.4, -1.2],
  [48.3, -2.85],
  [46.7, -4],
  [44.6, -4.5],
  [41.5, -4.75],
  [38.8, -4.92],
  [36.2, -5.12],
]
export const churchLane: Vec2[] = [
  [36.2, -5.12],
  [31, -5.45],
  [25, -5.8],
  [19, -6.2],
  [13, -6.55],
  [7, -6.78],
  [4.95, -6.82],
]
/** West of the gate the low wall runs back to the store beside Westcott House. */
export const churchReturn: Vec2[] = [
  [1.5, -6.86],
  [-0.5, -6.88],
  [-2.95, -5.35],
]
for (const [line, height, depth] of [
  [churchCurve, 2.35, 0.3],
  [churchLane, 0.85, 0.36],
  [churchReturn, 0.85, 0.36],
] as [Vec2[], number, number][])
  for (let i = 1; i < line.length; i++) drawn(churchPoint(line[i - 1]), churchPoint(line[i]), height, depth)
for (const x of [1.75, 4.7])
  drawn(churchPoint([x - 0.25, -6.84]), churchPoint([x + 0.25, -6.84]), 1.6, 'square')
drawn(churchPoint([21.05, -6.54]), churchPoint([21.55, -6.54]), 1.55, 'square')
/** The pillar box stands on the pavement itself, against the low wall. */
export const pillarBox = jesusLaneWalls.at(-1)!
drawn(churchPoint([5.8, -5.7]), churchPoint([7.3, -5.7]), 1.9, 0.12) // Notice boards
drawn(churchPoint([0, -5.1]), churchPoint([0.7, -5.1]), 1.9, 0.12)
drawn(churchPoint([33.95, 12.2]), churchPoint([38.15, 12.2]), 2.5, 5.8) // Vestry

// Low kerb walls beside the gate of Westcott House, the wall towards No. 37,
// the edge of the terrace behind and the garden wall of No. 35.
for (const s of [-1, 1])
  drawn(westcottLine.at(23.72 + s * 1.92, 0.04), westcottLine.at(23.72 + s * 1.92, 1.4), 0.5, 0.36)
drawn(westcottLine.at(38.16, -0.18), westcottLine.at(40.16, -0.18), 2.2, 0.3)
drawn([366.4, -473.75], [345.7, -480.35], 0.45, 0.32)
drawn([312.53, -502.95], [311.3, -494], 2.25, 0.24)
drawn([311.3, -494], [313, -482.4], 2.25, 0.24)
