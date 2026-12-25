import type { Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import { canopy } from '../churchillCollegeCovers'
import { concrete } from '../churchillCollegeParts'
import { box, on, ranges } from '../churchillCollegeGrids'
import type { Place } from '../placePainters'
import { along, hedge, pave } from '../placeParts'
import { covers, fourSquare, leaf, pondWalls, tables, yew } from './plans/churchillCollege'

// Grounds around the central buildings of Churchill College, Cambridge.
// Covered ways: see churchillCollegeCovers.ts.
// Barbara Hepworth, Four-Square (Walk Through), 1966, bronze: Geograph 5273968, 2 February
//   2017, and 6067878, 20 February 2019. About 4.3 m high with its base.
// Folded bronze leaf on two stone steps, and the yew hedge behind it: Geograph 5631397,
//   19 December 2017. Its artist is not recorded here.
// Low concrete walls round the ponds of the forecourt: Geograph 7819019, 6 July 2024. Their
//   height is an estimate.
// Tables and benches on the south lawn: Geograph 7819024, 6 July 2024.
// Trees: Environment Agency 1 m lidar, December 2019. All photographs are on Wikimedia Commons.
// Estimated: the exact place of the sculptures to about 3 m, and the number of tables.
const bronze = 'matte:#5b6d63',
  worn = 'matte:#758a7d',
  oak = 'matte:#a39884',
  slab = 'flags:#b9b4a8'

/** Upright bronze plate with a round hole. Its middle is the origin. */
function plate(k: Kit, w: number, h: number, d: number, r: number, [cx, cy]: Vec2, finish: string) {
  const n = 24
  const rim = (i: number): Vec2 => {
    const a = (i / n) * 2 * Math.PI
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  }
  // Where a ray from the hole meets the edge of the plate
  const edge = (i: number): Vec2 => {
    const a = (i / n) * 2 * Math.PI,
      [c, s] = [Math.cos(a), Math.sin(a)]
    const tx = c > 1e-6 ? (w / 2 - cx) / c : c < -1e-6 ? (-w / 2 - cx) / c : Infinity,
      ty = s > 1e-6 ? (h / 2 - cy) / s : s < -1e-6 ? (-h / 2 - cy) / s : Infinity
    const t = Math.min(tx, ty)
    return [cx + t * c, cy + t * s]
  }
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [rim(i), edge(i), edge(i + 1), rim(i + 1)]
    for (const s of [1, -1]) {
      const z = (s * d) / 2
      const face = (p: Vec2, q: Vec2, t: Vec2) =>
        s > 0 ? k.tri([...p, z], [...q, z], [...t, z], finish) : k.tri([...p, z], [...t, z], [...q, z], finish)
      face(a, b, c)
      face(a, c, e)
      // Corner of the plate between two rays
      if (Math.abs(b[0] - c[0]) > 1e-3 && Math.abs(b[1] - c[1]) > 1e-3)
        face(b, [Math.abs(b[0]) > w / 2 - 1e-3 ? b[0] : c[0], Math.abs(b[1]) > h / 2 - 1e-3 ? b[1] : c[1]], c)
    }
    k.tri([...a, d / 2], [...e, d / 2], [...e, -d / 2], worn)
    k.tri([...a, d / 2], [...e, -d / 2], [...a, -d / 2], worn)
  }
  for (const s of [-1, 1]) {
    k.at((s * w) / 2, 0, 0, (s * Math.PI) / 2, () => {
      k.tri([-d / 2, -h / 2, 0], [d / 2, -h / 2, 0], [d / 2, h / 2, 0], finish)
      k.tri([-d / 2, -h / 2, 0], [d / 2, h / 2, 0], [-d / 2, h / 2, 0], finish)
    })
  }
  k.box(0, h / 2 - 0.01, 0, w, 0.02, d, finish)
}

function hepworth(k: Kit) {
  k.box(0, 0.05, 0, 3, 0.3, 2.6, 'flags:#a9a194')
  k.box(0, 0.36, 0, 2, 0.34, 1.75, bronze)
  // Two pairs of plates, the upper pair turned across the lower
  k.at(0, 1.42, 0.62, 0, () => plate(k, 1.72, 1.78, 0.34, 0.4, [0.05, 0.1], bronze))
  k.at(0.1, 1.42, -0.62, 0, () => plate(k, 1.72, 1.78, 0.34, 0.36, [-0.1, 0], bronze))
  k.at(-0.58, 3.26, 0, Math.PI / 2, () => plate(k, 1.66, 1.9, 0.34, 0.36, [0.1, 0.24], bronze))
  k.at(0.42, 3.32, 0.05, Math.PI / 2, () => plate(k, 1.72, 2.02, 0.34, 0.42, [-0.12, 0.22], bronze))
}

/** Half cone, open along its slanting edge, which rises to a point. */
function folded(k: Kit) {
  k.box(0, 0.02, 0, 3.3, 0.2, 2.6, 'flags:#a9a69e')
  k.box(0, 0.19, 0, 2.7, 0.16, 2.05, 'flags:#b1aea6')
  const tip: [number, number, number] = [0.72, 3.4, -0.05],
    n = 16
  const foot = (i: number): [number, number, number] => {
    // Base curls from the front round the right and comes back along the left as a flat sheet
    const a = -0.5 * Math.PI + (i / n) * 1.25 * Math.PI
    return [0.5 + 0.58 * Math.cos(a), 0.27, -0.72 * Math.sin(a)]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [foot(i), foot(i + 1)]
    k.tri(a, b, tip, bronze)
    k.tri(b, a, tip, bronze)
  }
  const [a, b]: [number, number, number][] = [foot(0), [-1.25, 0.27, 0.1]]
  k.tri(b, a, tip, worn)
  k.tri(a, b, tip, worn)
}

/** Long table with a bench on each side and one at each end. */
function table(k: Kit) {
  for (const z of [-0.29, -0.1, 0.1, 0.29]) k.box(0, 0.72, z, 1.8, 0.04, 0.17, oak)
  for (const x of [-0.78, 0.78]) for (const z of [-0.3, 0.3]) k.box(x, 0.34, z, 0.08, 0.72, 0.08, oak)
  const seat = (w: number) => {
    k.box(0, 0.42, 0, w, 0.05, 0.32, oak)
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.12), 0.19, 0, 0.07, 0.42, 0.28, oak)
  }
  for (const z of [-0.8, 0.8]) k.at(0, 0, z, 0, () => seat(1.7))
  for (const x of [-1.2, 1.2]) k.at(x, 0, 0, Math.PI / 2, () => seat(0.75))
}

const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))

export default {
  *paint(k) {
    for (const cover of covers) {
      canopy(k, cover)
      yield
    }
    pave(k, box(ranges, 71.4, 20, 77.8, 24.8), -0.03, slab)
    stand(k, leaf.at, leaf.yaw, () => folded(k))
    yield
    stand(k, fourSquare.at, fourSquare.yaw, () => hepworth(k))
    yield
    hedge(k, yew, 1.5, 1, '#3f5a36')
    yield
    for (const line of pondWalls) {
      along(k, line, 5.4, (size) => k.box(0, 0.16, 0, size + 0.3, 0.52, 0.3, concrete))
      yield
    }
    for (const [u, v, turn] of tables) {
      stand(k, on(ranges, u, v), ranges.yaw + turn, () => table(k))
      yield
    }
  },
} satisfies Place
