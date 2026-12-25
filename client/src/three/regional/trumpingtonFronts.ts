import type { Vec2 } from '../../geo'
import { panel } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { along, sheet, type P3 } from './placeParts'

// Parts of the late Georgian and Victorian fronts at the south end of Trumpington
// Street and in Bene't Place. Sizes are metres in the frame of one wall: +X runs
// from its left end as seen from outdoors, +Z faces outdoors.
export const white = '#f1eee6',
  iron = 'metal:#23262a',
  slates = 'slate:#7f868d',
  lead = 'metal:#9aa0a3',
  felt = 'matte:#6a6c6b',
  steps = 'stone:#d9cdb4',
  clay = '#a5573c'
const ledge = 'stone:#d5cab2'
export const deep = -0.4 // Foot of each wall, below the lowest ground round it

/** An opening by the middle of its sill. `d` is the depth of the reveal. An arch takes its top half width. */
export type Hole = { x: number; y: number; w: number; h: number; d?: number; arch?: boolean }
/** Openings of one size along a floor. */
export const row = (at: number[], y: number, w: number, h: number, more: Partial<Hole> = {}): Hole[] =>
  at.map((x) => ({ x, y, w, h, ...more }))

/** Work in the frame of the wall between two points. */
export function facing(k: Kit, a: Vec2, b: Vec2, draw: (w: number) => void, y = 0) {
  k.at(a[0], y, a[1], yawOf(a, b), () => draw(length(a, b)))
}

const arcOf = ({ x, y, w, h }: Hole, n = 10) =>
  Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = (Math.PI * i) / n
    return [x - (w / 2) * Math.cos(t), y + h - w / 2 + (w / 2) * Math.sin(t)]
  })

/** Parts of a level line that miss the openings. */
function spans([x0, x1]: Vec2, low: number, high: number, holes: Hole[]) {
  const found: Vec2[] = []
  let left = x0
  for (const o of [...holes].sort((a, b) => a.x - b.x)) {
    if (o.y > high - 1e-3 || o.y + o.h < low + 1e-3) continue
    if (o.x - o.w / 2 > left + 5e-3) found.push([left, o.x - o.w / 2])
    left = o.x + o.w / 2
  }
  if (x1 > left + 5e-3) found.push([left, x1])
  return found
}

/** Face of a wall with its openings cut out, and their reveals. */
export function wall(
  k: Kit,
  [x0, x1]: Vec2,
  [y0, y1]: Vec2,
  finish: string,
  holes: Hole[] = [],
  lining = finish
) {
  const own = holes.filter((o) => o.x > x0 && o.x < x1)
  const rows = [y0, y1, ...own.flatMap((o) => [o.y, o.y + o.h])]
    .filter((y) => y >= y0 && y <= y1)
    .sort((a, b) => a - b)
    .filter((y, i, all) => !i || y - all[i - 1] > 2e-3)
  rows.slice(1).forEach((high, i) => {
    const low = rows[i]
    for (const [l, r] of spans([x0, x1], low, high, own))
      panel(k, (l + r) / 2, (low + high) / 2, 0, r - l, high - low, finish)
  })
  for (const o of own) {
    const { x, y, w, h, d = 0.12, arch } = o,
      [l, r] = [x - w / 2, x + w / 2],
      top = y + h - (arch ? w / 2 : 0)
    k.at(l, 0, 0, Math.PI / 2, () => panel(k, d / 2, (y + top) / 2, 0, d, top - y, lining, 0.85))
    k.at(r, 0, -d, -Math.PI / 2, () => panel(k, d / 2, (y + top) / 2, 0, d, top - y, lining, 0.85))
    const under = arch
      ? arcOf(o)
      : ([
          [l, top],
          [r, top],
        ] as Vec2[])
    under.slice(1).forEach(([u, v], i) => {
      const [p, q] = under[i]
      k.tri([p, q, 0], [p, q, -d], [u, v, -d], lining, undefined, [0.6, 0.5, 0.5])
      k.tri([p, q, 0], [u, v, -d], [u, v, 0], lining, undefined, [0.6, 0.5, 0.6])
      if (arch) k.tri([i < 5 ? l : r, y + h, 0], [p, q, 0], [u, v, 0], finish)
    })
  }
}

/** Shallow dark joints in stucco, broken by the openings. */
export function joints(k: Kit, line: Vec2, levels: number[], holes: Hole[], tint: string) {
  for (const y of levels)
    for (const [l, r] of spans(line, y, y, holes)) panel(k, (l + r) / 2, y, 0.012, r - l, 0.022, tint)
}

/** Level band or moulding that stands out from the wall. */
export function band(k: Kit, [x0, x1]: Vec2, [low, high]: Vec2, out: number, finish: string) {
  k.box((x0 + x1) / 2, (low + high) / 2, out / 2, x1 - x0, high - low, out, finish)
}

export type Joinery = {
  /** Panes across, and up each half. */
  cols?: number
  rows?: number
  frame?: string
  /** Share of the height behind a pale blind. */
  blind?: number
  sill?: string
}
/** Sliding sashes at the back of a reveal. The upper one stands in front of the lower. */
export function sash(
  k: Kit,
  { x, y, w, h, d = 0.12 }: Hole,
  { cols = 3, rows = 2, frame = white, blind = 0, sill = ledge }: Joinery = {}
) {
  const z = -d,
    mid = y + h / 2,
    inner = w - 0.1
  panel(k, x, y + 0.75 * h, z + 0.03, w, h / 2, 'glass:#3a4655')
  panel(k, x, y + 0.25 * h, z + 0.01, w, h / 2, 'glass:#303947')
  if (blind) panel(k, x, y + h * (1 - blind / 2), z + 0.036, inner, h * blind, '#c4bfae')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.035), mid, z + 0.04, 0.07, h, 0.08, frame)
  k.box(x, mid, z + 0.045, inner, 0.05, 0.07, frame)
  panel(k, x, y + h - 0.035, z + 0.075, inner, 0.07, frame)
  panel(k, x, y + 0.045, z + 0.06, inner, 0.09, frame)
  for (let i = 1; i < cols; i++) panel(k, x + (i / cols - 0.5) * inner, mid, z + 0.046, 0.026, h - 0.1, frame)
  for (let j = 1; j < rows; j++)
    for (const half of [0, 1])
      panel(k, x, y + ((half + j / rows) * h) / 2, z + 0.044 - (half ? 0 : 0.012), inner, 0.024, frame)
  if (sill) k.box(x, y - 0.045, 0.04 - d / 2, w + 0.14, 0.09, 0.08 + d, sill)
}

/** Sash on a wall that is seen only from yards and roofs. */
export function plain(k: Kit, x: number, y: number, w: number, h: number, frame = white) {
  panel(k, x, y + h / 2, 0.012, w, h, frame)
  for (const s of [0.25, 0.75]) panel(k, x, y + s * h, 0.026, w - 0.12, h / 2 - 0.08, 'glass:#3a4655')
}

/** Flat arch of rubbed brick with splayed ends. */
export function flatArch(k: Kit, { x, y, w, h }: Hole, finish: string, tall = 0.3) {
  const [low, high] = [y + h, y + h + tall],
    [a, b] = [w / 2, w / 2 + tall * 0.35]
  k.tri([x - a, low, 0.012], [x + a, low, 0.012], [x + b, high, 0.012], finish)
  k.tri([x - a, low, 0.012], [x + b, high, 0.012], [x - b, high, 0.012], finish)
}

/** Moulded architrave round an opening, with an optional hood on top. */
export function architrave(k: Kit, { x, y, w, h }: Hole, wide: number, finish: string, hood = 0) {
  for (const s of [-1, 1])
    k.box(x + (s * (w + wide)) / 2, y + (h + wide) / 2, 0.03, wide, h + wide, 0.06, finish)
  k.box(x, y + h + wide / 2, 0.03, w, wide, 0.06, finish)
  if (!hood) return
  k.box(x, y + h + wide + 0.09, 0.05, w + 2 * wide, 0.18, 0.1, finish)
  k.box(x, y + h + wide + 0.23, hood / 2, w + 2 * wide + 0.24, 0.1, hood, finish)
}

/** Iron guard on brackets at the foot of a window. */
export function guard(k: Kit, { x, y, w }: Hole, out = 0.25, high = 0.42, gap = 0.16) {
  const wide = w + 0.12,
    n = Math.round(wide / gap)
  for (const v of [y + 0.03, y + high]) {
    k.box(x, v, out, wide, 0.026, 0.026, iron)
    for (const s of [-1, 1]) k.box(x + (s * wide) / 2, v, out / 2, 0.022, 0.026, out, iron)
  }
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * wide, y + high / 2, out, 0.02, high, 0.014, iron)
  if (out > 0.15)
    for (const s of [-1, 1])
      k.rod(x + s * wide * 0.4, y - 0.26, 0.01, x + s * wide * 0.4, y, out, 0.013, iron, 4)
}

type Door = { over?: number; frame?: string; panels?: number }
/** Panelled door at the back of its opening, under a fanlight if there is room. */
export function door(k: Kit, o: Hole, paint: string, { over = 0, frame = white, panels = 3 }: Door = {}) {
  const { x, y, w, h, d = 0.12, arch } = o,
    z = -d,
    high = h - over,
    leaf = w - 0.14
  k.box(x, y + (high - 0.04) / 2, z + 0.02, leaf, high - 0.04, 0.04, paint)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.035), y + high / 2, z + 0.04, 0.07, high, 0.08, frame)
    for (let i = 0; i < panels; i++) {
      const tall = (high - 0.2) / panels
      k.box(x + s * leaf * 0.23, y + 0.1 + (i + 0.5) * tall, z + 0.045, leaf * 0.34, tall - 0.14, 0.02, paint)
    }
  }
  k.box(x + leaf * 0.4, y + 1.02, z + 0.065, 0.05, 0.07, 0.05, 'metal:#b99a55')
  k.box(x, y + high, z + 0.045, w, 0.07, 0.09, frame)
  if (!over) return
  panel(k, x, y + h - over / 2, z + 0.012, w, over, 'glass:#46525c')
  // Bars fan out from the middle of the transom.
  const foot = y + high + 0.03,
    reach = arch ? w / 2 : Math.min(w / 2, over)
  for (const t of [-1, -0.36, 0.36, 1])
    k.rod(x, foot, z + 0.03, x + reach * Math.sin(t), foot + reach * Math.cos(t), z + 0.03, 0.012, frame, 4)
}

/** Closed upper or lower part of a building behind its front: any of its front, right, back and left walls, and a level top. */
export function range(
  k: Kit,
  [x0, x1]: Vec2,
  [front, back]: Vec2,
  [low, high]: Vec2,
  finish: string,
  sides = 'frbl',
  top = felt
) {
  const ring: Vec2[] = [
    [x0, front],
    [x1, front],
    [x1, back],
    [x0, back],
  ]
  ring.forEach((a, i) => {
    if (sides.includes('frbl'[i]))
      facing(k, a, ring[(i + 1) % 4], (w) => panel(k, w / 2, (low + high) / 2, 0, w, high - low, finish))
  })
  if (top)
    sheet(
      k,
      ring.map(([x, z]): P3 => [x, high, z]),
      top
    )
}

/** Two slopes with the ridge along the front, and brick up to them at both ends. */
export function ridged(
  k: Kit,
  [x0, x1]: Vec2,
  [front, back]: Vec2,
  [eaves, top]: Vec2,
  finish: string,
  ends?: string,
  at = (front + back) / 2
) {
  const slope = (z: number, l: number, r: number) =>
    sheet(
      k,
      [
        [l, eaves, z],
        [r, eaves, z],
        [r, top, at],
        [l, top, at],
      ],
      finish
    )
  slope(front, x0, x1)
  slope(back, x1, x0)
  k.rod(x0, top + 0.02, at, x1, top + 0.02, at, 0.08, finish, 6)
  if (!ends) return
  const deep = front - back
  k.at(x0, 0, back, -Math.PI / 2, () => k.tri([0, eaves, 0], [deep, eaves, 0], [at - back, top, 0], ends))
  k.at(x1, 0, front, Math.PI / 2, () => k.tri([0, eaves, 0], [deep, eaves, 0], [front - at, top, 0], ends))
}

/** Brick parapet behind the wall face, under a stone coping. */
export function parapet(k: Kit, [x0, x1]: Vec2, high: number, finish: string, coping = 'stone:#a89d86') {
  k.box((x0 + x1) / 2, high - 0.4, -0.17, x1 - x0, 0.8, 0.3, finish)
  k.box((x0 + x1) / 2, high + 0.03, -0.14, x1 - x0, 0.07, 0.42, coping)
}

/** Stack with oversailing courses and pots along its longer side. */
export function chimney(
  k: Kit,
  [x, z]: Vec2,
  [w, d]: Vec2,
  [low, top]: Vec2,
  finish: string,
  pots: number,
  tint = clay
) {
  k.box(x, (low + top) / 2, z, w, top - low, d, finish)
  k.box(x, top - 0.12, z, w + 0.14, 0.2, d + 0.14, finish)
  const along = w > d ? [w, 0] : [0, d]
  for (let i = 0; i < pots; i++) {
    const t = (i + 0.5) / pots - 0.5
    k.cyl(x + t * along[0], top + 0.27, z + t * along[1], 0.11, 0.14, 0.55, tint, 8)
  }
}

/** Dormer with a level lead top. `z` is its front and `back` the depth it runs into the roof. */
export function dormer(k: Kit, [x, y, z]: P3, w: number, h: number, back: number, cheek: string, cols = 2) {
  range(k, [x - w / 2, x + w / 2], [z, z - back], [y, y + h], cheek, 'rl', '')
  k.box(x, y + h + 0.04, z - back / 2 + 0.06, w + 0.16, 0.08, back + 0.16, lead)
  k.at(0, 0, z, 0, () => {
    panel(k, x, y + h / 2, 0, w, h, white)
    for (let i = 0; i < cols; i++) {
      const wide = (w - 0.1) / cols
      panel(k, x + (i - (cols - 1) / 2) * wide, y + h / 2, 0.012, wide - 0.08, h - 0.18, 'glass:#3a4655')
    }
  })
}

/** Flight that climbs to a wall, with solid sides. Heights are from the ground at its foot. */
export function flight(k: Kit, x: number, wide: number, out: number, rise: number, n: number, finish = steps) {
  for (let i = 0; i < n; i++) {
    const reach = out * (1 - i / n)
    k.box(x, rise * ((i + 0.5) / n) - (i ? 0 : 0.1), reach / 2, wide, rise / n + (i ? 0 : 0.2), reach, finish)
  }
}

/** Canted bay on a wall: its three faces with one sash each on every floor, and a moulded cap. */
export function canted(
  k: Kit,
  x: number,
  [half, inner, out]: [half: number, inner: number, out: number],
  [low, high]: Vec2,
  finish: string,
  floors: [sill: number, tall: number][],
  relief: string,
  joinery: Joinery = {}
) {
  const plan: Vec2[] = [
    [x - half, 0],
    [x - inner, out],
    [x + inner, out],
    [x + half, 0],
  ]
  plan.slice(1).forEach((b, i) =>
    facing(k, plan[i], b, (w) => {
      const holes = floors.map(([y, h]) => ({ x: w / 2, y, w: i === 1 ? w * 0.6 : w * 0.56, h, d: 0.1 }))
      wall(k, [0, w], [low, high], finish, holes, white)
      for (const o of holes) {
        sash(k, o, i === 1 ? joinery : { ...joinery, cols: 1 })
        band(k, [0, w], [o.y - 0.32, o.y - 0.16], 0.07, relief)
      }
      band(k, [-0.05, w + 0.05], [high - 0.62, high - 0.5], 0.08, relief)
      band(k, [-0.08, w + 0.08], [high - 0.18, high + 0.04], 0.2, relief)
    })
  )
  sheet(
    k,
    plan.map(([u, z]): P3 => [u, high + 0.045, z]),
    lead
  )
}

type Rail = { high?: number; foot?: number; gap?: number }
/** Straight iron bars between two rails, in map coordinates. */
export function railings(k: Kit, line: Vec2[], { high = 1.1, foot = 0, gap = 0.15 }: Rail = {}) {
  along(k, line, 2.4, (w, _, last) => {
    for (const y of [foot + 0.1, high - 0.13]) k.box(0, y, 0, w, 0.035, 0.024, iron)
    const n = Math.max(2, Math.round(w / gap))
    for (let i = 0; i < n + (last ? 1 : 0); i++) {
      const post = !i || i === n
      k.box(
        (i / n - 0.5) * w,
        (foot + high) / 2 + (post ? 0.02 : 0),
        0,
        post ? 0.045 : 0.018,
        high - foot + (post ? 0.08 : 0),
        post ? 0.045 : 0.018,
        iron
      )
    }
  })
}

/** Rainwater pipe with a hopper. */
export function pipe(k: Kit, x: number, high: number, tint = iron) {
  k.rod(x, 0, 0.08, x, high, 0.08, 0.05, tint, 6)
  k.box(x, high + 0.08, 0.1, 0.2, 0.2, 0.18, tint)
}
