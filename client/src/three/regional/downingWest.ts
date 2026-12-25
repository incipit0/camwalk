import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, walls, type P3 } from './placeParts'

// Stonework, joinery and ironwork of the Howard Building, Kenny Court and the
// Tennis Court Road gates of Downing College. Parts on a wall use its frame, with
// +Z outdoors. Plan lines run from left to right as seen from outdoors, so that
// they work in the frame of a wall and on the map.
export const ashlar = 'portland:#d6c9b8',
  warm = 'portland:#d9c5a6',
  pink = 'portland:#dac6b8',
  pale = 'portland:#bcb8b3',
  weathered = 'portland:#a5a19a',
  // Howard Building: grey dressings beside much warmer ashlar
  dressing = 'portland:#d3d1cb',
  worn = 'portland:#aaa8a2',
  stained = 'portland:#7d7a72',
  slate = 'slate:#7f8692',
  lead = 'metal:#b4b8bb',
  joinery = '#efece4',
  gravel = 'aggregate:#cdb998',
  iron = 'metal:#1d1f20',
  gilt = 'metal:#d8ab4a'
const panes = ['glass:#354153', 'glass:#2e3643', 'glass:#3d4958', 'glass:#354153', 'glass:#77828a']

const area = ([a, b, c]: Vec2[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** Fill an outline and its holes in the plane at z, facing +Z. `grain` scales the stone scan each way. */
export function fill(
  k: Kit,
  outline: Vec2[],
  z: number,
  finish: string,
  holes: Vec2[][] = [],
  grain: Vec2 = [1, 1]
) {
  const points = [outline, ...holes].flat(),
    [ring, ...cuts] = [outline, ...holes].map((r) => r.map(([x, y]) => new Vector2(x, y)))
  for (const face of ShapeUtils.triangulateShape(ring, cuts)) {
    const t = face.map((i) => points[i]),
      size = area(t)
    if (Math.abs(size) < 1e-6) continue
    const p = size > 0 ? t : [t[0], t[2], t[1]]
    const [a, b, c] = p.map(([x, y]): P3 => [x, y, z])
    k.tri(
      a,
      b,
      c,
      finish,
      p.map(([x, y]): Vec2 => [x * grain[0], y * grain[1]])
    )
  }
}

/** The faces along an outline between two depths. They look outwards, or into an opening. */
export function edge(k: Kit, outline: Vec2[], back: number, front: number, finish: string, inwards = false) {
  let run = 0
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length],
      next = run + length(p, q),
      [a, b] = inwards ? [q, p] : [p, q]
    if (next - run > 1e-4)
      quad(
        k,
        [
          [a[0], a[1], front],
          [a[0], a[1], back],
          [b[0], b[1], back],
          [b[0], b[1], front],
        ],
        finish,
        [
          [run, front],
          [run, back],
          [next, back],
          [next, front],
        ]
      )
    run = next
  })
}
export function quad(k: Kit, [a, b, c, d]: P3[], finish: string, [p, q, r, s]: Vec2[]) {
  k.tri(a, b, c, finish, [p, q, r])
  k.tri(a, c, d, finish, [p, r, s])
}

/** A solid with one outline from back to front. List it anticlockwise as seen from +Z. */
export function prism(k: Kit, outline: Vec2[], back: number, front: number, finish: string) {
  fill(k, outline, front, finish)
  edge(k, outline, back, front, finish)
}

export const rect = (x: number, y: number, w: number, h: number): Vec2[] => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
]
export const disc = (x: number, y: number, r: number, n = 12, R = r): Vec2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n
    return [x + r * Math.cos(a), y + R * Math.sin(a)]
  })

/** An opening by its middle, its sill, its width and its height. */
export type Hole = { x: number; y: number; w: number; h: number; head?: 'arch' | 'round' }
export function shape({ x, y, w, h, head }: Hole, inset = 0): Vec2[] {
  const r = w / 2 - inset
  if (head === 'round') return disc(x, y + h / 2, r, 14, h / 2 - inset)
  if (!head) return rect(x, y + inset, 2 * r, h - 2 * inset)
  const spring = y + h - w / 2
  return [
    [x - r, y + inset],
    [x + r, y + inset],
    ...Array.from({ length: 11 }, (_, i): Vec2 => {
      const a = (i * Math.PI) / 10
      return [x + r * Math.cos(a), spring + r * Math.sin(a)]
    }),
  ]
}

// Joints of the stone scan from its lowest course up, in metres of the 3 m repeat.
const joints = [
  [0.015, 0.88, 1.78],
  [0.35, 1.035, 1.41, 2.175],
  [0.51, 0.8, 1.7, 2.61],
  [0.135, 1.02, 1.91],
  [0.58, 1.47, 2.37],
]
// The scan is drawn smaller, so that a course measures a third of a metre.
const grain: Vec2 = [1.3, 1.8],
  course = 0.6 / grain[1]

/**
 * Ashlar in the plane z = 0 with openings and their reveals. A share of the
 * blocks takes another colour. They fill the joints of the scan exactly.
 */
export function masonry(
  k: Kit,
  [left, right]: Vec2,
  [base, top]: Vec2,
  finish: string,
  holes: Hole[],
  {
    seed = 1,
    share = 0,
    tints = [warm],
    depth = 0.16,
    scan = grain,
  }: { seed?: number; share?: number; tints?: string[]; depth?: number; scan?: Vec2 } = {}
) {
  const rand = rng(seed * 7919 + 13),
    blocks: { ring: Vec2[]; tint: string }[] = []
  for (let row = Math.ceil((base + 0.02) / course); share && (row + 1) * course < top - 0.02; row++) {
    const y = row * course,
      line = joints[((row % 5) + 5) % 5]
    for (let n = Math.floor((left * grain[0]) / 3); n * 3 < right * grain[0]; n++)
      line.forEach((joint, i) => {
        const a = (n * 3 + joint) / grain[0] + 0.006,
          b = (n * 3 + (line[i + 1] ?? line[0] + 3)) / grain[0] - 0.006,
          tint = tints[Math.floor(rand(tints.length))]
        if (rand() > share || a < left + 0.03 || b > right - 0.03) return
        const meets = (h: Hole) =>
          a < h.x + h.w / 2 + 0.04 &&
          b > h.x - h.w / 2 - 0.04 &&
          y < h.y + h.h + 0.04 &&
          y + course > h.y - 0.04
        if (!holes.some(meets)) blocks.push({ ring: rect((a + b) / 2, y + 0.006, b - a, course - 0.012), tint })
      })
  }
  const cuts = holes.map((h) => shape(h))
  const wall: Vec2[] = [
    [left, base],
    [right, base],
    [right, top],
    [left, top],
  ]
  fill(k, wall, 0, finish, [...cuts, ...blocks.map((b) => b.ring)], scan)
  for (const ring of cuts) edge(k, ring, -depth, 0, finish, true)
  for (const { ring, tint } of blocks) fill(k, ring, 0, tint, [], grain)
}

/** Each corner of a plan line moved outwards, and the share of a unit that each moves by. */
function mitres(line: Vec2[], closed: boolean): Vec2[] {
  const n = line.length,
    out = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  return line.map((p, i) => {
    const before = i || closed ? out(line[(i + n - 1) % n], p) : undefined,
      after = i < n - 1 || closed ? out(p, line[(i + 1) % n]) : undefined
    const u = before ?? after!,
      v = after ?? before!,
      fit = 1 / (1 + u[0] * v[0] + u[1] * v[1])
    return [(u[0] + v[0]) * fit, (u[1] + v[1]) * fit]
  })
}
export const offset = (line: Vec2[], by: number, closed = false) =>
  mitres(line, closed).map(([x, z], i): Vec2 => [line[i][0] + x * by, line[i][1] + z * by])
/** The faces of a flat projection from a wall line, with its two returns. */
export const jut = (line: Vec2[], by: number): Vec2[] => [line[0], ...offset(line, by), line[line.length - 1]]

/**
 * Carry a section along a plan line with mitred corners. Each point of the section
 * is a distance outwards and a height. List them upwards along the outer face.
 */
export function sweep(k: Kit, line: Vec2[], section: Vec2[], finish: string, closed = false) {
  const move = mitres(line, closed),
    at = (i: number, [out, y]: Vec2): P3 => [line[i][0] + move[i][0] * out, y, line[i][1] + move[i][1] * out]
  let run = 0
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
    const j = (i + 1) % line.length,
      next = run + length(line[i], line[j])
    let up = section[0][1]
    for (let n = 1; n < section.length; n++) {
      const [p, q] = [section[n - 1], section[n]],
        high = up + length(p, q)
      quad(k, [at(i, p), at(j, p), at(j, q), at(i, q)], finish, [
        [run, up],
        [next, up],
        [next, high],
        [run, high],
      ])
      up = high
    }
    run = next
  }
}

/** A turned shape about a vertical axis. The section holds radii and heights, from the bottom up. */
export function turned(
  k: Kit,
  x: number,
  z: number,
  section: Vec2[],
  finish: string,
  n = 12,
  [from, to] = [0, 2 * Math.PI]
) {
  const wide = Math.max(...section.map(([r]) => r)),
    at = (i: number, [r, y]: Vec2): P3 => {
      const a = from + ((to - from) * i) / n
      return [x + r * Math.sin(a), y, z + r * Math.cos(a)]
    },
    step = ((to - from) * wide) / n
  for (let i = 0; i < n; i++) {
    let up = section[0][1]
    for (let j = 1; j < section.length; j++) {
      const [p, q] = [section[j - 1], section[j]],
        high = up + length(p, q),
        [a, b, c, d] = [at(i, p), at(i + 1, p), at(i + 1, q), at(i, q)],
        [s, t] = [i * step, (i + 1) * step]
      if (p[0] > 1e-3)
        k.tri(a, b, q[0] > 1e-3 ? c : d, finish, [
          [s, up],
          [t, up],
          [t, high],
        ])
      if (q[0] > 1e-3)
        k.tri(a, c, d, finish, [
          [s, up],
          [t, high],
          [s, high],
        ])
      up = high
    }
  }
}

type Glazing = { kind?: 'sash' | 'casement' | 'fixed'; back?: number; paint?: string; seed?: number }
/** Painted frame, glass and glazing bars set back in an opening. */
export function glaze(
  k: Kit,
  hole: Hole,
  cols: number,
  rows: number,
  {
    kind = 'sash',
    back = -0.15,
    paint = joinery,
    seed = Math.floor(Math.abs(hole.x * 13 + hole.y * 7)),
  }: Glazing = {}
) {
  const { x, y, w, h, head } = hole,
    rim = 0.055,
    outer = shape(hole),
    inner = shape(hole, rim)
  fill(k, outer, back + 0.07, paint, [inner])
  edge(k, inner, back, back + 0.07, paint, true)
  fill(k, inner, back, panes[seed % panes.length])
  const wide = w - 2 * rim,
    high = h - 2 * rim,
    face = back + 0.022
  // Bars end at the curve of an arched or round head.
  const reach = (from: number) => {
    const r = w / 2 - rim
    if (head === 'arch') return [y + rim, y + h - w / 2 + Math.sqrt(Math.max(0, r * r - from * from))]
    if (head === 'round') {
      const half = (h / 2 - rim) * Math.sqrt(Math.max(0, 1 - (from / r) ** 2))
      return [y + h / 2 - half, y + h / 2 + half]
    }
    return [y + rim, y + rim + high]
  }
  for (let i = 1; i < cols; i++) {
    const u = (i / cols - 0.5) * wide,
      [low, top] = reach(u),
      post = kind === 'casement' && i * 2 === cols
    fill(k, rect(x + u, low, post ? 0.075 : 0.026, top - low), post ? face + 0.02 : face, paint)
  }
  for (let i = 1; i < rows; i++) {
    const v = y + rim + (i / rows) * high,
      meeting = (kind === 'sash' && i * 2 === rows) || (kind === 'casement' && i === rows - 1)
    // Height above the widest part of a curved head
    const over = head === 'round' ? (v - y - h / 2) * (w / h) : head ? Math.max(0, v - y - h + w / 2) : 0,
      half = Math.sqrt(Math.max(0, (wide / 2) ** 2 - over ** 2))
    if (meeting) k.box(x, v, back + 0.03, 2 * half, 0.055, 0.06, paint)
    else fill(k, rect(x, v - 0.013, 2 * half, 0.026), face, paint)
  }
}

/** Stone sill with a sloped top. */
export function sill(k: Kit, { x, y, w }: Hole, finish = weathered, out = 0.09, thick = 0.1) {
  k.box(x, y - thick / 2 + 0.01, out / 2 - 0.06, w + 0.2, thick, out + 0.12, finish)
}

/** Channelled masonry between two sides: each course stands forward of its joints. */
export function rusticated(
  k: Kit,
  [left, right]: Vec2,
  [base, top]: Vec2,
  step: number,
  finish: string,
  holes: Hole[],
  seed = 1
) {
  const rand = rng(seed * 577 + 3),
    out = 0.045,
    bevel = 0.03,
    rows = Math.round((top - base) / step),
    high = (top - base) / rows
  const rounded = holes
    .filter((h) => h.head)
    .map((h) => {
      // A plain plate with the curved opening covers whole courses.
      const spring = h.head === 'arch' ? h.y + h.h - h.w / 2 : h.y - 0.2,
        low = base + Math.floor((spring - base) / high) * high,
        over = base + Math.ceil((h.y + h.h + 0.16 - base) / high) * high
      return { hole: h, plate: rect(h.x, low, h.w + 0.5, over - low), low, over }
    })
  for (let r = 0; r < rows; r++) {
    const y = base + r * high,
      Y = y + high,
      gaps = [
        ...holes
          .filter((h) =>
            h.head === 'round' ? false : y < h.y + h.h - (h.head ? h.w / 2 : 0) - 0.01 && Y > h.y + 0.01
          )
          .map((h): Vec2 => [h.x - h.w / 2, h.x + h.w / 2]),
        ...rounded
          .filter((p) => y < p.over - 0.01 && Y > p.low + 0.01)
          .map((p): Vec2 => [p.plate[0][0], p.plate[1][0]]),
      ].sort((a, b) => a[0] - b[0])
    /** The face of this course between two stations and two heights, with its bevels. */
    const face = (from: number, to: number, low: number, up: number, tint: string) => {
      const cuts = [low, y + bevel, Y - bevel, up].filter((h) => h >= low && h <= up),
        z = (h: number) => out * Math.max(0, Math.min(1, (h - y) / bevel, (Y - h) / bevel))
      for (let i = 1; i < cuts.length; i++) {
        const [p, q] = [cuts[i - 1], cuts[i]]
        if (q - p < 1e-3) continue
        quad(
          k,
          [
            [from, p, z(p)],
            [to, p, z(p)],
            [to, q, z(q)],
            [from, q, z(q)],
          ],
          tint,
          [
            [from * grain[0], p],
            [to * grain[0], p],
            [to * grain[0], q],
            [from * grain[0], q],
          ]
        )
      }
    }
    let from = left
    for (const [a, b] of [...gaps, [right, right] as Vec2]) {
      if (a - from > 0.02) face(from, a, y, Y, rand() < 0.3 ? howard[1 + Math.floor(rand(2))] : finish)
      from = Math.max(from, b)
    }
    // A course runs on below a sill and above a flat head that part it.
    for (const { x, w, y: foot, h, head } of holes) {
      if (head === 'round' || y >= foot + h - 0.01 || Y <= foot + 0.01) continue
      if (y < foot) face(x - w / 2, x + w / 2, y, foot, finish)
      if (!head && Y > foot + h) face(x - w / 2, x + w / 2, foot + h, Y, finish)
    }
  }
  for (const { hole, plate, low, over } of rounded) {
    if (hole.head === 'arch') {
      // Round the plate and in along both jambs and the curve.
      const w = hole.w / 2,
        inner: Vec2[] = [[hole.x - w, low], ...shape(hole).slice(2).reverse(), [hole.x + w, low]],
        ring = [plate[0], ...inner, plate[1], plate[2], plate[3]]
      fill(
        k,
        ring.filter((p, i) => length(p, ring[(i + 1) % ring.length]) > 1e-4),
        out,
        finish,
        [],
        grain
      )
    } else fill(k, plate, out, finish, [shape(hole)], grain)
    // Joints of the voussoirs.
    const c: Vec2 = [hole.x, hole.head === 'arch' ? hole.y + hole.h - hole.w / 2 : hole.y + hole.h / 2]
    for (const a of hole.head === 'arch'
      ? [0.12, 0.31, 0.44, 0.56, 0.69, 0.88]
      : [0.19, 0.42, 0.58, 0.81, 1.25, 1.75]) {
      const [cos, sin] = [Math.cos(a * Math.PI), Math.sin(a * Math.PI)],
        r = hole.w / 2 + 0.01,
        R = Math.min(
          (hole.w / 2 + 0.24) / Math.max(0.01, Math.abs(cos)),
          (over - 0.01 - c[1]) / Math.max(0.01, Math.abs(sin))
        )
      const along = (s: number, t: number): Vec2 => [c[0] + cos * s - sin * t, c[1] + sin * s + cos * t]
      fill(k, [along(r, -0.012), along(R, -0.012), along(R, 0.012), along(r, 0.012)], out + 0.004, stained)
    }
  }
  for (const h of holes) edge(k, shape(h), -0.16, out, finish, true)
}
/** Ashlar of the Howard Building. */
export const howard = ['portland:#dbccb0', 'portland:#d8b283', 'portland:#e2d8c6']

// ---- The Corinthian order ----

/** One curled acanthus leaf with its foot at the origin. */
function leaf(k: Kit, w: number, h: number, tint: string) {
  const spine = [
      [0, 0.012],
      [0.5, 0.05],
      [0.88, 0.12],
      [1, 0.2],
    ],
    half = [0.42, 0.5, 0.4, 0.12]
  for (let i = 1; i < spine.length; i++)
    for (const s of [-1, 1]) {
      const at = (j: number, side: number): P3 => [
        side * half[j] * w,
        spine[j][0] * h,
        spine[j][1] * (h / 0.4) - (side ? 0.03 : 0),
      ]
      const [a, b, c, d] =
        s > 0
          ? [at(i - 1, 0), at(i - 1, 1), at(i, 1), at(i, 0)]
          : [at(i - 1, -1), at(i - 1, 0), at(i, 0), at(i, -1)]
      k.tri(a, b, c, tint)
      k.tri(a, c, d, tint)
    }
}
function volute(k: Kit, x: number, y: number, z: number, yaw: number, r: number) {
  k.at(x, y, z, yaw, () => {
    prism(k, disc(0, 0, r, 8), -0.1, 0.03, dressing)
    fill(k, disc(0, 0, r * 0.62, 6), 0.034, stained)
    fill(k, disc(0, 0, r * 0.4, 6), 0.038, dressing)
  })
}
const high = 0.86 // Height of a capital

/** The leaves, scrolls and flower on one face of a capital, `w` wide with its foot at y. */
function foliage(k: Kit, w: number, y: number) {
  for (const s of [-1, 0, 1]) k.at(s * w * 0.33, y, 0, 0, () => leaf(k, w * 0.3, 0.4, dressing))
  for (const s of [-1.02, -0.36, 0.36, 1.02])
    k.at(s * w * 0.46, y + 0.24, 0.012, 0, () => leaf(k, w * 0.27, 0.4, worn))
  for (const s of [-1, 1]) fill(k, disc(s * w * 0.12, y + 0.62, 0.06, 6), 0.06, dressing)
  prism(k, disc(0, y + high - 0.08, 0.075, 6), 0.05, 0.17, dressing)
}

/** A flat fluted pilaster on a wall line. A line round a corner gives a corner pier. */
export function pilaster(k: Kit, line: Vec2[], [base, top]: Vec2, out: number) {
  const body = jut(line, out),
    foot = base + 0.3,
    neck = top - high
  sweep(
    k,
    body,
    [
      [0.09, base],
      [0.09, base + 0.1],
      [0.075, base + 0.17],
      [0.03, base + 0.19],
      [0.05, base + 0.27],
      [0, foot],
    ],
    dressing
  )
  // Seven flutes with flat fillets on each face. The narrow returns stay plain.
  const pleated: Vec2[] = [body[0]]
  for (let i = 1; i < body.length - 2; i++) {
    const [a, b] = [body[i], body[i + 1]],
      d = length(a, b),
      n = Math.max(3, Math.round(d / 0.107)),
      [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const at = (s: number, deep: number): Vec2 => [a[0] + u * s + v * deep, a[1] + v * s - u * deep]
    pleated.push(at(0, 0))
    for (let j = 0; j < n; j++) {
      const mid = ((j + 0.5) * d) / n
      pleated.push(at(mid - 0.036, 0), at(mid, 0.034), at(mid + 0.036, 0))
    }
  }
  pleated.push(body[body.length - 2], body[body.length - 1])
  // Each facet stands alone, because a mitre between them would bend the flutes.
  for (let i = 1; i < pleated.length; i++)
    if (length(pleated[i - 1], pleated[i]) > 1e-4)
      sweep(
        k,
        [pleated[i - 1], pleated[i]],
        [
          [0, foot],
          [0, neck],
        ],
        dressing
      )
  sweep(
    k,
    body,
    [
      [0, neck - 0.05],
      [0.035, neck - 0.035],
      [0.035, neck - 0.005],
      [0, neck + 0.01],
      [0.01, neck + 0.4],
      [0.05, neck + 0.7],
      [0.1, neck + 0.74],
      [0.12, top],
    ],
    dressing
  )
  for (let i = 1; i < body.length - 2; i++) {
    const [a, b] = [body[i], body[i + 1]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => foliage(k, length(a, b), neck))
  }
  // Scrolls turn out at the corners of the abacus.
  const move = offset(body.slice(1, -1), 0.03)
  move.forEach(([x, z], i) => {
    const a = body[i],
      p = body[i + 1],
      b = body[i + 2],
      turn = (yawOf(a, p) + yawOf(p, b)) / 2 + (Math.abs(yawOf(a, p) - yawOf(p, b)) > Math.PI ? Math.PI : 0)
    volute(k, x, neck + 0.62, z, turn, 0.105)
  })
}

/** Smooth engaged column of the same order, in the frame of a wall. */
export function column(k: Kit, x: number, z: number, [base, top]: Vec2, r: number) {
  const front: Vec2 = [-0.62 * Math.PI, 0.62 * Math.PI],
    neck = top - high,
    slim = r * 0.86
  k.box(x, base + 0.05, z, 2.3 * r, 0.1, 2.3 * r, dressing)
  turned(
    k,
    x,
    z,
    [
      [r * 1.15, base + 0.1],
      [r * 1.17, base + 0.16],
      [r * 1.08, base + 0.2],
      [r * 1.1, base + 0.27],
      [r, base + 0.32],
      [r * 0.99, base + 2.4],
      [slim, neck - 0.05],
      [slim + 0.035, neck - 0.03],
      [slim + 0.035, neck],
      [slim, neck + 0.015],
      [slim + 0.02, neck + 0.45],
      [slim + 0.1, neck + 0.74],
    ],
    dressing,
    14,
    front
  )
  for (let i = -2; i <= 2; i++)
    k.at(x + slim * Math.sin(i * 0.78), neck, z + slim * Math.cos(i * 0.78), i * 0.78, () =>
      leaf(k, 0.27, 0.4, dressing)
    )
  for (let i = -1.5; i <= 1.5; i++)
    k.at(x + slim * Math.sin(i * 0.78), neck + 0.24, z + slim * Math.cos(i * 0.78), i * 0.78, () =>
      leaf(k, 0.25, 0.4, worn)
    )
  const wide = 2 * slim + 0.24
  k.box(x, top - 0.06, z, wide, 0.12, wide, dressing)
  for (const s of [-1, 1])
    volute(k, x + (s * wide) / 2 - s * 0.05, neck + 0.62, z + wide / 2 - 0.05, (s * Math.PI) / 4, 0.12)
  prism(k, disc(x, top - 0.08, 0.08, 6), z + wide / 2 - 0.05, z + wide / 2 + 0.05, dressing)
}

/** Square brackets in a row under a cornice, along each side of a plan line. */
export function brackets(
  k: Kit,
  line: Vec2[],
  step: number,
  y: number,
  out: Vec2,
  finish: string,
  closed = false
) {
  const face = offset(line, out[0], closed),
    deep = out[1] - out[0],
    h = 0.16,
    w = 0.17
  // The back and the top are hidden.
  const bracket = (x: number) => {
    const under = [
      [x - w / 2, 0],
      [x - w / 2, deep],
      [x + w / 2, deep],
      [x + w / 2, 0],
    ] as Vec2[]
    sweep(
      k,
      under,
      [
        [0, -h / 2],
        [0, h / 2],
      ],
      finish
    )
    const [a, b, c, d] = under.map(([u, z]): P3 => [u, -h / 2, z])
    quad(k, [a, d, c, b], finish, [under[0], under[3], under[2], under[1]])
  }
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
    const a = face[i],
      b = face[(i + 1) % line.length],
      d = length(a, b),
      n = Math.round(d / step)
    if (n < 2) continue
    k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (let j = 0; j < n; j++) bracket(((j + 0.5) / n - 0.5) * d)
    })
  }
}

/** Iron downpipe with collars. A lead or iron head takes the water from the gutter. */
export function downpipe(k: Kit, x: number, z: number, [foot, top]: Vec2, finish: string, hopper = false) {
  k.rod(x, foot, z, x, top, z, 0.055, finish, 7)
  for (let y = foot + 1.6; y < top - 0.8; y += 1.95) k.box(x, y, z - 0.03, 0.2, 0.06, 0.15, finish)
  if (!hopper) return
  k.box(x, top + 0.18, z + 0.03, 0.36, 0.28, 0.28, finish)
  k.box(x, top + 0.33, z + 0.03, 0.42, 0.05, 0.34, finish)
  k.cyl(x, top - 0.02, z + 0.01, 0.17, 0.06, 0.16, finish, 4, 0, Math.PI / 4)
}

// ---- Kenny Court ----

type Front = {
  /** Middle of each bay from the left end. */
  bays: number[]
  door?: number
  /** Leaves out the wide windows of the top floor. */
  end?: boolean
  pipes?: number[]
}
/** A three-storey range of Kenny Court, with one entry for each side in the order of the map. */
export function kennyRange(k: Kit, site: Feature, fronts: Front[], seed: number) {
  const wide = 0.25 // Stone frame of the door
  walls(k, site, 9.2, ({ w }, base, i) => {
    const { bays, door, end, pipes = [] } = fronts[i],
      at = (u: number) => u - w / 2
    const ground = bays.filter((u) => u !== door).map((u): Hole => ({ x: at(u), y: 1.05, w: 1.1, h: 1.9 })),
      first = bays.map((u): Hole => ({ x: at(u), y: 4.1, w: 1.1, h: 2 })),
      attic = bays.map(
        (u, j): Hole => ({
          x: at(u),
          y: 7.35,
          w: end || !j || j === bays.length - 1 ? 1.1 : 1.5,
          h: 1.45,
        })
      )
    const entry: Hole[] = door === undefined ? [] : [{ x: at(door), y: 0.14, w: 1.35, h: 2.75 }]
    masonry(k, [-w / 2, w / 2], [base, 9.02], ashlar, [...ground, ...first, ...attic, ...entry], {
      seed: seed + i,
      share: 0.13,
      tints: [warm, pink, warm, 'portland:#ddd1bd'],
      depth: 0.2,
    })
    for (const h of [...ground, ...first]) glaze(k, h, 3, 4)
    for (const h of attic) glaze(k, h, h.w > 1.2 ? 4 : 3, 3, { kind: 'casement' })
    for (const h of [...ground, ...first, ...attic]) {
      sill(k, h, 'portland:#d2c6b2', 0.06, 0.09)
      fill(k, rect(h.x, h.y - 0.38, 0.26, 0.12), 0.004, 'portland:#857d70')
    }
    for (const u of pipes) downpipe(k, at(u), 0.12, [0.1, 8.6], 'metal:#77736b', true)
    for (const { x, y, w: gap, h } of entry) {
      // The oak leaves stand half open in the shade of the porch.
      k.box(x, y + h / 2, -0.24, gap, h, 0.04, 'matte:#2a2320')
      for (const s of [-1, 1]) {
        k.box(x + s * 0.34, y + h / 2, -0.19, 0.6, h - 0.06, 0.05, 'matte:#4a3a2e')
        k.box(x + s * 0.34, y + 1.95, -0.16, 0.36, 0.9, 0.02, 'glass:#2e3643')
        k.box(x + s * 0.34, y + 0.7, -0.16, 0.36, 0.95, 0.02, 'matte:#57463a')
        k.box(x + (s * (gap + wide)) / 2, y + h / 2, 0.02, wide, h, 0.08, 'portland:#d6c7ab')
      }
      k.box(x, y + h + wide / 2, 0.02, gap + 2 * wide, wide, 0.08, 'portland:#d6c7ab')
      k.box(x, y + h + wide + 0.03, 0.05, gap + 2 * wide + 0.12, 0.07, 0.16, weathered)
      k.box(x, 0, 0.17, 1.9, 0.27, 0.34, weathered)
    }
    // Low footing, a little proud of the wall
    const breaks = entry.length ? [entry[0].x - 0.93, entry[0].x + 0.93] : [w / 2, w / 2]
    for (const [a, b] of [
      [-w / 2, breaks[0]],
      [breaks[1], w / 2],
    ])
      if (b - a > 0.05) k.box((a + b) / 2, (0.3 + base) / 2, 0.015, b - a, 0.3 - base, 0.07, 'portland:#c2b6a2')
  })
  const ring = site.points
  sweep(
    k,
    ring,
    [
      [0, 9],
      [0.05, 9.01],
      [0.05, 9.08],
      [0.12, 9.18],
      [0.35, 9.2],
      [0.35, 9.36],
    ],
    ashlar,
    true
  )
  sweep(
    k,
    ring,
    [
      [0.35, 9.36],
      [0.37, 9.37],
      [0.37, 9.4],
      [-0.03, 9.49],
    ],
    'metal:#9aa3a8',
    true
  )
  sweep(
    k,
    ring,
    [
      [-0.03, 9.46],
      [-0.03, 9.9],
      [-0.36, 9.92],
      [-0.36, 9.6],
    ],
    pale,
    true
  )
  // Slates rise behind the blocking course to a flat lead crest along the longer side.
  const long = length(ring[0], ring[1]) > length(ring[1], ring[2]),
    [a, b, c, d] = offset(ring, -0.34, true).map(([x, z]): P3 => [x, 9.7, z]),
    corners = long ? [a, b, c, d] : [b, c, d, a],
    base = long ? ring : [ring[1], ring[2], ring[3], ring[0]]
  const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    left = mid(base[3], base[0]),
    right = mid(base[1], base[2]),
    centre = mid(left, right),
    run = length(left, right),
    [u, v] = [(right[0] - left[0]) / run, (right[1] - left[1]) / run]
  const crest = (
    [
      [-4.5, 0.55],
      [4.5, 0.55],
      [4.5, -0.55],
      [-4.5, -0.55],
    ] as Vec2[]
  ).map(([s, t]): P3 => [centre[0] + u * s - v * t, 11.9, centre[1] + v * s + u * t])
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    sheet(k, [corners[i], corners[j], crest[j], crest[i]], slate)
    k.rod(...corners[i], ...crest[i], 0.08, lead, 6)
    k.rod(...crest[i], ...crest[j], 0.08, lead, 6)
  }
  sheet(k, crest, lead)
}

// ---- Furniture of the court ----

/** Teak garden bench facing +Z. */
export function bench(k: Kit, wide = 1.8) {
  const wood = 'matte:#877b69',
    end = wide / 2 - 0.05
  for (const s of [-1, 1]) {
    k.box(s * end, 0.3, 0.27, 0.06, 0.64, 0.06, wood)
    k.box(s * end, 0.45, -0.24, 0.06, 0.94, 0.05, wood, -0.1)
    k.box(s * end, 0.63, 0.02, 0.07, 0.035, 0.6, wood)
    k.box(s * end, 0.36, 0.01, 0.045, 0.07, 0.5, wood)
  }
  for (let i = 0; i < 5; i++) k.box(0, 0.42, 0.24 - i * 0.105, wide - 0.06, 0.028, 0.08, wood)
  k.box(0, 0.36, 0.27, wide - 0.1, 0.08, 0.03, wood)
  k.box(0, 0.93, -0.285, wide - 0.04, 0.08, 0.04, wood, -0.1)
  k.box(0, 0.5, -0.24, wide - 0.1, 0.06, 0.03, wood, -0.1)
  const n = Math.round((wide - 0.2) / 0.11)
  for (let i = 0; i < n; i++)
    k.box(((i + 0.5) / n - 0.5) * (wide - 0.14), 0.71, -0.263, 0.045, 0.38, 0.018, wood, -0.1)
}

/** Black cast-iron lamp with a tapering lantern, 3.7 m high. */
export function lamp(k: Kit) {
  turned(
    k,
    0,
    0,
    [
      [0.2, -0.1],
      [0.2, 0.12],
      [0.12, 0.2],
      [0.13, 0.75],
      [0.07, 0.9],
      [0.055, 2.75],
      [0.09, 2.8],
      [0.05, 2.9],
    ],
    iron,
    8
  )
  k.box(0, 2.62, 0, 0.62, 0.035, 0.035, iron)
  lantern(k, 0, 2.92, 0, 0.27, 0.58)
}

/** Four-sided lantern standing on its foot, wider at the top. */
export function lantern(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  const r = w / Math.SQRT2
  k.cyl(x, y + h * 0.38, z, r * 1.35, r * 0.85, h * 0.7, 'glass:#d8d2bd', 4, 0, Math.PI / 4)
  for (const [a, b] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ])
    k.rod(
      x + a * w * 0.43,
      y,
      z + b * w * 0.43,
      x + a * w * 0.69,
      y + h * 0.74,
      z + b * w * 0.69,
      0.016,
      iron,
      4
    )
  k.cyl(x, y + h * 0.84, z, r * 0.45, r * 1.5, h * 0.22, iron, 4, 0, Math.PI / 4)
  k.cyl(x, y + h, z, 0.015, 0.05, h * 0.16, iron, 6)
  k.box(x, y, z, w, 0.03, w, iron)
}

/** One leaf of wrought iron, from its hinge at the origin along +X. */
export function gateLeaf(k: Kit, wide: number, tall: number) {
  for (const x of [0.03, wide - 0.03]) k.box(x, tall / 2 + 0.05, 0, 0.055, tall, 0.055, iron)
  for (const y of [0.16, 0.95, 1.1, tall - 0.12]) k.box(wide / 2, y, 0, wide - 0.04, 0.045, 0.035, iron)
  const n = Math.round(wide / 0.13)
  for (let i = 1; i < n; i++) {
    const x = (i * wide) / n,
      // The bars rise towards the middle of the gateway.
      top = tall + 0.12 + 0.34 * (i / n) ** 2
    k.box(x, (top + 0.14) / 2, 0, 0.022, top - 0.14, 0.022, iron)
    k.box(x, top + 0.02, 0, 0.05, 0.05, 0.02, iron, 0, 0, Math.PI / 4)
    if (i < n - 1) k.box(x + wide / n / 2, 0.55, 0, 0.018, 0.76, 0.018, iron)
  }
  for (const x of [0.28, 0.72])
    k.at(x * wide, 1.62, 0, 0, () => {
      for (const s of [-1, 1])
        for (const v of [-1, 1]) k.box(s * 0.1, v * 0.14, 0, 0.02, 0.3, 0.02, iron, 0, 0, s * v * 0.62)
    })
}

/** College arms on a painted shield, facing +Z. */
export function arms(k: Kit, x: number, y: number, z: number, w: number) {
  const h = w * 1.25
  const shield = (s: number): Vec2[] => [
    [x, y - (h / 2) * s],
    [x + (w / 2) * s * 0.72, y - h * 0.24 * s],
    [x + (w / 2) * s, y + h * 0.1 * s],
    [x + (w / 2) * s, y + (h / 2) * s],
    [x - (w / 2) * s, y + (h / 2) * s],
    [x - (w / 2) * s, y + h * 0.1 * s],
    [x - (w / 2) * s * 0.72, y - h * 0.24 * s],
  ]
  prism(k, shield(1), z - 0.05, z, 'matte:#e4e6e4')
  fill(k, shield(0.9), z + 0.004, 'matte:#3f78a8')
  // A griffin at this distance is a rearing gold figure.
  fill(
    k,
    (
      [
        [-0.2, -0.28],
        [0.02, -0.2],
        [0.16, -0.3],
        [0.12, -0.05],
        [0.26, 0.06],
        [0.1, 0.1],
        [0.06, 0.32],
        [-0.12, 0.3],
        [-0.08, 0.12],
        [-0.28, 0.2],
        [-0.14, -0.06],
      ] as Vec2[]
    ).map(([u, v]): Vec2 => [x + u * w, y + v * h]),
    z + 0.008,
    gilt
  )
}
