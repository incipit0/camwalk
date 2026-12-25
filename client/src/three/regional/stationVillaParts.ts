import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import { sheet, type P3 } from './placeParts'

// Parts of the polychrome villas on Station Road. Plan positions are [u, v]: u runs
// along the front from its left corner and v towards the street. Sizes are metres.
export const gault = 'stock:#dedcc8',
  red = 'brick:#bb8a76',
  dark = 'brick:#8f6858',
  grey = 'stock:#a9afa9',
  stone = 'stone:#dfdac6',
  white = '#ece8dd',
  slate = 'slate:#98928b',
  iron = '#25282a'

// Soot and repairs give each villa its own shade of gault brick.
let own = gault
export function weathered(shade: string, paint: () => void) {
  own = shade
  try {
    paint()
  } finally {
    own = gault
  }
}
const local = (finish: string) => (finish === gault ? own : finish)

type Head = 'flat' | 'segment' | 'round' | 'pointed' | 'shoulder'
/** A hole in a wall, by its centre and sill. The height includes the head. */
export type Opening = {
  x: number
  y: number
  w: number
  h: number
  head?: Head
  /** Height of a segmental or pointed head. */
  rise?: number
  /** Upright panes in each sash. */
  lights?: number
  /** A panelled door in this colour below an overlight, instead of a sash. */
  door?: string
  /** False leaves the sill out. */
  sill?: string | false
  /** Voussoirs round the head: their length, then the colours in turn. */
  arch?: [size: number, ...tints: string[]]
  /** A plain flat head in this finish. */
  lintel?: string
  /** Fewer faces, for a side or a rear that nobody passes. */
  plain?: boolean
  blind?: number
}
type Wall = {
  finish?: string
  /** Height, or the top of the wall from left to right. */
  top: number | Vec2[]
  base?: number
  holes?: Opening[]
  /** Courses of another colour: lower edge, height and finish. */
  bands?: [y: number, h: number, finish?: string][]
}

/** Top of a gabled wall, whose peak may stand off its middle. */
export const gable = (w: number, eaves: number, top: number, peak = w / 2): Vec2[] => [
  [0, eaves],
  [peak, top],
  [w, eaves],
]

const steps: Record<Head, number> = { flat: 1, shoulder: 1, segment: 5, round: 8, pointed: 8 }
/** Points over an opening from right to left, with the direction of the joint at each. */
function over({ x, y, w, h, head = 'flat', rise = 0.17 }: Opening): { p: Vec2; n: Vec2 }[] {
  const top = y + h,
    r = w / 2,
    // A wide relieving arch needs more voussoirs.
    n = head === 'segment' && w > 2 ? 11 : steps[head]
  if (head === 'flat' || head === 'shoulder') {
    const c = head === 'flat' ? 0 : Math.min(0.14, w * 0.17)
    const line: Vec2[] = c
      ? [
          [x + r, top - c],
          [x + r - c, top],
          [x - r + c, top],
          [x - r, top - c],
        ]
      : [
          [x + r, top],
          [x - r, top],
        ]
    return line.map((p) => ({ p, n: [0, 1] }))
  }
  if (head === 'pointed') {
    const R = (rise * rise + r * r) / w,
      last = Math.asin(Math.min(1, rise / R))
    const right = Array.from({ length: n / 2 }, (_, i) => {
      const a = (last * i) / (n / 2)
      return [Math.cos(a), Math.sin(a)] as Vec2
    })
    const side = (s: number) =>
      right.map(([c, d]) => ({
        p: [x + s * (r - R + R * c), top - rise + R * d] as Vec2,
        n: [s * c, d] as Vec2,
      }))
    return [...side(1), { p: [x, top], n: [0, 1.2] }, ...side(-1).reverse()]
  }
  const lift = head === 'round' ? r : rise,
    R = (lift * lift + r * r) / (2 * lift),
    half = Math.asin(Math.min(1, r / R))
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = half * (1 - (2 * i) / n)
    return { p: [x + R * Math.sin(a), top - R + R * Math.cos(a)], n: [Math.sin(a), Math.cos(a)] }
  })
}
const outline = (o: Opening): Vec2[] => [
  [o.x - o.w / 2, o.y],
  [o.x + o.w / 2, o.y],
  ...over(o).map(({ p }) => p),
]

/** A plate with holes in the plane z of a wall. */
function plate(k: Kit, ring: Vec2[], holes: Vec2[][], z: number, finish: string) {
  const points = [...ring, ...holes.flat()],
    flat = (line: Vec2[]) => line.map(([x, y]) => new Vector2(x, y))
  for (const [i, j, l] of ShapeUtils.triangulateShape(flat(ring), holes.map(flat))) {
    const [a, b, c] = [points[i], points[j], points[l]]
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(turn) < 1e-5) continue
    const [q, r] = turn > 0 ? [b, c] : [c, b]
    k.tri([...a, z], [...q, z], [...r, z], finish)
  }
}
export const tile = (k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) =>
  plate(
    k,
    [
      [x - w / 2, y - h / 2],
      [x + w / 2, y - h / 2],
      [x + w / 2, y + h / 2],
      [x - w / 2, y + h / 2],
    ],
    [],
    z,
    finish
  )

/** A coloured panel with the outline of an opening. */
export const panel = (k: Kit, o: Opening, z: number, finish: string) => plate(k, outline(o), [], z, finish)
/** Voussoirs over an opening, or over a panel wider than its windows. */
export function voussoirs(k: Kit, o: Opening, [size, ...tints]: NonNullable<Opening['arch']>, z = 0.022) {
  const line = over(o)
  for (let i = 1; i < line.length; i++) {
    const at = ({ p, n }: (typeof line)[number], d: number): P3 => [p[0] + n[0] * d, p[1] + n[1] * d, z]
    const [a, b] = [line[i], line[i - 1]]
    sheet(k, [at(a, 0), at(b, 0), at(b, size), at(a, size)], tints[i % tints.length])
  }
}

// Depth of the brick reveal in front of a sash.
const deep = 0.1
function window(k: Kit, o: Opening) {
  const { x, y, w, h, door, lights = 1, plain } = o
  const ring = outline(o),
    f = door ? 0.09 : 0.065,
    z = door ? -0.16 : -deep
  // The posts of a door frame stand on the sill.
  const inner = ring.map(
    ([a, b]): Vec2 => [
      x + (a - x) * (1 - (2 * f) / w),
      door && b === y ? y : y + h / 2 + (b - y - h / 2) * (1 - (2 * f) / h),
    ]
  )
  plate(k, ring, [], z - 0.045, door ? '#23282c' : 'glass:#3b4752')
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length,
      b = ring[j]
    if (door && !i) return
    sheet(
      k,
      [
        [...a, z],
        [...b, z],
        [...inner[j], z],
        [...inner[i], z],
      ],
      white
    )
    if (!plain)
      sheet(
        k,
        [
          [...inner[i], z],
          [...inner[j], z],
          [...inner[j], z - 0.045],
          [...inner[i], z - 0.045],
        ],
        white
      )
  })
  if (door) {
    const tall = Math.min(2.15, h - 0.25),
      wide = w - 0.18,
      leaves = w > 1.35 ? 2 : 1
    k.box(x, y + tall + 0.04, z, w - 0.1, 0.08, 0.05, white)
    if (h - tall > 0.3) plate(k, outline({ ...o, y: y + tall, h: h - tall }), [], z - 0.035, 'glass:#4a555d')
    for (let i = 0; i < leaves; i++) {
      const each = wide / leaves,
        c = x + (i + 0.5 - leaves / 2) * each
      k.box(c, y + tall / 2, z - 0.02, each - 0.012, tall, 0.04, door)
      for (const s of [-1, 1])
        for (const [v, high] of [
          [0.5, 0.6],
          [1.45, 0.95],
        ])
          k.box(c + s * each * 0.22, y + v, z + 0.004, each * 0.3, high, 0.016, door)
    }
    k.box(x + (leaves > 1 ? 0.07 : wide * 0.4), y + 1, z + 0.03, 0.05, 0.09, 0.06, 'metal:#b79a55')
    // Higher doors have a flight or a slab of their own.
    if (y < 0.32) {
      k.box(x, y / 2 - 0.16, 0.14, w + 0.3, y + 0.3, 0.36, stone)
      if (y > 0.2) k.box(x, y / 4 - 0.15, 0.46, w + 0.3, y / 2 + 0.3, 0.28, stone)
    }
    return
  }
  const mid = y + h * 0.5
  // Roller blinds are down in many of these rooms by day.
  const seed = (x * 7.31 + y * 3.77 + w * 5.1) % 1,
    drawn = o.blind ?? (seed < 0.35 ? 0 : seed < 0.75 ? 0.26 : 0.47)
  if (drawn) {
    const low = y + h * (1 - drawn)
    const head = inner.slice(2).filter(([, b]) => b > low + 0.02)
    plate(k, [[x - w / 2 + f, low], [x + w / 2 - f, low], ...head], [], z - 0.03, '#c9c6bb')
  }
  if (plain) tile(k, x, mid, z - 0.01, w - 2 * f, 0.055, white)
  else k.box(x, mid, z - 0.012, w - 2 * f, 0.055, 0.045, white)
  for (let i = 1; i < lights; i++)
    tile(k, x + (i / lights - 0.5) * (w - 2 * f), y + h / 2, z - 0.016, 0.03, h - 2 * f, white)
}

/** An upright run from [u, v] to [U, V], left to right from outdoors. `paint` adds details in its frame. */
export function face(
  k: Kit,
  [u, v]: Vec2,
  [U, V]: Vec2,
  { finish = gault, top, base = -0.4, holes = [], bands = [] }: Wall,
  paint?: () => void
) {
  const w = Math.hypot(U - u, V - v),
    sills = finish === gault ? stone : finish
  finish = local(finish)
  k.at(u, 0, v, Math.atan2(v - V, U - u), () => {
    const crown: Vec2[] =
      typeof top === 'number'
        ? [
            [0, top],
            [w, top],
          ]
        : top
    plate(k, [[0, base], [w, base], ...[...crown].reverse()], holes.map(outline), 0, finish)
    for (const o of holes) {
      const ring = outline(o),
        back = o.door ? -0.16 : -deep
      ring.forEach((a, i) => {
        if (!i) return
        const b = ring[(i + 1) % ring.length],
          d = Math.hypot(b[0] - a[0], b[1] - a[1])
        const uv: Vec2[] = [
          [0, 0],
          [d, 0],
          [d, back],
          [0, back],
        ]
        const [p, q, r, s]: P3[] = [
          [...a, 0],
          [...b, 0],
          [...b, back],
          [...a, back],
        ]
        k.tri(p, q, r, finish, [uv[0], uv[1], uv[2]])
        k.tri(p, r, s, finish, [uv[0], uv[2], uv[3]])
      })
      window(k, o)
      if (o.sill !== false && !o.door) k.box(o.x, o.y - 0.05, 0.0, o.w + 0.18, 0.1, 0.2, o.sill ?? sills)
      if (o.lintel) k.box(o.x, o.y + o.h + 0.13, 0.005, o.w + 0.36, 0.26, 0.05, o.lintel)
      if (o.arch) voussoirs(k, o, o.arch)
    }
    for (const [y, h, tint = red] of bands) {
      // A course stops at each opening and at the slopes of a gable.
      const edge = (side: number) => {
        const line = side < 0 ? crown : [...crown].reverse()
        for (let i = 1; i < line.length; i++) {
          const [a, b] = [line[i - 1], line[i]]
          if (a[1] >= y + h) return a[0]
          if (b[1] >= y + h) return a[0] + ((b[0] - a[0]) * (y + h - a[1])) / (b[1] - a[1])
        }
        return NaN
      }
      let spans: Vec2[] = [[edge(-1), edge(1)]]
      for (const o of holes) {
        if (o.y > y + h || o.y + o.h + (o.arch?.[0] ?? 0) < y) continue
        const m = o.w / 2 + (o.arch && y + h > o.y + o.h - o.w / 2 ? o.arch[0] : 0)
        spans = spans.flatMap(([a, b]): Vec2[] => [
          [a, Math.min(b, o.x - m)],
          [Math.max(a, o.x + m), b],
        ])
      }
      for (const [a, b] of spans) if (b - a > 0.03) tile(k, (a + b) / 2, y + h / 2, 0.012, b - a, h, tint)
    }
    paint?.()
  })
}

/** Even rows of openings, for a side or a rear. */
export const rows = (xs: number[], floors: [y: number, h: number][], w: number, more: Partial<Opening> = {}) =>
  floors.flatMap(([y, h]) => xs.map((x): Opening => ({ x, y, w, h, plain: true, ...more })))

/** Offset a line to its outer side, with mitred corners. */
export function offset(line: Vec2[], out: number, loop = false): Vec2[] {
  const normal = ([a, b]: Vec2, [c, d]: Vec2): Vec2 => {
    const l = Math.hypot(c - a, d - b)
    return [(b - d) / l, (c - a) / l]
  }
  const n = line.length
  return line.map((p, i) => {
    const before = i || loop ? normal(line[(i + n - 1) % n], p) : undefined,
      after = i < n - 1 || loop ? normal(p, line[(i + 1) % n]) : undefined
    const a = before ?? after!,
      b = after ?? before!,
      fit = out / (1 + a[0] * b[0] + a[1] * b[1])
    return [p[0] + (a[0] + b[0]) * fit, p[1] + (a[1] + b[1]) * fit]
  })
}

/** A projecting course along a line in plan: front, top and underside. */
export function course(k: Kit, line: Vec2[], y: number, h: number, out: number, finish: string, loop = false) {
  const outer = offset(line, out, loop)
  finish = local(finish)
  for (let i = 1; i < line.length + (loop ? 1 : 0); i++) {
    const j = i % line.length
    const at = ([u, v]: Vec2, y: number): P3 => [u, y, v]
    const [a, b, A, B] = [line[i - 1], line[j], outer[i - 1], outer[j]]
    sheet(k, [at(A, y), at(B, y), at(B, y + h), at(A, y + h)], finish)
    if (out < 0.03) continue
    sheet(k, [at(A, y + h), at(B, y + h), at(b, y + h), at(a, y + h)], finish)
    sheet(k, [at(a, y), at(b, y), at(B, y), at(A, y)], finish)
  }
}
const square = (u: number, v: number, w: number, d: number): Vec2[] => [
  [u - w / 2, v + d / 2],
  [u + w / 2, v + d / 2],
  [u + w / 2, v - d / 2],
  [u - w / 2, v - d / 2],
]

/** Small blocks in a row on the current wall, open at the top and back. */
export function teeth(
  k: Kit,
  from: number,
  to: number,
  y: number,
  step: number,
  [w, h, out]: P3,
  finish: string
) {
  const n = Math.max(1, Math.round((to - from) / step))
  for (let i = 0; i < n; i++) tooth(k, from + ((i + 0.5) * (to - from)) / n, y, w, h, out, finish)
}
function tooth(k: Kit, x: number, y: number, w: number, h: number, out: number, finish: string) {
  const [l, r, t] = [x - w / 2, x + w / 2, y + h]
  sheet(
    k,
    [
      [l, y, out],
      [r, y, out],
      [r, t, out],
      [l, t, out],
    ],
    finish
  )
  sheet(
    k,
    [
      [l, y, 0],
      [r, y, 0],
      [r, y, out],
      [l, y, out],
    ],
    finish
  )
  sheet(
    k,
    [
      [l, y, 0],
      [l, y, out],
      [l, t, out],
      [l, t, 0],
    ],
    finish
  )
  sheet(
    k,
    [
      [r, y, out],
      [r, y, 0],
      [r, t, 0],
      [r, t, out],
    ],
    finish
  )
}

/** A course under both slopes of a gable on the current wall. `drop` is measured straight down from the roof. */
export function rake(
  k: Kit,
  [l, peak, r]: P3,
  [eaves, ridge]: Vec2,
  [from, to]: Vec2,
  out: number,
  finish: string
) {
  finish = local(finish)
  for (const x of [l, r]) {
    const s = x < peak ? 1 : -1
    const top: P3[] = [
      [x, eaves - from, out],
      [peak, ridge - from, out],
    ]
    const low: P3[] = [
      [x, eaves - to, out],
      [peak, ridge - to, out],
    ]
    const back = low.map(([a, b]): P3 => [a, b, 0])
    const front: P3[] = [low[0], low[1], top[1], top[0]],
      under: P3[] = [back[0], back[1], low[1], low[0]]
    for (const face of [front, under]) sheet(k, s > 0 ? face : [face[1], face[0], face[3], face[2]], finish)
  }
}
/** Stepped corbels below a gable. */
export function corbels(
  k: Kit,
  [l, peak, r]: P3,
  [eaves, ridge]: Vec2,
  drop: number,
  finish: string,
  { step = 0.42, size = [0.17, 0.2, 0.1] as P3 } = {}
) {
  for (const x of [l, r]) {
    const n = Math.max(2, Math.round(Math.abs(peak - x) / (step * 0.62)))
    for (let i = 0; i < n; i++) {
      const t = (i + 0.45) / n
      tooth(k, x + (peak - x) * t, eaves + (ridge - eaves) * t - drop - size[1], ...size, finish)
    }
  }
}

type End = number | ((y: number) => number)
/**
 * Two slopes that meet at a ridge along u or v. `ends` are positions along the
 * ridge. One that depends on the height makes a hip or a valley.
 */
export function roof(
  k: Kit,
  {
    axis,
    across,
    peak = (across[0] + across[1]) / 2,
    eaves,
    ridge,
    ends,
    out = [0.25, 0.25],
    gutter = [true, true],
    finish = slate,
    crest = 'brick:#9c5644',
  }: {
    axis: 'u' | 'v'
    across: Vec2
    peak?: number
    eaves: number | Vec2
    ridge: number
    ends: [End, End]
    /** Overhang of each eave. */
    out?: Vec2
    /** Each eave has a gutter along its whole length, along part of it, or none. */
    gutter?: [boolean | Vec2, boolean | Vec2]
    finish?: string
    crest?: string
  }
) {
  const at = (p: number, c: number, y: number): P3 => (axis === 'u' ? [p, y, c] : [c, y, p])
  const end = (i: number, y: number) => {
    const e = ends[i]
    return typeof e === 'function' ? e(y) : e
  }
  const A = end(0, ridge),
    B = end(1, ridge)
  across.forEach((wall, i) => {
    const foot = typeof eaves === 'number' ? eaves : eaves[i],
      s = i ? 1 : -1,
      slope = (ridge - foot) / Math.abs(wall - peak),
      edge = wall + s * out[i],
      y = foot - slope * out[i]
    const a = end(0, y),
      b = end(1, y)
    const pts = [at(a, edge, y), at(b, edge, y), at(B, peak, ridge), at(A, peak, ridge)]
    upward(k, pts, finish)
    const run = gutter[i]
    if (!run) return
    const [from, to] = run === true ? [a, b] : run
    if (out[i] > 0.05) {
      // The soffit closes the eaves as seen from below.
      const soffit = [
        at(from, edge, y - 0.01),
        at(to, edge, y - 0.01),
        at(to, wall, y - 0.01),
        at(from, wall, y - 0.01),
      ]
      upward(k, soffit, '#6b655a', -1)
    }
    const [x, , z] = at((from + to) / 2, edge + s * 0.03, 0)
    k.box(x, y - 0.03, z, axis === 'u' ? to - from : 0.12, 0.13, axis === 'u' ? 0.12 : to - from, iron)
  })
  if (crest && B - A > 0.1) {
    const [x, , z] = at((A + B) / 2, peak, 0)
    k.box(x, ridge + 0.02, z, axis === 'u' ? B - A : 0.2, 0.12, axis === 'u' ? 0.2 : B - A, crest)
  }
}
/** A planar face of three or four corners turned to face the sky, or the ground for -1. The first edge is level. */
export function upward(k: Kit, corners: P3[], finish: string, side = 1) {
  const [a, b, c] = corners
  // Two corners meet at the foot of a valley. Take the normal from a face with an area.
  const d = corners[3] ?? c
  const up = (p: P3, q: P3, r: P3) => (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
  const n = up(a, b, c) + up(a, c, d)
  if (n * side > 0) return sheet(k, corners, finish)
  sheet(k, corners.length > 3 ? [b, a, d, c] : [b, a, c], finish)
}

/** A window bay in front of the wall at v. Its line in plan runs from left to right. */
export function bay(
  k: Kit,
  u: number,
  v: number,
  w: number,
  d: number,
  {
    top,
    base,
    finish = stone,
    front,
    side = [],
    cant = d,
    bands,
    strings = [],
    trim,
  }: {
    top: number
    base?: number
    finish?: string
    /** Openings of the front, from its middle. */
    front: Opening[]
    /** Openings of each angled side, from its middle. */
    side?: Opening[]
    /** How far each side leans in. Zero makes a square bay. */
    cant?: number
    bands?: Wall['bands']
    strings?: [y: number, h: number, out: number, finish?: string][]
    /** Details in the frame of each face, about its middle. */
    trim?: (x: number, i: number) => void
  }
) {
  const line: Vec2[] = [
    [u - w / 2, v],
    [u - w / 2 + cant, v + d],
    [u + w / 2 - cant, v + d],
    [u + w / 2, v],
  ]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
    const holes = (i === 1 ? front : side).map((o) => ({ ...o, x: half + o.x }))
    face(k, a, b, { top, base, finish, holes, bands }, () => trim?.(half, i))
  })
  for (const [y, h, out, tint = finish] of strings) course(k, line, y, h, out, tint)
  return line
}
/** The lid of a bay, level or sloping back up to the wall behind it. */
export function lid(k: Kit, line: Vec2[], y: number, rise: number, finish: string, over = 0.12, run = 0) {
  const [a, b, c, d] = offset(line, over),
    v = line[0][1] - run
  const at = ([u, v]: Vec2, y: number): P3 => [u, y, v]
  const inset = rise ? Math.min(0.55, (c[0] - b[0]) / 2) : 0
  const l: Vec2 = [line[0][0] + inset, v],
    r: Vec2 = [line[3][0] - inset, v]
  sheet(k, [at(b, y), at(c, y), at(r, y + rise), at(l, y + rise)], finish)
  if (rise) {
    sheet(k, [at([a[0], v], y), at(b, y), at(l, y + rise)], finish)
    sheet(k, [at(c, y), at([d[0], v], y), at(r, y + rise)], finish)
    course(k, line, y - 0.1, 0.1, over + 0.02, iron)
  } else {
    sheet(k, [at([a[0], v], y), at(b, y), at(l, y)], finish)
    sheet(k, [at(c, y), at([d[0], v], y), at(r, y)], finish)
  }
}
/** Dark circles or a lattice in the parapet above each face of a bay. */
export function pierced(k: Kit, line: Vec2[], y: number, h: number, style: 'rings' | 'discs' | 'lattice') {
  const shade = { rings: '#8d897f', discs: '#c9c5b9', lattice: '#6d6552' }[style]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (w < 0.4) return
    k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      if (style !== 'lattice') {
        const n = Math.max(2, Math.round((w - 0.1) / (h * 0.92)))
        for (let j = 0; j < n; j++) {
          const x = 0.08 + ((j + 0.5) * (w - 0.16)) / n,
            r = Math.min(h * 0.42, (w - 0.16) / n / 2 - 0.02)
          const ring = Array.from({ length: 8 }, (_, i): Vec2 => {
            const t = (i * Math.PI) / 4
            return [x + r * Math.cos(t), y + h / 2 + r * Math.sin(t)]
          })
          plate(k, ring, [], 0.012, shade)
          if (style === 'rings')
            plate(
              k,
              ring.map(([p, q]): Vec2 => [x + (p - x) * 0.6, y + h / 2 + (q - y - h / 2) * 0.6]),
              [],
              0.022,
              white
            )
        }
        return
      }
      tile(k, w / 2, y + h / 2, 0.012, w - 0.1, h, shade)
      const n = Math.max(1, Math.round((w - 0.1) / (h * 1.1))),
        each = (w - 0.1) / n
      for (let j = 0; j < n; j++)
        for (const s of [-1, 1]) {
          const x = 0.05 + (j + 0.5) * each,
            t = 0.05
          const [p, q] = [x - (s * each) / 2, x + (s * each) / 2]
          const bar: P3[] = [
            [p - t, y, 0.03],
            [p + t, y, 0.03],
            [q + t, y + h, 0.03],
            [q - t, y + h, 0.03],
          ]
          sheet(k, bar, stone)
        }
    })
  })
}

/** A tall banded stack on four sides, with an oversailing cap and pots along its longer side. */
export function chimney(
  k: Kit,
  u: number,
  v: number,
  [w, d]: Vec2,
  from: number,
  top: number,
  {
    brick = gault,
    band = red,
    pots = 3,
    clay = '#b0694c',
    shoulder = 0,
    ribs = 0,
  }: {
    brick?: string
    band?: string
    pots?: number
    clay?: string
    /** Height of a broader foot. */
    shoulder?: number
    /** Upright ribs that mark the flues. */
    ribs?: number
  } = {}
) {
  brick = local(brick)
  const tube = (w: number, d: number, y: number, h: number, finish: string) =>
    course(k, square(u, v, w, d), y, h, 0.001, finish, true)
  if (shoulder > from) {
    tube(w + 0.36, d + 0.3, from, shoulder - from, brick)
    const [a, b] = [square(u, v, w + 0.36, d + 0.3), square(u, v, w, d)]
    a.forEach(([p, q], i) => {
      const j = (i + 1) % 4
      sheet(
        k,
        [
          [p, shoulder, q],
          [a[j][0], shoulder, a[j][1]],
          [b[j][0], shoulder + 0.35, b[j][1]],
          [b[i][0], shoulder + 0.35, b[i][1]],
        ],
        brick
      )
    })
  }
  const foot = Math.max(from, shoulder)
  tube(w, d, foot, top - foot, brick)
  const wide = w > d
  if (ribs)
    for (const s of [-1, 1])
      for (let i = 0; i < ribs; i++) {
        const t = ((i + 0.5) / ribs - 0.5) * (wide ? w : d),
          high = top - 0.65 - foot - 0.4,
          y = foot + 0.4 + high / 2
        const size = ((wide ? w : d) / ribs) * 0.62
        if (wide) k.box(u + t, y, v + (s * d) / 2, size, high, 0.09, brick)
        else k.box(u + (s * w) / 2, y, v + t, 0.09, high, size, brick)
      }
  // The bands stand proud of the ribs.
  const rim = ribs ? 0.13 : 0.05
  for (const y of [top - 0.95, top - 1.9]) if (y > foot + 0.2) tube(w + rim, d + rim, y, 0.16, band)
  k.box(u, top - 0.42, v, w + 0.12, 0.12, d + 0.12, band)
  k.box(u, top - 0.28, v, w + 0.22, 0.16, d + 0.22, brick)
  k.box(u, top - 0.1, v, w + 0.1, 0.2, d + 0.1, brick)
  for (let i = 0; i < pots; i++) {
    const t = ((i + 0.5) / pots - 0.5) * (wide ? w : d)
    k.cyl(u + (wide ? t : 0), top + 0.2, v + (wide ? 0 : t), 0.1, 0.13, 0.42, i % 3 === 1 ? '#c4a578' : clay, 8)
  }
}

/** Steps down from a door at height `top`, with sloping cheek walls. */
export function flight(
  k: Kit,
  u: number,
  v: number,
  w: number,
  top: number,
  n: number,
  { going = 0.29, land = 0.6, finish = stone, cheek = white as string | false, rail = true } = {}
) {
  if (cheek) cheek = local(cheek)
  const rise = top / n,
    // Down into the ground, which falls away slightly.
    foot = -0.3
  let from = v
  for (let i = 0; i < n; i++) {
    const y = top - i * rise,
      to = from + (i ? going : land)
    const [l, r] = [u - w / 2, u + w / 2]
    sheet(
      k,
      [
        [l, y, to],
        [r, y, to],
        [r, y, from],
        [l, y, from],
      ],
      finish
    )
    const low = i === n - 1 ? foot : y - rise
    sheet(
      k,
      [
        [l, low, to],
        [r, low, to],
        [r, y, to],
        [l, y, to],
      ],
      finish
    )
    from = to
  }
  const run = from - v - land
  for (const s of [-1, 1]) {
    const x = u + s * (w / 2 + 0.1)
    if (cheek) {
      const profile: Vec2[] = [
        [0, foot],
        [land + run + 0.1, foot],
        [land + run + 0.1, 0.22],
        [land, top + 0.12],
        [0, top + 0.12],
      ]
      // Local x runs back from the foot of the steps on the left side and out on the right.
      for (const t of [-1, 1])
        k.at(x + t * 0.1, 0, v, (t * Math.PI) / 2, () =>
          plate(
            k,
            profile.map(([a, b]): Vec2 => [-t * a, b]),
            [],
            0,
            cheek
          )
        )
      const [a, b] = [land + run + 0.1, land]
      const slope = (y: number, z: number, Y: number, Z: number) =>
        sheet(
          k,
          [
            [x - 0.15, y, z],
            [x + 0.15, y, z],
            [x + 0.15, Y, Z],
            [x - 0.15, Y, Z],
          ],
          'stone:#ddd6c6'
        )
      slope(0.25, v + a + 0.03, top + 0.15, v + b)
      slope(top + 0.15, v + b, top + 0.15, v)
      k.box(x, 0.06, v + a + 0.02, 0.3, 0.38, 0.06, 'stone:#ddd6c6')
    }
    if (rail) {
      const up = cheek ? 0.75 : 0.95
      k.rod(x, top + up, v + 0.05, x, top + up, v + land, 0.022, iron, 5)
      k.rod(x, top + up, v + land, x, up + 0.1, v + land + run, 0.022, iron, 5)
      for (const t of [0.05, 0.5, 1])
        k.rod(
          x,
          top * (1 - t),
          v + land + run * t,
          x,
          top + up - (top - 0.1) * t,
          v + land + run * t,
          0.014,
          iron,
          5
        )
    }
  }
}

/** Climbers on the current wall, inside each outline. They lie over a dark leafy sheet. */
export function creeper(k: Kit, patches: Vec2[][], colour: string, turning?: string, thick = 0.16) {
  const green = foliage(colour),
    autumn = turning ? foliage(turning) : green
  for (const [n, patch] of patches.entries()) {
    const rand = rng(Math.round(patch[0][0] * 97 + patch[0][1] * 31 + n * 13 + 500))
    plate(k, patch, [], 0.05, green.core)
    const xs = patch.map(([x]) => x),
      ys = patch.map(([, y]) => y)
    const [l, r, b, t] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const inside = (x: number, y: number) => {
      let odd = false
      patch.forEach(([a, c], i) => {
        const [p, q] = patch[(i + 1) % patch.length]
        if (c > y !== q > y && x < a + ((p - a) * (y - c)) / (q - c)) odd = !odd
      })
      return odd
    }
    for (let i = Math.round((r - l) * (t - b) * 11); i > 0; i--) {
      const x = l + (r - l) * rand(),
        y = b + (t - b) * rand()
      if (!inside(x, y)) continue
      const { tints, light = 1 } = rand() < 0.16 ? autumn : green
      const size = 0.42 + rand(0.3),
        lean = rand(1.5) - 0.75,
        out = thick * (0.6 + rand(0.8))
      const [s, c] = [Math.sin(lean), Math.cos(lean)]
      const bright = light * (0.75 + rand(0.4))
      // Leaves hang, so the tip of each spray points down.
      leafCard(
        k,
        (a, up) => [
          x + s * size * up - c * 0.19 * size * a,
          y + size * 0.4 - c * size * up - s * 0.19 * size * a,
          0.06 + out * Math.sin(Math.PI * Math.min(1, 0.25 + up * 0.6)),
        ],
        tints[Math.floor(rand(tints.length))],
        [bright, 0.75 * bright]
      )
    }
  }
}

/** Black rainwater pipe down the current wall. */
export const pipe = (k: Kit, x: number, top: number, base = -0.2) =>
  k.box(x, (top + base) / 2, 0.07, 0.09, top - base, 0.09, iron)
