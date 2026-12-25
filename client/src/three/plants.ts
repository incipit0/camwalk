import { Color } from 'three'
import type { Vec2 } from '../geo'
import type { Kit } from './kit'

// Leaves, shrubs and grass shared by every district. Points are in the frame of
// the caller. The corners of a card differ in shade, so use rigid() or absolute()
// round a plant, not terrain().
type P3 = [number, number, number]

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

/** The same card for a painter that measures the whole picture, from 0 to 1 each way. */
export function branchCard(k: Kit, at: (across: number, up: number) => P3, tint: string) {
  leafCard(k, (u, v) => at(0.5025 + 0.3725 * u, 0.05 + 0.93 * v), tint)
}

/** Finishes of a plant. `light` lifts leaves that are paler than the branch picture. */
export type Foliage = { core: string; tints: string[]; light?: number }
// Mean linear colours of the opaque part of the branch and of the foliage surface.
const branch = [0.165, 0.279, 0.071],
  surface = 0.17
const known = new Map<string, Foliage>()

/** Leaves of the given colour. They are darker than it, because sunlit leaves reflect little. */
export function foliage(color: string): Foliage {
  let look = known.get(color)
  if (!look) {
    const base = new Color(color),
      leaves = [0.68, 0.53, 0.8, 0.6].map((bright) => base.toArray().map((c, i) => (c * bright) / branch[i])),
      light = Math.max(1, ...leaves.flat())
    look = {
      core: 'foliage:#' + base.multiplyScalar(0.2 / surface).getHexString(),
      tints: leaves.map((c) => '#' + new Color(...(c.map((v) => v / light) as P3)).getHexString()),
      light,
    }
    known.set(color, look)
  }
  return look
}

/**
 * A rounded shrub on the ground at the given point. Branches lie up its sides
 * over a dark leafy core. It costs `cards` triangles and three for each side of the core.
 */
export function leafyShrub(
  k: Kit,
  [x, y, z]: P3,
  width: number,
  height: number,
  { core, tints, light = 1 }: Foliage,
  {
    seed = 0,
    sides = 6,
    size = 0.27 + 0.11 * height,
    cards = Math.round((10 * width * height) / size ** 2),
  } = {}
) {
  // Leaves stand out from the core by about a third of their length.
  const r = Math.max(0.3 * width, width / 2 - size * 0.32),
    h = Math.max(0.5 * height, height - size * 0.4)
  // The core draws in at its foot, where bare corners would show most.
  const on = (turn: number, out: number, up: number): P3 => [
    x + r * out * Math.cos(turn),
    y + h * up,
    z + r * out * Math.sin(turn),
  ]
  const wide = (1.3 * Math.PI * r) / sides,
    tall = 0.5 * h
  for (let i = 0; i < sides; i++) {
    const a = seed + (i * 2 * Math.PI) / sides,
      b = a + (2 * Math.PI) / sides,
      // Metres round and up the shrub.
      u = i * wide
    const [p, q, s, t] = [on(b, 0.6, -0.05), on(a, 0.6, -0.05), on(a, 0.66, 0.5), on(b, 0.66, 0.5)]
    const uv: Vec2[] = [
      [u, 0],
      [u + wide, 0],
      [u + wide, tall],
      [u, tall],
    ]
    k.tri(p, q, s, core, [uv[0], uv[1], uv[2]], [0.5, 0.5, 1])
    k.tri(p, s, t, core, [uv[0], uv[2], uv[3]], [0.5, 1, 1])
    k.tri(t, s, on(0, 0, 0.8), core, [uv[3], uv[2], [u + wide / 2, tall + r]], [1, 1, 1.15])
  }
  for (let i = 0; i < cards; i++) {
    // Even steps of height cover a dome evenly. The golden angle spreads them round it.
    const v = ((i + 0.5) / cards) * 0.98,
      flat = Math.sqrt(1 - v * v),
      a = seed + i * 2.39996,
      [c, s] = [Math.cos(a), Math.sin(a)],
      lean = (((i * 0.7549) % 1) - 0.5) * 2.4,
      reach = size * (0.75 + ((i * 0.5698) % 1) * 0.5)
    // Up the slope, turned to one side and lifted off the surface.
    const [climb, round, out] = [Math.cos(lean) * 0.82, Math.sin(lean) * 0.82, 0.42 + 0.2 * v]
    const stem: P3 = [
      c * (flat * out - v * climb) - s * round,
      v * out + flat * climb,
      s * (flat * out - v * climb) + c * round,
    ]
    // Level with the surface of the shrub, so that the leaves face outwards.
    const side: P3 = [
      v * stem[2] - s * flat * stem[1],
      s * flat * stem[0] - c * flat * stem[2],
      c * flat * stem[1] - v * stem[0],
    ]
    const half = (0.18 * reach) / Math.hypot(...side)
    const bright = light * (0.82 + 0.25 * v)
    leafCard(
      k,
      (across, along) => [
        x + c * flat * r * 0.82 + stem[0] * reach * (along - 0.3) + side[0] * half * across,
        Math.max(y - 0.04, y + v * h * 0.88 + stem[1] * reach * (along - 0.3) + side[1] * half * across),
        z + s * flat * r * 0.82 + stem[2] * reach * (along - 0.3) + side[2] * half * across,
      ],
      tints[i % tints.length],
      [0.55 * bright, 1.05 * bright]
    )
  }
}

/**
 * A clump of fine arching blades, or of upright stems with flower spikes. Each
 * card is one triangle of the `blades` picture and holds about twenty of them.
 */
export function clump(
  k: Kit,
  [x, y, z]: P3,
  height: number,
  width: number,
  tint: string,
  { seed = 0, cards = 12, spikes = false, light = 1 } = {}
) {
  for (let i = 0; i < cards; i++) {
    const a = seed + i * 2.39996,
      [c, s] = [Math.cos(a), Math.sin(a)],
      // The first cards stand up in the middle and the last lean out over the edge.
      lean = width * (0.04 + (0.3 * i) / cards),
      tall = height * (1 - (0.22 * i) / cards),
      half = width * 0.5,
      shift = spikes ? 0.5 : 0
    const point = (u: number, v: number): P3 => [
      x + c * (0.02 + lean * v) - s * half * u,
      y + tall * v,
      z + s * (0.02 + lean * v) + c * half * u,
    ]
    k.tri(
      point(0, -0.04),
      point(1, 1),
      point(-1, 1),
      'blades:' + tint,
      [
        [0.25 + shift, 0],
        [0.5 + shift, 1],
        [shift, 1],
      ],
      [0.62 * light, light, light]
    )
  }
}
