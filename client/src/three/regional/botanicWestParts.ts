import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { on, pane } from './groveParts'
import { deck, flat } from './hillsVillas'
import { quad } from './stationTerrace'

// Parts for the buildings of the Botanic Garden: long glazed fronts behind stone
// fins, glass rails, slabs and glasshouses. On a wall X runs to the right as seen
// from outdoors, Z points outdoors and Y is the height above the floor.

/** The ground slopes by up to 0.5 m along the larger buildings. */
export const foot = (k: Kit) => (k.scope === 'building' ? -0.12 : -0.6)

/** Upright blades at even steps from the left end to the right end. */
export function fins(
  k: Kit,
  [from, to]: Vec2,
  [low, high]: Vec2,
  [back, front]: Vec2,
  { step, thick, finish }: { step: number; thick: number; finish: string }
) {
  const n = Math.max(1, Math.round((to - from) / step))
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n
    // The back stands in the glass, so three sides are enough.
    flat(k, x - thick / 2, x + thick / 2, low, high, front, finish)
    quad(
      k,
      [x + thick / 2, low, front],
      [x + thick / 2, low, back],
      [x + thick / 2, high, back],
      [x + thick / 2, high, front],
      finish
    )
    quad(
      k,
      [x - thick / 2, low, back],
      [x - thick / 2, low, front],
      [x - thick / 2, high, front],
      [x - thick / 2, high, back],
      finish
    )
  }
}

/** Glass from side to side with thin upright bars and rails at the given heights. */
export function screen(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  z: number,
  {
    step = 1.5,
    rails = [],
    frame = '#33383a',
    glass = 'glass:#39474c',
    bar = 0.06,
  }: {
    step?: number
    rails?: number[]
    frame?: string
    glass?: string
    bar?: number
  } = {}
) {
  pane(k, l, r, low, high, z, glass)
  const n = Math.max(1, Math.round((r - l) / step))
  for (let i = 0; i <= n; i++) {
    const x = Math.min(r - bar / 2, Math.max(l + bar / 2, l + ((r - l) * i) / n))
    flat(k, x - bar / 2, x + bar / 2, low, high, z + 0.03, frame)
  }
  for (const y of [low + bar / 2, ...rails, high - bar / 2])
    flat(k, l, r, y - bar / 2, y + bar / 2, z + 0.032, frame)
}

/** Glass rail, seen from both sides, under a handrail of oak or steel. */
export function glassRail(k: Kit, [l, r]: Vec2, y: number, z: number, rail = '#b98f5c', high = 1.1) {
  flat(k, l, r, y, y + high - 0.04, z, 'glass:#9fb3ae')
  k.at((l + r) / 2, 0, z - 0.02, Math.PI, () =>
    flat(k, (l - r) / 2, (r - l) / 2, y, y + high - 0.04, 0, 'glass:#9fb3ae')
  )
  k.box((l + r) / 2, y + high, z - 0.01, r - l, 0.06, 0.09, rail)
}

/** Slab with its edge and underside. Corners run in the order of a mapped outline. Hidden sides are named. */
export function slab(
  k: Kit,
  ring: Vec2[],
  [low, high]: Vec2,
  finish: string,
  top = finish,
  hidden: number[] = []
) {
  deck(k, ring, high, top)
  deck(k, ring, low, finish, true)
  ring.forEach((a, i) => {
    if (!hidden.includes(i)) on(k, a, ring[(i + 1) % ring.length], (w) => flat(k, 0, w, low, high, 0, finish))
  })
}

export type Glasshouse = {
  /** Half length along the ridge, which is X, and half width. */
  long: number
  wide: number
  plinth?: number
  eaves: number
  ridge: number
  /** Between two bars. */
  step?: number
  bar?: string
  glass?: string
  brick?: string
  base?: number
  /** Ends without a gable, where another house joins. */
  open?: ('left' | 'right')[]
  /** Gable with a door in it. */
  door?: 'left' | 'right' | 'both'
}
/** Glasshouse on a low brick wall. Its bars are flat strips, which keeps a row of them cheap. */
export function glasshouse(k: Kit, h: Glasshouse) {
  const { long, wide, plinth = 0.75, eaves, ridge, step = 0.75, base = -0.3, open = [], door } = h
  const { bar = '#e6e6df', glass = 'glass:#a9bcbc', brick = 'stock:#c2b79c' } = h
  const n = Math.max(2, Math.round((2 * long) / step)),
    slope = Math.hypot(wide, ridge - eaves),
    [nx, ny] = [(ridge - eaves) / slope, wide / slope]
  for (const s of [-1, 1])
    k.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
      if (plinth) flat(k, -long, long, base, plinth, wide, brick)
      flat(k, -long, long, plinth, eaves, wide - 0.03, glass)
      quad(k, [-long, eaves, wide], [long, eaves, wide], [long, ridge, 0], [-long, ridge, 0], glass)
      const [up, out] = [ny * 0.025, nx * 0.025]
      for (let i = 0; i <= n; i++) {
        const x = -long + (2 * long * i) / n,
          r = i % 4 ? 0.022 : 0.04
        flat(k, x - r, x + r, plinth, eaves, wide, bar)
        quad(
          k,
          [x - r, eaves + up, wide + out],
          [x + r, eaves + up, wide + out],
          [x + r, ridge + up, out],
          [x - r, ridge + up, out],
          bar
        )
      }
      k.box(0, eaves, wide + 0.02, 2 * long + 0.06, 0.1, 0.1, bar)
      if (plinth) k.box(0, plinth, wide + 0.01, 2 * long + 0.06, 0.07, 0.12, bar)
    })
  k.box(0, ridge + 0.03, 0, 2 * long + 0.1, 0.09, 0.14, bar)
  for (const [side, s] of [
    ['left', -1],
    ['right', 1],
  ] as const) {
    if (open.includes(side)) continue
    k.at(s * long, 0, 0, (s * Math.PI) / 2, () => {
      const with_ = door === side || door === 'both'
      if (plinth) flat(k, -wide, wide, base, plinth, -0.001, brick)
      flat(k, -wide, wide, plinth, eaves, -0.03, glass)
      k.tri([-wide, eaves, -0.03], [wide, eaves, -0.03], [0, ridge, -0.03], glass)
      const m = Math.max(2, 2 * Math.round(wide / step))
      for (let i = 0; i <= m; i++) {
        const x = -wide + (2 * wide * i) / m
        flat(k, x - 0.025, x + 0.025, plinth, eaves + (ridge - eaves) * (1 - Math.abs(x) / wide), 0.004, bar)
      }
      flat(k, -wide, wide, eaves - 0.04, eaves + 0.04, 0.006, bar)
      for (const t of [-1, 1])
        quad(
          k,
          t < 0 ? [-wide, eaves - 0.05, 0.01] : [0, ridge - 0.05, 0.01],
          t < 0 ? [0, ridge - 0.05, 0.01] : [wide, eaves - 0.05, 0.01],
          t < 0 ? [0, ridge + 0.06, 0.01] : [wide, eaves + 0.06, 0.01],
          t < 0 ? [-wide, eaves + 0.06, 0.01] : [0, ridge + 0.06, 0.01],
          bar
        )
      if (!with_) return
      const top = Math.min(2.1, eaves + (ridge - eaves) * 0.55)
      k.box(0, (top + base) / 2, 0.02, 1.1, top - base, 0.05, bar)
      flat(k, -0.42, 0.42, 0.7, top - 0.12, 0.05, glass)
      flat(k, -0.42, 0.42, 0.1, 0.6, 0.05, bar)
    })
  }
}

type P3 = [number, number, number]
/** Glazed slope with bars from its lower edge up to its upper edge. Corners run left to right, then back. */
export function slope(
  k: Kit,
  [a, b, c, d]: [P3, P3, P3, P3],
  { step = 0.8, bar = '#e6e6df', glass = 'glass:#a9bcbc' }: { step?: number; bar?: string; glass?: string } = {}
) {
  // Both upper corners meet on a hip end.
  if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.01) k.tri(a, b, c, glass)
  else quad(k, a, b, c, d, glass)
  const mix = (p: P3, q: P3, t: number): P3 => [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t) as P3
  const run = Math.hypot(b[0] - a[0], b[2] - a[2]),
    along: Vec2 = [(b[0] - a[0]) / run, (b[2] - a[2]) / run],
    up = d[1] - a[1],
    n = Math.max(1, Math.round(run / step))
  const back = Math.hypot(mix(d, c, 0.5)[0] - mix(a, b, 0.5)[0], mix(d, c, 0.5)[2] - mix(a, b, 0.5)[2]),
    lift = Math.hypot(up, back),
    // Outwards from the glass by the thickness of a bar
    out: P3 = [(-along[1] * up * 0.03) / lift, (back * 0.03) / lift, (along[0] * up * 0.03) / lift]
  const off = (p: P3, r: number): P3 => [
    p[0] + along[0] * r + out[0],
    p[1] + out[1],
    p[2] + along[1] * r + out[2],
  ]
  for (let i = 0; i <= n; i++) {
    const [p, q] = [mix(a, b, i / n), mix(d, c, i / n)],
      r = i % 4 && i < n ? 0.022 : 0.045
    quad(k, off(p, -r), off(p, r), off(q, r), off(q, -r), bar)
  }
}

/** Tunnel of plastic sheet over hoops, along X and centred on the origin. */
export function tunnel(k: Kit, long: number, wide: number, high: number) {
  const n = 8,
    ring = Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const a = (Math.PI * i) / n
      return [Math.cos(a) * wide, Math.max(0, Math.sin(a) ** 0.8 * high)]
    })
  const strip = (l: number, r: number, lift: number, finish: string) => {
    for (let i = 0; i < n; i++) {
      const [z, y] = ring[i],
        [Z, Y] = ring[i + 1],
        s = 1 + lift
      quad(
        k,
        [l, y * s - 0.05, z * s],
        [r, y * s - 0.05, z * s],
        [r, Y * s - 0.05, Z * s],
        [l, Y * s - 0.05, Z * s],
        finish
      )
    }
  }
  strip(-long, long, 0, 'matte:#dde2dd')
  const m = Math.round(long)
  for (let i = 0; i <= m; i++) {
    const x = -long + (2 * long * i) / m
    strip(x - 0.03, x + 0.03, 0.008, 'metal:#aeb4b2')
  }
  for (const s of [-1, 1])
    k.at(s * long, 0, 0, (s * Math.PI) / 2, () => {
      for (let i = 0; i < n; i++)
        k.tri(
          [0, -0.05, 0],
          [ring[i][0], ring[i][1] - 0.05, 0],
          [ring[i + 1][0], ring[i + 1][1] - 0.05, 0],
          'matte:#d3d9d3'
        )
      k.box(0, 1.05, 0.02, 2.4, 2.1, 0.06, 'metal:#aeb4b2')
      for (const x of [-0.58, 0.58]) flat(k, x - 0.52, x + 0.52, 0.1, 2, 0.055, 'matte:#e6eae5')
    })
}
