import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, yawOf } from '../roadPlan'
import { churchAxis, churchCorner, jesusLaneWalls } from './jesusLaneWalls'
import { profiles, roadSection } from './roadSection'
import { frameAt, frameOf, solidBox, solidLine, solidPost, type Frame, type Solid } from './solidSpans'

// Front railings, steps, signals and shrubs around Jesus Lane that nobody can
// walk through. The painters and the route planner both read them. The long
// walls are in jesusLaneWalls.ts. The sources stand with the drawings.
const both = [-1, 1]
const corners = (id: string) => region.buildings.find((f) => f.id === id)!.points

/** Railings and steps stand on the pavement in front of the terraces. */
export type Front = {
  /** Distance of the railings from the wall. */
  rail: number
  /** Half the opening in them at the door. */
  gap: number
  /** Height of the railings, and of the top step. */
  high: number
  step: number
}
// The mapped axis of Malcolm Street runs nearer to its east side, where these
// railings leave only 0.4 to 0.8 m of pavement.
export const malcolmFront: Front = { rail: 0.691, gap: 0.7, high: 1.22, step: 0.47 }
export const jesusFront: Front = { rail: 0.95, gap: 0.63, high: 1.22, step: 0.64 }
export const pairFront: Front = { rail: 1.32, gap: 0.62, high: 1.44, step: 0.94 }
/** Malcolm Street, house numbers by outline. The even side faces east. */
const malcolm: Record<string, number> = {
  w100322373: 1,
  w100322385: 2,
  w100322384: 3,
  w100322383: 4,
  w100322379: 5,
  w100322378: 6,
  w100322365: 25,
  w100322359: 26,
  w100322360: 27,
  w100322361: 28,
  w100322355: 29,
}
export const malcolmEdge = (n: number) => (n < 16 ? 1 : 3)
/** Every door there stands a quarter of the front from the left. */
export const malcolmDoor = (w: number) => -w / 4
/** Shut plank gate on the left of No 25, a little behind the fronts. */
export const passageGate = { house: 25, wide: 2.82, back: 0.9, high: 2.1 }
/** Door axes of 35 to 37 Jesus Lane, from the left corner of each front. */
export const laneDoors = { w100355794: 0.72, w100355796: 0.9, w100355795: 0.96 }
/** Nos 33 and 34 have three bays, scaled from a front of 7.4 m. */
export const pairBays = [1.39, 3.93, 6.37]
export const pairBay = (x: number, w: number) => (x / 7.4) * w - w / 2

function front(id: string, a: Vec2, b: Vec2, door: number, { rail, gap, high, step }: Front): Solid[] {
  const at = frameOf(a, b),
    w = length(a, b),
    d = rail + 0.1
  const part = (name: string, l: number, r: number, h: number) =>
    r - l < 0.2 ? [] : [solidBox(id + name, at, (l + r) / 2, d / 2, r - l, d, h)]
  return [
    ...part('-left', -w / 2, door - gap, high),
    ...part('-steps', door - gap, door + gap, step),
    ...part('-right', door + gap, w / 2, high),
  ]
}

// The signal crossing between the church and the Chimney, shown on green to
// traffic as in the photographs. Positions are estimated from the gate piers.
// https://www.geograph.org.uk/photo/8222012 (26 December 2025)
export const signals: [along: number, side: number, faces: number[]][] = [
  [32.5, -1, [-1, 1]],
  [36.7, -1, [-1, 1]],
  [31, 1, [-1]],
  [36.4, 1, [1]],
]
/** Metres along Jesus Lane from its first bend, then across it. */
export function laneAt(s: number, r: number): Vec2 {
  // Stations run on from the first bend, across the joint by the Chimney.
  const way = region.roads.find((f) => f.id === 'w3986774')!,
    { stations } = profiles.get(way)!
  const t = s + stations[1]
  const i = t < stations[1] ? 0 : t < stations[2] ? 1 : 2
  const section = roadSection(way, i)
  const [x, , z] = section.point((t - stations[i]) / section.d, r, 0)
  return [x, z]
}
export const signalPost = (s: number, side: number) => laneAt(s, side * 3.22)

/** Loose shrubs in front of the north windows of All Saints’ Church. */
export const churchShrubs = { from: 9.4, gap: 0.97, count: 26, z: -3.25, sway: 0.95 }

/** Low garden wall of All Saints Flats, along the middle of the street front. */
export const flatsGarden = { from: -8.65, to: 8.75, out: 5.35 }

/** Westcott House. X runs west along Jesus Lane, with the court at −Z. */
export const westcottEdge = (points: Vec2[]): [Vec2, Vec2] => [points[10], points[11]]
/** Outside stair to the first floor: a landing, then a flight falling east. */
export const westcottStair = { left: 17.18, wall: -7.26, w: 1.68, out: 1.2, top: 3.12, steps: 15, run: 0.265 }

function westcottSolids(): Solid[] {
  const [a, b] = westcottEdge(corners('w100328256')),
    at = frameAt(a, yawOf(a, b)),
    { left, wall, w, out, top, steps, run } = westcottStair
  const block = (id: string, from: number, to: number, h: number) =>
    solidBox('stair-' + id, at, (from + to) / 2, wall - out / 2, from - to, out, h)
  const foot = left - w
  // The lowest steps are low enough to step on.
  return [
    block('landing', left, foot, top),
    ...[0, 4, 8].map((i) =>
      block(String(i), foot - i * run, foot - (i + 4) * run, top * (1 - (i + 1) / (steps + 0.5)))
    ),
  ]
}

function churchSolids(): Solid[] {
  const at: Frame = frameAt(churchCorner, churchAxis),
    { from, gap, count, z, sway } = churchShrubs
  return solidLine('shrubs', [at(from - 0.5, z), at(from + (count - 1) * gap + 0.5, z)], 2 * sway + 0.5, 1.5)
}

function flatsSolids(): Solid[] {
  const [a, b] = corners('w172315107'),
    at = frameOf(a, b),
    { from, to, out } = flatsGarden
  return [
    ...solidLine('flats-wall', [at(from, out), at(to, out)], 0.24, 0.8),
    ...[from, to].map((x) => solidPost('flats-pier-' + x, at(x, out), 0.36, 0.93, yawOf(a, b))),
  ]
}

function terraces(): Solid[] {
  const gate = (a: Vec2, b: Vec2) => {
    const { wide, back, high } = passageGate
    return solidBox('passage-gate', frameOf(a, b), -(length(a, b) + wide) / 2, -back, wide + 0.06, 0.14, high)
  }
  return [
    ...Object.entries(malcolm).flatMap(([id, n]) => {
      const p = corners(id),
        a = p[malcolmEdge(n)],
        b = p[(malcolmEdge(n) + 1) % 4]
      return [
        ...front('malcolm-' + n, a, b, malcolmDoor(length(a, b)), malcolmFront),
        ...(n === passageGate.house ? [gate(a, b)] : []),
      ]
    }),
    ...Object.entries(laneDoors).flatMap(([id, x]) => {
      const [, a, b] = corners(id)
      return front(id, a, b, x - length(a, b) / 2, jesusFront)
    }),
    ...['w100355792', 'w100355793'].flatMap((id) => {
      const [, a, b] = corners(id)
      return front(id, a, b, pairBay(pairBays[2], length(a, b)), pairFront)
    }),
  ]
}

export const jesusLaneSolids: Solid[] = [
  ...jesusLaneWalls,
  ...[
    ...terraces(),
    ...signals.map(([s, side], i) => solidPost('signal-' + i, signalPost(s, side), 0.17, 3.5)),
    ...churchSolids(),
    ...flatsSolids(),
    ...westcottSolids(),
  ].map((s) => ({ ...s, id: 'jesus-lane-' + s.id })),
]
