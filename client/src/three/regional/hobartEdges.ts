import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'
import { toWorld, type Frame } from './homePlan'

// Things on Hobart Road which stand outside the mapped buildings and stop
// walkers. The models draw them from the same positions. The railing beside the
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

export const hobartEdges = churchBins.map(({ at: [along, across] }, i) => {
  const [front, back] = [-1, 1].map((s) => toWorld(churchFrame, [along + (s * bin.deep) / 2, across]))
  return { ...boundarySpan(front, back, bin.wide), id: 'w372216785-bin-' + i, height: bin.tall }
})
