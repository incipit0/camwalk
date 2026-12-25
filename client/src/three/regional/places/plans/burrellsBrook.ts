import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** Middle of the Bin Brook, read from the 1 m ground survey. */
export const brook: Vec2[] = [
  [-660.5, -268],
  [-655, -275],
  [-650, -279.4],
  [-645.4, -281.8],
  [-641, -284.6],
  [-637.4, -287.4],
  [-634.7, -290.7],
  [-632.2, -294.8],
  [-628.6, -297.4],
  [-622, -298.7],
  [-614, -299.4],
  [-606, -300.8],
]
/** Metres along the footbridge from its garden end, then to its right. */
export const bridgeAt = (s: number, r: number): Vec2 => [
  -628.7 - 0.637 * s + 0.771 * r,
  -291.1 - 0.771 * s - 0.637 * r,
]
/** Brick piers and dark parapets on both sides of the footbridge. */
export const parapets = [-1.12, 1.12].map((r): [Vec2, Vec2] => [bridgeAt(-0.2, r), bridgeAt(12, r)])

export default {
  bounds: [-664, -311, -602, -264],
  walls: [
    ...parapets.map((line, i): [string, Vec2[], number, number] => ['parapet-' + i, line, 0.16, 1.1]),
    // The water stops short of the bridge, which keeps the path across it open.
    ['water-a', brook.slice(0, 7), 1.6, 0.4],
    ['water-b', brook.slice(8), 1.6, 0.4],
  ],
} satisfies PlacePlan
