import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../geo'
import { plot, type Floor } from './placeFloors'

// Raised piazza of the Ray Dolby Centre, with its stair, ramp and steps. The
// painter, the walking floor and the collision all take their levels from here.
// Sources and estimates are listed in places/rayDolbyGrounds.ts.

/** Plan position in metres. U runs north from the piazza doors, V runs west from the avenue front. */
export type UV = [u: number, v: number]
export const origin: Vec2 = [-1821.5, -800.1],
  north: Vec2 = [0.25375, -0.96727],
  west: Vec2 = [-0.96727, -0.25375]
export const toMap = ([u, v]: UV): Vec2 => [
  origin[0] + u * north[0] + v * west[0],
  origin[1] + u * north[1] + v * west[1],
]
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))
/** Terrain below a point of the plan, in metres above the Cam. */
export const groundAt = (u: number, v: number) => terrainHeight(...toMap([u, v]))
// Mapped feet of slopes meet the paving 32 mm above the terrain, like those of the bridges.
const toe = (u: number, v: number) => groundAt(u, v) + 0.032

/** The piazza, its underside and the platform where the ramp turns, in metres above the Cam. */
export const piazza = { level: 17, soffit: 16.38, turn: 15.45 }

/** The grand stair in two flights of 8 and 13 risers, beside terraced seats. */
export const stair = { from: -56, landing: [-53.4, -51.9], to: -47.65, west: 18.2, split: 12.1, east: 6.4 }
/** Free standing handrails. The second divides the stair. */
export const handrails = [12.35, 15.3]
export const stairFoot = groundAt(stair.from, 13)
export const riser = (piazza.level - stairFoot) / 21
export const halfway = stairFoot + 8 * riser

/** The bank and its ramp, which turns back on itself between two beds. */
export const bank = {
  south: -56.4,
  turn: -20.8,
  end: -16.3,
  north: -12.4,
  front: -3.95,
  head: -42.6,
  kerb: -45.1,
}
export const lowerRamp = (u: number) =>
  mix(toe(bank.south, -0.4), piazza.turn, (u - bank.south) / (bank.turn - bank.south))
export const upperRamp = (u: number) =>
  mix(piazza.level, piazza.turn, (u - bank.head) / (bank.turn - bank.head))
/** Ten steps from the turn of the ramp to the piazza, climbing west. */
export const deckSteps = { from: 5.9, to: 9.3, south: -18.5, north: -16.2 }
/** Fourteen steps from the garden to the turn, climbing south. */
export const gardenSteps = { from: -12.45, to: -16.3, east: 1.87, west: 5.8 }

/** Doors in the open corner of the first floor, with the dark wall beside them. */
export const doors = { line: 2.42, recess: 4.1, wall: 8.95, pier: 20.18 }

// A flight slopes through the middle of its treads, so it starts and ends half a tread early.
const early = (from: number, to: number, count: number) => (to - from) / count / 2
const a = early(stair.from, stair.landing[0], 8),
  b = early(stair.landing[1], stair.to, 13),
  c = early(deckSteps.from, deckSteps.to, 10),
  d = early(gardenSteps.from, gardenSteps.to, 14)
const [foot, rest, climb, head] = [stair.from - a, stair.landing[0] - a, stair.landing[1] - b, stair.to - b]
const [start, top] = [deckSteps.from - c, deckSteps.to - c]
const [garden, edge] = [gardenSteps.from - d, gardenSteps.to - d]
const { level, soffit, turn } = piazza
const front = 6, // East edge of the slab
  rail = front + 0.12, // Handrail on that edge
  back = 18.25 // Handrail on the west edge
const [ramp, square, flight, steps] = ['w1302278425', 'w1302270332', 'w1302270334', 'r17935287-steps']
const slab = { soffit }
const lobby = { soffit: 16.29, cover: 7.6 }

const piece = (...args: Parameters<typeof plot> extends [unknown, ...infer Rest] ? Rest : never) =>
  plot(toMap, ...args)
export const rayDolbyFloors: Floor[] = [
  // Grand stair. A gap below the middle handrail keeps the two lanes apart on the
  // map grid, which would otherwise lead a route through it.
  ...[
    [handrails[0], handrails[1] - 0.07],
    [handrails[1] + 0.07, back],
  ].flatMap((lane) => [
    piece(flight, [foot, rest], lane as UV, (u, v) => (u === foot ? toe(u, v) : halfway), 'ew'),
    piece(flight, [rest, climb], lane as UV, halfway, 'ew'),
    piece(flight, [climb, head], lane as UV, (u) => (u === climb ? halfway : level), 'ew'),
  ]),
  // Piazza. The seats beside the stair stay closed, and the ramp and the steps
  // arrive through gaps in the east rail.
  piece(square, [stair.to, bank.kerb], [front, handrails[0]], level, 'es', slab),
  piece(square, [head, bank.kerb], [handrails[0], back], level, 'w', slab),
  piece(square, [bank.kerb, bank.head], [front, back], level, 'w', slab),
  piece(square, [bank.head, deckSteps.south], [rail, top], level, 'en', slab),
  piece(square, [bank.head, deckSteps.south], [top, back], level, 'w', slab),
  piece(square, [deckSteps.south, edge], [top, back], level, 'w', slab),
  piece(square, [edge, 0], [rail, top], level, 'es', slab),
  piece(square, [edge, 0], [top, back], level, 'w', slab),
  // Open corner of the building in front of its doors.
  piece(square, [0, doors.line], [rail, doors.wall], level, 'e', lobby),
  piece(square, [doors.line, doors.recess], [rail, doors.wall], level, 'enw', lobby),
  piece(square, [0, doors.line], [doors.wall, back], level, 'n', lobby),
  piece(square, [0, doors.line], [back, doors.pier], level, 'nws', lobby),
  // Ramp from The Green to the turn, then back up to the piazza.
  piece(ramp, [bank.south, bank.turn], [-1.17, 0.42], (u, v) => (u === bank.south ? toe(u, v) : turn), 'ew'),
  piece(ramp, [bank.turn, edge], [-1.17, 0.42], turn, 'en'),
  piece(ramp, [bank.turn + 0.3, edge], [0.42, 2], turn, 'ns'),
  piece(ramp, [bank.turn + 0.3, edge], [2, 3.92], turn, 's'),
  piece(ramp, [bank.turn, deckSteps.south], [3.92, front], turn, 'w'),
  piece(ramp, [deckSteps.south, edge], [3.92, start], turn, ''),
  piece(ramp, [bank.head, bank.turn], [3.92, front], (u) => (u === bank.head ? level : turn), 'ew'),
  piece(ramp, [bank.kerb, bank.head], [3.92, front], level, 'es'),
  // Steps from the turn to the piazza, and from the garden to the turn.
  piece(steps, [deckSteps.south, edge], [start, top], (_, v) => (v === start ? turn : level), 'ns'),
  piece(steps, [edge, garden], [2, gardenSteps.west], (u, v) => (u === edge ? turn : toe(u, v)), 'ew'),
]
