import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import type { P3 } from './placeParts'

/** Map X/Z of the foot on the open side, then the depth, thorn height and bramble height. */
export type Growth = [x: number, z: number, depth: number, thorn: number, bramble: number]

// Fractions of the depth, then of the bramble and of the thorn height. Brambles
// lean over the path from the foot of the taller hawthorns behind them.
const outline: [out: number, low: number, tall: number][] = [
  [-0.05, -0.04, 0],
  [-0.03, 0.4, 0],
  [0.05, 0.8, 0],
  [0.17, 1, 0],
  [0.25, 0.5, 0.42],
  [0.34, 0, 0.8],
  [0.56, 0, 1],
  [0.86, 0, 0.8],
  [1, 0, 0.3],
  [0.95, -0.04, 0],
]
// Sprays for each metre of the belt and each face above, then their size.
const faces: [count: number, size: number][] = [
  [6.2, 1.12],
  [6.2, 1.3],
  [5.4, 1.45],
  [4.8, 1.6],
  [3.9, 1.8],
  [2.5, 1.9],
  [1.2, 1.8],
  [0.7, 1.7],
  [0.3, 1.5],
]
const brambles = ['#bccb8c', '#a3b87a', '#cdbb83', '#93ab72', '#b3c484'],
  thorns = ['#b4c48f', '#9db27f', '#c6cb9a', '#8fa673', '#a9bb83']
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * A field hedge of hawthorn over bramble. The open side is on the right of the
 * line. `cover` scales the number of sprays where people do not come close.
 */
export function thornBelt(k: Kit, line: Growth[], cover = 1) {
  const rand = rng(Math.round(line[0][0] * 71 + line[0][1] * 39 + 900000)),
    seed = rand(6),
    wave = (s: number, a: number, b: number) =>
      Math.sin(s * a + seed) * 0.6 + Math.sin(s * b + seed * 2.3) * 0.4
  const rings: { p: P3[]; u: Vec2 }[] = []
  let run = 0
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d],
      steps = Math.max(1, Math.round(d / 1.8))
    const add = (t: number, scale: number) => {
      const s = run + d * t,
        c = Math.max(0, Math.min(1, t)),
        [x, z, depth, thorn, bramble] = [0, 1, 2, 3, 4].map((n) => mix(a[n], b[n], n < 2 ? t : c))
      const ground = terrainHeight(x, z)
      const p = outline.map(([out, low, tall], j): P3 => {
        const swell = wave(s + j * 1.7, 0.9, 2.3)
        const back = depth * mix(0.45, out, scale) + swell * 0.24,
          rise = low * bramble * (1 + swell * 0.16) + tall * thorn * (1 + wave(s, 0.55, 1.6) * 0.16)
        return [x + u[1] * back, ground + rise * (0.25 + 0.75 * scale), z - u[0] * back]
      })
      rings.push({ p, u })
    }
    // Rounded ends, so that a gap does not show a cut face
    if (!i)
      for (const [out, scale] of [
        [1.1, 0.15],
        [0.6, 0.65],
      ])
        add(-out / d, scale)
    for (let j = i ? 1 : 0; j <= steps; j++) add(j / steps, 1)
    if (i === line.length - 2)
      for (const [out, scale] of [
        [0.6, 0.65],
        [1.1, 0.15],
      ])
        add(1 + out / d, scale)
    run += d
  })
  absolute(k, () => {
    rings.slice(1).forEach(({ p: b, u }, i) => {
      const a = rings[i].p,
        d = Math.hypot(b[0][0] - a[0][0], b[0][2] - a[0][2])
      for (let j = 0; j < outline.length - 1; j++) {
        const finish = j < 4 ? 'grass:#7f9a55' : 'grass:#748f4c',
          // The foot of the belt lies in its own shade.
          low = Math.min(0.92, 0.62 + j * 0.15),
          high = Math.min(0.92, low + 0.15)
        const [p, q, r, s]: Vec2[] = [
          [i * 3.6, j * 2.3],
          [i * 3.6 + d * 2, j * 2.3],
          [i * 3.6 + d * 2, j * 2.3 + 2.3],
          [i * 3.6, j * 2.3 + 2.3],
        ]
        k.tri(a[j], b[j], b[j + 1], finish, [p, q, r], [low, low, high])
        k.tri(a[j], b[j + 1], a[j + 1], finish, [p, r, s], [low, high, high])
        const [count, size] = faces[j]
        for (let n = Math.floor(count * cover * d + rand()); n > 0; n--) {
          const t = rand(),
            v = rand()
          const at = (c: number) => mix(mix(a[j][c], b[j][c], t), mix(a[j + 1][c], b[j + 1][c], t), v)
          // Lean out from the face, up, and to one side.
          const reach = size * (0.7 + rand(0.6)),
            side = Math.min(1, 0.55 - outline[j][0] - outline[j + 1][0] * 0.6),
            out = side * (0.4 + rand(0.35)) * reach,
            rise = (0.3 + rand(0.55)) * reach,
            lean = (rand() - 0.5) * 1.3 * reach,
            tints = j < 4 ? brambles : thorns
          leaf(
            k,
            [at(0), at(1) - rise * 0.3, at(2)],
            [-u[1] * out + u[0] * lean, rise, u[0] * out + u[1] * lean],
            [u[0] * 0.25 * reach, -lean * 0.17, u[1] * 0.25 * reach],
            tints[Math.floor(rand(5))],
            0.68 + v * 0.2
          )
        }
      }
    })
    for (const [{ p }, back] of [
      [rings[0], true],
      [rings.at(-1)!, false],
    ] as const)
      for (let j = 2; j < p.length; j++) k.tri(p[0], p[back ? j - 1 : j], p[back ? j : j - 1], 'grass:#5f7b3e')
  })
}

/** An unclipped shrub of about the given height. Sprays spread from a small dark middle. */
export function bush(k: Kit, x: number, z: number, height: number, width: number, tints = thorns) {
  const rand = rng(Math.round(x * 83 + z * 47 + 900000)),
    ground = terrainHeight(x, z),
    count = Math.round(30 + 14 * height * width)
  absolute(k, () => {
    k.cyl(x, ground + height * 0.27, z, width * 0.2, width * 0.3, height * 0.6, 'grass:#5f7f3e', 7)
    for (let i = 0; i < count; i++) {
      const a = i * 2.4 + rand(0.6),
        // Sprays near the ground lie flatter than those at the top.
        rise = Math.sqrt((i + 0.5) / count),
        flat = Math.sqrt(1.12 - rise * rise),
        reach = 0.8 + rand(0.35),
        u = Math.sin(a),
        v = Math.cos(a),
        r = width * 0.2 * flat
      leaf(
        k,
        [x + u * r, ground + height * (0.04 + 0.42 * rise), z + v * r],
        [
          u * flat * width * 0.42 * reach,
          height * (0.16 + 0.42 * rise) * reach,
          v * flat * width * 0.42 * reach,
        ],
        [v * 0.15 * height, (rand() - 0.5) * 0.08, -u * 0.15 * height],
        tints[Math.floor(rand(tints.length))],
        0.55
      )
    }
  })
}

/** One spray from the shared branch picture, darker at its root. */
function leaf(k: Kit, [x, y, z]: P3, axis: P3, across: P3, tint: string, root: number) {
  const at = (u: number, v: number): P3 => [
    x + axis[0] * v + across[0] * u,
    y + axis[1] * v + across[1] * u,
    z + axis[2] * v + across[2] * u,
  ]
  const p = at(-1, 0),
    q = at(1, 1),
    finish = 'xuLeaves:' + tint
  // The picture has empty margins at both sides.
  k.tri(
    p,
    at(1, 0),
    q,
    finish,
    [
      [0.13, 0.05],
      [0.875, 0.05],
      [0.875, 0.98],
    ],
    [root, root, 1.1]
  )
  k.tri(
    p,
    q,
    at(-1, 1),
    finish,
    [
      [0.13, 0.05],
      [0.875, 0.98],
      [0.13, 0.98],
    ],
    [root, 1.1, 1.1]
  )
}
