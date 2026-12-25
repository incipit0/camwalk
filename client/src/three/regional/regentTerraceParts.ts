import type { Vec2 } from '../../geo'
import { opening, panel, sheet as quad, type Opening } from '../blocks/botolphMasonry'
import { sashWindow, type SashLights } from '../blocks/sashWindow'
import { shallowDisplay } from '../blocks/shopDisplays'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, stack, type P3 } from './placeParts'
import {
  ellipse,
  arch,
  coping,
  felt,
  floor,
  flush,
  glass,
  lattice,
  lead,
  ribbon,
  segment,
  spandrel,
  splay,
  volume,
  wall,
} from './regentShopParts'

// Shared by the south half of Regent Street, Regent Terrace and the pubs and
// colleges between them. Sizes are metres. Walls run from their left end as seen
// from outdoors, and heights start at the pavement in front.
export const gault = 'stock:#e9dfc8',
  dark = 'stock:#a59a86',
  buff = 'stock:#e4cfca',
  brown = 'stock:#b58a78',
  white = 'paintedStock:#f3f2ec',
  cream = 'paintedStock:#e9dfc4',
  slate = 'slate:#a4aab2',
  tile = 'slate:#a87c69',
  stone = 'portland:#e2d8bf',
  paint = '#f1f0ea',
  ink = '#23262a',
  ash = '#767d83',
  zinc = 'metal:#7c8388',
  reveal = 'matte:#a9977d'

/** Windows of one floor. `at` holds their centres. */
export type Floor = {
  at: number[]
  w: number
  sill: number
  head: number
  /** Sash with this many panes across each half, or fixed panes across and up. */
  look?: SashLights | Vec2
  frame?: string
  over?: 'splay' | 'flat' | 'key' | 'arch' | 'round'
  stone?: string
  ledge?: string | false
  deep?: number
  /** Drawn on the face of a wall that is only seen from a distance. */
  flat?: boolean
  /** Flat bars in a real opening, for large buildings with many windows. */
  thin?: boolean
}
export type Door = { x: number; w?: number; head?: number; paint: string; deep?: number; light?: boolean }
export type Shop = {
  span: Vec2
  paint: string
  board?: string
  stall?: string
  pier?: number
  piers?: string
  doors?: number[]
  door?: string
  sill?: number
  head?: number
  top?: number
  /** Width of one pane, and the height of a rail across the glass. */
  pane?: number
  rail?: number
  blind?: string
  stock?: number
}

/** Centres of n equal bays between two distances. */
export const spread = (n: number, l: number, r: number) =>
  Array.from({ length: n }, (_, i) => l + ((i + 0.5) * (r - l)) / n)

function dress(
  k: Kit,
  o: Opening,
  { look = 1, frame = paint, over, stone: tint = stone, ledge = tint, thin }: Floor,
  finish: string
) {
  const { x, w, sill, head, depth } = o,
    h = head - sill
  if (thin)
    k.at(0, 0, -depth, 0, () =>
      flush(k, x, sill, w, h, ...(typeof look === 'number' ? ([look, look > 2 ? 4 : 2] as Vec2) : look), frame)
    )
  else if (typeof look === 'number') sashWindow(k, x, sill + h / 2, -depth, w, h, look, frame)
  else lattice(k, o, look[0], look[1], frame)
  if (ledge && thin) {
    const [l, r, y] = [x - w / 2 - 0.1, x + w / 2 + 0.1, sill]
    quad(k, [l, y - 0.12, 0.12], [r, y - 0.12, 0.12], [r, y, 0.12], [l, y, 0.12], ledge)
    quad(k, [l, y, 0.12], [r, y, 0.12], [r, y, -depth], [l, y, -depth], ledge)
  } else if (ledge) k.box(x, sill - 0.05, 0.05, w + 0.2, 0.1, 0.16, ledge)
  if (over === 'flat') k.box(x, head + 0.11, 0.012, w + 0.3, 0.24, 0.05, tint)
  if (over === 'splay' || over === 'key') splay(k, x, head, w, 0.27, tint)
  if (over === 'key') k.box(x, head + 0.17, 0.03, 0.2, 0.38, 0.06, tint)
  if (over === 'arch' || over === 'round') {
    const rise = over === 'round' ? w / 2 : w * 0.14,
      curve = arch(x, head - rise, w, rise, over === 'round' ? ellipse : segment, thin ? 7 : 11)
    spandrel(k, curve, head, 0, finish)
    if (thin) {
      // Flat ring of voussoirs
      const outer = arch(x, head - rise, w + 0.44, rise + 0.22, over === 'round' ? ellipse : segment, 7)
      for (let i = 1; i < curve.length; i++)
        quad(
          k,
          [...curve[i - 1], 0.015],
          [...curve[i], 0.015],
          [...outer[i], 0.015],
          [...outer[i - 1], 0.015],
          tint
        )
    } else ribbon(k, curve, 0.2, 0.01, 0.05, tint)
  }
}

export function leaf(k: Kit, { x, w, sill, head, depth }: Opening, tint: string, light = true) {
  const z = -depth,
    top = Math.min(head, 2.15)
  panel(k, x, (sill + head) / 2, z, w, head - sill, tint)
  if (head - top > 0.25) panel(k, x, (head + top) / 2 + 0.02, z + 0.03, w - 0.14, head - top - 0.12, glass)
  k.box(x, top / 2, z + 0.03, w - 0.08, top, 0.05, tint)
  if (light) panel(k, x, 1.42, z + 0.065, w - 0.34, 1.15, 'glass:#5a666c')
  else for (const s of [-1, 1]) k.box(x + s * w * 0.2, 1.5, z + 0.06, w * 0.28, 0.85, 0.025, tint)
  k.box(x, 0.48, z + 0.06, w - 0.34, 0.5, 0.025, tint)
  k.box(x + w / 2 - 0.14, 1.05, z + 0.1, 0.04, 0.22, 0.06, 'metal:#b9a77d')
}

/** Shopfront with blank fascia, stall riser, stock behind the glass and recessed doors. */
function shop(k: Kit, s: Shop, low: number, lift: number) {
  const {
    span: [l, r],
    paint: tint,
    board = tint,
    stall = tint,
    pier = 0.26,
    piers = tint,
    doors = [],
    door = tint,
    sill = 0.5,
    head = 2.8,
    top = 3.5,
    pane = 1.3,
    rail = 0,
    blind,
    stock = 0,
  } = s
  const mid = (l + r) / 2,
    w = r - l,
    lights: Opening[] = []
  let u = l + pier
  for (const x of [...doors, Infinity]) {
    const end = Math.min(x - 0.6, r - pier)
    if (end - u > 0.35) lights.push(opening((u + end) / 2, end - u, sill, head, 0.2))
    u = x + 0.6
  }
  const entries = doors.map((x) => opening(x, 0.96, low, head, 0.65))
  wall(k, [l, 0], [r, 0], [low, top], tint, {
    holes: [...lights, ...entries].map((o) => ({ ...o, x: o.x - l })),
    lining: tint,
  })
  for (const [i, o] of lights.entries()) {
    const h = head - sill,
      n = Math.max(1, Math.round(o.w / pane)),
      y = (sill + head) / 2
    k.at(o.x, sill, -0.2, 0, () => shallowDisplay(k, o.w, h, stock + i))
    for (let j = 0; j <= n; j++)
      k.box(o.x + (j / n - 0.5) * (o.w - 0.06), y, -0.07, j % n ? 0.045 : 0.06, h, 0.07, tint)
    for (const v of [sill + 0.03, head - 0.03, ...(rail ? [rail] : [])])
      k.box(o.x, v, -0.07, o.w, 0.06, 0.07, tint)
    k.box(o.x, sill - 0.02, 0.05, o.w + 0.06, 0.07, 0.14, tint)
    if (stall !== tint) panel(k, o.x, (sill - 0.05 + low) / 2, 0.012, o.w, sill - 0.05 - low, stall)
  }
  for (const o of entries) {
    leaf(k, o, door)
    floor(k, lift, [o.x - 0.48, o.x + 0.48], [0, -0.65], 'flags:#b9b4a8')
  }
  for (const x of [l + pier / 2, r - pier / 2]) {
    k.box(x, (head + low) / 2, 0.05, pier, head - low, 0.12, piers)
    k.box(x, (head + top) / 2 - 0.02, 0.12, pier + 0.02, top - head - 0.04, 0.26, piers)
  }
  k.box(mid, (head + top) / 2, 0.07, w - 2 * pier, top - head - 0.14, 0.15, board)
  k.box(mid, top + 0.01, 0.15, w + 0.02, 0.09, 0.34, tint)
  if (blind) {
    const [a, b, y] = [l + pier, r - pier, head + 0.12]
    quad(k, [a, y - 0.62, 1.15], [b, y - 0.62, 1.15], [b, y, 0.16], [a, y, 0.16], blind)
    quad(k, [b, y - 0.62, 1.15], [a, y - 0.62, 1.15], [a, y, 0.16], [b, y, 0.16], blind)
    k.box(mid, y - 0.72, 1.15, b - a, 0.2, 0.02, blind)
  }
}

type Face = {
  floors?: Floor[]
  shops?: Shop[]
  doors?: Door[]
  /** Height of the pavement above the floor of the plot, for the paving in a recess. */
  lift?: number
  trim?: (w: number) => void
}
/** Wall with its windows, doors and shopfronts. */
export function front(
  k: Kit,
  p: Vec2,
  q: Vec2,
  [low, high]: Vec2,
  finish: string,
  { floors = [], shops = [], doors = [], lift = 0, trim }: Face = {}
) {
  const w = length(p, q),
    base = shops.length ? Math.max(...shops.map((s) => s.top ?? 3.5)) : low
  const holes = floors
    .filter((f) => !f.flat)
    .flatMap((f) => f.at.map((x) => ({ ...opening(x, f.w, f.sill, f.head, f.deep ?? 0.12), f })))
  const entries = doors.map((d) => ({ ...opening(d.x, d.w ?? 1, low, d.head ?? 2.4, d.deep ?? 0.25), d }))
  k.at(p[0], 0, p[1], yawOf(p, q), () => {
    const part = (l: number, r: number, from: number, to: number) => {
      if (r - l < 0.01 || to - from < 0.01) return
      const mine = [...holes, ...entries].filter(
        (o) => o.x > l && o.x < r && o.sill > from - 0.01 && o.head < to + 0.01
      )
      wall(k, [l, 0], [r, 0], [from, to], finish, {
        holes: mine.map((o) => ({ ...o, x: o.x - l })),
        lining: reveal,
      })
    }
    part(0, w, base, high)
    let u = 0
    for (const s of shops) {
      part(u, s.span[0], low, base)
      shop(k, s, low, lift)
      part(...s.span, s.top ?? 3.5, base)
      u = s.span[1]
    }
    if (shops.length) part(u, w, low, base)
    for (const o of holes) dress(k, o, o.f, finish)
    for (const { at, w, sill, head, look = 1, frame, flat } of floors)
      if (flat)
        for (const x of at)
          flush(k, x, sill, w, head - sill, ...(typeof look === 'number' ? ([look, 2] as Vec2) : look), frame)
    for (const o of entries) {
      leaf(k, o, o.d.paint, o.d.light)
      floor(k, lift, [o.x - o.w / 2, o.x + o.w / 2], [0, -o.depth], 'flags:#b9b4a8')
    }
    trim?.(w)
  })
}

export type Plan = [frontLeft: Vec2, frontRight: Vec2, backRight: Vec2, backLeft: Vec2]
export type Body = {
  plan: Plan
  foot: number
  /** Section from the street wall (0) to the back wall (1), as [distance, height]. */
  roof: Vec2[]
  slope?: string
  side: string
  /** Lowest visible height of each party wall. Leave it out where a neighbour hides the wall. */
  left?: number
  right?: number
  /** Windows of the back wall. False leaves the wall out. */
  rear?: Floor[] | false
  back?: Face
}
/** Roof, party walls and back of a building with four corners. */
export function body(
  k: Kit,
  { plan: [a, b, c, d], foot, roof, slope = slate, side, left, right, rear = [], back }: Body
) {
  const on = (p: Vec2, q: Vec2, t: number, y: number): P3 => [
    p[0] + (q[0] - p[0]) * t,
    y,
    p[1] + (q[1] - p[1]) * t,
  ]
  for (let i = 1; i < roof.length; i++) {
    const [[s, y], [t, v]] = [roof[i - 1], roof[i]]
    const finish = Math.abs(t - s) < 0.002 ? side : Math.abs(v - y) < 0.05 ? felt : slope
    sheet(k, [on(a, d, s, y), on(b, c, s, y), on(b, c, t, v), on(a, d, t, v)], finish)
    if (Math.abs(t - s) < 0.002) continue
    if (left !== undefined && Math.max(y, v) > left)
      sheet(
        k,
        [on(a, d, t, left), on(a, d, s, left), on(a, d, s, Math.max(y, left)), on(a, d, t, Math.max(v, left))],
        side
      )
    if (right !== undefined && Math.max(y, v) > right)
      sheet(
        k,
        [
          on(b, c, s, right),
          on(b, c, t, right),
          on(b, c, t, Math.max(v, right)),
          on(b, c, s, Math.max(y, right)),
        ],
        side
      )
  }
  if (rear)
    front(k, c, d, [foot, roof[roof.length - 1][1]], side, {
      floors: rear.map((f) => ({ ...f, flat: true })),
      ...back,
    })
}

/** Section of a pitched roof behind a parapet. */
export const parapet = (top: number, ridge: number, back: number, at = 0.5): Vec2[] => [
  [0, top],
  [0.035, top],
  [0.035, top - 0.55],
  [at, ridge],
  [1, back],
]

/** Stacks on party walls: distance along the front, depth, foot, top and pots. */
export function stacks(
  k: Kit,
  brick: string,
  list: [u: number, v: number, low: number, top: number, pots?: number][]
) {
  for (const [u, v, low, top, pots = 3] of list)
    k.at(u, 0, -v, Math.PI / 2, () => stack(k, 0, 0, low, top, brick, pots))
}

/** Dormer with its window at a height and depth on the roof. `run` is its depth back to the slope. */
export function dormer(
  k: Kit,
  [x, y, z]: P3,
  [w, h, run]: P3,
  {
    look = [2, 2],
    cheek = lead,
    cap = 'flat',
    frame = paint,
  }: { look?: Vec2; cheek?: string; cap?: 'flat' | 'gable'; frame?: string } = {}
) {
  k.at(x, 0, z, 0, () => {
    k.box(0, y + h / 2, -run / 2, w, h, run, cheek)
    lattice(k, opening(0, w - 0.1, y + 0.05, y + h - 0.05, -0.01), ...look, frame)
    if (cap === 'flat') return void k.box(0, y + h + 0.05, 0.1 - run / 2, w + 0.2, 0.1, run + 0.25, cheek)
    gablet(k, 0, y + h, 0, w + 0.24, w * 0.42, run + 0.7, frame, frame)
  })
}

/** Small gable over a dormer or a bay, with barge boards and its own roof. */
export function gablet(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  rise: number,
  run: number,
  face: string,
  barge: string,
  slope = slate
) {
  const r = w / 2,
    out = z + 0.16
  k.tri([x - r, y, z + 0.01], [x + r, y, z + 0.01], [x, y + rise, z + 0.01], face)
  sheet(
    k,
    [
      [x - r - 0.08, y - 0.06, z - run],
      [x - r - 0.08, y - 0.06, out],
      [x, y + rise + 0.03, out],
      [x, y + rise + 0.03, z - run],
    ],
    slope
  )
  sheet(
    k,
    [
      [x + r + 0.08, y - 0.06, out],
      [x + r + 0.08, y - 0.06, z - run],
      [x, y + rise + 0.03, z - run],
      [x, y + rise + 0.03, out],
    ],
    slope
  )
  const long = Math.hypot(r + 0.08, rise + 0.09)
  for (const s of [-1, 1])
    k.box(
      x + (s * r) / 2,
      y + rise / 2 - 0.07,
      out - 0.02,
      long,
      0.16,
      0.05,
      barge,
      0,
      0,
      -s * Math.atan2(rise + 0.09, r + 0.08)
    )
}

/** Continuous band, gutter or cornice across a front. */
export const band = (k: Kit, w: number, y: number, tall: number, out: number, tint: string, l = 0) =>
  k.box((l + w) / 2, y, out / 2, w - l, tall, out, tint)

/** Coping over the parapet of a front. */
export const cope = (k: Kit, p: Vec2, q: Vec2, y: number, tint = stone) => coping(k, p, q, y, tint)
export { felt, glass, lead, volume }
