import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'

type Point = [number, number, number]
const cloth = ['#bb4937', '#efd49d', '#337d73', '#e39e35', '#40639b', '#d96545', '#9bc9b8']
const iron = 'metal:#434238'
const brass = 'metal:#bb864a'
const tieHeight = 4.02

// Opal bulbs on short sockets. The lower glass is brighter than
// the neck, with no local lights or extra shadow passes.
function bulb(k: Kit, x: number, y: number) {
  k.cyl(x, y - 0.035, 0, 0.034, 0.034, 0.084, iron, 4)
  const bottom: Point = [x, y - 0.18, 0]
  const ring = (i: number, drop: number, r: number): Point => {
    const a = (i * Math.PI) / 3
    return [x + r * Math.cos(a), y - drop, r * Math.sin(a)]
  }
  for (let i = 0; i < 6; i++) {
    const a = ring(i, 0.072, 0.026),
      b = ring(i + 1, 0.072, 0.026)
    const c = ring(i, 0.122, 0.063),
      d = ring(i + 1, 0.122, 0.063)
    k.tri(a, b, c, '!#ffc369')
    k.tri(b, d, c, '!#ffdc8d')
    k.tri(c, d, bottom, '!#fff0ba')
  }
}

function garland(k: Kit | undefined, a: Vec2, b: Vec2, seed: number, lights: Point[]) {
  const width = length(a, b)
  const n = Math.round(width / 0.61)
  const pitch = width / n
  const sag = Math.min(0.74, width * 0.079)
  // Interpolate between the two mast heights before adding the sag.
  const leftHeight = terrainHeight(...a) + tieHeight
  const rise = terrainHeight(...b) + tieHeight - leftHeight
  const level = (t: number) => leftHeight + rise * t - 4 * sag * t * (1 - t)
  function draw() {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pitch
      const left = level(i / n),
        right = level((i + 1) / n)
      const y = (left + right) / 2
      k?.rod(i * pitch, left, 0, (i + 1) * pitch, right, 0, 0.014, iron, 4)
      if (i % 3 === 1) {
        if (k) bulb(k, x, y)
        else lights.push([a[0] + (x * (b[0] - a[0])) / width, y - 0.12, a[1] + (x * (b[1] - a[1])) / width])
        continue
      }
      if (!k) continue
      // Keep the sewn edge on the cord. A crease and offset tip catch
      // the light differently on each piece, from either side of the aisle.
      const half = 0.32 * pitch
      const slope = 0.32 * (right - left)
      const phase = seed + i * 2.44
      const colour = cloth[(seed + i) % cloth.length]
      const tip: Point = [x + 0.056 * Math.sin(phase), y - 0.43, 0.093 * Math.cos(phase)]
      const fold: Point = [x, y - 0.099, 0.047]
      const l: Point = [x - half, y - slope, 0]
      const r: Point = [x + half, y + slope, 0]
      k.tri(l, r, fold, colour)
      k.tri(l, fold, tip, colour)
      k.tri(fold, r, tip, colour)
    }
  }
  if (k) k.at(a[0], 0, a[1], yawOf(a, b), draw)
  else draw()
}

// Seasonal dressing. The routes are estimates, with collars clamped to
// the measured awning posts roughly 20 cm behind each eave in Stalls.
export function marketBunting(counters: Vec2[][], k?: Kit) {
  const lights: Point[] = []
  function mast(id: number, end: 0 | 1 = 0): Vec2 {
    const [a, b] = counters[id]
    const t = 0.2 / length(a, b)
    const x = counters[id][end][0] + (b[1] - a[1]) * t
    const z = counters[id][end][1] - (b[0] - a[0]) * t
    const base = terrainHeight(x, z)
    k?.rod(x, base + 2.25, z, x, base + tieHeight + 0.09, z, 0.026, iron, 4)
    k?.cyl(x, base + 2.27, z, 0.059, 0.059, 0.105, brass, 6)
    k?.cyl(x, base + tieHeight + 0.065, z, 0.05, 0.05, 0.075, brass, 6)
    return [x, z]
  }
  function run(...posts: Vec2[]) {
    for (let i = 1; i < posts.length; i++) garland(k, posts[i - 1], posts[i], i * 2, lights)
  }

  // Trace the two outer rows and zigzag across the broad cross aisle
  // beside the fountain. Leave the narrow inner lanes clear.
  run(mast(0), mast(6), mast(10, 1), mast(12), mast(16, 1), mast(22, 1))
  const east = mast(102)
  run(mast(11), mast(33), mast(26), mast(46, 1), mast(55), mast(77, 1), east)
  run(mast(108, 1), mast(106), east, mast(91, 1), mast(89), mast(85))
  return lights
}
