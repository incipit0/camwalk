import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'
import { frameAt } from './solidSpans'

// Boundary walls of Emmanuel College along Emmanuel Street and Drummer Street.
// Plans only, with no geometry imports, so that a walking guard can use the
// same spans as the masonry. North Court’s wall runs between the gatehouse and
// the street wing. The garden walls follow the mapped edge of the Fellows’
// Garden, which agrees with the 2022 surface within about a metre.
// https://www.geograph.org.uk/photo/4813096 (19 April 2015, North Court gate)
// https://www.geograph.org.uk/photo/6884431 (6 June 2021, Drummer Street wall)
// https://hopkins.co.uk/projects/education/queens-building-emmanuel-college-cambridge/ (garden gate)
export type WallKind = 'rough' | 'pier' | 'brick' | 'brickPier' | 'rubble' | 'leaf' | 'area' | 'fence'
/** The block that draws a span: North Court, the garden walls, or the two courts. */
type Side = 'north' | 'garden' | 'court'
export type CollegeWall = ReturnType<typeof boundarySpan> & {
  id: string
  side: Side
  kind: WallKind
  height: number
}
export const emmanuelWalls: CollegeWall[] = []

const depths: Record<WallKind, number | 'square'> = {
  rough: 0.36,
  pier: 'square',
  brick: 0.36,
  brickPier: 'square',
  rubble: 0.46,
  leaf: 0.12,
  area: 0.28,
  fence: 0.4,
}
let side: Side = 'north'
function add(kind: WallKind, a: Vec2, b: Vec2, height: number) {
  emmanuelWalls.push({
    ...boundarySpan(a, b, depths[kind]),
    id: 'emmanuel-wall-' + emmanuelWalls.length,
    side,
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
/** Divide a straight wall into even bays short enough to follow the ground. */
function bays(
  kind: WallKind,
  line: ReturnType<typeof axis>,
  from: number,
  to: number,
  height: number,
  off = 0
) {
  const n = Math.max(1, Math.round((to - from) / 4.2))
  for (let i = 0; i < n; i++)
    add(
      kind,
      line.at(from + ((to - from) * i) / n, off),
      line.at(from + ((to - from) * (i + 1)) / n, off),
      height
    )
}

// From the north-east corner of the gatehouse to the canted corner of the
// street wing. The masonry stands just inside the line between them.
export const northLine = axis([427.69, -66.37], [454.9, -99])
const inside = -0.22
/** Clear opening between the two gate piers, in metres from the gatehouse. */
export const northGate: Vec2 = [3, 6.9]
const wide = 0.9,
  slim = 0.7
function northCourt() {
  const { at, length } = northLine
  const pier = (t: number, w: number) => add('pier', at(t - w / 2, inside), at(t + w / 2, inside), 3.28)
  add('rough', at(0, inside), at(northGate[0] - wide, inside), 3)
  pier(northGate[0] - wide / 2, wide)
  pier(northGate[1] + wide / 2, wide)
  const from = northGate[1] + wide,
    pitch = (length - from) / 8
  for (let i = 0; i < 8; i++) {
    const l = from + i * pitch + (i ? slim / 2 : 0),
      r = from + (i + 1) * pitch - (i < 7 ? slim / 2 : 0)
    add('rough', at(l, inside), at(r, inside), 3)
    if (i < 7) pier(r + slim / 2, slim)
  }
  // Both leaves stand open into the court, clear of the way in.
  for (const [i, t] of northGate.entries()) {
    const s = i ? 1 : -1
    add('leaf', at(t - s * 0.06, inside - 0.2), at(t + s * 0.2, inside - 2.03), 2.75)
  }
}
northCourt()

// Black railings on a dwarf wall, around the area in front of the Drummer
// Street gable. https://www.geograph.org.uk/photo/5337125 (27 October 2016)
const area: Vec2[] = [
  [464.75, -115.4],
  [465.36, -116.34],
  [459.6, -120.12],
  [458.98, -119.18],
]
for (let i = 1; i < area.length; i++) add('area', area[i - 1], area[i], 1.75)

// Fellows’ Garden, from the Queen’s Building round to Drummer Street. The
// mapped garden path w93900066 ends beside the wall. Leave a doorway there.
export const gardenCorner: Vec2 = [442.8, -60.9]
side = 'garden'
const emmanuelSide = axis(gardenCorner, [475.8, -102.2])
const turn = [axis([475.8, -102.2], [478.9, -103.6]), axis([478.9, -103.6], [483, -102.7])]
const drummerSide = axis([483, -102.7], [500.6, -98.4])
export const gardenDoor = { line: drummerSide, from: 10.6, to: 12.1 }
bays('brick', emmanuelSide, 0, emmanuelSide.length, 2.55)
for (const line of turn) bays('brick', line, 0, line.length, 2.55)
bays('brick', drummerSide, 0, gardenDoor.from - 0.5, 2.55)
for (const s of [-1, 1]) {
  const t = s < 0 ? gardenDoor.from - 0.25 : gardenDoor.to + 0.25
  add('brickPier', drummerSide.at(t - 0.25), drummerSide.at(t + 0.25), 2.85)
}
bays('brick', drummerSide, gardenDoor.to + 0.5, drummerSide.length, 2.55)
add('leaf', drummerSide.at(gardenDoor.to - 0.05, 0.2), drummerSide.at(gardenDoor.to - 0.2, 1.62), 2.3)
for (const line of [axis([500.6, -98.4], [519.6, -93.4]), axis([519.6, -93.4], [532.8, -87.3])])
  bays('brick', line, 0, line.length, 2.55)

// The real wall runs on past the next garden building. Finish on a pier here.
add('brickPier', [532.7, -87.35], [533.15, -87.14], 2.8)

// Old rubble wall between the Queen’s Building and the garden. Its gateway
// stands opposite the passage through the building.
export const queensLine = axis(gardenCorner, [463, -41.3])
export const queensGate: Vec2 = [14.25, 16]
export const gardenGate = queensGate.map((t) => queensLine.at(t)) as [Vec2, Vec2]
bays('rubble', queensLine, 0.15, queensGate[0], 2.4)
bays('rubble', queensLine, queensGate[1], queensLine.length, 2.4)
add('leaf', queensLine.at(queensGate[1] - 0.05, -0.28), queensLine.at(queensGate[1] + 0.12, -1.94), 2.7)

// The street garden in front of New Court, drawn with that range.
export const gardenEdge: Vec2[] = [
  [426.8, -41.2],
  [406.4, -21.3],
  [409.1, -18.5],
]
side = 'court'
for (let i = 1; i < gardenEdge.length; i++) {
  const line = axis(gardenEdge[i - 1], gardenEdge[i])
  bays('fence', line, 0, line.length, 2.06, -0.18)
}

/** Middle of the Queen’s Building and the turn of its long axis. */
export const queensCentre: Vec2 = [448.85, -40.33],
  queensTurn = -0.667
/** From that building’s own axes to map metres. */
export const world = frameAt(queensCentre, queensTurn)

/** Hinges of the two leaves: the railing post, then the end of the cloister range. */
export const gatePosts: Vec2[] = [
  [431.9, -47.7],
  [429.42, -44.65],
]
export const leaf = 1.92
// Fold each leaf back into the court, nearly along the walls beside it.
export const leaves = [0.776, 0.7].map((x, i): [Vec2, Vec2] => {
  const [u, v] = gatePosts[i],
    z = Math.sqrt(1 - x * x)
  return [
    [u, v],
    [u + leaf * x, v + leaf * z],
  ]
})
// The kerb passes 2.3 m in front of the hall on the published section.
// Its line on either side follows the photographs and the garden boundary.
// https://www.geograph.org.uk/photo/711215 (22 February 2008)
// https://cambridge2000.com/cambridge2000/html/0006/P6181390.html (18 June 2000)
export const railing: Vec2[] = [
  gatePosts[0],
  world(-17.74, 3),
  world(-17.66, 0.4),
  world(-17.55, -2.4),
  world(-17.46, -5.4),
  world(-17.4, -8.4),
  // On to the corner of the garden wall, as in 711215 and P6181390.
  [441.58, -59.28],
  [442.72, -60.8],
]
/** Clipped evergreen behind the railings, a little lower than the bars. */
export const railingHedge = { start: 0.35, back: 0.72, d: 1.02, h: 1.68 }
for (let i = 1; i < railing.length; i++) add('fence', railing[i - 1], railing[i], 2.13)
for (const [hinge, tip] of leaves) add('fence', hinge, tip, 2.12)
