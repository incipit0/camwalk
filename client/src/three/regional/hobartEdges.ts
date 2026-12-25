import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'
import { toWorld, type Frame } from './homePlan'

// Things on Hobart Road which stand outside the mapped buildings and stop
// walkers. The models and the street draw them from the same positions. The railing beside the
// church and its canopy lie within the mapped outline, which is solid already.

const [x, z, u, v] = [2389.5, 891.9, 2410.482, 898.417]
const run = Math.hypot(u - x, v - z)
/** U runs along the hall of the Adventist church from the pavement, V towards its car park. */
export const churchFrame: Frame = { x, z, dx: (u - x) / run, dz: (v - z) / run }
/** Wheeled bins in the recess of the front: middle, turn, body and lid. */
export const churchBins: { at: Vec2; turn: number; body: string; lid: string }[] = [
  { at: [-0.5, -1.02], turn: -0.051, body: '#3c4867', lid: '#36415c' },
  { at: [-0.5, -1.66], turn: -0.083, body: '#56705a', lid: '#4c6551' },
]
/** A bin is as wide as its lid, and deeper by its wheels and handle. */
export const bin = { wide: 0.58, deep: 0.72, tall: 1.07 }

const bins = churchBins.map(({ at: [along, across] }, i) => {
  const [front, back] = [-1, 1].map((s) => toWorld(churchFrame, [along + (s * bin.deep) / 2, across]))
  return { ...boundarySpan(front, back, bin.wide), id: 'w372216785-bin-' + i, height: bin.tall }
})

export const hobartWay = 'w4196808'
/**
 * Trees which the map lacks. Three broad ones stand in the pavement right behind the kerb and close
 * the view: https://www.geograph.org.uk/photo/6074379 (February 2019, bare),
 * https://www.geograph.org.uk/photo/6030370 (January 2019, bare) and
 * https://www.geograph.org.uk/photo/6227979 (August 2019, in leaf). The distance between the first
 * two gives their heights and spreads there. The middles of all the crowns come from the Environment
 * Agency 1 m height survey flown on 11 December 2019, which misses the bare twigs at the top. The
 * last three stand in gardens and are known only from that survey. No source names the species.
 */
export const hobartTrees: { at: Vec2; h: number; r: number; clear: number; girth: number }[] = [
  { at: [2323.6, 1077.9], h: 13.8, r: 5.6, clear: 3, girth: 0.32 },
  { at: [2329.5, 1081.4], h: 13.6, r: 5, clear: 3, girth: 0.32 },
  { at: [2339.2, 1023.3], h: 10.6, r: 5, clear: 2.8, girth: 0.27 },
  // By the cycleway, in a front garden of the east side and behind the west side.
  { at: [2365, 971], h: 7, r: 2.6, clear: 1.8, girth: 0.13 },
  { at: [2350, 1036.8], h: 5.6, r: 3, clear: 1.5, girth: 0.14 },
  // The survey has its crown right over the mapped path. The trunk stands beside it.
  { at: [2314.6, 1009.7], h: 12.2, r: 2.9, clear: 3, girth: 0.2 },
]
const trunks = hobartTrees.map(({ at: [u, v], girth }, i) => ({
  ...boundarySpan([u - girth * 0.9, v], [u + girth * 0.9, v], 'square'),
  id: hobartWay + '-tree-' + i,
  height: 3,
}))

export const hobartEdges = [...bins, ...trunks]
