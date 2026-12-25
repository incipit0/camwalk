import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Solid = NonNullable<PlacePlan['solids']>[0]

/** Metres along the west wall of the Broers Building from its south corner, then west of it. */
export const broers = (s: number, t: number): Vec2 => [
  -1867.5 + 0.26246 * s - 0.96495 * t,
  -511 - 0.96495 * s - 0.26246 * t,
]
/** Metres south along the east wall of the Entrepreneurship Centre from its corner, then east of it. */
export const centre = (s: number, t: number): Vec2 => [
  -1874.2 - 0.12278 * s + 0.99243 * t,
  -574.8 + 0.99243 * s + 0.12278 * t,
]

// The entrance of the Centre is five panels, 7.35 m, wide between two columns.
// Beams stand at half that distance, so every second beam has a column.
// Nineteen beams then end where the laser survey puts the south edge.
export const bay = 3.67
export const beams = 19
export const westBeams = 7
export const lines = { east: 0.5, middle: 8.8 }
export const beamAt = (i: number, t: number) => broers(61.3 - bay * i, t)
export const westEnd = (i: number) => centre(0.57 + 3.65 * i, 0.65)

const even = (n: number) => Array.from({ length: n }, (_, i) => i * 2)
export const columns: Vec2[] = [
  ...even(9).flatMap((i) => [beamAt(i, lines.east), beamAt(i, lines.middle)]),
  ...even(4).map(westEnd),
]

/** Planted beds in the frame of one wall: from, to and depth. */
export const broersBeds: [number, number, number][] = [
  [14, 39.4, 1.5],
  [49.6, 60, 0.95],
]
export const centreBeds: [number, number, number][] = [
  [1.3, 7.2, 1.05],
  [15.9, 22.6, 1.05],
]
/** Granite blocks, 2.2 x 0.6 m, beside the Centre and loose in the square. */
export const benches: Vec2[] = [
  centre(4.6, 1.7),
  centre(18.9, 1.7),
  centre(2.6, 6),
  centre(9.4, 9.7),
  centre(14.6, 8.4),
  centre(20.2, 9.4),
]
/**
 * Raised walk outside the cafe glass, level with its floor while the square falls away.
 * It stays closed. At 1.02 m it is narrower than a step of the routing grid, so a
 * walker who landed there would find no route, and it ends at a rail.
 */
export const walk = { from: 7.4, to: 36.4, inner: 10.04, outer: 9.02, level: 11.76 }
/** The rail over the pond, from the raised walk to the head of the ramp. */
export const brink: Vec2[] = [broers(7.4, 9.06), [-1870.45, -519.85]]
/** Steel posts by the entrance of the Centre. */
export const posts = [centre(7.5, 2.4), centre(15.6, 2.4)]

const block = ([x, z]: Vec2, half: number): Solid[1] => [
  [x - half, z - half],
  [x - half, z + half],
  [x + half, z + half],
  [x + half, z - half],
]
const strip = (
  at: (s: number, t: number) => Vec2,
  from: number,
  to: number,
  inner: number,
  outer: number
): Solid[1] => [at(from, inner), at(from, outer), at(to, outer), at(to, inner)]
/** Level tops need short lengths on a slope. */
const lengths = (from: number, to: number) => {
  const n = Math.ceil((to - from) / 5)
  return Array.from({ length: n }, (_, i) => [0, 1].map((e) => from + ((to - from) * (i + e)) / n))
}

export default {
  bounds: [-1878, -575, -1848, -506],
  ways: ['w164348386', 'w1113776301'],
  walls: [['brink', brink, 0.12, 1.1]],
  solids: [
    ...columns.map((p, i): Solid => ['column-' + i, block(p, 0.14), 4]),
    ...broersBeds.flatMap(([from, to, depth], i) =>
      lengths(from, to).map(([a, b], j): Solid => [`bed-${i}-${j}`, strip(broers, a, b, 0.05, depth), 0.7])
    ),
    ...centreBeds.map(
      ([from, to, depth], i): Solid => ['shrubs-' + i, strip(centre, from, to, 0.05, depth), 0.6]
    ),
    ...benches.map(([x, z], i): Solid => {
      const [s, t] = [0.99243, -0.12278]
      const at = (u: number, v: number): Vec2 => [x + u * t + v * s, z + u * s - v * t]
      return ['bench-' + i, [at(-1.1, -0.3), at(-1.1, 0.3), at(1.1, 0.3), at(1.1, -0.3)], 0.45]
    }),
    ...lengths(walk.from, walk.to + 0.8).map(
      ([a, b], j): Solid => ['walk-' + j, strip(broers, a, b, walk.inner, walk.outer), 2]
    ),
    ...posts.map((p, i): Solid => ['post-' + i, block(p, 0.08), 1]),
  ],
} satisfies PlacePlan
