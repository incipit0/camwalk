import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { absolute, type Kit } from '../kit'
import { length } from '../streetPlan'
import type { P3 } from './placeParts'
import type { roadSection } from './roadSection'

type Section = ReturnType<typeof roadSection>
type Ends = number | Vec2
const both = (n: Ends): Vec2 => (typeof n === 'number' ? [n, n] : n)

/**
 * A surface along one mapped segment between two offsets to the right of its
 * axis. An offset or a height may change from the start to the end.
 */
export function strip(
  k: Kit,
  { point }: Section,
  from: Ends,
  to: Ends,
  finish: string,
  y: number | [Ends, Ends],
  t = 0,
  u = 1
) {
  const edges = [from, to].map((r, i) => ({ r: both(r), y: both(typeof y === 'number' ? y : y[i]) }))
  if (edges[0].r[0] + edges[0].r[1] > edges[1].r[0] + edges[1].r[1]) edges.reverse()
  const [l, r] = edges
  const p = point(t, l.r[0], l.y[0]),
    q = point(u, r.r[1], r.y[1])
  k.tri(p, point(t, r.r[0], r.y[0]), q, finish)
  k.tri(p, q, point(u, l.r[1], l.y[1]), finish)
}

// Fractions of the half depth and the height, over the top from side to side.
const outline: Vec2[] = [
  [-0.84, -0.05],
  [-1, 0.34],
  [-0.86, 0.74],
  [-0.3, 1],
  [0.34, 0.97],
  [0.88, 0.71],
  [1, 0.32],
  [0.84, -0.05],
]
// Leaves hide the slight bulge of each side, so the core below them is flat there.
const skin = [0, 2, 3, 4, 5, 7]
const foliage = ['#c3d0a4', '#a5ba8a', '#d0d69c', '#93ad7f']
const cores = ['#66833f', '#5f7b3c', '#6d8a45']

// The branch is a slanted oval with empty corners, so one triangle holds the
// whole picture. These corners run across and up a card, then in the picture.
const card: Vec2[] = [
  [-1.2, -0.08],
  [1.92, 0.155],
  [-0.335, 1.56],
]
const picture = card.map(([u, v]): Vec2 => [0.5025 + 0.3725 * u, 0.05 + 0.93 * v])

/**
 * One leafy branch as a flat card. `at` gives the position across the branch,
 * from -1 to 1, and up it, from 0 to 1. `light` shades its root and its tip.
 */
export function leafCard(k: Kit, at: (across: number, up: number) => P3, tint: string, light?: Vec2) {
  const [a, b, c] = card.map(([u, v]) => at(u, v))
  const shade = light && (card.map(([, v]) => light[0] + (light[1] - light[0]) * v) as P3)
  k.tri(a, b, c, 'xuLeaves:' + tint, picture, shade)
}

/** One leafy card. `axis` points along its stem and `across` to one side. */
function leaves(k: Kit, [x, y, z]: P3, axis: P3, across: P3, tint: string) {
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

// Most sprays belong on the top and on the right of the line.
const facets = [1, 2, 3, 4, 4, 5, 5, 6, 6, 6, 6, 7, 7, 7]

/**
 * An unclipped hedge or the edge of a thicket. Leafy sprays stand off an
 * uneven core, with most of them to the right of the line, so run it with the
 * open side there. Lower `rough` for a clipped hedge. `sprays` is per square metre.
 */
export function thicket(
  k: Kit,
  line: Vec2[],
  depth: number,
  height: number,
  { core = cores, tints = foliage, rough = 0.17, sprays = 5, size = 0.95 } = {}
) {
  const rand = rng(Math.round(line[0][0] * 71 + line[0][1] * 39 + 900000))
  const jitter = () => 1 + (rand() - 0.5) * 2 * rough
  const pick = (list: string[]) => list[Math.floor(rand(list.length))]
  const stops: { x: number; z: number; n: Vec2; end: number }[] = []
  const tip = Math.min(0.5, depth * 0.3)
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = length(a, b),
      c = line[i + 2]
    const u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const n: Vec2 = [-u[1], u[0]]
    const steps = Math.max(1, Math.round(d / 1.35))
    // Close both ends of the run with a smaller section just beyond it.
    if (!i) stops.push({ x: a[0] - u[0] * tip, z: a[1] - u[1] * tip, n, end: 0.55 })
    for (let j = i ? 1 : 0; j <= steps; j++) {
      const bend = j === steps && c
      const e = bend ? length(b, c) : 1
      const m: Vec2 = bend ? [(b[1] - c[1]) / e, (c[0] - b[0]) / e] : n
      const fit = 1 / Math.max(0.65, 1 + n[0] * m[0] + n[1] * m[1])
      stops.push({
        x: a[0] + ((b[0] - a[0]) * j) / steps,
        z: a[1] + ((b[1] - a[1]) * j) / steps,
        n: [(n[0] + m[0]) * fit, (n[1] + m[1]) * fit],
        end: 1,
      })
    }
    if (!c) stops.push({ x: b[0] + u[0] * tip, z: b[1] + u[1] * tip, n, end: 0.55 })
  })
  const rings = stops.map(({ x, z, n, end }) => {
    const h = height * (0.35 + 0.65 * end) * jitter(),
      w = (depth / 2) * end
    const ground = terrainHeight(x, z)
    return outline.map(([u, v]): P3 => {
      const r = u * w * jitter()
      return [x + n[0] * r, ground + (v > 0 ? v * h * (0.6 + 0.4 * jitter()) : v), z + n[1] * r]
    })
  })
  absolute(k, () => {
    let run = 0
    rings.slice(1).forEach((b, i) => {
      const a = rings[i],
        d = length([stops[i].x, stops[i].z], [stops[i + 1].x, stops[i + 1].z])
      const tint = outline.slice(1).map(() => 'grass:' + pick(core))
      let up = 0
      for (let i = 1; i < skin.length; i++) {
        const [p, q] = [skin[i - 1], skin[i]]
        const next = up + Math.hypot(a[q][0] - a[p][0], a[q][1] - a[p][1], a[q][2] - a[p][2])
        k.tri(a[p], b[p], b[q], tint[p], [
          [run, up],
          [run + d, up],
          [run + d, next],
        ])
        k.tri(a[p], b[q], a[q], tint[p], [
          [run, up],
          [run + d, next],
          [run, next],
        ])
        up = next
      }
      run += d
      const [nx, nz] = stops[i].n
      for (let j = Math.round(sprays * d * (height + depth)); j > 0; j--) {
        const f = facets[Math.floor(rand(facets.length))],
          t = rand(),
          s = rand()
        const on = (c: number) => {
          const p = a[f - 1][c] + (b[f - 1][c] - a[f - 1][c]) * t
          return p + (a[f][c] + (b[f][c] - a[f][c]) * t - p) * s
        }
        // Root each spray in the core. Lean it out and up, facing the lane.
        const side = Math.max(-1, Math.min(1, (outline[f - 1][0] + outline[f][0]) * 0.75)),
          lean = rand(1.2) - 0.6,
          reach = size * (0.65 + rand(0.6)),
          out = side * (0.42 + rand(0.4)) * reach,
          rise = (0.35 + rand(0.5)) * reach
        leaves(
          k,
          [on(0) - nx * side * 0.03, on(1) - rise * 0.25, on(2) - nz * side * 0.03],
          [nx * out - nz * lean * reach, rise, nz * out + nx * lean * reach],
          [-nz * 0.18 * reach, -lean * 0.16 * reach, nx * 0.18 * reach],
          pick(tints)
        )
      }
    })
    for (const [i, out] of [
      [0, -1],
      [rings.length - 1, 1],
    ] as const) {
      const ring = rings[i],
        [nx, nz] = stops[i].n
      for (let j = 2; j < ring.length; j++)
        k.tri(ring[0], ring[j - 1], ring[j], 'grass:' + core[0], [
          [0, 0],
          [0, 1],
          [1, 1],
        ])
      // The ends of a run are as leafy as its open side.
      const x = nz * out,
        z = -nx * out
      for (let j = Math.round(sprays * depth * height * 0.6); j > 0; j--) {
        const [p, q] = [ring[Math.floor(rand(4))], ring[4 + Math.floor(rand(4))]],
          t = rand(),
          reach = size * (0.65 + rand(0.5)),
          run = (0.35 + rand(0.4)) * reach
        leaves(
          k,
          [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - reach * 0.1, p[2] + (q[2] - p[2]) * t],
          [x * run, (0.4 + rand(0.5)) * reach, z * run],
          [nx * 0.18 * reach, 0, nz * 0.18 * reach],
          pick(tints)
        )
      }
    }
  })
}

/**
 * A young tree or whip below 7 m. The shared trees lift their branches to 5 m,
 * which leaves a small one as a bare pole.
 */
export function sapling(k: Kit, x: number, z: number, height: number, crown: number, tints = foliage) {
  const rand = rng(Math.round(x * 83 + z * 47 + 900000)),
    ground = terrainHeight(x, z)
  absolute(k, () => {
    k.rod(
      x,
      ground - 0.1,
      z,
      x + rand(0.2) - 0.1,
      ground + height * 0.9,
      z,
      0.012 + height * 0.006,
      '#75695a',
      6
    )
    const count = Math.round(12 + height * crown * 2)
    for (let i = 0; i < count; i++) {
      const v = (i + rand()) / count,
        a = i * 2.4 + rand(0.7)
      // Widest a third of the way up the crown.
      const r = (crown / 2) * Math.sin(Math.PI * Math.min(1, 0.2 + v * 0.75)) * (0.5 + rand(0.35)),
        y = ground + height * (0.32 + 0.6 * v)
      const u = Math.sin(a),
        w = Math.cos(a),
        reach = Math.min(0.9, crown * 0.34) * (0.75 + rand(0.5))
      leaves(
        k,
        [x + u * r * 0.6, y - reach * 0.2, z + w * r * 0.6],
        [u * reach * 0.6, reach * (0.4 + rand(0.6)), w * reach * 0.6],
        [w * reach * 0.2, rand(0.16) * reach - 0.08 * reach, -u * reach * 0.2],
        tints[i % tints.length]
      )
    }
  })
}

/** Rough grass: fine bent blades from one root, in map coordinates. */
export function tuft(k: Kit, x: number, z: number, height: number, tint: string) {
  const ground = terrainHeight(x, z) - 0.06,
    turn = x * 5.3 + z * 2.9
  absolute(k, () => {
    for (let i = 0; i < 7; i++) {
      const a = turn + i * 2.4,
        lean = height * (0.2 + 0.13 * ((i * 3) % 4)),
        h = height * (1 - 0.08 * ((i * 7) % 6)),
        root = 0.03 + 0.012 * i
      const u = Math.sin(a),
        v = Math.cos(a)
      k.tri(
        [x + u * root - v * 0.022, ground, z + v * root + u * 0.022],
        [x + u * root + v * 0.022, ground, z + v * root - u * 0.022],
        [x + u * (root + lean), ground + h, z + v * (root + lean)],
        tint
      )
    }
  })
}

/** Offsets to the right of a line, for furniture and planting in painters. */
export function beside(line: Vec2[], s: number, r: number): { x: number; z: number; yaw: number } {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      d = length(a, b)
    if (s > d && i < line.length - 1) {
      s -= d
      continue
    }
    const u = (b[0] - a[0]) / d,
      v = (b[1] - a[1]) / d
    return { x: a[0] + u * s - v * r, z: a[1] + v * s + u * r, yaw: Math.atan2(-v, u) }
  }
  throw new Error('A line needs two points')
}
