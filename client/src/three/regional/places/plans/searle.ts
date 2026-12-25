import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Back edge of the footway: metres up Alpha Road from the bend, and out from there towards the houses. */
export const alpha = (s: number, out = 0): Vec2 => [
  -79.44 - 0.552 * s + 0.834 * out,
  -1107.92 - 0.834 * s - 0.552 * out,
]
/** The same along Carlyle Road, on its north-west side. */
export const carlyle = (s: number, out = 0): Vec2 => [
  -84.63 + 0.733 * s - 0.68 * out,
  -1111.18 - 0.68 * s - 0.733 * out,
]
/** Low wall round the corner garden, open at the gate. */
export const wall: Vec2[][] = [
  [alpha(22.9), alpha(15.35)],
  [alpha(14.15), alpha(7.2), carlyle(3.9), carlyle(13.5)],
]

export default {
  bounds: [-94, -1131, -72, -1111],
  // The corner house of Carlyle Road, and the hut beside the bowls pavilion.
  homes: ['w136107245', 'w158220601'],
  walls: wall.map((line, i): [string, Vec2[], number, number] => ['corner-' + i, line, 0.23, 0.75]),
} satisfies PlacePlan
