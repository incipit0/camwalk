import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import { leafCard } from '../plants'
import type { P3 } from './placeParts'

/** Map X/Z, then the height and depth of the hedge there. */
export type Growth = [x: number, z: number, height: number, depth: number]

// Fractions of the half depth and the height, from the foot on the open side
// over the top. The open side has more steps, because people pass close by.
const outline: Vec2[] = [
  [0.92, -0.03],
  [1.04, 0.2],
  [1, 0.42],
  [0.94, 0.64],
  [0.74, 0.86],
  [0.34, 0.98],
  [-0.12, 1],
  [-0.58, 0.92],
  [-0.92, 0.68],
  [-1, 0.34],
  [-0.9, -0.03],
]
// Hazel, hawthorn, field maple and ivy grow in patches along the row.
const patches = [
  ['#c3d29a', '#a9c083', '#cfd592'],
  ['#93ad78', '#a5bb86', '#87a26e'],
  ['#d3d08c', '#c2c47e', '#b1bf83'],
  ['#7f9a6c', '#93a877', '#a3b27c'],
]
const cores = ['#4f6d35', '#48642f', '#587539']
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * A tall unclipped hedge. Leafy sprays cover a rounded core.
 * They are small and dense on the open side below 2.3 m and larger above. The
 * open side is on the right of the line.
 */
export function hedgerow(k: Kit, line: Growth[]) {
  for (const _ of hedgerowParts(k, line)) continue
}

/** The same hedge in parts, for a long row that a walk streams. */
export function* hedgerowParts(k: Kit, line: Growth[]) {
  const [head] = line,
    rand = rng(Math.round(head[0] * 71 + head[1] * 39 + 900000)),
    seed = rand(6)
  const stops: { x: number; z: number; h: number; w: number; u: Vec2; s: number }[] = []
  let s = 0
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d],
      steps = Math.max(1, Math.round(d / 1.35))
    const add = (t: number, scale = 1) => {
      const e = t * t * (3 - 2 * t),
        far = t < 0 ? 0 : t > 1 ? 1 : e
      stops.push({
        x: mix(a[0], b[0], t),
        z: mix(a[1], b[1], t),
        h: Math.max(0.3, mix(a[2], b[2], far) - 0.45) * (0.3 + 0.7 * scale),
        w: Math.max(0.2, mix(a[3], b[3], far) / 2 - 0.3) * scale,
        u,
        s: s + d * t,
      })
    }
    // Both ends are rounded, so that an opening does not show a cut face.
    const round = [1.4, 0.95, 0.45]
    if (!i) for (const q of round) add((-Math.sin(q) * a[3] * 0.4) / d, Math.cos(q))
    for (let j = i ? 1 : 0; j <= steps; j++) add(j / steps)
    if (i === line.length - 2)
      for (const q of [...round].reverse()) add(1 + (Math.sin(q) * b[3] * 0.4) / d, Math.cos(q))
    s += d
  })
  const rings = stops.map(({ x, z, h, w, u, s }) => {
    const ground = terrainHeight(x, z),
      top = h * (1 + 0.08 * Math.sin(s * 0.8 + seed) + 0.06 * Math.sin(s * 2.1 + seed * 3))
    return outline.map(([r, v], j): P3 => {
      const out = r * w * (1 + 0.11 * Math.sin(s * 1.1 + j * 1.3 + seed) + 0.08 * Math.sin(s * 2.6 + j * 2.7))
      return [x - u[1] * out, ground + v * top, z + u[0] * out]
    })
  })
  for (const [i, b] of rings.slice(1).entries()) {
    if (i % 16 === 15) yield
    absolute(k, () => {
      const a = rings[i],
        { u, s, x, z } = stops[i],
        ground = terrainHeight(x, z)
      const patch = patches[Math.floor(2 + 1.99 * Math.sin(s * 0.42 + seed) * Math.cos(s * 0.17 + seed * 2))]
      let up = 0 // Metres round the section, for the leaves of the core.
      for (let j = 0; j < outline.length - 1; j++) {
        const [p, q, r, t] = [a[j], b[j], b[j + 1], a[j + 1]]
        const finish = 'foliage:' + cores[(i + j * 2) % 3],
          far = stops[i + 1].s,
          next = up + Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2])
        k.tri(p, q, r, finish, [
          [s, up],
          [far, up],
          [far, next],
        ])
        k.tri(p, r, t, finish, [
          [s, up],
          [far, next],
          [s, next],
        ])
        up = next
        const v: P3 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
          g: P3 = [t[0] - q[0], t[1] - q[1], t[2] - q[2]]
        const n: P3 = [v[1] * g[2] - v[2] * g[1], v[2] * g[0] - v[0] * g[2], v[0] * g[1] - v[1] * g[0]],
          twice = Math.hypot(...n)
        if (twice < 1e-4) continue
        const [nx, ny, nz] = n.map((c) => c / twice)
        const facing = -u[1] * nx + u[0] * nz,
          end = Math.abs(u[0] * nx + u[1] * nz) > 0.45,
          low = (p[1] + r[1]) / 2 - ground < 2.3
        const [size, count] =
          low && (facing > 0.4 || end)
            ? [0.85, 8.6]
            : end
              ? [1.15, 6.6]
              : facing > 0.2
                ? [1.3, 4.2]
                : [1.35, 2.3]
        for (let m = Math.floor((twice / 2) * count + rand()); m > 0; m--) {
          const c = rand(),
            e = rand()
          const at = (o: number) => mix(mix(p[o], q[o], c), mix(t[o], r[o], c), e) - [nx, ny, nz][o] * 0.06
          const reach = size * (0.7 + rand(0.6)),
            out = (0.4 + rand(0.4)) * reach,
            rise = (0.25 + rand(0.6)) * reach,
            lean = (rand() - 0.5) * 1.3 * reach
          spray(
            k,
            [at(0), at(1) - rise * 0.2, at(2)],
            [nx * out + u[0] * lean, ny * out * 0.5 + rise, nz * out + u[1] * lean],
            // Across the stem, level with the face of the hedge.
            [nz * 0.19 * reach, -lean * 0.12 * (end ? 0 : 1), -nx * 0.19 * reach],
            Math.abs(ny) > 0.9 ? [u[0] * 0.19 * reach, 0, u[1] * 0.19 * reach] : undefined,
            rand() < 0.12 ? '#c9b078' : patch[Math.floor(rand(3))]
          )
        }
      }
    })
  }
  absolute(k, () => {
    for (const [ring, back] of [
      [rings[0], true],
      [rings.at(-1)!, false],
    ] as const)
      for (let j = 2; j < ring.length; j++) {
        const [p, q] = back ? [ring[j - 1], ring[j]] : [ring[j], ring[j - 1]]
        k.tri(ring[0], p, q, 'foliage:' + cores[0])
      }
  })
}

/** One leafy card, with its stem along `axis`. */
function spray(k: Kit, [x, y, z]: P3, axis: P3, side: P3, flat: P3 | undefined, tint: string) {
  const across = flat ?? side
  leafCard(
    k,
    (u, v) => [
      x + axis[0] * v + across[0] * u,
      y + axis[1] * v + across[1] * u,
      z + axis[2] * v + across[2] * u,
    ],
    tint
  )
}
