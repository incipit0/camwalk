import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  arched,
  bar,
  deck,
  flat,
  gutter,
  hipped,
  offset,
  onSite,
  plan,
  plate,
  rect,
  sash,
  soffit,
  wall,
  white,
  type Opening,
} from './hillsVillas'
import { sheet, walls, type P3 } from './placeParts'

// Homes of Cambridge Place and St Paul's Walk. In each frame +X runs left to
// right along the street front and +Z faces outdoors. Sizes are metres.
export const slate = 'slate:#b4b5b6',
  dark = '#2e3337',
  shade = 'glass:#3a444c',
  lead = 'metal:#7f868c'
const gault = 'paintedStock:#cdb988',
  render = '#e2e0d8'

// Roofs. A section runs from the front eaves over the ridge to the rear, as Z and Y.
type Run = { y: number; z: number; size: number; turn: number }
const runOf = ([Z, Y]: Vec2, [z, y]: Vec2): Run => ({
  y: (y + Y) / 2,
  z: (z + Z) / 2,
  size: Math.hypot(y - Y, z - Z),
  turn: Math.atan2(Y - y, z - Z),
})
/** Slates between two ends, with barge boards at each verge and a gutter at each eaves. */
export function slopes(
  k: Kit,
  [l, r]: Vec2,
  section: Vec2[],
  {
    finish = slate,
    trim = white,
    verge = [0.1, 0.1],
    eaves = [true, true],
    inset = 0.35,
    ridge = '',
  }: {
    finish?: string
    trim?: string
    verge?: Vec2
    eaves?: [boolean, boolean]
    inset?: number
    ridge?: string
  } = {}
) {
  const [a, b] = [l - verge[0], r + verge[1]]
  section.slice(1).forEach(([z, y], i) => {
    const [Z, Y] = section[i]
    const p: P3[] = [
      [a, Y, Z],
      [b, Y, Z],
      [b, y, z],
      [a, y, z],
    ]
    // The courses start at the lower edge.
    sheet(k, Y <= y ? p : [p[2], p[3], p[0], p[1]], finish)
    const run = runOf(section[i], [z, y])
    verge.forEach((v, j) => {
      if (v) k.box(j ? b - v / 2 : a + v / 2, run.y - 0.1, run.z, v + 0.04, 0.16, run.size, trim, run.turn)
    })
  })
  const [first, last] = [section[0], section[section.length - 1]]
  if (eaves[0]) eave(k, a, b, first, inset, trim)
  if (eaves[1]) k.at(0, 0, last[0], Math.PI, () => eave(k, -b, -a, [0, last[1]], inset, trim))
  if (ridge) {
    const [z, y] = section.reduce((p, q) => (q[1] > p[1] ? q : p))
    k.rod(a, y + 0.01, z, b, y + 0.01, z, 0.1, ridge, 5)
  }
}
/** Fascia, soffit and gutter at the foot of a front slope. */
export function eave(k: Kit, l: number, r: number, [z, y]: Vec2, inset: number, trim: string) {
  const x = (l + r) / 2
  k.box(x, y - 0.08, z + 0.01, r - l, 0.17, 0.03, trim)
  k.box(x, y - 0.03, z + 0.07, r - l, 0.09, 0.1, gutter)
  if (inset) soffit(k, l, r, z - inset, z, y - 0.15, trim)
}
/** A party or gable wall that rises through the roof, with its coping and corbels. */
function coped(k: Kit, x: number, section: Vec2[], brick: string, cap = 'stone:#d8cdb4') {
  section.slice(1).forEach((p, i) => {
    const { y, z, size, turn } = runOf(section[i], p)
    k.box(x, y + 0.08, z, 0.32, 0.42, size, brick, turn)
    k.box(x, y + 0.33, z, 0.42, 0.09, size + 0.1, cap, turn)
  })
  for (const [i, s] of [
    [0, 1],
    [section.length - 1, -1],
  ]) {
    const [z, y] = section[i]
    for (const j of [0, 1, 2]) k.box(x, y - 0.16 - j * 0.17, z + s * (0.03 - j * 0.12), 0.32, 0.18, 0.3, brick)
  }
}
/** Roof window at a share of the way up one slope. */
export function rooflight(k: Kit, x: number, from: Vec2, to: Vec2, share: number, w = 0.8, h = 1.1) {
  const { turn } = runOf(from, to),
    y = from[1] + (to[1] - from[1]) * share,
    z = from[0] + (to[0] - from[0]) * share
  k.box(x, y + 0.03, z, w + 0.12, 0.1, h + 0.12, '#45494c', turn)
  k.box(x, y + 0.07, z, w - 0.04, 0.05, h - 0.04, 'glass:#6d7f8b', turn)
}
/** A gabled window that stands out of a slope. `at` gives Z on that slope for a height. */
export function dormer(
  k: Kit,
  {
    x,
    w,
    z,
    from,
    eaves,
    peak,
    at,
  }: { x: number; w: number; z: number; from: number; eaves: number; peak: number; at: (y: number) => number },
  {
    face,
    roof = slate,
    trim = white,
    over = 0.12,
  }: { face: string; roof?: string; trim?: string; over?: number },
  openings: Opening[]
) {
  k.at(0, 0, z, 0, () =>
    wall(
      k,
      [
        [x - w / 2, from],
        [x + w / 2, from],
        [x + w / 2, eaves],
        [x, peak],
        [x - w / 2, eaves],
      ],
      face,
      openings
    )
  )
  const nose = z + over,
    pitch = (peak - eaves) / (w / 2),
    low = eaves - pitch * over,
    e = w / 2 + over
  for (const s of [-1, 1]) {
    const X = x + (s * w) / 2
    const cheek: P3[] = [
      [X, from, z],
      [X, from, Math.min(z, at(from))],
      [X, eaves, at(eaves)],
      [X, eaves, z],
    ]
    const slope: P3[] = [
      [x + s * e, low, nose],
      [x + s * e, low, at(low)],
      [x, peak, at(peak)],
      [x, peak, nose],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), face)
    sheet(k, s > 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], roof)
    k.box(
      x + (s * e) / 2,
      (low + peak) / 2 - 0.09,
      nose - 0.02,
      Math.hypot(e, peak - low),
      0.17,
      0.05,
      trim,
      0,
      0,
      -s * Math.atan2(peak - low, e)
    )
  }
}

// Walls.
/** Outline of an end wall under a ridge in its middle. */
export const gable = (w: number, base: number, eaves: number, ridge: number): Vec2[] => [
  [0, base],
  [w, base],
  [w, eaves],
  [w / 2, ridge],
  [0, eaves],
]
/** An opening closed by a leaf: a door, a shutter or a blind recess in the same brick. */
export const leaf = (ring: Vec2[], paint: string, more: Partial<Opening> = {}): Opening => ({
  ring,
  glass: paint,
  rim: 0.05,
  deep: 0.1,
  ...more,
})
/** Down pipe without a hopper. */
export function spout(k: Kit, x: number, base: number, top: number, z = 0.06) {
  k.box(x, (base + top) / 2, z, 0.08, top - base, 0.08, gutter)
}
/** Dark street lantern on an arm from the wall. */
export function wallLamp(k: Kit, x: number, y: number) {
  k.box(x, y, 0.5, 0.05, 0.05, 1, gutter)
  k.box(x, y + 0.02, 1.15, 0.2, 0.09, 0.5, 'metal:#8d9292')
  k.box(x, y - 0.035, 1.17, 0.15, 0.02, 0.38, '#e8e4d2')
}
/** Two raised panels on a leaf of this width, and a handle. */
function panels(k: Kit, x: number, base: number, w: number, z: number, tint: string) {
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.2, 0.6],
      [0.95, 0.85],
    ])
      flat(k, x + s * w * 0.23 - w * 0.17, x + s * w * 0.23 + w * 0.17, base + y, base + y + h, z, tint)
  k.box(x + w * 0.38, base + 1.02, z + 0.03, 0.04, 0.14, 0.05, 'metal:#c2bba8')
}

/** Lighter and darker bricks over a wall of one tint, clear of its openings. */
export function mixed(
  k: Kit,
  [l, r, b, t]: [number, number, number, number],
  openings: Opening[],
  tints: string[],
  share = 2.6
) {
  const next = rng(Math.round(l * 7 + r * 31 + t * 13))
  const count = Math.round((r - l) * (t - b) * share)
  for (let i = 0; i < count; i++) {
    const w = 0.225 * (1 + Math.floor(next(2))),
      x = l + 0.05 + next(r - l - w - 0.1),
      y = b + 0.075 * Math.floor(next((t - b) / 0.075 - 1)),
      tint = tints[Math.floor(next(tints.length))]
    const taken = openings.some(({ ring }) => {
      const xs = ring.map(([u]) => u),
        ys = ring.map(([, v]) => v)
      return (
        x < Math.max(...xs) + 0.02 &&
        x + w > Math.min(...xs) - 0.02 &&
        y < Math.max(...ys) + 0.02 &&
        y + 0.07 > Math.min(...ys) - 0.1
      )
    })
    if (!taken) flat(k, x, x + w, y, y + 0.066, 0.006, 'paintedStock:' + tint)
  }
}
export const yellows = ['#e0cf9f', '#a8946a', '#bfa56c', '#d3c6a0', '#b9a981']
const multi = ['#cfc7b8', '#9b8c77', '#a89c8d', '#c6b9a3', '#8f8270']

// Nos 23 to 25 Hills Road and Dazeley House, one building on two outlines.
const pale = 'paintedStock:#b7ad9c',
  zinc = 'metal:#a9b1b8',
  black = 'matte:#26292c'
const tall = (x: number, y: number): Opening => ({
  ring: rect(x, y, 0.85, 2),
  deep: 0.2,
  rim: 0.06,
  frame: dark,
  glass: shade,
  rows: [0.25],
  bar: 0.07,
})
const blind = (x: number, y: number): Opening =>
  leaf(rect(x, y, 0.95, 2), pale, { deep: 0.05, rim: 0.01, frame: pale })

/** Shift each side of a convex plan by its own distance. */
function inset(ring: Vec2[], by: number[]): Vec2[] {
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return { p: [a[0] + u[1] * by[i], a[1] - u[0] * by[i]] as Vec2, u }
  })
  return lines.map(({ p: q, u: v }, i) => {
    const { p, u } = lines[(i + lines.length - 1) % lines.length]
    const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0])
    return [p[0] + u[0] * t, p[1] + u[1] * t]
  })
}
const parapet = 10.4
/** Zinc floor behind the parapet. A side of zero is the join between the two parts. */
function attic(k: Kit, ring: Vec2[], by: number[]) {
  const foot = inset(ring, by),
    head = inset(
      ring,
      by.map((d) => d && d + 0.62)
    )
  foot.forEach((a, i) => {
    if (!by[i]) return
    const j = (i + 1) % foot.length,
      b = foot[j],
      [c, d] = [head[j], head[i]]
    sheet(
      k,
      [
        [a[0], 10.2, a[1]],
        [b[0], 10.2, b[1]],
        [c[0], 12.7, c[1]],
        [d[0], 12.7, d[1]],
      ],
      zinc
    )
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6)
    for (let s = 0; s <= n; s++) {
      const t = s / n,
        at = (p: Vec2, q: Vec2) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      const [x, z] = at(a, b),
        [X, Z] = at(d, c)
      k.rod(x, 10.2, z, X, 12.7, Z, 0.022, 'metal:#8e979e', 3)
    }
  })
  deck(k, head, 12.7, 'matte:#80878c')
  deck(k, ring, 10.2, 'matte:#8b8c89')
}
export function dazeley(k: Kit, site: Feature) {
  const corner = site.id === 'w134805843',
    // Both outlines carry one floor level.
    lift = 7.21 - foundationLevel(site)
  k.at(0, lift, 0, 0, () => {
    walls(k, site, parapet, ({ w }, base, i) =>
      k.at(-w / 2, 0, 0, 0, () => {
        if (i === (corner ? 1 : 3)) return
        const upper = (at: number[], blanks: number[] = []) =>
          [4.75, 7.75].flatMap((y) => [...at.map((x) => tall(x, y)), ...blanks.map((x) => blind(x, y))])
        const shop = corner && i !== 2,
          low = shop ? 3.9 : base
        const openings = corner
          ? [upper([5.3], [2.6]), [], [], upper([1.2, 3.2, 5, 8.2, 10.1])][i]
          : [
              [
                ...upper([3.4, 6.2, 11.8, 14.6], [0.9, 9]),
                leaf(rect(4.6, base, 1.9, 2.55 - base), shade, { frame: dark, cols: [0.38], deep: 0.35 }),
                leaf(rect(8.6, 0.15, 3, 2.3), black, { frame: dark }),
                { ...tall(12.6, 0.8), ring: rect(12.6, 0.8, 0.85, 1.9) },
                { ...tall(14.8, 0.8), ring: rect(14.8, 0.8, 0.85, 1.9) },
              ],
              [
                ...upper([2.6]),
                { ...tall(2.6, 0.9), ring: rect(2.6, 0.9, 0.85, 1.9) },
                ...[0.1, 4, 7.1].map(
                  (y): Opening => ({ ...tall(8, y), ring: rect(8, y, 1.8, 2.3), cols: [0.5], rows: [] })
                ),
              ],
              upper([3.2, 11.6], [7.4]).filter((o) => o.ring[0][1] > 7),
            ][i]
        wall(k, [0, w, low, parapet], pale, openings)
        if (i !== 2) mixed(k, [0, w, Math.max(low, 0.1), parapet], openings, multi, 4)
        k.box(w / 2, parapet + 0.05, -0.14, w + 0.08, 0.13, 0.4, 'metal:#3b4045')
        if (shop) shopfront(k, w, base, i === 3)
        if (corner) return
        if (i === 0) {
          spout(k, 0.12, 0, parapet - 0.7)
          k.box(0.12, parapet - 0.6, 0.12, 0.34, 0.24, 0.2, gutter)
          k.box(4.6, 2.72, 0.55, 2.3, 0.08, 1.1, 'metal:#70777d')
          for (let y = 0.32; y < 2.35; y += 0.17) k.box(8.6, y, -0.05, 2.86, 0.05, 0.06, 'metal:#5b6167')
          wallLamp(k, 13.7, 4.4)
          k.sign(1.5, 2.6, 0.03, 1.15, 0.24, 'Cambridge Place', '#efeee8', '#24272a', 0, {
            border: true,
            height: 0.5,
            font: 'Arial,sans-serif',
          })
        }
        if (i === 1)
          for (const y of [3.95, 7.05]) {
            k.box(8, y, 0.6, 2.6, 0.16, 1.2, '#8d9399')
            for (const s of [-1, 1]) k.box(8 + s * 1.27, y + 0.62, 0.6, 0.04, 1.1, 1.16, 'metal:#565d63')
            for (let x = -1.1; x < 1.2; x += 0.2) bar(k, 8 + x, y + 0.08, y + 1.12, 1.17, 'metal:#565d63')
            k.box(8, y + 1.15, 1.17, 2.6, 0.05, 0.05, 'metal:#565d63')
          }
      })
    )
    if (corner) splay(k, site)
    attic(k, site.points, corner ? [1.2, 0, 1.2, 3.4] : [1.2, 1.2, 1.2, 0])
    const [a, b] = site.points
    onSite(k, a, b, () => {
      // Box dormers in the zinc, and the low plant towards Hills Road.
      if (corner) k.box(7.2, 10.55, -8.4, 1, 0.7, 3, 'metal:#4d545a')
      else
        for (const x of [1.3, 6.4, 11.9]) {
          k.box(x, 11.35, -2.05, 1.7, 2.2, 1.6, zinc)
          k.box(x, 12.5, -1.95, 1.86, 0.1, 1.9, 'metal:#7e878e')
          k.at(x, 0, -1.245, 0, () => {
            flat(k, -0.7, 0.7, 10.35, 12.35, 0.01, shade)
            for (const u of [-0.7, 0, 0.7]) k.box(u, 11.35, 0.02, 0.06, 2, 0.04, dark)
          })
        }
    })
  })
}
const splayAt = { hills: 10.35, lane: 1.15 }
/** Dark shopfront under the brick, with boxed stock on shelves behind clear glass. */
function shopfront(k: Kit, w: number, base: number, hills: boolean) {
  const [l, r] = hills ? [0.25, splayAt.hills] : [splayAt.lane, w - 0.25],
    piers = hills ? [l, 3, 3.35, 5.9, 6.25, 8.3, r] : [l, 2.9, 4.7, 4.95, r]
  k.box(w / 2, 3.5, -0.06, w + 0.1, 0.82, 0.24, black)
  for (let x = 1.3; x < w; x += 1.9) {
    k.box(x, 3.5, 0.066, 0.03, 0.7, 0.02, '#3b4045')
    k.box(x + 0.95, 3.38, 0.075, 0.26, 0.18, 0.05, 'metal:#747b80')
  }
  soffit(k, 0, w, -1.7, 0, 3.1, '#3c4043')
  k.box((l + r) / 2, 0.14 + base / 2, -0.12, r - l, 0.28 - base, 0.18, '#3a3d40')
  flat(k, l, r, 0.28, 3.05, -0.14, 'plateGlass:#a1b7be')
  for (const x of piers) k.box(x, 1.6, -0.1, 0.08, 3, 0.12, '#2a2e31')
  k.box((l + r) / 2, 2.55, -0.1, r - l, 0.06, 0.1, '#2a2e31')
  for (const x of hills ? [0.12, 3.17, 6.07] : [w - 0.12])
    k.box(x, 1.5 + base / 2, -0.08, 0.26, 3.1 - base, 0.2, black)
  // The shop itself.
  flat(k, 0, w, base, 3.1, -1.65, '#4a4541')
  k.at(hills ? 0.03 : w - 0.03, 0, hills ? 0 : -1.65, hills ? Math.PI / 2 : -Math.PI / 2, () =>
    flat(k, 0, 1.65, base, 3.1, 0, '#4a4541')
  )
  const next = rng(hills ? 5 : 9)
  k.box((l + r) / 2, 0.02, -0.9, r - l, 0.04, 1.5, '#6d675f')
  for (const y of [0.75, 1.35, 1.95]) k.box((l + r) / 2, y, -1.45, r - l, 0.04, 0.36, '#7b6a55')
  for (let x = l + 0.5; x < r - 0.3; x += 0.55 + next(0.35))
    for (const y of [0.05, 0.77, 1.37]) {
      const h = 0.26 + next(0.26)
      if (next() > 0.25)
        k.box(
          x,
          y + h / 2,
          -1.4,
          0.24 + next(0.2),
          h,
          0.26,
          ['#25282b', '#5a4030', '#b9b3a8', '#33302e'][Math.floor(next(4))]
        )
    }
}
/** The door across the corner, under the overhanging brick. */
function splay(k: Kit, site: Feature) {
  const [a, b, , d] = site.points
  const along = (p: Vec2, q: Vec2, s: number): Vec2 => {
    const n = Math.hypot(q[0] - p[0], q[1] - p[1])
    return [p[0] + ((q[0] - p[0]) * s) / n, p[1] + ((q[1] - p[1]) * s) / n]
  }
  const from = along(d, a, splayAt.hills),
    to = along(a, b, splayAt.lane),
    w = Math.hypot(to[0] - from[0], to[1] - from[1])
  deck(k, [from, a, to], 3.1, '#3c4043', true)
  onSite(k, from, to, () => {
    flat(k, 0, w, 0.06, 3.1, -0.12, shade)
    for (const x of [0.04, 0.3, w - 0.3, w - 0.04]) k.box(x, 1.55, -0.08, 0.07, 3.1, 0.1, '#7f868c')
    for (const y of [0.08, 2.3]) k.box(w / 2, y, -0.08, w, 0.09, 0.1, '#7f868c')
    k.box(w - 0.42, 1.15, -0.03, 0.04, 0.5, 0.05, 'metal:#c9ccce')
  })
}

// Nos 2 to 16 St Paul's Walk: a range along the walk with a wing towards
// Cambridge Place. The frame is the court side of the range.
const range = { w: 43.5, d: 9.7, wing: 33.7, out: 14.8, eaves: 6.2, ridge: 8.4 }
const six = (x: number, y: number, w = 1, h = 1.5) => sash(x, y, w, h, { panes: [3, 4], rim: 0.05 })
const two = (x: number, y: number, w = 1, h = 1.5) => sash(x, y, w, h, { panes: [2, 2], rim: 0.05 })
const heads = (k: Kit, openings: Opening[]) => {
  for (const { ring } of openings)
    flat(k, ring[0][0] - 0.1, ring[1][0] + 0.1, ring[2][1], ring[2][1] + 0.24, 0.008, 'paintedStock:#e6d6ab')
}
/** Six-panel front door in a white frame, with a round fanlight or a small canopy. */
function frontDoor(k: Kit, x: number, y: number, paint: string, fan = false) {
  k.box(x, y + 1.05, 0.02, 1.12, 2.1, 0.06, white)
  flat(k, x - 0.44, x + 0.44, y + 0.03, y + 2.02, 0.055, paint)
  panels(k, x, y, 0.88, 0.062, paint)
  if (!fan) return
  plate(k, arched(x, y + 2.1, 1.12, 0.56, 0.56, 8), [], 0.03, white)
  plate(k, arched(x, y + 2.14, 0.9, 0.44, 0.44, 8), [], 0.038, 'glass:#6b7780')
  for (const s of [-0.18, 0.18]) k.box(x + s, y + 2.3, 0.045, 0.025, 0.32, 0.02, white)
}
export function stPaulsWalk(k: Kit, site: Feature) {
  const { w, d, wing, out, eaves, ridge } = range,
    base = -0.35,
    m = (ridge - eaves) / (d / 2),
    foot = eaves - 0.35 * m
  const section: Vec2[] = [
    [0.35, foot],
    [-d / 2, ridge],
    [-d - 0.35, foot],
  ]
  const [a, b] = site.points
  const plinth = (l: number, r: number) =>
    k.box((l + r) / 2, 0.22 + base / 2, 0.02, r - l, 0.44 - base, 0.06, render)
  /** One side with its windows, plinth and deep doorways two storeys high. */
  const side = (l: number, r: number, windows: Opening[], porches: number[] = [], doors: string[] = []) => {
    wall(k, [l, r, base, eaves], gault, [
      ...windows,
      ...porches.map((x) =>
        leaf(rect(x, base, 1.7, 5.7 - base), gault, { deep: 1.3, rim: 0.01, frame: gault })
      ),
    ])
    heads(k, windows)
    const niches = porches.map((x) => leaf(rect(x, base, 1.7, 5.7 - base), gault))
    mixed(k, [l, r, 0.5, eaves - 0.1], [...windows, ...niches], yellows, 0.9)
    let from = l
    for (const x of [...porches, r + 0.85]) {
      if (x - 0.85 > from) plinth(from, x - 0.85)
      from = x + 0.85
    }
    porches.forEach((x, i) =>
      k.at(0, 0, -1.28, 0, () => {
        frontDoor(k, x, 0.05, doors[i % doors.length], true)
        k.box(x, 4.75, 0.03, 0.8, 1.1, 0.05, white)
        k.box(x, 4.75, 0.05, 0.68, 0.98, 0.03, shade)
        k.box(x, 0, 0.62, 1.7, 0.1, 1.2, 'flags:#d8d1c2')
      })
    )
  }
  onSite(k, a, b, () => {
    const floors = (xs: number[], paint = six) => [1, 3.95].flatMap((y) => xs.map((x) => paint(x, y)))
    side(8.5, wing, floors([12, 15.3, 20.4, 23.7, 28.8, 32]), [9.4, 17.8, 26.2], [white])
    for (const x of [10.5, 18.9, 27.3]) spout(k, x, 0, foot - 0.1)
    k.at(wing, 0, 0, -Math.PI / 2, () => {
      side(0, out, floors([3.4, 6.2, 11, 13.4]), [1.5, 8.6], [white, '#2f4a5e'])
      spout(k, 7.35, 0, foot - 0.1)
    })
    // The end towards Nos 14 to 16.
    k.at(wing, 0, out, 0, () => {
      const span = w - wing,
        windows = [two(span / 2, 1), two(span / 2, 3.95)]
      wall(k, gable(span, base, eaves, ridge), gault, windows)
      heads(k, windows)
    })
    // Towards the walk and the wood: front doors over the lightwells.
    const doors = ['#26364f', '#2e4a39', '#5b2328', '#30343a', '#2f4a5e', '#6d6a61']
    const outside = (length: number, count: number) => {
      const unit = length / count,
        at = Array.from({ length: count }, (_, i) => i * unit)
      const windows = at.flatMap((s) => [
        two(s + unit * 0.55, 1.3, 1, 1.4),
        two(s + unit * 0.83, 1.3, 1, 1.4),
        ...[0.2, 0.55, 0.83].map((t) => two(s + unit * t, 4.05, 1, 1.4)),
      ])
      wall(k, [0, length, base, eaves], gault, windows)
      heads(k, windows)
      plinth(0, length)
      at.forEach((s, i) => {
        const x = s + unit * 0.2
        frontDoor(k, x, 0.55, doors[(i + count) % doors.length])
        k.box(x, 2.78, 0.22, 1.4, 0.08, 0.44, lead)
        for (const j of [0, 1, 2])
          k.box(x, 0.1 + j * 0.18 - 0.15, 0.4 - j * 0.12, 1.25, 0.5, 0.75 - j * 0.24, 'stone:#cdc5b4')
      })
      for (let i = 1; i < count; i++) spout(k, i * unit, 0, foot - 0.1)
    }
    k.at(w, 0, out, Math.PI / 2, () => outside(d + out, 3))
    k.at(w, 0, -d, Math.PI, () => {
      k.at(0, 0, 0, 0, () => outside(w, 6))
    })
    // Corner pavilion.
    const [front, wide] = [1.2, 8.5]
    k.at(0, 0, front, 0, () => {
      const windows = floors([2.1, 6.4])
      wall(k, [0, wide, base, eaves], gault, windows)
      heads(k, windows)
      mixed(k, [0.4, wide - 0.4, 0.5, eaves - 0.1], windows, yellows, 0.9)
      plinth(0, wide)
      for (const [x, s] of [
        [0, 1],
        [wide, -1],
      ])
        for (let i = 0; i < 18; i++) {
          const size = i % 2 ? 0.36 : 0.24
          k.box(x + (s * size) / 2, 0.6 + i * 0.31, 0, size, 0.29, 0.05, 'paintedStock:#e8d9b0')
        }
    })
    k.at(wide, 0, front, Math.PI / 2, () => wall(k, [0, front, base, eaves], gault))
    k.at(0, 0, -d, -Math.PI / 2, () => {
      const windows = floors([2.6, 7.6], two)
      wall(k, [0, d + front, base, eaves], gault, windows)
      heads(k, windows)
      mixed(k, [0, d + front, 0.5, eaves - 0.1], windows, yellows, 0.9)
      plinth(0, d + front)
    })
    hipped(k, plan([0, wide], [-d, front]), {
      eaves,
      top: 8.5,
      run: 4.22,
      over: 0.35,
      finish: slate,
      trim: white,
      lead: slate,
    })
    roundDormer(k, wide / 2, (y) => front - (y - eaves) / (2.3 / 4.22))
    // The range runs on under the pavilion roof. The two ridges meet over the corner.
    const e = 0.35,
      inner = wing - e,
      ridgeX = wing + (w - wing) / 2,
      end = out + 0.12
    const faces: P3[][] = [
      [
        [4.4, foot, e],
        [inner, foot, e],
        [ridgeX, ridge, -d / 2],
        [4.4, ridge, -d / 2],
      ],
      [
        [w + e, foot, -d - e],
        [8.6, foot, -d - e],
        [4.4, ridge, -d / 2],
        [ridgeX, ridge, -d / 2],
      ],
      [
        [inner, foot, e],
        [inner, foot, end],
        [ridgeX, ridge, end],
        [ridgeX, ridge, -d / 2],
      ],
      [
        [w + e, foot, end],
        [w + e, foot, -d - e],
        [ridgeX, ridge, -d / 2],
        [ridgeX, ridge, end],
      ],
    ]
    for (const face of faces) sheet(k, face, slate)
    eave(k, wide + 0.3, inner, [e, foot], e, white)
    k.at(0, 0, -d - e, Math.PI, () => eave(k, -w - e, -wide, [0, foot], e, white))
    k.at(inner, 0, 0, -Math.PI / 2, () => eave(k, e, end, [0, foot], e, white))
    k.at(w + e, 0, 0, Math.PI / 2, () => eave(k, -end, d + e, [0, foot], e, white))
    for (const x of [10.45, 18.85, 27.25]) coped(k, x, section, gault)
    for (const x of [14, 22.4, 30.6]) rooflight(k, x, section[0], section[1], 0.55, 0.6, 0.9)
    k.at(ridgeX - d / 2, 0, 0, -Math.PI / 2, () => {
      for (const z of [7.35, out - 0.05])
        coped(
          k,
          z,
          [
            [0.35, foot],
            [-(w - wing) / 2, ridge],
            [-(w - wing) - 0.35, foot],
          ],
          gault
        )
    })
  })
}
/** Lead dormer with a curved top, on the front slope of the pavilion. */
function roundDormer(k: Kit, x: number, at: (y: number) => number) {
  const w = 1.3,
    from = 6.75,
    z = at(from),
    ring = arched(x, from, w, 1.12, 0.3, 6)
  k.at(0, 0, z, 0, () => {
    wall(k, ring, white, [
      sash(x, from + 0.12, 0.95, 0.62, { panes: [2, 1], deep: 0.05, rim: 0.05, sill: undefined }),
    ])
  })
  const over = offset(ring, 0.06)
  for (let i = 1; i < ring.length; i++) {
    const [p, q] = [over[i], over[(i + 1) % ring.length]]
    sheet(
      k,
      [
        [p[0], p[1], z + 0.08],
        [p[0], p[1], Math.min(z, at(p[1]))],
        [q[0], q[1], Math.min(z, at(q[1]))],
        [q[0], q[1], z + 0.08],
      ],
      lead
    )
  }
}

// Nos 14 to 16 Cambridge Place, by the same builder. The survey has the front
// 1.3 m behind the mapped edge, so the wall stands a little way back from it.
export function smallTerrace(k: Kit, site: Feature) {
  const [a, b, c] = site.points,
    w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    d = Math.hypot(c[0] - b[0], c[1] - b[1]),
    long = w > 12,
    front = -0.5,
    base = -0.35,
    eaves = 5,
    ridge = 8.62,
    mid = (front - d) / 2,
    foot = eaves - 0.3 * ((ridge - eaves) / (front - mid))
  const section: Vec2[] = [
    [front + 0.3, foot],
    [mid, ridge],
    [-d - 0.3, foot],
  ]
  onSite(k, a, b, () => {
    const doors = long ? [4.9, 9.4] : [4.8],
      bays = long ? [1.5, 7.15, 12.8] : [1.6, 8]
    const side = (street: boolean) => {
      const xs = street ? bays : bays.map((x) => w - x)
      const windows = [
        ...xs.map((x) => six(x, 0.95, 1.1, 1.55)),
        ...[...bays, ...doors].map((x) => six(street ? x : w - x, 3.3, x === 8 ? 1.1 : 1, 1.45)),
      ]
      wall(k, [0, w, base, eaves], gault, windows)
      heads(k, windows)
      if (street)
        mixed(
          k,
          [0, w, 0.5, eaves - 0.1],
          [...windows, ...doors.map((x) => leaf(rect(x, 0, 1.2, 2.4), ''))],
          yellows,
          2
        )
      const gaps = street ? doors : []
      let from = 0
      for (const x of [...gaps, w + 0.62]) {
        k.box((from + x - 0.62) / 2, 0.24 + base / 2, 0.04, x - 0.62 - from, 0.48 - base, 0.1, render)
        from = x + 0.62
      }
      doors.forEach((x, i) => {
        frontDoor(k, street ? x : w - x, 0.06, long ? ['#25324c', '#2c4636'][i] : '#2c4636')
        if (street) {
          k.box(x, 2.32, 0.18, 1.35, 0.09, 0.36, white)
          k.box(x + 0.8, 1.45, 0.02, 0.28, 0.2, 0.03, 'metal:#c4a65e')
        }
      })
    }
    k.at(0, 0, front, 0, () => side(true))
    k.at(w, 0, -d, Math.PI, () => side(false))
    for (const [x, yaw, z] of [
      [w, Math.PI / 2, front],
      [0, -Math.PI / 2, -d],
    ])
      k.at(x, 0, z, yaw, () => {
        const span = d + front,
          windows = [two(span / 2, 3.6, 0.9, 1.3)]
        wall(k, gable(span, base, eaves, ridge), gault, windows)
        mixed(k, [0, span, 0.1, eaves], windows, yellows, 1.2)
      })
    slopes(k, [0.1, w - 0.1], section, { verge: [0, 0], inset: 0.3 })
    for (const x of [0.14, w - 0.14]) coped(k, x, section, gault)
    for (const x of long ? [3.2, 7.1, 11] : [2.6, 6.8]) {
      rooflight(k, x, section[0], section[1], 0.45, 0.6, 0.9)
      rooflight(k, x + 0.7, section[2], section[1], 0.45, 0.6, 0.9)
    }
    for (const x of [0.5, w - 0.5]) k.at(0, 0, front, 0, () => spout(k, x, 0, foot - 0.1))
    if (!long) return
    // Low link to the next pair.
    k.at(w + 0.45, 0, 0, 0, () => {
      k.box(0, 1.4, front - 0.35, 1.1, 3.1, 0.2, gault)
      k.box(0, 1.4, -d + 0.4, 1.1, 3.1, 0.2, gault)
      k.box(0, 2.98, (front - d) / 2, 1.1, 0.1, d + front, lead)
    })
  })
}

// Nos 43 to 48 Cambridge Place: a glazed workshop, then five mews houses.
export function mewsRow(k: Kit, site: Feature) {
  const [p, q, a, b] = site.points,
    w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    d = Math.hypot(p[0] - b[0], p[1] - b[1]),
    base = -0.3,
    eaves = 5.3,
    ridge = 6.95,
    m = (ridge - eaves) / (d / 2),
    foot = eaves - 0.3 * m
  const section: Vec2[] = [
    [0.3, foot],
    [-d / 2, ridge],
    [-d - 0.3, foot],
  ]
  const at = (y: number) => -(y - eaves) / m
  const shop = 11,
    unit = (w - shop) / 5,
    brown = 'stock:#ddc9a4',
    yellow = 'stock:#fbedc8'
  void q
  onSite(k, a, b, () => {
    // Workshop, three tall bays of dark timber.
    const bays = [2, 5.5, 9],
      bay = (x: number): Opening => ({
        ring: rect(x, 0.55, 2.6, 4.15),
        cols: [0.34, 0.67],
        rows: [0.44, 0.58],
        frame: dark,
        glass: shade,
        rim: 0.09,
        bar: 0.07,
        deep: 0.16,
        sill: 'brick:#b98f78',
      })
    wall(k, [0, shop, base, eaves], brown, bays.map(bay))
    for (const x of bays) flat(k, x - 1.2, x + 1.2, 2.4, 2.94, -0.13, '#3a3c3d')
    eave(k, 0, shop, section[0], 0.3, 'matte:#3a3633')
    spout(k, shop - 0.1, 0, foot)
    // Mews houses. The render and the brick meet at a plain white band.
    const paints = ['#23262a', '#2b4c78', '#77797a', '#8a2f2b', '#2f5a41']
    const garages = ['#e4e2da', '#23262a', '#e4e2da', '#77797a', '#e4e2da']
    const low: Opening[] = [],
      high: Opening[] = []
    for (let i = 0; i < 5; i++) {
      const x = shop + i * unit
      low.push(
        leaf(rect(x + 1.75, base, 2.35, 2.15 - base), garages[i], { deep: 0.2 }),
        leaf(rect(x + 4.3, base, 0.98, 2.2 - base), paints[i], { deep: 0.16 })
      )
      high.push(two(x + 4.6, 3.35, 0.7, 1.05))
    }
    wall(k, [shop, w, base, 2.65], render, low)
    wall(k, [shop, w, 2.65, eaves], yellow, high)
    k.box((shop + w) / 2, 2.67, 0.03, w - shop, 0.12, 0.1, white)
    for (let i = 0; i < 5; i++) {
      const x = shop + i * unit,
        c = x + 2.15
      // Rustication, the ribs of the garage door, and the panels of the front door.
      for (let y = 0.45; y < 2.5; y += 0.42)
        for (const [l, r] of [
          [0.06, 0.55],
          [2.96, 3.78],
          [4.82, unit - 0.06],
        ])
          flat(k, x + l, x + r, y, y + 0.035, 0.006, '#a7a49b')
      for (let y = 0.4; y < 2; y += 0.42)
        flat(k, x + 0.65, x + 2.85, y, y + 0.03, -0.19, i % 2 ? '#43484c' : '#bcb9af')
      panels(k, x + 4.3, 0.02, 0.88, -0.15, paints[i])
      k.box(x + 3.35, 1.75, 0.08, 0.13, 0.24, 0.14, 'metal:#3b3f41')
      dormer(k, { x: c, w: 1.75, z: 0.05, from: 3.1, eaves: 5.45, peak: 6.45, at }, { face: '#e6e4dc' }, [
        sash(c, 3.5, 1, 1.45, { panes: [2, 2], deep: 0.04, rim: 0.05 }),
      ])
      eave(k, x, c - 0.98, section[0], 0.3, white)
      eave(k, c + 0.98, x + unit, section[0], 0.3, white)
      spout(k, x + unit - 0.1, 0, foot)
    }
    wallLamp(k, shop + 0.25, 4.4)
    k.at(w, 0, -d, Math.PI, () => {
      const windows: Opening[] = [],
        doors: number[] = []
      for (let i = 0; i < 5; i++) {
        const x = i * unit
        windows.push(two(x + 1.6, 3.2, 1.1, 1.2), two(x + 4.3, 3.2, 1.1, 1.2), two(x + 1.6, 0.9, 1.5, 1.25))
        doors.push(x + 4.3)
      }
      windows.push(...[2.5, 6.5].map((x) => two(w - shop + x, 0.9, 1.6, 1.3)))
      wall(k, [0, w, base, eaves], 'stock:#ead9b4', windows)
      for (const [i, x] of doors.entries()) frontDoor(k, x, 0.02, paints[(i + 2) % 5])
    })
    for (const [x, yaw, z] of [
      [w, Math.PI / 2, 0],
      [0, -Math.PI / 2, -d],
    ])
      k.at(x, 0, z, yaw, () => wall(k, gable(d, base, eaves, ridge), x ? yellow : brown))
    slopes(k, [0, w], section, { eaves: [false, true], inset: 0.3 })
    for (const x of [3.6, 7.4]) rooflight(k, x, section[0], section[1], 0.5, 0.9, 1.2)
  })
}
