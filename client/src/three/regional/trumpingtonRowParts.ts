import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { masonry, panel, type Opening } from '../blocks/botolphMasonry'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { plane } from './conduitShell'
import type { P3 } from './placeParts'

// Shared by the old fronts that face the Fitzwilliam Museum. Sizes are metres
// in the frame of one street wall: +X runs from its left end as seen from the
// street, +Z faces the street and Y starts at the building's own ground.
export const white = '#f1eee6',
  navy = '#1f2f5c',
  black = '#26282a',
  slates = 'slate:#7f868d',
  lead = 'metal:#9aa0a3',
  pipe = 'metal:#23262a'

/** The corners of a site in the frame of one of its walls, and the ground just outside it. */
export function fronted(
  k: Kit,
  site: Feature,
  edge: number,
  paint: (ring: Vec2[], grade: (x: number, z?: number) => number) => void
) {
  const { points } = site,
    [a, b] = [points[edge], points[(edge + 1) % points.length]],
    w = length(a, b),
    [c, s] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  const ring = points.map(([x, z]): Vec2 => {
    const [u, v] = [x - a[0], z - a[1]]
    return [u * c + v * s, v * c - u * s]
  })
  const level = foundationLevel(site)
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    paint(ring, (x, z = 0.35) => (k.scope === 'building' ? 0 : k.ground(x, z) - level))
  )
}

/** Work along a wall between two local points, from its left end. */
export function face(k: Kit, p: Vec2, q: Vec2, paint: (w: number) => void) {
  k.at(p[0], 0, p[1], yawOf(p, q), () => paint(length(p, q)))
}

/** Wall from x0 to x1 in the present frame, with its openings cut out. */
export function wall(
  k: Kit,
  [x0, x1]: Vec2,
  [low, high]: Vec2,
  finish: string,
  holes: Opening[] = [],
  lining?: string
) {
  const x = (x0 + x1) / 2
  if (!holes.length && high - low < 0.7) panel(k, x, (low + high) / 2, 0, x1 - x0, high - low, finish)
  else
    k.at(x, 0, 0, 0, () =>
      masonry(
        k,
        x1 - x0,
        low,
        high,
        finish,
        holes.map((o) => ({ ...o, x: o.x - x })),
        lining
      )
    )
}

/** Level roof over any simple ring. */
export function deck(k: Kit, ring: Vec2[], y: number, finish = 'matte:#5d6063') {
  for (const face of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  ))
    plane(
      k,
      face.map((i): P3 => [ring[i][0], y, ring[i][1]]),
      finish
    )
}

/** Horizontal moulding or band from x0 to x1, standing out from the wall. */
export function band(k: Kit, [x0, x1]: Vec2, [low, high]: Vec2, out: number, finish: string, back = 0) {
  k.box((x0 + x1) / 2, (low + high) / 2, (out - back) / 2, x1 - x0, high - low, out + back, finish)
}

/** Points along the head of an opening, from left to right. `out` moves them outwards along the radius. */
export function arc(x: number, y: number, half: number, rise: number, out = 0, n = 8): Vec2[] {
  const r = (half * half + rise * rise) / (2 * rise),
    turn = rise >= half ? Math.PI / 2 : Math.asin(half / r)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = ((2 * i) / n - 1) * turn
    return [x + (r + out) * Math.sin(t), y + rise - r + (r + out) * Math.cos(t)]
  })
}

/** Flat face between a lower and an upper line, both from left to right. */
export function strip(k: Kit, low: Vec2[], high: Vec2[], z: number, finish: string) {
  const tri = (a: Vec2, b: Vec2, c: Vec2) => {
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-5)
      k.tri([...a, z], [...b, z], [...c, z], finish)
  }
  for (let i = 1; i < low.length; i++) {
    tri(low[i - 1], low[i], high[i])
    tri(low[i - 1], high[i], high[i - 1])
  }
}

/** Underside of an arch between two depths. */
function soffit(k: Kit, curve: Vec2[], depth: number, finish: string) {
  for (let i = 1; i < curve.length; i++) {
    const [[a, b], [c, d]] = [curve[i - 1], curve[i]]
    k.tri([a, b, -depth], [c, d, -depth], [c, d, 0], finish)
    k.tri([a, b, -depth], [c, d, 0], [a, b, 0], finish)
  }
}

/** Flat arch with splayed ends, or a segmental one that also closes the corners of its square opening. */
export function head(
  k: Kit,
  { x, w, head }: Opening,
  h: number,
  finish: string,
  { rise = 0, z = 0.012, splay = 0.3 * h } = {}
) {
  if (rise) {
    const [y, half] = [head - rise, w / 2]
    strip(k, arc(x, y, half, rise), arc(x, y, half, rise, h), z, finish)
  } else {
    const [a, b] = [w / 2, w / 2 + splay]
    strip(
      k,
      [
        [x - a, head],
        [x + a, head],
      ],
      [
        [x - b, head + h],
        [x + b, head + h],
      ],
      z,
      finish
    )
  }
}

type Joinery = {
  /** Panes across, and up each half. */
  across?: number
  up?: number
  frame?: string
  glass?: string
  sill?: string
  /** Height of a segmental head inside the opening. */
  rise?: number
  /** Share of the opening behind a pale blind. */
  blind?: number
}
/** Pair of sliding sashes set back in an opening. */
export function sash(
  k: Kit,
  { x, w, sill, head, depth }: Opening,
  {
    across = 3,
    up = 2,
    frame = white,
    glass = 'glass:#3a4654',
    sill: ledge = 'stone:#d9cdb4',
    rise = 0,
    blind = 0,
  }: Joinery = {}
) {
  const h = head - sill,
    mid = sill + h / 2,
    z = -depth,
    inner = w - 0.12
  panel(k, x, mid + h / 4, z + 0.022, w, h / 2, glass, 0.95, 0.7)
  panel(k, x, mid - h / 4, z, w, h / 2, glass, 1, 0.85)
  if (blind) panel(k, x, head - (blind * h) / 2, z + 0.027, inner, blind * h, '#cfc9b8', 0.9, 0.66)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.035), mid - rise / 2, z + 0.045, 0.07, h - rise, 0.09, frame)
  if (rise) {
    const y = head - rise
    strip(k, arc(x, y - 0.08, w / 2, rise), arc(x, y, w / 2, rise), z + 0.085, frame)
  } else k.box(x, head - 0.035, z + 0.045, inner, 0.07, 0.09, frame)
  k.box(x, mid, z + 0.04, inner, 0.05, 0.08, frame)
  panel(k, x, sill + 0.045, z + 0.06, inner, 0.09, frame)
  for (let i = 1; i < across; i++)
    panel(k, x + (i / across - 0.5) * inner, mid, z + 0.034, 0.026, h - 0.1, frame)
  for (const half of [0, 1])
    for (let j = 1; j < up; j++) panel(k, x, sill + ((half + j / up) * h) / 2, z + 0.036, inner, 0.024, frame)
  if (ledge) k.box(x, sill - 0.045, 0.05 - depth / 2, w + 0.16, 0.09, 0.12 + depth, ledge)
}

/** Panelled door leaf with its foot at y. */
export function leaf(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paint: string,
  rows = [0.3, 0.42, 0.18],
  glazed = false
) {
  k.box(x, y + h / 2, z, w, h, 0.05, paint)
  let low = y + 0.12
  const free = h - 0.12 * (rows.length + 1)
  for (const [i, share] of rows.entries()) {
    const tall = share * free * (1 / rows.reduce((a, b) => a + b))
    for (const s of [-1, 1]) {
      const pane = glazed && i > 0
      panel(k, x + s * w * 0.225, low + tall / 2, z + 0.027, w * 0.34, tall, pane ? 'glass:#4a565d' : '#17181a')
      if (!pane) k.box(x + s * w * 0.225, low + tall / 2, z + 0.03, w * 0.3, tall - 0.05, 0.022, paint)
    }
    low += tall + 0.12
  }
  k.box(x + w * 0.41, y + 1.02, z + 0.05, 0.05, 0.06, 0.06, 'metal:#c5a364')
}

/** Doorway with a round head. Cut `hole` from the wall, then draw the rest over it. */
export function archway(x: number, w: number, foot: number, spring: number, depth: number) {
  const hole: Opening = { x, w, sill: foot, head: spring + w / 2, depth }
  return {
    hole,
    draw(k: Kit, finish: string, ring: string, paint: string | undefined, lining = white, thick = 0.22) {
      const half = w / 2,
        curve = arc(x, spring, half, half, 0, 10),
        z = -depth
      strip(
        k,
        curve,
        curve.map(([u]) => [u, hole.head]),
        0,
        finish
      )
      soffit(k, curve, depth, lining)
      strip(k, curve, arc(x, spring, half, half, thick, 10), 0.012, ring)
      // Fanlight: a rim, a small inner ring and a few bars.
      const flat = curve.map(([u]): Vec2 => [u, spring])
      strip(k, flat, curve, z + 0.01, 'glass:#46515a')
      strip(k, arc(x, spring, half - 0.07, half - 0.07, 0, 10), curve, z + 0.03, white)
      strip(
        k,
        arc(x, spring, half * 0.34, half * 0.34, 0, 6),
        arc(x, spring, half * 0.42, half * 0.42, 0, 6),
        z + 0.028,
        white
      )
      for (const t of [-0.9, -0.3, 0.3, 0.9]) {
        const at = (r: number, off: number): Vec2 => [
          x + r * Math.sin(t) + off * Math.cos(t),
          spring + r * Math.cos(t) - off * Math.sin(t),
        ]
        strip(
          k,
          [at(half * 0.4, -0.012), at(half * 0.4, 0.012)],
          [at(half - 0.05, -0.012), at(half - 0.05, 0.012)],
          z + 0.026,
          white
        )
      }
      k.box(x, spring - 0.03, z + 0.05, w, 0.09, 0.1, white)
      for (const s of [-1, 1])
        k.box(x + s * (half - 0.04), (foot + spring) / 2, z + 0.045, 0.08, spring - foot, 0.09, white)
      if (paint) leaf(k, x, foot, z + 0.03, w - 0.16, spring - foot - 0.07, paint)
    },
  }
}

/** Brick stack along X with rows of clay pots. The base may stand inside the roof. */
export function chimney(
  k: Kit,
  [x, z]: Vec2,
  [w, d]: Vec2,
  [low, top]: Vec2,
  finish: string,
  pots: string[],
  tall = 0.6
) {
  k.box(x, (low + top) / 2, z, w, top - low, d, finish)
  k.box(x, top - 0.42, z, w + 0.1, 0.1, d + 0.1, finish)
  k.box(x, top - 0.09, z, w + 0.16, 0.18, d + 0.16, finish)
  const along = w >= d
  pots.forEach((clay, i) => {
    const t = ((i + 0.5) / pots.length - 0.5) * ((along ? w : d) - 0.1)
    k.cyl(x + (along ? t : 0), top + tall / 2, z + (along ? 0 : t), 0.11, 0.14, tall, clay, 8)
  })
}

type Dormer = {
  w: number
  /** Foot and head of its front. */
  low: number
  high: number
  /** Rise of its own roof, with a gable, a hip or a flat lead top. */
  cap: 'gable' | 'hip' | 'flat'
  rise?: number
  cheek: string
  frame: string
  finish: string
  across?: number
  up?: number
  trim?: string
}
/** Dormer on a roof that starts at the given eaves on the wall plane and climbs away from the street. */
export function dormer(
  k: Kit,
  x: number,
  [eaves, slope]: Vec2,
  { w, low, high, cap, rise = 0, cheek, frame, finish, across = 2, up = 2, trim = frame }: Dormer
) {
  const depth = (y: number) => -(y - eaves) / slope,
    front = depth(low),
    [h, o] = [high - low, 0.12]
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2
    const [a, b, c]: P3[] = [
      [u, low, front],
      [u, high, front],
      [u, high, depth(high)],
    ]
    k.tri(...(s < 0 ? ([a, b, c] as const) : ([a, c, b] as const)), cheek)
  }
  k.box(x, low + h / 2, front, w + 0.04, h, 0.1, frame)
  panel(k, x, low + h / 2, front + 0.056, w - 0.18, h - 0.2, 'glass:#3f4b57')
  for (let i = 1; i < across; i++)
    panel(
      k,
      x + (i / across - 0.5) * (w - 0.18),
      low + h / 2,
      front + 0.062,
      i * 2 === across ? 0.06 : 0.026,
      h - 0.2,
      frame
    )
  for (let i = 1; i < up; i++)
    panel(k, x, low + 0.1 + (i * (h - 0.2)) / up, front + 0.061, w - 0.18, 0.026, frame)
  k.box(x, low - 0.02, front + 0.05, w + 0.12, 0.06, 0.16, trim)
  if (cap === 'flat') {
    const back = depth(high + 0.06)
    k.box(x, high + 0.03, (front + o + back) / 2, w + 2 * o, 0.07, front + o - back, finish)
    return
  }
  const top = high + rise,
    edge = high - (o * rise) / (w / 2),
    nose = cap === 'hip' ? front + o - 0.75 * (w / 2 + o) : front + o
  const peak: P3 = [x, top, nose]
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 + o)
    plane(k, [[u, edge, front + o], [u, edge, depth(edge)], [x, top, depth(top)], peak], finish)
  }
  if (cap === 'hip')
    plane(k, [[x - w / 2 - o, edge, front + o], [x + w / 2 + o, edge, front + o], peak], finish)
  else {
    k.tri([x - w / 2, high, front + 0.05], [x + w / 2, high, front + 0.05], [x, top - 0.02, front + 0.05], trim)
    const pitch = Math.atan2(top - edge, w / 2 + o),
      run = Math.hypot(top - edge, w / 2 + o)
    for (const s of [-1, 1])
      k.box(
        x + (s * (w / 2 + o)) / 2,
        (top + edge) / 2 - 0.05,
        front + o,
        run,
        0.14,
        0.05,
        trim,
        0,
        0,
        -s * pitch
      )
  }
  // The eaves shade the head of the window.
  k.box(x, edge - 0.02, front + 0.06, w + 2 * o, 0.05, 0.14, trim)
}

/** Iron railing along X on the ground, with a finial on each standard. Call it inside terrain(). */
export function railing(k: Kit, [x0, x1]: Vec2, z: number, h = 1.15, gap = 0.2) {
  const w = x1 - x0,
    n = Math.max(1, Math.round(w / gap))
  for (const y of [0.16, h - 0.14]) k.box((x0 + x1) / 2, y, z, w, 0.035, 0.035, pipe)
  for (let i = 1; i < n; i++) k.box(x0 + (i * w) / n, h / 2, z, 0.022, h, 0.022, pipe)
  const posts = Math.max(1, Math.round(w / 2.4))
  for (let i = 0; i <= posts; i++) {
    const x = x0 + (i * w) / posts
    k.box(x, h / 2 - 0.02, z, 0.05, h + 0.02, 0.05, pipe)
    k.cyl(x, h + 0.07, z, 0.05, 0.025, 0.12, pipe, 6)
  }
}

/** Downpipe with a hopper at its head. */
export function downpipe(k: Kit, x: number, [low, high]: Vec2, hopper = true) {
  k.cyl(x, (low + high) / 2, 0.09, 0.05, 0.05, high - low, pipe, 6)
  if (hopper) k.box(x, high - 0.1, 0.12, 0.26, 0.24, 0.2, pipe)
}

/** Flat paired pilaster of a shopfront. */
export function pilaster(k: Kit, x: number, w: number, [low, high]: Vec2, out: number, finish: string) {
  k.box(x, (low + high) / 2, out / 2, w, high - low, out, finish)
  k.box(x, low + 0.2, out / 2, w + 0.07, 0.4, out + 0.07, finish)
  k.box(x, high - 0.08, out / 2, w + 0.09, 0.16, out + 0.09, finish)
}

/**
 * One bay of dark brick dressed in rubbed red: strips beside the windows, a
 * segmental arch over each and a stepped apron under those above. `door` leaves
 * the lowest opening for a doorcase.
 */
export function dressedBay(
  k: Kit,
  x: number,
  [low, high]: Vec2,
  holes: Opening[],
  { red, brown, door = false, seed = 0 }: { red: string; brown: string; door?: boolean; seed?: number }
) {
  const rise = 0.13
  wall(k, [x - bayHalf, x + bayHalf], [low, high], red, holes, door ? white : '#a56a52')
  holes.forEach((o, i) => {
    if (door && !i) return
    sash(k, o, { rise, sill: '#e4dfd2', blind: (seed + i) % 3 ? 0 : 0.5 })
    head(k, o, 0.34, red, { rise, z: 0.022 })
    if (door && i === 1) return
    const under = i ? holes[i - 1].head + 0.3 : low,
      sill = o.sill - 0.09
    if (sill - under < 0.4) return
    panel(k, x, (under + sill) / 2, 0.012, o.w, sill - under, brown)
    band(k, [x - 0.6, x + 0.6], [sill - 0.24, sill], 0.045, red)
    for (const s of [-1, 1])
      band(k, [x + s * 0.5 - 0.11, x + s * 0.5 + 0.11], [sill - 0.4, sill - 0.24], 0.045, red)
  })
}
/** Half of a window and the red strip beside it. */
export const bayHalf = 0.925

/** Plain window drawn flat on a rear wall. */
export function flush(k: Kit, x: number, sill: number, w: number, h: number, across = 2) {
  const y = sill + h / 2
  panel(k, x, y, 0.012, w + 0.1, h + 0.1, white)
  panel(k, x, y, 0.024, w - 0.06, h - 0.06, 'glass:#3f4b57')
  panel(k, x, y, 0.034, w, 0.05, white)
  for (let i = 1; i < across; i++) panel(k, x + (i / across - 0.5) * w, y, 0.033, 0.03, h, white)
}

/** Hipped roof over four corners, from the two at its near end round to the far ones. */
export function hipped(
  k: Kit,
  [a, b, c, d]: [Vec2, Vec2, Vec2, Vec2],
  [near, far]: [Vec2, Vec2],
  [eaves, ridge]: Vec2,
  finish: string
) {
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  const [p, q] = [at(near, ridge), at(far, ridge)]
  plane(k, [at(b, eaves), at(c, eaves), q, p], finish)
  plane(k, [at(d, eaves), at(a, eaves), p, q], finish)
  plane(k, [at(a, eaves), at(b, eaves), p], finish)
  plane(k, [at(c, eaves), at(d, eaves), q], finish)
  k.rod(...p, ...q, 0.08, finish, 6)
}
