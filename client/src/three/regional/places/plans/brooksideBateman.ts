import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Middle of Bateman Street from the garden buildings to the end of the school. */
const road: Vec2[] = [
  [416.7, 997],
  [474.3, 987.3],
  [513.3, 981.6],
  [527.4, 979.6],
  [610.3, 969.3],
]
/** Point beside the road at a map X, by metres south of its middle. */
export const south = (x: number, out: number): Vec2 => {
  const i = Math.max(
      1,
      road.findIndex((p) => p[0] >= x)
    ),
    [a, b] = [road[i - 1], road[i]]
  return [x, +(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) + out).toFixed(2)]
}
const line = (from: number, to: number, out: number): Vec2[] => [
  south(from, out),
  ...road.filter(([x]) => x > from && x < to).map(([x]) => south(x, out)),
  south(to, out),
]
/** Low wall, open at the way in to the villas and at both doors of the long front. */
const runs: Vec2[] = [
  [421.5, 476.7],
  [480.9, 503.2],
  [508.1, 565.2],
]
export const wall = runs.map(([a, b]) => line(a, b, 5.1))
/** Clipped hedge behind the wall, high before the garden and low under the windows. */
export const screen = [line(422, 476.2, 5.75), line(481.4, 489, 5.75)]
export const border = line(508.8, 564.6, 5.6)
/** Hedge before the south side of the hall. */
export const hall = line(424, 474.2, -5.4)

const walls = (name: string, lines: Vec2[][], thick: number, high: number) =>
  lines.map((run, i): [string, Vec2[], number, number] => [name + '-' + i, run, thick, high])
export default {
  bounds: [420, 978, 567, 1004],
  walls: [
    ...walls('wall', wall, 0.24, 0.7),
    ...walls('screen', screen, 0.8, 1.7),
    ...walls('border', [border], 0.6, 1),
    ...walls('hall', [hall], 0.7, 1.4),
  ],
} satisfies PlacePlan
