import type { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, panel, sheet } from './homeFinish'
import type { Hole } from './homeFronts'
import { alongEdge } from './homeRoof'
import { spray } from '../XuGarden'
import { bar, deck, framed, pitch, rect, slope, wall, type Plot } from './millRoadWork'

// Shared brick, windows and roofs of the two Cam Foundry blocks. Both use
// one pale mottled brick, dark metal windows in thin stone linings and grey
// metal cappings.
// John Sutton, 21 September 2018, https://www.geograph.org.uk/photo/5914320
// John Sutton, 21 September 2018, https://www.geograph.org.uk/photo/5914314
export const brick = coat('gault:#b8ad98')
export const metal = '#54575a'
export const zinc = 'metal:#6d7173'
export const capping = 'metal:#8e9294'
export const stone = 'portland:#ece5d8'
const slates = 'slate:#595c5f'
const membrane = 'metal:#777b7d'

export type Gap = { x: number; w: number; low: number; top: number }

/** Flat brick wall with openings which may run through its top. */
export function brickwork(k: Kit, w: number, base: number, top: number, gaps: Gap[], phase = 0) {
  const splash = Math.min(base + 0.6, top)
  const cuts = [base, splash, top, ...gaps.flatMap((g) => [g.low, g.top])]
  const ys = [...new Set(cuts)].filter((y) => y >= base && y <= top).sort((a, b) => a - b)
  const light = (y: number) => 0.84 + 0.16 * Math.min(1, (y - base) / 0.6)
  const sorted = gaps.slice().sort((a, b) => a.x - b.x)
  for (let i = 1; i < ys.length; i++) {
    const [low, high] = [ys[i - 1], ys[i]]
    if (high - low < 1e-3) continue
    let from = 0
    const pier = (to: number) => {
      if (to - from > 1e-3) panel(k, from, to, low, high, 0, brick, phase, light(low), light(high))
    }
    for (const g of sorted) {
      if (g.low >= high - 1e-3 || g.top <= low + 1e-3) continue
      pier(g.x - g.w / 2)
      from = g.x + g.w / 2
    }
    pier(w)
  }
}

export type Pane = Gap & {
  lights?: number[]
  /** Heights of transoms above the sill. */
  bars?: number[] | number[][]
  solid?: { from: number; to: number; tint: string; inset?: string }[]
  seed?: number
  sill?: boolean
  deep?: number
}
/** Dark metal window in a stone lining, with a slim opening light. */
export function pane(k: Kit, p: Pane) {
  const deep = p.deep ?? 0.13
  const o: Hole = { kind: 'window', x: p.x, w: p.w, low: p.low, top: p.top, deep, lights: 1 }
  // The lining hides the edge of the brick, so close the bottom too.
  framed(k, o, {
    paint: metal,
    lights: p.lights,
    bars: p.bars,
    solid: p.solid,
    bar: 0.075,
    lining: stone,
    seed: p.seed ?? Math.round(p.x * 5),
  })
  k.box(p.x, p.low - 0.03, 0.035 - deep / 2, p.w + 0.05, 0.07, deep + 0.07, stone)
}

/** A stretch of wall with its windows, from P to Q as seen from outside left. */
export function storeyWall(
  plot: Plot,
  p: Vec2,
  q: Vec2,
  top: number,
  panes: Pane[],
  dress?: (w: number) => void
) {
  const { k } = plot
  alongEdge(k, p, q, (w) => {
    brickwork(k, w, plot.foot(p, q), top, panes)
    for (const each of panes) pane(k, each)
    dress?.(w)
  })
}

export type Volume = {
  u0: number
  u1: number
  front: number
  rear: number
  eaves: number
  /** Ends of the level middle of the roof and the height of both ridges. */
  peak: [number, number, number]
  /** Height of the sunk middle, when there is one. */
  well?: number
  /** Dormers standing in the front eaves, as [left, right]. */
  breaks?: Vec2[]
}
/** Slates to a ridge at each side of a sunk middle, or to a single ridge. */
export function roof(plot: Plot, r: Volume) {
  const { k } = plot
  const { u0, u1, front, rear, eaves, well, breaks } = r
  const [a, b, high] = r.peak
  const up = pitch(front, eaves, (high - eaves) / (a - front))
  slope(plot, rect(u0, u1, front - 0.03, a), up, slates)
  slope(plot, rect(u0, u1, b, rear + 0.03), pitch(b, high, -(high - eaves) / (rear - b)), slates)
  if (well !== undefined) {
    deck(k, u0, u1, a, b, well, membrane)
    alongEdge(k, [u1, a], [u0, a], (w) => sheet(k, 0, w, well, high, 0, capping))
    alongEdge(k, [u0, b], [u1, b], (w) => sheet(k, 0, w, well, high, 0, capping))
  }
  for (const v of new Set([a, b])) bar(k, [[u0, v], high], [[u1, v], high], 0.24, 0.05, zinc, 0.02)
  // Metal edge in place of a gutter.
  let from = u0
  for (const [l, r] of [...(breaks ?? []), [u1, u1]]) {
    bar(k, [[from, front], eaves], [[l, front], eaves], 0.05, 0.13, zinc, -0.04, 0.02)
    from = r
  }
  bar(k, [[u1, rear], eaves], [[u0, rear], eaves], 0.05, 0.13, zinc, -0.04, 0.02)
  return up
}

/**
 * End wall of a volume. The two brick points stand clear of a metal panel
 * between them, which is set back a little.
 */
export function flank(plot: Plot, r: Volume, right: boolean, from?: number, cap = 0.2) {
  const { k } = plot
  const u = right ? r.u1 : r.u0
  const [a, b, high] = r.peak
  const { front, rear, eaves, well } = r
  const piece = (v0: number, v1: number, y0: number, y1: number, foot?: number) =>
    wall(plot, {
      p: [u, right ? v0 : v1],
      q: [u, right ? v1 : v0],
      tops: right
        ? [
            [0, y0],
            [v1 - v0, y1],
          ]
        : [
            [0, y1],
            [v1 - v0, y0],
          ],
      paint: brick,
      from: foot,
    })
  piece(front, a, eaves, high, from)
  piece(b, rear, high, eaves, from)
  if (well !== undefined) {
    const step = high - 1.9
    piece(a, b, step, step, from)
    const s = right ? -0.16 : 0.16
    const p: Vec2 = [u + s, right ? a : b],
      q: Vec2 = [u + s, right ? b : a]
    alongEdge(k, p, q, (w) => {
      sheet(k, 0, w, step - 0.3, high - 0.12, 0, capping)
      for (let x = 0.6; x < w; x += 0.6) k.box(x, high - 1.1, 0.012, 0.03, 2, 0.024, zinc)
    })
    bar(k, [p, high - 0.12], [q, high - 0.12], 0.4, 0.06, zinc)
    // Brick returns beside the panel.
    for (const [v, turn] of [
      [a, 1],
      [b, -1],
    ] as const) {
      const face: [Vec2, Vec2] = [
        [u, v],
        [u + s, v],
      ]
      const flip = right === turn > 0
      alongEdge(k, flip ? face[1] : face[0], flip ? face[0] : face[1], (w) =>
        panel(k, 0, w, step - 0.3, high, 0, brick)
      )
    }
  }
  const out = right ? 0.04 : -0.04
  for (const [v0, y0, v1, y1] of [
    [front - 0.02, eaves, a, high],
    [b, high, rear + 0.02, eaves],
  ])
    bar(k, [[u + out, v0], y0], [[u + out, v1], y1], 0.16, cap, capping, 0.015)
}

/** Flat-topped metal dormer, with its window flush or set behind the slates. */
export function boxDormer(
  plot: Plot,
  up: [number, number, number],
  { u, w, v, low, top, sill }: { u: number; w: number; v: number; low: number; top: number; sill?: number }
) {
  const { k } = plot
  const back = (top - up[2]) / up[1] + 0.05
  const half = w / 2
  for (const s of [-1, 1]) {
    const x = u + s * half
    const p: Vec2 = [x, s > 0 ? v : back],
      q: Vec2 = [x, s > 0 ? back : v]
    alongEdge(k, p, q, (d) => sheet(k, 0, d, low - 0.1, top, 0, zinc))
    k.box(x - s * 0.055, (low + top) / 2, -v + 0.03, 0.11, top - low, 0.1, zinc)
  }
  k.box(u, top + 0.02, -(v + back) / 2 + 0.03, w + 0.08, 0.05, back - v + 0.14, zinc)
  k.box(u, top - 0.05, -v + 0.03, w, 0.1, 0.1, zinc)
  if (sill !== undefined)
    k.at(u, 0, -v, 0, () => {
      sheet(k, -half, half, low - 0.1, sill + 0.05, 0, zinc)
      framed(
        k,
        { kind: 'window', x: 0, w: w - 0.14, low: sill, top: top - 0.09, deep: 0.05, lights: 1 },
        { paint: metal, bar: 0.07, seed: Math.round(u) }
      )
    })
}

/** Shadow line of a movement joint. */
export const joint = (k: Kit, x: number, low: number, top: number) =>
  sheet(k, x - 0.008, x + 0.008, low, top, 0.004, '#8a7f6e')

const leaves = ['#6f7d4d', '#8a9159', '#566a41', '#a39a62', '#7a8a55']
/** Clump of low leaves and grasses around one root. */
export function clump(k: Kit, random: ReturnType<typeof rng>, x: number, y: number, z: number, size: number) {
  for (let i = 0; i < 3; i++)
    spray(k, random, [x + random(0.3) - 0.15, y, z + random(0.3) - 0.15], size, leaves, 7, i === 2)
}
