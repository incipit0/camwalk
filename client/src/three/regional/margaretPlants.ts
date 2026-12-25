import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import { leafyShrub } from '../plants'
import { length } from '../streetPlan'

// Loose shrubs at St Margaret's Road and Bandon Road, Girton. A shrub of one
// metre needs leaves on every side, because walkers pass within reach of it.
// The clipped hedges come from ruralParts.
export type Leaves = { core: string[]; tints: string[]; bloom?: string }

/** Rounded shrub that stands on the ground. */
export function bush(
  k: Kit,
  x: number,
  z: number,
  height: number,
  width: number,
  { core, tints, bloom }: Leaves
) {
  const rand = rng(Math.round(x * 83 + z * 47 + 900000)),
    size = 0.27 + 0.11 * height,
    r = Math.max(0.15, width / 2 - size * 0.3),
    h = height * 0.54
  absolute(k, () => {
    const ground = terrainHeight(x, z),
      y = ground + height * 0.3
    leafyShrub(
      k,
      [x, ground - 0.03, z],
      width,
      height,
      { core: 'foliage:' + core[Math.floor(rand(core.length))], tints },
      { seed: rand(6), size }
    )
    if (!bloom) return
    // Upright flower spikes at the tips of the upper shoots.
    for (let i = 0; i < height * 8; i++) {
      const v = 0.95 - (0.9 * i) / (height * 8),
        s = Math.sqrt(1 - v * v) * (r + size * 0.08),
        a = i * 2.4 + rand(0.5),
        [u, w] = [Math.sin(a), Math.cos(a)],
        foot = y + v * (h + size * 0.2)
      k.cyl(x + u * s, foot + 0.1, z + w * s, 0.006, 0.026, 0.24, bloom, 5, w * 0.4, 0, -u * 0.4)
    }
  })
}

/** Shrubs that have grown together along a line. */
export function bushes(k: Kit, line: Vec2[], depth: number, height: number, leaves: Leaves) {
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = length(a, b),
      n = Math.max(1, Math.round(d / (depth * 0.72)))
    const u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    for (let j = 0; j < n; j++) {
      const s = ((j + 0.5) / n) * d,
        side = (j % 2 ? 0.1 : -0.1) * depth
      const h = height * (0.84 + ((j * 7 + i) % 5) * 0.05)
      bush(k, a[0] + u[0] * s - u[1] * side, a[1] + u[1] * s + u[0] * side, h, depth * 1.2, leaves)
    }
  })
}
