import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import { length } from '../streetPlan'
import type { P3 } from './placeParts'
import { leafCard } from './ruralParts'

// Loose shrubs and low garden trees at St Margaret's Road and Bandon Road,
// Girton. A shrub of one metre needs leaves on every side, because walkers
// pass within reach of it. The clipped hedges come from ruralParts.
export type Leaves = { core: string[]; tints: string[]; bloom?: string }
type Random = ReturnType<typeof rng>

const seeded = (x: number, z: number) => rng(Math.round(x * 83 + z * 47 + 900000))

/** Leafy sprays round a mass of half width r and half height h. `root` is their depth in it. */
function sprays(
  k: Kit,
  [x, y, z]: P3,
  r: number,
  h: number,
  size: number,
  root: number,
  cover: number,
  tints: string[],
  rand: Random
) {
  const count = Math.round((cover * 19 * r * (r + h)) / size ** 2)
  for (let i = 0; i < count; i++) {
    const v = 1 - (1.6 * (i + 0.5)) / count,
      s = Math.sqrt(1 - v * v),
      a = i * 2.4 + rand(0.5),
      [u, w] = [Math.sin(a), Math.cos(a)],
      reach = size * (0.7 + rand(0.6)),
      lean = rand(1.1) - 0.55
    leafCard(
      k,
      (across, along) => [
        x + u * s * r * root + (u * (0.25 + s * 0.45) + w * lean) * reach * along + w * across * 0.19 * reach,
        y + v * h * root + (0.42 + v * 0.42) * reach * along - lean * across * 0.19 * reach,
        z + w * s * r * root + (w * (0.25 + s * 0.45) - u * lean) * reach * along - u * across * 0.19 * reach,
      ],
      tints[Math.floor(rand(tints.length))],
      [0.65, 1.05]
    )
  }
}

/** Rounded shrub that stands on the ground. */
export function bush(
  k: Kit,
  x: number,
  z: number,
  height: number,
  width: number,
  { core, tints, bloom }: Leaves
) {
  const rand = seeded(x, z),
    size = 0.27 + 0.11 * height,
    r = Math.max(0.15, width / 2 - size * 0.3),
    h = height * 0.54
  absolute(k, () => {
    // The middle lies low, so that the mass spreads where it meets the ground.
    const y = terrainHeight(x, z) + height * 0.3
    k.ball(x, y, z, r * 0.78, h * 0.78, r * 0.78, 'grass:' + core[Math.floor(rand(core.length))])
    sprays(k, [x, y, z], r, h, size, 0.7, 1.35, tints, rand)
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

/** Garden tree below 7 m, with low spreading limbs. The shared trees would lift its crown too high. */
export function lowTree(k: Kit, x: number, z: number, height: number, crown: number, tints: string[]) {
  const rand = seeded(x, z),
    bark = '#6f6150',
    stem = 0.03 + height * 0.011,
    limbs = 7
  absolute(k, () => {
    const y = terrainHeight(x, z)
    k.rod(x, y - 0.15, z, x, y + height * 0.42, z, stem, bark, 7)
    for (let i = 0; i < limbs; i++) {
      const t = i / (limbs - 1),
        a = i * 2.4 + rand(0.6),
        out = (crown / 2) * (0.66 - 0.5 * t ** 2),
        r = crown * (0.27 - 0.05 * t)
      const tip: P3 = [x + Math.sin(a) * out, y + height * (0.46 + 0.36 * t), z + Math.cos(a) * out]
      k.rod(x, y + height * (0.24 + 0.17 * t), z, ...tip, stem * 0.45, bark, 5)
      sprays(k, tip, r, r * 0.8, 0.42 + crown * 0.06, 0.5, 0.45, tints, rand)
    }
  })
}
