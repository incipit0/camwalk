import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, dim, face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import {
  bayRing,
  cheeks,
  clip,
  frontBays,
  porchBox,
  porchCheeks,
  porchSides,
  roofHeight,
  type HomePlan,
  type PlacedBay,
} from './homePlan'
import { alongEdge, bayRoof, gablet, tiles } from './homeRoof'
import type { DoorStyle } from './homeTypes'
import {
  backWindow,
  bayPier,
  brickSide,
  paintBalcony,
  paintFret,
  mouldBay,
  skirtBay,
  smallPanes,
  stainedGlass,
  turretOver,
} from './homeVilla'

export const glass = 'glass:#354153'
// Curtains, blinds and lit walls behind the panes differ from room to room.
const rooms = [
  glass,
  'glass:#4a545b',
  'glass:#2f3a49',
  'glass:#626a6b',
  glass,
  'glass:#3d4a57',
  'glass:#767a76',
]
/** Height of a painted foot over the datum. */
export const plinthHigh = 0.38
export const room = (n: number) => rooms[Math.abs(Math.floor(n)) % rooms.length]
const white = '#f0efea'
const lead = '#6b6e70'

export type Hole = {
  kind: 'window' | 'door' | 'arch' | 'recess' | 'round' | 'passage' | 'shop'
  /** Centre along the wall, seen from outside. */
  x: number
  w: number
  low: number
  top: number
  deep: number
  lights: number
  /** Small windows at the back and side get fewer pieces. */
  plain?: boolean
  style?: DoorStyle
  colour?: string
  /** An open passage with a round head, and one which comes out at the back. */
  arch?: boolean
  through?: boolean
  /** Height of a passage at the back, where that is lower. */
  end?: number
  /** Height left for a lintel under a low roof. */
  room?: number
}

// Cut the openings out of the wall in courses. The brickwork runs on round
// them, and every opening has reveals as deep as its frame.
export function paintWall(
  k: Kit,
  {
    w,
    base,
    tops,
    holes = [],
    paint,
    phase = 0,
  }: { w: number; base: number; tops: Vec2[]; holes?: Hole[]; paint: (y: number) => Coat; phase?: number }
) {
  const flatTop = Math.min(...tops.map((t) => t[1]))
  const splash = Math.min(base + 0.75, flatTop)
  const courses = [base, splash, flatTop]
  for (const h of holes) courses.push(h.low, h.top)
  for (let y = 0.5; y < flatTop; y += 0.05) if (paint(y) !== paint(y - 0.05)) courses.push(y - 0.025)
  const ys = courses.filter((y) => y >= base && y <= flatTop).sort((a, b) => a - b)
  const light = (y: number) => 0.8 + 0.2 * Math.min(1, Math.max(0, (y - base) / 0.75))
  const sorted = holes.slice().sort((a, b) => a.x - b.x)
  for (let i = 1; i < ys.length; i++) {
    const [low, high] = [ys[i - 1], ys[i]]
    if (high - low < 1e-4) continue
    const c = paint((low + high) / 2)
    let from = 0
    const pier = (to: number) => {
      if (to - from > 1e-4) panel(k, from, to, low, high, 0, c, phase, light(low), light(high))
    }
    for (const h of sorted) {
      if (h.low >= high - 1e-4 || h.top <= low + 1e-4) continue
      pier(h.x - h.w / 2)
      from = h.x + h.w / 2
    }
    pier(w)
  }
  // Gables above the level part. A wall with several of them has a valley between each two.
  const valleys = tops.flatMap(([, y], i) => (tops[i - 1]?.[1] > y && tops[i + 1]?.[1] > y ? [i] : []))
  for (const [n, end] of [...valleys, tops.length - 1].entries()) {
    const line = tops.slice(valleys[n - 1] ?? 0, end + 1)
    const ring: Point[] = [
      [line[0][0], flatTop, 0],
      [line.at(-1)![0], flatTop, 0],
    ]
    for (const [x, y] of line.slice().reverse()) if (y > flatTop + 0.004) ring.push([x, y, 0])
    if (ring.length > 2 && holes.some((h) => h.top > flatTop + 1e-4)) {
      // Cut it round the windows which stand in it.
      const levels = [flatTop, ...holes.flatMap((h) => [h.low, h.top]), Math.max(...line.map((t) => t[1]))]
        .filter((y) => y >= flatTop)
        .sort((a, b) => a - b)
      const outline = ring.map(([x, y]): Vec2 => [x, y])
      const c = paint(flatTop + 0.1)
      for (let i = 1; i < levels.length; i++) {
        const [low, high] = [levels[i - 1], levels[i]]
        if (high - low < 1e-4) continue
        const inBand = clip(clip(outline, [0, 1, -low]), [0, -1, high])
        let from = 0
        const part = (to: number) => {
          const piece = to - from > 1e-4 ? clip(clip(inBand, [1, 0, -from]), [-1, 0, to]) : []
          if (piece.length)
            face(
              k,
              piece.map(([x, y]): Point => [x, y, 0]),
              c,
              piece.map(([x, y]): Vec2 => [x + phase, y])
            )
        }
        for (const h of sorted) {
          if (h.low >= high - 1e-4 || h.top <= low + 1e-4) continue
          part(h.x - h.w / 2)
          from = h.x + h.w / 2
        }
        part(w)
      }
    } else if (ring.length > 2)
      face(
        k,
        ring,
        paint(flatTop + 0.1),
        ring.map(([x, y]) => [x + phase, y])
      )
  }
  for (const { kind, x, w: wide, low: a, top: b, deep } of holes) {
    if (kind === 'passage') continue
    const l = x - wide / 2,
      r = x + wide / 2,
      z = -deep
    const side = shaded(paint((a + b) / 2), 0.78),
      head = shaded(paint(b), 0.52)
    const uv: Vec2[] = [
      [0, b],
      [0, a],
      [deep, a],
      [deep, b],
    ]
    face(
      k,
      [
        [l, b, 0],
        [l, a, 0],
        [l, a, z],
        [l, b, z],
      ],
      side,
      uv,
      [1, 1, 0.75, 0.75]
    )
    face(
      k,
      [
        [r, a, 0],
        [r, b, 0],
        [r, b, z],
        [r, a, z],
      ],
      side,
      [uv[1], uv[0], uv[3], uv[2]],
      [1, 1, 0.75, 0.75]
    )
    face(
      k,
      [
        [r, b, 0],
        [l, b, 0],
        [l, b, z],
        [r, b, z],
      ],
      head,
      [
        [r, 0],
        [l, 0],
        [l, deep],
        [r, deep],
      ]
    )
    face(
      k,
      [
        [l, a, 0],
        [r, a, 0],
        [r, a, z],
        [l, a, z],
      ],
      side,
      [
        [l, 0],
        [r, 0],
        [r, deep],
        [l, deep],
      ]
    )
  }
}

type Glazing = NonNullable<HomePlan['options']['glazing']>
/** Glazing bar about its centre. Its front and its two long sides are all that shows. */
function bar(k: Kit, x: number, y: number, z: number, w: number, h: number, deep: number, tint: string) {
  const [l, r, b, t] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2],
    [near, back] = [z + deep / 2, z - deep / 2]
  const quad = (a: Point, c: Point, d: Point, e: Point) => {
    k.tri(a, c, d, tint)
    k.tri(a, d, e, tint)
  }
  sheet(k, l, r, b, t, near, tint)
  if (h > w) {
    quad([l, b, back], [l, b, near], [l, t, near], [l, t, back])
    quad([r, b, near], [r, b, back], [r, t, back], [r, t, near])
  } else {
    quad([l, t, near], [r, t, near], [r, t, back], [l, t, back])
    quad([l, b, back], [r, b, back], [r, b, near], [l, b, near])
  }
}
// White plastic or painted timber casement. The panes lie behind the frame.
export function casement(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  lights: number,
  glazing: Glazing,
  frame = white,
  seed = 0,
  /** Width of the frame of a bay, where the panes of the next side would come through behind it. */
  corner?: number
) {
  const f = corner ?? 0.055,
    deep = 0.075,
    within = corner ? corner - 0.002 : 0.02
  const y = low + h / 2
  sheet(k, x - w / 2 + within, x + w / 2 - within, low + 0.02, low + h - 0.02, z, room(seed + x * 7 + low * 3))
  for (const s of [-1, 1]) {
    bar(k, x + s * (w / 2 - f / 2), y, z + deep / 2, f, h, deep, frame)
    bar(k, x, y + s * (h / 2 - f / 2), z + deep / 2, w - 2 * f, f, deep, frame)
  }
  if (lights < 1) return
  // Fixed lights in the middle of a wide window are a little wider.
  const parts = Array.from({ length: lights }, (_, i) => (lights > 2 && i && i < lights - 1 ? 1.35 : 1))
  const total = parts.reduce((s, n) => s + n, 0)
  const inner = w - 2 * f
  let at = x - inner / 2
  const transom = low + h - Math.min(0.4, h * 0.31)
  const top = (i: number) =>
    glazing === 'top' ||
    (glazing === 'mixed' && (lights === 1 || (lights === 2 ? i === seed % 2 : i === 0 || i === lights - 1)))
  if (glazing === 'top') bar(k, x, transom, z + 0.03, inner, 0.05, 0.062, frame)
  parts.forEach((n, i) => {
    const wide = (inner * n) / total
    if (i) bar(k, at, y, z + 0.032, 0.062, h - 2 * f, 0.066, frame)
    if (top(i) && glazing !== 'top') bar(k, at + wide / 2, transom, z + 0.03, wide - 0.05, 0.05, 0.06, frame)
    if (glazing === 'bars') {
      for (const s of [1, 2])
        sheet(k, at, at + wide, low + (h * s) / 3 - 0.012, low + (h * s) / 3 + 0.012, z + 0.02, frame)
      sheet(k, at + wide / 2 - 0.012, at + wide / 2 + 0.012, low + f, low + h - f, z + 0.021, frame)
    }
    at += wide
  })
}

/** Pair of sliding sashes with their panes behind the frame. One or two lights across each. */
function sashes(k: Kit, x: number, y: number, z: number, w: number, h: number, lights: 1 | 2, frame: string) {
  const f = 0.053,
    inner = w - 2 * f
  for (const s of [-1, 1]) {
    bar(k, x + s * (w / 2 - f / 2), y, z + 0.034, f, h, 0.07, frame)
    bar(k, x, y + s * (h / 2 - f / 2), z + 0.03, inner, f, 0.066, frame)
    // The upper sash slides in front of the lower one.
    const [low, high] = s < 0 ? [y - h / 2 + f, y] : [y, y + h / 2 - f]
    const face = z + (s < 0 ? 0.004 : 0.026)
    sheet(k, x - inner / 2, x + inner / 2, low, high, face, s < 0 ? 'glass:#2e3643' : 'glass:#354153')
    if (lights > 1) sheet(k, x - 0.012, x + 0.012, low, high, face + 0.012, frame)
  }
  bar(k, x, y, z + 0.034, inner, 0.062, 0.062, frame)
}

/** Window in a wall of the given width. */
export function paintWindow(k: Kit, plan: HomePlan, o: Hole, wall: number) {
  const { options, far, seed } = plan
  const { glazing = 'mixed', frame = white, sill, lintel, jambs, camber } = options
  const { x, w, low, top, deep, lights } = o
  const h = top - low
  if (far) {
    // Flush panes are enough at this distance.
    k.box(x, low + h / 2, 0.012, w, h, 0.05, frame)
    const n = Math.max(1, Math.min(3, lights))
    for (let i = 0; i < n; i++)
      sheet(
        k,
        x - w / 2 + 0.06 + (i * (w - 0.06)) / n,
        x - w / 2 + ((i + 1) * (w - 0.06)) / n,
        low + 0.07,
        top - 0.07,
        0.04,
        glass
      )
    return
  }
  if (!lights) {
    sheet(k, x - w / 2, x + w / 2, low, top, -deep, frame)
    return
  }
  if (o.plain && options.flatBacks) {
    backWindow(k, o, frame, glazing === 'sash', seed)
    k.box(x, low - 0.028, 0.02, w + 0.09, 0.055, 0.08, sill ?? frame)
    if (lintel) paintHead(k, x - w / 2 - 0.1, x + w / 2 + 0.1, top, coat(lintel), false, x, o.room)
    return
  }
  if (glazing === 'sash') {
    const pairs = Math.max(1, lights)
    const each = (w - (pairs - 1) * 0.1) / pairs
    for (let i = 0; i < pairs; i++) {
      const at = x + (i - (pairs - 1) / 2) * (each + 0.1)
      if (o.plain) casement(k, at, low, each, h, -deep, 1, 'top', frame, seed)
      else sashes(k, at, low + h / 2, -deep, each, h, seed % 3 ? 1 : 2, frame)
      if (i) k.box(at - each / 2 - 0.05, low + h / 2, -deep / 2, 0.12, h, deep + 0.02, options.sill ?? frame)
      if (options.panes && !o.plain)
        smallPanes(
          k,
          options.panes,
          { x: at, w: each, low, top, z: -deep + 0.04, lights: 1, sash: true },
          frame
        )
    }
  } else {
    casement(k, x, low, w, h, -deep, lights, o.plain ? 'mixed' : glazing, frame, seed)
    if (options.panes && !o.plain && glazing === 'top')
      smallPanes(k, options.panes, { x, w, low, top, z: -deep + 0.02, lights, sash: false }, frame)
  }
  k.box(x, low - 0.028, 0.045 - deep / 2, w + 0.09, 0.055, deep + 0.09, sill ?? frame)
  if (lintel) paintHead(k, x - w / 2 - 0.1, x + w / 2 + 0.1, top, coat(lintel), camber && !o.plain, x, o.room)
  if (!jambs || o.plain) return
  const brick = coat(jambs)
  for (const s of [-1, 1]) {
    // A header and a stretcher in turn, three courses each. They end at the corner.
    const at = (out: number) => Math.max(0, Math.min(wall, x + s * out))
    const strip = (from: number, to: number, y: number, up: number) => {
      const [l, r] = [at(from), at(to)].sort((a, b) => a - b)
      if (r - l > 0.01) panel(k, l, r, y, up, 0.01, brick, x)
    }
    strip(w / 2, w / 2 + 0.11, low, top)
    for (let y = low; y < top - 0.05; y += 0.45) strip(w / 2 + 0.11, w / 2 + 0.22, y, Math.min(top, y + 0.225))
  }
}
/** Flat head over an opening. A camber lifts the middle of its top. */
export function paintHead(
  k: Kit,
  l: number,
  r: number,
  y: number,
  paint: Coat,
  camber = false,
  phase = 0,
  high = 0.21
) {
  if (high < 0.03) return
  if (!camber || high < 0.21) return panel(k, l, r, y, y + high, 0.012, paint, phase)
  const m = (l + r) / 2,
    q = (r - l) / 4
  const line: Vec2[] = [
    [l, y],
    [r, y],
    [r, y + 0.18],
    [m + q, y + 0.222],
    [m, y + 0.235],
    [m - q, y + 0.222],
    [l, y + 0.18],
  ]
  face(
    k,
    line.map(([x, h]): Point => [x, h, 0.012]),
    paint,
    line.map(([x, h]) => [x + phase, h])
  )
}

const paints = [
  '#e8e7e1',
  '#26384d',
  '#7c2528',
  '#2b4537',
  '#3a3e42',
  '#1f2022',
  '#e8e7e1',
  '#6b8393',
  '#5b3a28',
]
const garages = ['#d9d7cf', '#77807b', '#4a6353', '#8b8a86', '#e2e0d9', '#6d5140']
// A door in its frame. Y starts at the threshold and the leaf stands at z.
function leaf(
  k: Kit,
  plan: HomePlan,
  x: number,
  y: number,
  w: number,
  high: number,
  z: number,
  style: DoorStyle,
  colour?: string
) {
  const { options, seed, far } = plan
  const paint =
    colour ??
    options.paint ??
    (style === 'garage' ? garages[seed % garages.length] : paints[seed % paints.length])
  const frame = options.frame ?? white
  if (style === 'garage') {
    k.box(x, y + high / 2, z + 0.03, w, high, 0.06, paint)
    for (let i = 1; i < 7 && !far; i++)
      sheet(
        k,
        x - w / 2 + 0.05,
        x + w / 2 - 0.05,
        y + (high * i) / 7,
        y + (high * i) / 7 + 0.022,
        z + 0.064,
        dim(paint, 0.72)
      )
    return
  }
  // A wide boarded door is a pair of leaves and has no window beside it.
  const pair = style === 'plank' && w > 1.3
  const beside = w > 1.3 && !pair ? w - 1.02 : 0
  // The leaf fills the frame. A slit beside it would show the garden behind the house.
  const door = beside ? 0.9 : w - 0.12
  const cx = x + (plan.side >= 0 ? -1 : 1) * (beside / 2)
  if (far) {
    k.box(x, y + high / 2, z + 0.02, w, high, 0.05, frame)
    sheet(k, cx - door / 2, cx + door / 2, y, y + 2, z + 0.05, paint)
    return
  }
  const tall = Math.min(2, high - 0.06)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), y + high / 2, z + 0.045, 0.06, high, 0.09, frame)
  // A little room over the head is more frame. More of it is a fanlight.
  const head = high > tall + 0.15 ? 0.06 : high - tall
  k.box(x, y + tall + head / 2, z + 0.045, w - 0.12, head, 0.09, frame)
  if (high > tall + 0.15) {
    sheet(k, x - w / 2 + 0.05, x + w / 2 - 0.05, y + tall + 0.05, y + high, z + 0.02, glass)
    k.box(x, y + high - 0.03, z + 0.045, w - 0.12, 0.06, 0.09, frame)
  }
  if (beside) {
    const turn = plan.side >= 0 ? 1 : -1
    const sx = cx + turn * (door / 2 + 0.03 + beside / 2)
    k.box(cx + turn * (door / 2 + 0.03), y + tall / 2, z + 0.045, 0.06, tall, 0.09, frame)
    k.box(sx, y + 0.35, z + 0.03, beside - 0.02, 0.7, 0.05, frame)
    sheet(k, sx - beside / 2 + 0.01, sx + beside / 2 - 0.01, y + 0.7, y + tall, z + 0.02, glass)
  }
  k.box(cx, y + tall / 2, z + 0.025, door, tall, 0.05, paint)
  const front = z + 0.052
  const pane = (l: number, r: number, b: number, t: number) => {
    sheet(k, cx + l - 0.022, cx + r + 0.022, y + b - 0.022, y + t + 0.022, front, frame)
    sheet(k, cx + l, cx + r, y + b, y + t, front + 0.004, 'glass:#4b5a66')
  }
  const sunk = (l: number, r: number, b: number, t: number) => {
    // Two thin edges read as a moulded panel in raking light.
    sheet(k, cx + l, cx + r, y + b, y + t, front, dim(paint, 0.8))
    sheet(k, cx + l + 0.022, cx + r - 0.022, y + b + 0.03, y + t - 0.012, front + 0.003, paint)
  }
  if (style === 'half') {
    pane(-0.27, 0.27, 1.02, 1.8)
    sunk(-0.27, 0.27, 0.2, 0.84)
  } else if (style === 'tall') {
    for (const s of [-1, 1]) pane(s * 0.19 - 0.085, s * 0.19 + 0.085, 0.42, 1.8)
  } else if (style === 'fan') {
    pane(-0.24, 0.24, 1.55, 1.8)
    for (const s of [-1, 1]) {
      sunk(s * 0.19 - 0.12, s * 0.19 + 0.12, 0.2, 0.78)
      sunk(s * 0.19 - 0.12, s * 0.19 + 0.12, 0.95, 1.45)
    }
  } else if (style === 'stained') {
    sheet(k, cx - 0.31, cx + 0.31, y + 0.98, y + tall - 0.12, front, frame)
    stainedGlass(k, cx, y + 1.02, y + tall - 0.16, 0.54, front + 0.004, seed)
    for (const s of [-1, 1]) sunk(s * 0.19 - 0.12, s * 0.19 + 0.12, 0.2, 0.82)
  } else if (style === 'plank') {
    const joints = pair ? Math.round(door / 0.3) : 2
    for (let i = -joints; i <= joints; i++) {
      const half = pair && !i ? 0.012 : 0.006
      sheet(k, cx + i * 0.15 - half, cx + i * 0.15 + half, y + 0.05, y + tall - 0.05, front, dim(paint, 0.6))
    }
    if (pair) {
      // Strap hinges and a hasp in place of a letter plate.
      for (const s of [-1, 1])
        for (const h of [0.3, tall - 0.3])
          k.box(cx + s * (door / 2 - 0.24), y + h, front + 0.006, 0.46, 0.05, 0.014, '#3a3c3d')
      k.box(cx, y + 1.05, front + 0.012, 0.16, 0.05, 0.026, '#3a3c3d')
      return
    }
  } else
    for (const s of [-1, 1]) {
      sunk(s * 0.19 - 0.12, s * 0.19 + 0.12, 0.2, 0.82)
      if (seed % 2) pane(s * 0.19 - 0.1, s * 0.19 + 0.1, 1.05, 1.78)
      else sunk(s * 0.19 - 0.12, s * 0.19 + 0.12, 1.02, 1.82)
    }
  k.box(cx, y + 0.93, front + 0.008, 0.25, 0.045, 0.018, 'metal:#b7b2a4')
  k.box(cx + plan.side * -0.34 || cx + 0.34, y + 1.02, front + 0.022, 0.035, 0.15, 0.05, 'metal:#b7b2a4')
}
const arcSteps = 8
// Not a division by the constant. Its short name in the bundle can be `of`, and
// Vite reads `of/2` as the start of a regular expression.
const crown = arcSteps * 0.5
/** Fill the corners over a round head of the given radius. */
export function spandrels(k: Kit, x: number, spring: number, r: number, wall: Coat, z = 0) {
  for (const s of [0, 1]) {
    const corner: Vec2 = [x + (s ? r : -r), spring + r]
    const from = s ? crown : 0
    for (let i = from; i < from + crown; i++) {
      const [a, b] = [arc(x, spring, r, i), arc(x, spring, r, i + 1)]
      const at = (p: Vec2): Point => [p[0], p[1], z]
      face(k, [at(a), at(b), at(corner)], wall, [a, b, corner])
    }
  }
}
function arc(x: number, spring: number, radius: number, i: number): Vec2 {
  const t = Math.PI - (i * Math.PI) / arcSteps
  return [x + radius * Math.cos(t), spring + radius * Math.sin(t)]
}
/** Ring of bricks round the head, with its soffit running back to `deep`. A coat of render or paint hides them. */
export function voussoirs(k: Kit, x: number, spring: number, r: number, deep: number, brick: Coat, wall: Coat) {
  const hidden = brick.tint === wall.tint && !/^(brick|stock):/.test(brick.tint)
  const proud = hidden ? 0 : 0.02,
    ring = 0.225
  for (let i = 0; i < arcSteps; i++) {
    const [a, b] = [arc(x, spring, r, i), arc(x, spring, r, i + 1)],
      [c, d] = [arc(x, spring, r + ring, i + 1), arc(x, spring, r + ring, i)]
    const at = (p: Vec2, z: number): Point => [p[0], p[1], z]
    // Turn the scan so that the joints point to the centre.
    const t = (i * Math.PI * r) / arcSteps,
      u = ((i + 1) * Math.PI * r) / arcSteps
    if (!hidden)
      face(k, [at(a, proud), at(b, proud), at(c, proud), at(d, proud)], shaded(brick, i % 2 ? 0.94 : 1.02), [
        [0, t],
        [0, u],
        [ring, u],
        [ring, t],
      ])
    face(k, [at(b, proud), at(a, proud), at(a, -deep), at(b, -deep)], shaded(brick, 0.55), [
      [0, u],
      [0, t],
      [deep, t],
      [deep, u],
    ])
  }
}
// Brick sides, a pale soffit and a paved floor. A passage without a way out
// ends at a lit wall with a door. Daylight falls off towards the middle.
function paintPassage(k: Kit, plan: HomePlan, o: Hole, wall: Coat) {
  const { x, w, low, top, deep, arch, through, end = top } = o
  if (plan.far) return sheet(k, x - w / 2, x + w / 2, low, top, 0.012, '#46433e')
  if (arch) {
    const r = w / 2
    spandrels(k, x, top - r, r, wall)
    voussoirs(k, x, top - r, r, 0.2, coat(plan.options.quoins ?? plan.options.wall ?? 'brick'), wall)
  }
  // The front draws all of it.
  if (deep < 0.1) return
  const stops = through ? [0, deep * 0.3, deep * 0.7, deep] : [0, deep * 0.5, deep]
  const light = through ? [0.92, 0.6, 0.6, 0.92] : [0.92, 0.62, 0.5]
  for (let i = 1; i < stops.length; i++) {
    const [a, b, s, t] = [stops[i - 1], stops[i], light[i - 1], light[i]]
    for (const side of [-1, 1]) {
      const u = x + (side * w) / 2
      const near: [Point, Point] = [
          [u, low, -a],
          [u, top, -a],
        ],
        back: [Point, Point] = [
          [u, low, -b],
          [u, top, -b],
        ]
      if (side < 0)
        face(
          k,
          [near[0], back[0], back[1], near[1]],
          wall,
          [
            [a, low],
            [b, low],
            [b, top],
            [a, top],
          ],
          [s, t, t, s]
        )
      else
        face(
          k,
          [back[0], near[0], near[1], back[1]],
          wall,
          [
            [b, low],
            [a, low],
            [a, top],
            [b, top],
          ],
          [t, s, s, t]
        )
    }
    const [l, r] = [x - w / 2, x + w / 2]
    const floor: Vec2[] = [
      [l, a],
      [r, a],
      [r, b],
      [l, b],
    ]
    face(
      k,
      [
        [r, top, -a],
        [l, top, -a],
        [l, top, -b],
        [r, top, -b],
      ],
      flat('#c4beb0', 0.8),
      floor,
      [s, s, t, t]
    )
    face(
      k,
      [
        [l, low, -a],
        [r, low, -a],
        [r, low, -b],
        [l, low, -b],
      ],
      flat('asphalt:#a19d96'),
      floor,
      [s, s, t, t]
    )
  }
  if (through) {
    if (end < top - 0.01) panel(k, x - w / 2, x + w / 2, end, top, -deep, shaded(wall, 0.8))
    return
  }
  panel(k, x - w / 2, x + w / 2, low, top, -deep, shaded(wall, 0.62))
  if (w > 1.3) leaf(k, plan, x + w / 2 - 0.65, low + 0.02, 0.96, 2.06, -deep + 0.01, 'half')
}
/** Door or passage in its opening, with the step in front. */
export function paintDoor(k: Kit, plan: HomePlan, o: Hole, wall: (y: number) => Coat) {
  const { options, far } = plan
  const { x, w, low, top, deep } = o
  const style = o.style ?? options.doorStyle ?? 'half'
  if (o.kind === 'passage') return paintPassage(k, plan, o, wall(top - 0.1))
  if (o.kind === 'door') {
    leaf(k, plan, x, low, w, top - low, -deep, style, o.colour)
    if (style !== 'garage' && !far) k.box(x, low - 0.07, 0.05, w + 0.16, 0.14, 0.38, '#a9a397')
    return
  }
  const brick = coat(options.quoins ?? options.wall ?? 'brick')
  const high = top - low,
    r = w / 2
  if (o.kind === 'round') {
    // The top pane of the frame shows as a half-round fanlight.
    leaf(k, plan, x, low, w, high, -deep, style)
    k.box(x, low - 0.07, 0.05, w + 0.16, 0.14, 0.38, '#a9a397')
    const around = wall(top - 0.1),
      ring = coat(options.lintel ?? options.quoins ?? options.wall ?? 'brick')
    spandrels(k, x, top - r, r, around)
    voussoirs(k, x, top - r, r, deep, ring, around)
    if (options.keystone) k.box(x, top + 0.13, 0.03, 0.17, 0.34, 0.09, ring.tint)
    return
  }
  // Inner wall of the porch with the door in a glazed screen.
  const inner = coat(options.upper ?? 'render')
  panel(k, x - w / 2, x + w / 2, low, top, -deep + 0.002, shaded(inner, 0.7))
  leaf(k, plan, x, low, Math.min(1.02, w - 0.1), Math.min(high - 0.08, 2.32), -deep + 0.01, style)
  k.box(x, low - 0.05, 0, w - 0.02, 0.1, 0.34, '#8e4a38')
  if (o.kind === 'recess') return
  const around = wall(top - 0.1)
  spandrels(k, x, top - r, r, around)
  voussoirs(k, x, top - r, r, deep, brick, around)
}

/** Roof, posts or glazing in front of the door. */
export function paintPorch(k: Kit, plan: HomePlan, threshold: number) {
  const { options, door, wide, side, bay, far, seed } = plan
  const { porch = 'none', trim = '#e9e8e1', hood } = options
  if (porch === 'balcony') return paintBalcony(k, plan, threshold)
  const slab = hood?.startsWith('#') ? hood : '#5c5854'
  const cover = !hood || hood.startsWith('#') ? (options.cover ?? 'plain') : hood
  if (porch === 'hood') {
    const y = threshold + 2.36
    k.box(door, y, 0.36, 1.42, 0.09, 0.76, hood ? slab : '#e5e3da')
    if (!far) for (const s of [-1, 1]) k.box(door + s * 0.58, y - 0.2, 0.17, 0.05, 0.42, 0.05, trim, -0.72)
    return
  }
  if (porch === 'cheeks') {
    // The brick of the house runs on round both side walls under one slab.
    const brick = coat(options.sides ?? options.wall ?? 'brick')
    const { out, high } = cheeks
    const sides = porchCheeks(plan)
    for (const [l, r] of sides) {
      const ring: Vec2[] = [
        [l, 0],
        [l, out],
        [r, out],
        [r, 0],
      ]
      for (let i = 1; i < ring.length; i++)
        onFacet(k, ring[i - 1], ring[i], (w) => panel(k, 0, w, threshold - 0.35, threshold + high, 0, brick, l))
    }
    const [l, r] = [sides[0][0] - 0.08, sides[1][1] + 0.08]
    k.box((l + r) / 2, threshold + high + 0.08, (out + 0.12) / 2, r - l, 0.16, out + 0.12, slab)
    return
  }
  if (porch === 'canopy') {
    // Over the door and on to the end of the ground-floor window.
    const windows = (options.lower ?? []).map(([at, w]): Vec2 => {
      const c = side > 0 ? wide * (1 - at) : wide * at
      return [c - w / 2, c + w / 2]
    })
    const from = Math.max(0.06, Math.min(door - 0.7, ...windows.map((w) => w[0] - 0.12))),
      to = Math.min(wide - 0.06, Math.max(door + 0.7, ...windows.map((w) => w[1] + 0.12)))
    k.box((from + to) / 2, threshold + 2.4, 0.3, to - from, 0.1, 0.62, hood ? slab : '#d8d5cb')
    return
  }
  if (porch === 'gable') {
    const half = 0.82,
      out = 0.85,
      y = threshold + 2.28,
      high = 0.62
    const slope = high / half
    const turn = Math.atan(slope)
    for (const s of [-1, 1]) {
      const a: Point = [door + s * half, y, 0],
        b: Point = [door + s * half, y, out],
        c: Point = [door, y + high, out],
        d: Point = [door, y + high, 0]
      const run = Math.hypot(half, high)
      const corners = s > 0 ? [b, a, d, c] : [a, b, c, d]
      face(
        k,
        corners,
        coat(cover),
        s > 0
          ? [
              [out, 0],
              [0, 0],
              [0, run],
              [out, run],
            ]
          : [
              [0, 0],
              [out, 0],
              [out, run],
              [0, run],
            ]
      )
      k.box(door + (s * half) / 2, y + high / 2 - 0.04, out, run + 0.06, 0.12, 0.04, trim, 0, 0, -s * turn)
      if (!far) {
        k.box(door + s * (half - 0.12), y - 0.04, out / 2, 0.07, 0.08, out, trim)
        k.box(door + s * (half - 0.12), y - 0.36, 0.28, 0.07, 0.75, 0.07, trim, -0.75)
      }
    }
    k.tri(
      [door - half + 0.1, y, out - 0.05],
      [door + half - 0.1, y, out - 0.05],
      [door, y + high - 0.1, out - 0.05],
      trim
    )
    return
  }
  if (porch === 'lean') {
    const over = bay && bay.storeys === 1
    let from = Math.max(0.03, Math.min(door - 0.78, over ? bay.centre - bay.wide / 2 - 0.12 : door)),
      to = Math.min(wide - 0.03, Math.max(door + 0.78, over ? bay.centre + bay.wide / 2 + 0.12 : door))
    // Along a row the roofs of two homes meet at the party wall.
    const [before, after] = plan.joined.map((next) => {
      if (!over || typeof next === 'boolean' || next.options.porch !== 'lean') return false
      return !!next.bay && next.bay.storeys === 1 && Math.abs(next.bay.out - bay.out) < 0.1
    })
    if (before && from < 0.5) from = 0
    if (after && to > wide - 0.5) to = wide
    const out = over ? bay.out + 0.24 : 0.9
    leanRoof(k, plan, from, to, out, threshold + 2.36, threshold + 2.36 + out * 0.62, cover)
    if (options.fret) paintFret(k, plan, threshold, threshold + 2.34)
    else if (!over && !far)
      for (const s of [-1, 1]) k.box(door + s * 0.62, threshold + 2.02, 0.26, 0.07, 0.72, 0.07, trim, -0.78)
    return
  }
  if (porch === 'glazed') {
    const { out, high } = porchBox
    const [l, r] = porchSides(plan)
    const door = (l + r) / 2,
      w = r - l
    const base = coat(options.porchBase ?? (seed % 2 ? (options.wall ?? 'brick') : 'render'))
    const frame = options.frame ?? white
    if (far) {
      k.box(door, threshold + high / 2, out / 2, w, high, out, frame)
      k.box(door, threshold + high * 0.62, out / 2, w - 0.3, high * 0.55, out + 0.04, 'glass:#354153')
      k.box(door, threshold + high, out / 2, w + 0.2, 0.17, out + 0.12, trim)
      return
    }
    const ring: [Vec2, Vec2, boolean][] = [
      [[door - w / 2, 0], [door - w / 2, out], false],
      [[door - w / 2, out], [door + w / 2, out], true],
      [[door + w / 2, out], [door + w / 2, 0], false],
    ]
    for (const [a, b, front] of ring)
      onFacet(k, a, b, (l) => {
        if (front) {
          for (const s of [0, 1]) {
            const x0 = s ? l / 2 + 0.5 : 0,
              x1 = s ? l : l / 2 - 0.5
            panel(k, x0, x1, threshold - 0.3, threshold + 0.6, 0, base)
            casement(
              k,
              (x0 + x1) / 2,
              threshold + 0.6,
              x1 - x0,
              high - 0.72,
              -0.06,
              1,
              'plain',
              frame,
              0,
              0.062
            )
          }
          leaf(k, plan, l / 2, threshold, 1, high - 0.12, -0.06, 'tall')
          k.box(l / 2, threshold - 0.07, 0.12, 1.1, 0.14, 0.34, '#a9a397')
        } else {
          panel(k, 0, l, threshold - 0.3, threshold + 0.6, 0, base)
          casement(k, l / 2, threshold + 0.6, l, high - 0.72, -0.06, 2, 'top', frame, 0, 0.062)
        }
      })
    k.box(door, threshold + high, out / 2 + 0.05, w + 0.2, 0.17, out + 0.12, trim)
    k.box(door, threshold + high + 0.09, out / 2 + 0.05, w + 0.1, 0.03, out + 0.02, lead)
  }
}
/** Small tiled roof against the wall. */
export function leanRoof(
  k: Kit,
  plan: HomePlan,
  from: number,
  to: number,
  out: number,
  low: number,
  high: number,
  cover: string
) {
  const { options, far } = plan
  const trim = options.trim ?? '#e9e8e1'
  const slope = (high - low) / out
  tiles(
    k,
    plan,
    {
      ring: [
        [from, -out],
        [to, -out],
        [to, 0],
        [from, 0],
      ],
      plane: [0, slope, high],
    },
    cover
  )
  const paint = flat(trim)
  face(
    k,
    [
      [from, low, 0],
      [from, low, out],
      [from, high, 0],
    ],
    paint,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ]
  )
  face(
    k,
    [
      [to, low, out],
      [to, low, 0],
      [to, high, 0],
    ],
    paint,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ]
  )
  k.box((from + to) / 2, low - 0.03, out - 0.02, to - from + 0.03, 0.13, 0.05, trim)
  k.box((from + to) / 2, low - 0.035, out / 2, to - from, 0.05, out - 0.03, trim)
  if (!far) k.box((from + to) / 2, low - 0.01, out + 0.045, to - from, 0.07, 0.085, options.gutter ?? '#dedcd5')
}
/** One side of a bay: X runs along it, +Z faces out. A and B are in U and distance from the wall. */
export function onFacet(k: Kit, a: Vec2, b: Vec2, paint: (length: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/** Rounded and splayed bays as a line of sides from the left to the right. */
export function bayFacets(bay: PlacedBay): Vec2[] {
  const ring = bayRing(bay, bay.centre)
  if (bay.shape !== 'bow') return ring
  const n = 6
  return Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = Math.PI - (i * Math.PI) / n
    return [bay.centre + (bay.wide / 2) * Math.cos(t), bay.out * Math.sin(t) ** 0.75]
  })
}
/** X runs along the wall and +Z out of it. */
export function paintBay(
  k: Kit,
  plan: HomePlan,
  bay: PlacedBay,
  ground: number,
  heads: { lower: number; upper: number }
) {
  const { options, far, eaves, seed } = plan
  const { frame = white, tall: [low, high] = [1.35, 1.2], trim = '#e9e8e1', glazing = 'mixed' } = options
  const stone = bay.paint ?? '#e6e2d6'
  const line = bayFacets(bay)
  const foot = coat(bay.walls ?? bay.base ?? options.wall ?? 'brick')
  const apron = coat(bay.walls ?? bay.apron ?? options.upper ?? options.wall ?? 'brick')
  const sash = glazing === 'sash'
  // Bands of glazing, each as sill and head.
  const bands: Vec2[] = [[heads.lower - low - 0.05, heads.lower]]
  if (bay.storeys === 2) bands.push([heads.upper - high - 0.02, heads.upper])
  const roof = bay.top === 'roof' && bay.storeys === 2 ? bayRoof(plan, bay, k.scope === 'district') : undefined
  const parapet = bay.top === 'parapet' || bay.top === 'battlement'
  const over = (bay.walls ? 0.27 : bay.storeys === 1 ? 0.1 : 0.06) + (parapet ? 0.1 : 0)
  const top = roof ? roof.level - 0.14 : bands.at(-1)![1] + over
  // The front lies between the two sides, also where those run back through a part in front of the wall.
  const lights = (side: number) => (bay.shape !== 'bow' && side === 2 ? (bay.lights ?? 3) : 1)
  for (let i = 1; i < line.length; i++) {
    const end = i === 1 ? 0 : 1
    if (roof?.shared[end] && i !== 2) {
      // Plain wall on to the party line, level with the windows of both bays.
      const [a, b]: Vec2[] = end ? [line[2], [plan.wide, bay.out]] : [[0, bay.out], line[1]]
      onFacet(k, a, b, (l) => panel(k, 0, l, ground - 0.25, top, 0, apron, a[0]))
      continue
    }
    onFacet(k, line[i - 1], line[i], (l) => {
      if (bay.walls && !far) {
        const about = { l, from: ground - 0.25, top, lights: lights(i), phase: line[i - 1][0] }
        return brickSide(k, plan, bay.walls, about, bands)
      }
      let y = ground - 0.25
      if (options.plinth) panel(k, 0, l, y, plinthHigh, 0.014, coat(options.plinth))
      bands.forEach(([sill, topOf], n) => {
        const paint = n ? apron : foot
        panel(k, 0, l, y, sill, 0, paint, line[i - 1][0], n ? 1 : 0.84, 1)
        if (l < 0.12) {
          panel(k, 0, l, sill, topOf + 0.06, 0, flat(frame))
          y = topOf + 0.06
          return
        }
        if (far) {
          sheet(k, 0, l, sill, topOf, 0, frame)
          const count = Math.min(3, lights(i))
          for (let j = 0; j < count; j++)
            sheet(
              k,
              0.05 + (j * (l - 0.05)) / count,
              ((j + 1) * (l - 0.05)) / count,
              sill + 0.06,
              topOf - 0.05,
              0.012,
              glass
            )
        } else {
          const n = lights(i)
          const mid = (sill + topOf) / 2
          if (sash && bay.pier) {
            // Half a pier at each corner and a whole one in the middle of the front.
            const { pier } = bay
            const each = l / Math.min(n, 2)
            for (let x = 0; x < l + 0.01; x += each) {
              const [a, b] = [Math.max(0, x - pier / 2), Math.min(l, x + pier / 2)]
              if (bay.moulded) bayPier(k, a, b, sill, topOf, l, stone)
              else k.box((a + b) / 2, mid, -0.04, b - a, topOf - sill, 0.09, stone)
              if (b < l) sashes(k, x + each / 2, mid, -0.07, each - pier, topOf - sill, 1, frame)
              if (b < l && options.panes)
                smallPanes(
                  k,
                  options.panes,
                  { x: x + each / 2, w: each - pier, low: sill, top: topOf, z: -0.03, lights: 1, sash: true },
                  frame
                )
            }
          } else if (sash && n > 1)
            // Broad sash in front, narrow ones in the splays.
            sashes(k, l / 2, mid, -0.07, l - 0.08, topOf - sill, n > 2 ? 2 : 1, frame)
          else {
            const square = bay.shape === 'square' ? 0.077 : 0.055
            casement(k, l / 2, sill, l, topOf - sill, -0.075, n, sash ? 'top' : glazing, frame, seed, square)
            if (options.panes && glazing === 'top')
              smallPanes(
                k,
                options.panes,
                { x: l / 2, w: l, low: sill, top: topOf, z: -0.055, lights: n, sash: false },
                frame
              )
          }
          k.box(l / 2, sill - 0.02, 0.025, l + 0.05, 0.05, 0.13, options.sill && sash ? options.sill : frame)
        }
        panel(k, 0, l, topOf, topOf + 0.06, 0, flat(frame))
        if (bay.moulded && !bay.skirt && !far && !n && bands[1]) mouldBay(k, l, [topOf, bands[1][0]], stone)
        y = topOf + 0.06
      })
      if (top > y + 0.005) panel(k, 0, l, y, top, 0, flat(sash ? stone : frame))
    })
  }
  if (bay.skirt && bands[1]) skirtBay(k, plan, line, [bands[0][1] + 0.05, bands[1][0]])
  // Corner posts.
  if (!far && !bay.walls)
    for (const [u, out] of line.slice(1, -1))
      for (const [sill, topOf] of bands)
        k.box(u, (sill + topOf) / 2, out - 0.035, 0.085, topOf - sill, 0.085, bay.paint ?? frame)
  const { u0, u1 } = { u0: bay.centre - bay.wide / 2, u1: bay.centre + bay.wide / 2 }
  if (bay.top === 'gable' && bay.storeys === 2) {
    gablet(k, plan, {
      u0: u0 - 0.06,
      u1: u1 + 0.06,
      front: -bay.out,
      eaves: Math.max(eaves - 0.02, top + 0.06),
      apex: eaves + 1.25 * (bay.wide / 2.6),
      wall: bay.gable ?? 'render:#e8e4d6',
      from: top,
    })
  } else if (bay.top === 'hip') {
    hipOver(k, plan, bay, line, top)
  } else if (bay.top === 'turret') {
    turretOver(k, plan, bay, line, top)
  } else if (roof) {
    for (const part of roof.parts) tiles(k, plan, part, options.cover ?? 'plain')
    if (!far)
      for (const [p, q] of roof.crests) {
        const [a, b] = [p, q].map(([u, v]): Point => [u, roof.height([u, v]) + 0.02, -v])
        k.rod(...a, ...b, 0.085, options.crest ?? '#7d4c3b', 6)
      }
    for (let i = 1; i < 4; i++) {
      if (i !== 2 && roof.shared[i === 1 ? 0 : 1]) continue
      alongEdge(k, roof.outline[i - 1], roof.outline[i], (l) => {
        k.box(l / 2, roof.level - 0.075, -0.045, l, 0.17, 0.09, trim)
        if (!far) k.box(l / 2, roof.level - 0.028, 0.046, l + 0.05, 0.078, 0.092, options.gutter ?? '#dedcd5')
      })
    }
    underside(
      k,
      roof.outline.map(([u, v]): Vec2 => [u, -v]),
      roof.level - 0.14,
      dim(trim, 0.86)
    )
  } else if (parapet) {
    parapetOver(k, bay, line, top, stone, far)
  } else if (bay.top === 'hood') {
    // A thin slab which runs on a little past the bay on either side.
    const [from, to] = [Math.max(0.02, u0 - 0.16), Math.min(plan.wide - 0.02, u1 + 0.16)]
    const colour = options.hood?.startsWith('#') ? options.hood : '#4a4642'
    k.box((from + to) / 2, top + 0.05, (bay.out + 0.2) / 2, to - from, 0.1, bay.out + 0.2, colour)
    k.box((from + to) / 2, top + 0.115, (bay.out + 0.12) / 2, to - from - 0.1, 0.04, bay.out + 0.1, '#6f6d69')
  } else if (options.porch !== 'lean' || bay !== plan.bay || bay.storeys !== 1)
    capOver(k, line, top, 0.09, 0.13, trim)
}
/** Stone parapet over a bay, plain or with battlements and with or without a row of roundels. */
export function parapetOver(k: Kit, bay: PlacedBay, line: Vec2[], top: number, stone: string, far = false) {
  const crenels = bay.top === 'battlement'
  capOver(k, line, top, 0.1, 0.12, stone)
  const level = top + (crenels ? 0.3 : 0.52)
  for (let i = 1; i < line.length; i++)
    onFacet(k, line[i - 1], line[i], (l) => {
      panel(k, 0, l, top + 0.08, level, 0, flat(stone))
      if (bay.roundels && !far && l > 0.4) {
        // Shaded at the top, where the hollow lies in its own shadow.
        const count = l > 1 ? 3 : 4
        for (let j = 0; j < count; j++) {
          const x = (l * (j + (count > 3 ? 1 : 1.5))) / (count > 3 ? count + 1 : count + 2)
          for (const [r, drop, z, light] of [
            [0.075, 0, 0.004, 0.66],
            [0.066, 0.012, 0.006, 0.9],
          ])
            disc(k, x, (top + 0.08 + level) / 2 - drop, z, r, dim(stone, light))
        }
      }
      if (!crenels || l < 0.2) return
      const count = Math.max(1, Math.round(l / 0.42))
      for (let j = 0; j < count; j++)
        k.box(((j + 0.5) * l) / count, level + 0.15, -0.05, 0.22, 0.14, 0.12, stone)
    })
  capOver(k, line, level, 0.05, crenels ? 0.08 : 0.1, stone)
}
function disc(k: Kit, x: number, y: number, z: number, r: number, tint: string) {
  const at = (i: number): Point => [x + r * Math.cos((i * Math.PI) / 5), y + r * Math.sin((i * Math.PI) / 5), z]
  for (let i = 1; i < 9; i++) k.tri(at(0), at(i), at(i + 1), tint)
}
function grown(line: Vec2[], by: number): Vec2[] {
  const c = (line[0][0] + line.at(-1)![0]) / 2
  return line.map(([u, out], i) => {
    const end = i === 0 || i === line.length - 1
    return [u + Math.sign(u - c) * by * (Math.abs(u - c) > 0.05 ? 1 : 0), end ? 0 : out + by]
  })
}
/** Flat top with an upright edge. */
export function capOver(k: Kit, line: Vec2[], y: number, out: number, h: number, edge: string) {
  const ring = grown(line, out)
  for (let i = 1; i < ring.length; i++)
    onFacet(k, ring[i - 1], ring[i], (l) => sheet(k, 0, l, y, y + h, 0, edge))
  for (let i = 2; i < ring.length; i++) {
    const at = (p: Vec2, h: number): Point => [p[0], h, p[1]]
    k.tri(at(ring[0], y + h), at(ring[i - 1], y + h), at(ring[i], y + h), lead)
  }
  underside(k, ring, y, dim(edge, 0.8))
}
function underside(k: Kit, ring: Vec2[], y: number, tint: string) {
  for (let i = 2; i < ring.length; i++) {
    const at = (p: Vec2): Point => [p[0], y, p[1]]
    k.tri(at(ring[0]), at(ring[i]), at(ring[i - 1]), tint)
  }
}
/** Hipped roof with one slope over each side of the bay. */
export function hipOver(k: Kit, plan: HomePlan, bay: PlacedBay, line: Vec2[], y: number) {
  const { options, far } = plan
  const ring = grown(line, 0.13)
  const cover = !options.hood || options.hood.startsWith('#') ? (options.cover ?? 'plain') : options.hood
  const paint = coat(cover)
  const rise = Math.min(0.72, bay.out * 0.95)
  const c = bay.centre
  // The top of the roof lies on the wall, set in from both ends.
  const inset = Math.min(bay.wide * 0.24, 0.5)
  const tops = ring.map(([u], i): Point => {
    const end = i === 0 || i === ring.length - 1
    const x = c + Math.sign(u - c) * Math.min(Math.abs(u - c), bay.wide / 2 - inset)
    return end ? [c + Math.sign(u - c) * (bay.wide / 2 - inset), y + rise, 0.01] : [x, y + rise, 0.01]
  })
  for (let i = 1; i < ring.length; i++) {
    const a: Point = [ring[i - 1][0], y + 0.05, ring[i - 1][1]],
      b: Point = [ring[i][0], y + 0.05, ring[i][1]]
    const [s, t] = [tops[i - 1], tops[i]]
    const l = Math.hypot(b[0] - a[0], b[2] - a[2])
    const up = Math.hypot(rise, bay.out)
    const across = (p: Point) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / l
    const flush = Math.hypot(s[0] - t[0], s[2] - t[2]) < 0.02
    if (flush)
      face(k, [a, b, t], paint, [
        [0, 0],
        [l, 0],
        [across(t), up],
      ])
    else
      face(k, [a, b, t, s], paint, [
        [0, 0],
        [l, 0],
        [across(t), up],
        [across(s), up],
      ])
  }
  // Over the eaves of the house its top runs back level to the main slope.
  const { planes } = plan.main
  if (frontBays(plan).some((b) => b.centre === c) && y + rise > roofHeight(planes, [c, 0]) + 0.03) {
    const back = (u: number) => {
      let v = 0.05
      while (v < plan.depth / 2 && roofHeight(planes, [u, v]) < y + rise) v += 0.05
      return -v
    }
    const [l, r] = [tops[0], tops.at(-1)!]
    const [m, n]: Point[] = [l, r].map(([u, h]) => [u, h, back(u)])
    const under = ([u, h, z]: Point): Point => [u, h - rise, z]
    face(
      k,
      [l, r, n, m],
      paint,
      [l, r, n, m].map(([u, , z]) => [u, z])
    )
    face(k, [m, under(l), l], paint, [
      [0, rise],
      [1, 0],
      [1, rise],
    ])
    face(k, [r, under(r), n], paint, [
      [0, rise],
      [0, 0],
      [1, rise],
    ])
  }
  if (!far)
    for (let i = 1; i < ring.length - 1; i++) {
      const [p, t] = [ring[i], tops[i]]
      k.rod(
        p[0],
        y + 0.07,
        p[1],
        t[0],
        t[1] + 0.02,
        t[2],
        0.045,
        cover.startsWith('slate') ? '#8b8f92' : (options.crest ?? '#7d4c3b'),
        5
      )
    }
  for (let i = 1; i < ring.length; i++)
    onFacet(k, ring[i - 1], ring[i], (l) => sheet(k, 0, l, y - 0.05, y + 0.06, 0, options.trim ?? '#e9e8e1'))
  underside(k, ring, y - 0.05, '#d6d3ca')
}
