import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Parts for the terraces, flats and church between Argyle Street and Mill Road.
// Each building stands in the frame of its front: X runs left to right as seen
// from the street and +Z faces it. A wall is drawn as faces around its openings,
// which costs less than boxes on a long row and sets each window in a reveal.

export const joinery = '#e4e1d8',
  black = '#26282a',
  stone = 'stone:#ded6c4',
  lead = 'metal:#6f7579',
  // The scan is a strong red, which a cooler tint brings closer to the photographs.
  red = 'brick:#cfc8bc',
  buff = 'stock:#fff3cf',
  sooty = 'stock:#cdd1c4',
  pale = 'stock:#f6f4e2',
  white = 'paintedStock:#efece3',
  cream = 'paintedStock:#ebe2cb'
export const slates = ['slate:#b7b9bf', 'slate:#a9a69c', 'slate:#a2a3a8']
const footing = -0.3
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Front left, front right, rear right and rear left corners as local X and Z. */
export type Ring = [Vec2, Vec2, Vec2, Vec2]
/** Work in the frame of one mapped front of a building with four corners. */
export function fronted(k: Kit, site: Feature, front: number, draw: (ring: Ring) => void) {
  const p = site.points,
    [a, b] = [p[front], p[(front + 1) % 4]],
    yaw = yawOf(a, b),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const ring = [0, 1, 2, 3].map((j): Vec2 => {
    const [x, z] = [p[(front + j) % 4][0] - a[0], p[(front + j) % 4][1] - a[1]]
    return [x * c - z * s, x * s + z * c]
  })
  k.at(a[0], 0, a[1], yaw, () => draw(ring as Ring))
}
/** The part of a ring between two stations along its front and two depths behind it. */
export function part(ring: Ring, [l, r]: Vec2, [f, b]: Vec2 = [0, Infinity]): Ring {
  const w = length(ring[0], ring[1])
  const at = (x: number, d: number) => {
    const p = mix(ring[0], ring[1], x / w),
      q = mix(ring[3], ring[2], x / w)
    return mix(p, q, Math.min(1, d / length(p, q)))
  }
  return [at(l, f), at(r, f), at(r, b), at(l, b)]
}
/** One wall of a ring, from its left end as seen outdoors: 0 front, 1 right, 2 rear, 3 left. */
export function side(k: Kit, ring: Ring, i: number, draw: (w: number) => void) {
  const [p, q] = [ring[i], ring[(i + 1) % 4]]
  k.at(p[0], 0, p[1], yawOf(p, q), () => draw(length(p, q)))
}
/** Pavement just outside the current wall, relative to the floor. */
export const grade = (k: Kit, site: Feature, x: number) =>
  k.scope === 'building' ? 0 : k.ground(x, 0.3) - foundationLevel(site)

/** Upright face of any convex outline. */
export function poly(k: Kit, points: Vec2[], z: number, finish: string) {
  const ring = points.map(([x, y]): P3 => [x, y, z])
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], finish)
}
export function pane(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, z: number, finish: string) {
  poly(
    k,
    [
      [x, y],
      [X, y],
      [X, Y],
      [x, Y],
    ],
    z,
    finish
  )
}
/** Face across the wall at x, between two depths. It looks right (1) or left (-1). */
function cheek(k: Kit, x: number, turn: 1 | -1, [z, Z]: Vec2, [y, Y]: Vec2, finish: string) {
  const [a, b] = turn > 0 ? [Z, z] : [z, Z]
  const p: P3[] = [
    [x, y, a],
    [x, y, b],
    [x, Y, b],
    [x, Y, a],
  ]
  const uv = p.map(([, h, d]): Vec2 => [d, h])
  k.tri(p[0], p[1], p[2], finish, [uv[0], uv[1], uv[2]])
  k.tri(p[0], p[2], p[3], finish, [uv[0], uv[2], uv[3]])
}

/** An opening by the middle of its foot. `fill` draws its joinery in the frame of the wall. */
export type Opening = {
  x: number
  y: number
  w: number
  h: number
  deep?: number
  lining?: string
  fill?: (back: number) => void
}
/** The face of a wall around its openings, without their linings. */
function face(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, finish: string, openings: Opening[]) {
  const levels = [...new Set([y, Y, ...openings.flatMap((o) => [o.y, o.y + o.h])].map((v) => +v.toFixed(3)))]
    .filter((v) => v >= y && v <= Y)
    .sort((a, b) => a - b)
  const across = [...openings].sort((a, b) => a.x - b.x)
  levels.slice(1).forEach((top, i) => {
    const foot = levels[i]
    let from = x
    for (const o of across) {
      if ((foot + top) / 2 < o.y || (foot + top) / 2 > o.y + o.h) continue
      if (o.x - o.w / 2 - from > 1e-3) pane(k, [from, o.x - o.w / 2], [foot, top], 0, finish)
      from = o.x + o.w / 2
    }
    if (X - from > 1e-3) pane(k, [from, X], [foot, top], 0, finish)
  })
}
/** A wall with real openings. A second finish makes a plinth 25 cm high. */
export function masonry(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  finish: string,
  openings: Opening[] = [],
  plinth = ''
) {
  if (plinth) face(k, [x, X], [y, 0.25], plinth, openings)
  face(k, [x, X], [plinth ? 0.25 : y, Y], finish, openings)
  for (const { x: u, y: v, w, h, deep = 0.1, lining = joinery, fill } of openings) {
    const [l, r, t] = [u - w / 2, u + w / 2, v + h]
    cheek(k, l, 1, [-deep, 0], [v, t], lining)
    cheek(k, r, -1, [-deep, 0], [v, t], lining)
    k.tri([l, t, -deep], [r, t, -deep], [r, t, 0], lining)
    k.tri([l, t, -deep], [r, t, 0], [l, t, 0], lining)
    fill?.(-deep)
  }
}

/** Four rails round a rectangle. */
export function rim(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, t: number, z: number, finish: string) {
  pane(k, [x, x + t], [y, Y], z, finish)
  pane(k, [X - t, X], [y, Y], z, finish)
  pane(k, [x + t, X - t], [y, y + t], z, finish)
  pane(k, [x + t, X - t], [Y - t, Y], z, finish)
}

const panes = ['glass:#3d4854', 'glass:#465159', 'glass:#36404b']
export type Look = {
  frame?: string
  cols?: number
  rows?: number
  sill?: string
  head?: 'gauged' | 'lintel'
  blind?: boolean
  deep?: number
}
/** Sash window. The upper half stands in front of the lower one. More rows make a fixed light. */
export function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  { frame = joinery, cols = 1, rows = 2, sill = joinery, head, blind, deep = 0.1 }: Look = {}
): Opening {
  return {
    x,
    y,
    w,
    h,
    deep,
    lining: frame,
    fill(z) {
      const [l, r] = [x - w / 2, x + w / 2],
        mid = y + h / 2,
        glass = panes[Math.abs(Math.round(x * 7 + y * 3)) % 3]
      pane(k, [l, r], [y, mid], z + 0.004, glass)
      pane(k, [l, r], [mid, y + h], z + 0.026, glass)
      if (blind) pane(k, [l, r], [y + h * 0.62, y + h], z + 0.034, 'glass:#a9a89f')
      rim(k, [l, r], [y, y + h], 0.055, z + 0.048, frame)
      for (let i = 1; i < rows; i++) {
        const v = y + (h * i) / rows
        pane(k, [l + 0.05, r - 0.05], [v - 0.026, v + 0.026], z + 0.056, frame)
      }
      for (let i = 1; i < cols; i++) {
        const u = l + (w * i) / cols
        pane(k, [u - 0.014, u + 0.014], [y + 0.05, y + h - 0.05], z + 0.052, frame)
      }
      if (sill) k.box(x, y - 0.045, (0.07 - deep) / 2, w + 0.16, 0.09, deep + 0.07, sill)
      if (head === 'lintel') k.box(x, y + h + 0.12, 0.02, w + 0.24, 0.24, 0.08, joinery)
      if (head === 'gauged') gauged(k, x, y + h, w)
    },
  }
}
/** Flat arch of red and buff bricks. */
export function gauged(k: Kit, x: number, y: number, w: number, h = 0.25) {
  const [foot, top] = [w / 2 + 0.04, w / 2 + 0.13]
  const wedge = (a: number, b: number, z: number, finish: string) =>
    poly(
      k,
      [
        [x + a * foot, y],
        [x + b * foot, y],
        [x + b * top, y + h],
        [x + a * top, y + h],
      ],
      z,
      finish
    )
  wedge(-1, 1, 0.046, red)
  const n = w > 0.8 ? 5 : 3
  for (let i = 0; i < n; i++) wedge(((i + 0.25) / n) * 2 - 1, ((i + 0.75) / n) * 2 - 1, 0.058, buff)
}
export const shade = (tint: string, light: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.min(255, Math.round(parseInt(tint.slice(i, i + 2), 16) * light))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

/** Panelled door under a fanlight, in a painted surround. `glazed` puts glass in the upper panels. */
export function door(
  k: Kit,
  x: number,
  foot: number,
  top: number,
  w: number,
  paint: string,
  {
    frame = joinery,
    glazed = false,
    surround = joinery,
    fan = 0.36,
  }: { frame?: string; glazed?: boolean; surround?: string; fan?: number } = {}
): Opening {
  return {
    x,
    y: foot,
    w,
    h: top - foot,
    deep: 0.14,
    lining: frame,
    fill(z) {
      const [l, r] = [x - w / 2, x + w / 2],
        head = top - fan
      pane(k, [l, r], [foot, top], z, frame)
      pane(k, [l + 0.04, r - 0.04], [foot + 0.05, head], z + 0.014, paint)
      if (fan) pane(k, [l + 0.06, r - 0.06], [head + 0.08, top - 0.05], z + 0.014, panes[2])
      const inner = glazed ? 'glass:#56616a' : shade(paint, 0.74)
      for (const s of [-1, 1]) {
        const u: Vec2 = [x + s * w * 0.21 - w * 0.15, x + s * w * 0.21 + w * 0.15]
        pane(k, u, [foot + 0.2, foot + 0.8], z + 0.026, shade(paint, s < 0 ? 0.74 : 0.84))
        pane(k, u, [foot + 1.05, head - 0.14], z + 0.026, inner)
      }
      pane(k, [x - 0.13, x + 0.13], [foot + 0.88, foot + 0.95], z + 0.036, '#b9b09a')
      if (surround) {
        for (const s of [-1, 1])
          k.box(x + s * (w / 2 + 0.05), (foot + top) / 2, 0.02, 0.1, top - foot, 0.05, surround)
        k.box(x, top + 0.07, 0.03, w + 0.24, 0.14, 0.08, surround)
      }
      k.box(x, foot - 0.07, 0.04, w + 0.12, 0.2, 0.36, 'stone:#b9b1a2')
    },
  }
}
/** A course standing 3 cm out from a wall, with small buff bricks at the given spacing. */
export function band(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, finish = red, spacing = 0.34) {
  k.box((x + X) / 2, (y + Y) / 2, 0.012, X - x, Y - y, 0.044, finish)
  if (!spacing) return
  const n = Math.floor((X - x) / spacing),
    mid = (y + Y) / 2
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) * (X - x)) / n
    pane(k, [u - 0.075, u + 0.075], [mid - 0.035, mid + 0.035], 0.044, buff)
  }
}

export type Roof = {
  eaves: number
  ridge: number
  finish: string
  /** Gable walls at the left and right, down to `from` or to the eaves. */
  ends?: [string?, string?]
  /** Length of a hip at the left and right. */
  hips?: Vec2
  over?: number
  gutter?: string
}
/** Roof with its ridge along the front of a ring. */
export function roof(
  k: Kit,
  ring: Ring,
  { eaves, ridge, finish, ends = [], hips = [0, 0], over = 0.16, gutter = 'metal:#2f3032' }: Roof
) {
  const [a, b, c, d] = ring,
    w = length(a, b)
  const along: Vec2 = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  const out = (p: Vec2, q: Vec2, end: number, run: number): P3 => {
    // Beyond corner p, away from q, and past the end of the roof
    const half = length(p, q) / 2,
      e = mix(q, p, 1 + over / (2 * half))
    return [e[0] + along[0] * end * run, eaves - ((ridge - eaves) * over) / half, e[1] + along[1] * end * run]
  }
  const [l, r] = hips.map((hip) => (hip ? over : 0.03))
  const [A, B, C, D] = [out(a, d, -1, l), out(b, c, 1, r), out(c, b, 1, r), out(d, a, -1, l)]
  const crest = (p: Vec2, q: Vec2, end: number, hip: number): P3 => {
    const m = mix(p, q, 0.5),
      run = hip ? -hip : 0.03
    return [m[0] + along[0] * end * run, ridge, m[1] + along[1] * end * run]
  }
  const M = crest(a, d, -1, hips[0]),
    N = crest(b, c, 1, hips[1])
  sheet(k, [A, B, N, M], finish)
  sheet(k, [C, D, M, N], finish)
  if (hips[0]) sheet(k, [D, A, M], finish)
  if (hips[1]) sheet(k, [B, C, N], finish)
  const under = (p: P3, q: P3, u: Vec2, v: Vec2) =>
    sheet(
      k,
      [
        [u[0], p[1], u[1]],
        [v[0], q[1], v[1]],
        [q[0], q[1], q[2]],
        [p[0], p[1], p[2]],
      ],
      joinery
    )
  under(A, B, a, b)
  under(C, D, c, d)
  if (hips[0]) under(D, A, d, a)
  if (hips[1]) under(B, C, b, c)
  if (gutter) {
    const rail = (p: P3, q: P3) =>
      k.at((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2, yawOf([p[0], p[2]], [q[0], q[2]]), () =>
        k.box(0, (p[1] + q[1]) / 2 - 0.01, 0.04, Math.hypot(q[0] - p[0], q[2] - p[2]), 0.1, 0.1, gutter)
      )
    rail(A, B)
    rail(C, D)
    if (hips[0]) rail(D, A)
    if (hips[1]) rail(B, C)
  }
  k.rod(M[0], ridge + 0.02, M[2], N[0], ridge + 0.02, N[2], 0.085, shadeOf(finish), 5)
  ;[3, 1].forEach((i, j) => {
    const wall = ends[j]
    if (wall)
      side(k, ring, i, (w) =>
        poly(
          k,
          [
            [0, eaves],
            [w, eaves],
            [w / 2, ridge],
          ],
          0,
          wall
        )
      )
  })
}
const shadeOf = (finish: string) => {
  const [name, tint] = finish.split(':')
  return name + ':' + shade(tint, 0.78)
}
/** Level roof over a ring with a thin edge. */
export function flat(k: Kit, ring: Ring, y: number, edge = '#2b2c2d', finish = 'matte:#4a4b49') {
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, y, z]),
    finish
  )
  for (let i = 0; i < 4; i++) side(k, ring, i, (w) => k.box(w / 2, y - 0.05, 0.02, w + 0.06, 0.16, 0.06, edge))
}

/** Chimney stack with a corbelled head and rows of clay pots across the ridge. */
export function chimney(
  k: Kit,
  x: number,
  z: number,
  [w, d]: Vec2,
  from: number,
  top: number,
  brick: string,
  pots: [across: number, deep: number] = [2, 3],
  seed = 0
) {
  k.box(x, (from + top) / 2, z, w, top - from, d, brick)
  k.box(x, top - 0.28, z, w + 0.1, 0.14, d + 0.1, brick)
  k.box(x, top - 0.08, z, w + 0.18, 0.2, d + 0.18, brick)
  for (let i = 0; i < pots[0]; i++)
    for (let j = 0; j < pots[1]; j++) {
      const n = i * 5 + j * 3 + seed
      const u = x + (i - (pots[0] - 1) / 2) * 0.3,
        v = z + (j - (pots[1] - 1) / 2) * ((d - 0.2) / Math.max(1, pots[1] - 1))
      k.cyl(
        u,
        top + 0.2 + (n % 3) * 0.03,
        v,
        0.1,
        0.125,
        0.42 + (n % 3) * 0.06,
        n % 4 ? '#b99a72' : '#a5644a',
        6
      )
    }
}
/** Box dormer with a level lead top, on a slope that rises from the front eaves. */
export function dormer(
  k: Kit,
  x: number,
  [w, h]: Vec2,
  set: number,
  { eaves, ridge }: { eaves: number; ridge: number },
  half: number,
  finish: string,
  window: (y: number) => Opening[]
) {
  const pitch = (ridge - eaves) / half,
    y = eaves + set * pitch,
    back = Math.min(half, (y + h - eaves) / pitch)
  k.at(x - w / 2, 0, -set, 0, () => masonry(k, [0, w], [y, y + h], finish, window(y)))
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2
    const p: P3[] = [
      [u, y, -set],
      [u, y + h, -back],
      [u, y + h, -set],
    ]
    if (s < 0) p.reverse()
    sheet(k, p, finish)
  }
  k.box(x, y + h + 0.04, -(set + back) / 2 + 0.06, w + 0.2, 0.09, back - set + 0.24, lead)
}

export type Row = {
  front: number
  houses: number
  eaves: number
  /** Ridge height, or the station where each part of the roof ends and its height. */
  ridge: number | Vec2[]
  /** Doors stand in pairs at the even (0) or odd (1) party walls. */
  doors: 0 | 1
  /** Party walls with a stack, counted from the left end. By default all without doors. */
  stacks?: number[]
  brick?: string
  slate?: number
  /** First and last house with red bands. */
  banded?: Vec2
  /** Houses with a painted front. */
  fronts?: Record<number, string>
  paints: string[]
  frames?: Record<number, string>
  ends?: [string?, string?]
  /** First and last house whose rear windows can be seen. */
  rear?: Vec2
}
/** Two-storey terrace with flush fronts, one door and one window to each house. */
export function terrace(k: Kit, site: Feature, row: Row) {
  const { houses, eaves, brick = sooty, banded = [0, houses - 1], fronts = {}, ends = [], rear } = row
  fronted(k, site, row.front, (ring) => {
    const w = length(ring[0], ring[1]),
      pitch = w / houses,
      sill = eaves - 2.16
    const openings: Opening[][] = []
    for (let i = 0; i < houses; i++) {
      const left = i % 2 === row.doors,
        [entry, room] = left
          ? [i * pitch + 0.62, (i + 1) * pitch - 1.45]
          : [(i + 1) * pitch - 0.62, i * pitch + 1.45],
        n = i * 5 + houses
      const plain = fronts[i] || i < banded[0] || i > banded[1]
      const look: Look = {
        frame: row.frames?.[i],
        head: plain || n % 4 === 1 ? 'lintel' : 'gauged',
        cols: n % 3 === 0 ? 2 : 1,
      }
      openings.push([
        sash(k, room, 0.8, 1.05, 1.74, { ...look, blind: n % 4 === 2 }),
        door(
          k,
          entry,
          Math.min(0.1, grade(k, site, entry) + 0.06),
          2.52,
          0.82,
          row.paints[i % row.paints.length],
          {
            glazed: n % 5 === 2,
            fan: 0.38,
          }
        ),
        sash(k, room, sill, 0.95, 1.5, { ...look, blind: n % 7 === 3 }),
        sash(k, entry, sill + 0.06, 0.6, 1.44, { ...look, cols: 1 }),
      ])
    }
    // Neighbours with the same finish share one wall.
    for (let i = 0; i < houses; ) {
      let j = i + 1
      while (j < houses && fronts[j] === fronts[i]) j++
      const span: Vec2 = [i * pitch, j * pitch],
        wall = fronts[i] ?? brick
      const plinth = fronts[i] ? black : 'stock:' + shade(brick.split(':')[1], 0.8)
      masonry(k, span, [footing, eaves], wall, openings.slice(i, j).flat(), plinth)
      const from = Math.max(i, banded[0]) * pitch,
        to = Math.min(j, banded[1] + 1) * pitch
      if (!fronts[i] && to > from) {
        band(k, [from, to], [2.6, 2.8])
        band(k, [from, to], [eaves - 0.62, eaves - 0.44])
        band(k, [from, to], [eaves - 0.28, eaves - 0.12], red, 0.26)
      }
      i = j
    }
    // The corbel course runs over painted and plain fronts alike.
    k.box(w / 2, eaves - 0.07, 0.03, w, 0.1, 0.09, brick)
    side(k, ring, 2, (w) => {
      const windows: Opening[] = []
      if (rear)
        for (let i = rear[0]; i <= rear[1]; i++)
          windows.push(sash(k, w - (i + 0.32 + (i % 2) * 0.36) * pitch, eaves - 2, 0.95, 1.35, { deep: 0.06 }))
      masonry(k, [0, w], [footing, eaves], brick, windows)
    })
    ;[3, 1].forEach((i, j) => {
      const wall = ends[j]
      if (wall) side(k, ring, i, (w) => masonry(k, [0, w], [footing, eaves], wall))
    })
    const parts: Vec2[] = typeof row.ridge === 'number' ? [[w, row.ridge]] : row.ridge
    let from = 0
    parts.forEach(([to, ridge], i) => {
      const last = i === parts.length - 1,
        step = (other?: Vec2) => (other && other[1] < ridge ? brick : undefined)
      roof(k, part(ring, [from, last ? w : to]), {
        eaves,
        ridge,
        finish: slates[row.slate ?? 0],
        ends: [i ? step(parts[i - 1]) : ends[0], last ? ends[1] : step(parts[i + 1])],
      })
      from = to
    })
    const stacks =
      row.stacks ?? Array.from({ length: houses - 1 }, (_, i) => i + 1).filter((i) => i % 2 !== row.doors)
    for (const i of stacks) {
      const x = Math.min(w - 0.33, Math.max(0.33, i * pitch)),
        crest = (parts.find(([to]) => x <= to) ?? parts.at(-1)!)[1],
        [f, b] = part(ring, [x, x + 0.1]).filter((_, j) => j % 3 === 0)
      chimney(k, x, (f[1] + b[1]) / 2, [0.62, 1.4], eaves + 0.7, crest + 1.15, brick, [2, 3], i)
      if (i > 0 && i < houses) k.box(i * pitch, eaves / 2 - 0.1, 0.05, 0.075, eaves - 0.1, 0.075, black)
    }
  })
}
