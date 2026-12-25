import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { beside, kerb, type Edge } from './madingleyRoad'
import { sheet, type P3 } from './placeParts'
import { quad } from './stEdmundsHomes'

// Paving, street furniture and pierced walls for the east side of Regent
// Street and St Andrew's Street. Sizes are metres.

/** Map X and Z, then the height above the ground. */
export type Spot = [x: number, z: number, y: number]
export const flags = 'pavement:#cbc5b9',
  tarmac = 'asphalt:#c6c1b7',
  granite = 'stone:#b2ada3',
  yellow = 'marking:#d7b653',
  white = 'marking:#dcdacf',
  iron = 'enamel:#1d1f21',
  steel = 'metal:#4a4e52'

// Every front on this street stands within two degrees of one line, so all
// the courses share it and no joint shows between two pieces of paving.
const [east, south] = [0.4785, 0.8781]
const courses = ([x, z]: Spot): Vec2 => [x * east + z * south, z * east - x * south]

function face(k: Kit, corners: [Spot, Spot, Spot], finish: string) {
  const [a, b, c] = corners
  const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  if (Math.abs(turn) < 1e-4) return
  const p = turn > 0 ? [a, c, b] : [a, b, c]
  const [q, r, s] = p.map(([x, z, y]): P3 => [x, y, z])
  // The scanned setts are 30 cm across, twice the size of those on this street.
  const scale = finish.startsWith('setts') ? 2 : 1
  const uv = p.map((spot): Vec2 => {
    const [u, v] = courses(spot)
    return [u * scale, v * scale]
  })
  k.tri(q, r, s, finish, uv)
}

/** A simple outline with its own height at each corner. */
export function floor(k: Kit, ring: Spot[], finish: string) {
  terrain(k, () => {
    for (const [a, b, c] of ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new Vector2(x, z)),
      []
    ))
      face(k, [ring[a], ring[b], ring[c]], finish)
  })
}
/** Paving between lines of equal length. The finishes follow from the first line to the last. */
export function quilt(k: Kit, lines: Spot[][], finish: string | string[]) {
  terrain(k, () => {
    for (let i = 1; i < lines.length; i++)
      for (let j = 1; j < lines[i].length; j++) {
        const [a, b] = lines[i - 1].slice(j - 1),
          [d, c] = lines[i].slice(j - 1)
        const tint = typeof finish === 'string' ? finish : finish[i - 1]
        face(k, [a, b, c], tint)
        face(k, [a, c, d], tint)
      }
  })
}
/** A line beside another, right of it when positive, at one height or a height for each point. */
export function offset(line: Vec2[], by: number, y: number | number[]): Spot[] {
  const at = beside(line)
  return line.map((_, i) => [...at(i, by), typeof y === 'number' ? y : y[i]])
}
/**
 * A low kerb along a line. Its ends may sink into the raised kerb of the next
 * street, which rises from the ground over the same metre and a half.
 */
export function lowKerb(k: Kit, line: Vec2[], side: 1 | -1, drop: (i: number) => number = () => 1) {
  const edge: Edge = { line, lift: line.map((_, i) => 0.17 * drop(i)) }
  terrain(k, () => kerb(k, edge, side, false, granite))
}
/** Lift that takes a kerb below the pavement which carries on from it. */
export const sunk = -5.3

/** Tapered lamp column. The head reaches along local +Z. */
export function lamp(k: Kit, [x, z]: Vec2, yaw: number, height = 8, tint = steel) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.6, 0, 0.085, 0.1, 1.4, tint, 10)
      k.cyl(0, height / 2 + 0.6, 0, 0.045, 0.08, height - 1.3, tint, 10)
      k.box(0, height, 0.42, 0.09, 0.07, 0.9, tint, -0.07)
      k.box(0, height + 0.04, 0.95, 0.26, 0.1, 0.62, tint, -0.07)
      k.box(0, height - 0.02, 0.98, 0.2, 0.02, 0.48, '#e8e4d2', -0.07)
      k.box(0, 0.75, 0.095, 0.11, 0.5, 0.02, 'metal:#3d4145')
    })
  )
}

/** Round sign on a post, seen from local +Z. The plate is a line of text below it. */
export function disc(
  k: Kit,
  [x, z]: Vec2,
  yaw: number,
  tint: string,
  mark: (k: Kit) => void,
  plate = '',
  height = 2.5
) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, height / 2, 0, 0.038, 0.038, height + 0.6, steel, 8)
      k.cyl(0, height, 0.045, 0.31, 0.31, 0.014, 'metal:#8b9090', 24, Math.PI / 2)
      k.cyl(0, height, 0.054, 0.3, 0.3, 0.014, tint, 24, Math.PI / 2)
      k.at(0, height, 0.064, 0, () => mark(k))
      if (plate)
        k.sign(0, height - 0.5, 0.05, 0.5, 0.26, plate, '#f3f1ea', '#1b1d1f', 0, {
          font: 'Arial,sans-serif',
          height: 0.5,
        })
    })
  )
}
export const noEntry = (k: Kit) => k.box(0, 0, 0.001, 0.4, 0.1, 0.006, '#f3f1ea')
/** The bus and cycle of the St Andrew's Street bus gate, as plain shapes. */
export function busAndCycle(k: Kit) {
  const paint = '#f3f1ea'
  k.box(0, -0.09, 0.001, 0.34, 0.13, 0.006, paint)
  for (const s of [-1, 1]) {
    k.cyl(s * 0.1, -0.165, 0.001, 0.028, 0.028, 0.006, paint, 10, Math.PI / 2)
    k.box(s * 0.085, -0.07, 0.005, 0.12, 0.05, 0.006, 'enamel:#1d58a6')
    k.cyl(s * 0.075, 0.09, 0.001, 0.05, 0.05, 0.006, paint, 12, Math.PI / 2)
    k.cyl(s * 0.075, 0.09, 0.003, 0.034, 0.034, 0.008, 'enamel:#1d58a6', 12, Math.PI / 2)
  }
  k.box(0, 0.14, 0.001, 0.1, 0.018, 0.006, paint, 0, 0, 0.3)
}

/** Red framed telephone box of the 1990s, open to local +Z. */
export function phoneBox(k: Kit, [x, z]: Vec2, yaw: number) {
  const red = 'enamel:#b3221d',
    glass = 'plateGlass:#a9bcc0',
    s = 0.42
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.02, 0, 0.92, 0.12, 0.92, 'stone:#8d8a84')
      for (const u of [-s, s]) for (const v of [-s, s]) k.box(u, 1.15, v, 0.08, 2.2, 0.08, red)
      k.box(0, 2.2, 0, 0.94, 0.22, 0.94, red)
      k.box(0, 2.33, 0, 0.8, 0.05, 0.8, red)
      for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
        k.at(0, 0, 0, turn, () => {
          k.sign(0, 2.2, 0.473, 0.66, 0.13, 'TELEPHONE', '#f2ede2', '#2a2220', 0, {
            font: 'Arial,sans-serif',
            height: 0.7,
            border: false,
          })
          k.box(0, 0.42, s, 0.78, 0.06, 0.05, red)
          k.box(0, 1.2, s, 0.76, 1.5, 0.012, glass)
        })
      // The set hangs on a dark back panel.
      k.box(0, 1.15, -0.33, 0.7, 1.7, 0.05, 'matte:#33383b')
      k.box(-0.08, 1.35, -0.25, 0.36, 0.5, 0.12, 'metal:#8c9294')
      k.box(-0.18, 1.35, -0.17, 0.07, 0.24, 0.06, '#1b1c1d')
    })
  )
}

/** Black litter bin with an opening on both sides. */
export function bin(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.58, 0, 0.56, 1.16, 0.56, 'enamel:#23272a')
      k.box(0, 1.19, 0, 0.62, 0.07, 0.62, 'enamel:#1a1d1f')
      k.box(0, 0.93, 0, 0.4, 0.17, 0.575, '#0c0d0e')
      k.box(0, 0.5, 0, 0.3, 0.2, 0.572, '#c9c6ba')
    })
  )
}

/** Iron railings with square bars, from local x 0 to w and standing on y. */
export function railings(k: Kit, w: number, y: number, height: number, pitch = 0.14) {
  for (const v of [0.07, height]) k.box(w / 2, y + v, 0, w, 0.035, 0.035, iron)
  const n = Math.max(1, Math.round(w / pitch))
  for (let i = 0; i <= n; i++) k.box((i * w) / n, y + height / 2, 0, 0.017, height, 0.017, iron)
}

/** Lower left corner and size of an opening in a wall. */
export type Hole = { x: number; y: number; w: number; h: number }

/** Work along one side of an outline. X starts at its first corner and +Z faces outdoors. */
export const onEdge = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))

/** A plane wall with clear openings. The bond runs on around each one. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, holes: Hole[], finish: string) {
  const cuts = [l, r, ...holes.flatMap(({ x, w }) => [x, x + w])].sort((a, b) => a - b)
  const panel = (p: number, q: number, y: number, Y: number) => {
    if (Y - y > 1e-3) quad(k, [p, y, 0], [q, y, 0], [q, Y, 0], [p, Y, 0], finish)
  }
  for (let i = 1; i < cuts.length; i++) {
    const p = cuts[i - 1],
      q = cuts[i]
    if (q - p < 1e-3) continue
    const mid = (p + q) / 2
    let y = low
    for (const o of holes.filter(({ x, w }) => mid > x && mid < x + w).sort((a, b) => a.y - b.y)) {
      panel(p, q, y, o.y)
      y = o.y + o.h
    }
    panel(p, q, y, high)
  }
}
type Sides = { left: string; right: string; sill: string; head: string }
/** The four sides of an opening back to a depth. A splay brings each side in on the way. */
export function lining(
  k: Kit,
  { x, y, w, h }: Hole,
  depth: number,
  finish: string | Sides,
  [l, r]: Vec2 = [0, 0]
) {
  const X = x + w,
    Y = y + h,
    d = -depth
  const tint = typeof finish === 'string' ? { left: finish, right: finish, sill: finish, head: finish } : finish
  const up = (from: number, by: number): [Vec2, Vec2, Vec2, Vec2] => [
    [from, y],
    [from + Math.hypot(depth, by), y],
    [from + Math.hypot(depth, by), Y],
    [from, Y],
  ]
  quad(k, [x, y, 0], [x + l, y, d], [x + l, Y, d], [x, Y, 0], tint.left, up(x, l))
  quad(k, [X - r, y, d], [X, y, 0], [X, Y, 0], [X - r, Y, d], tint.right, up(X, r))
  quad(k, [x + l, y, d], [x, y, 0], [X, y, 0], [X - r, y, d], tint.sill)
  quad(k, [x, Y, 0], [x + l, Y, d], [X - r, Y, d], [X, Y, 0], tint.head)
}
/** One pane in a frame, at the back of an opening. */
export function pane(k: Kit, { x, y, w, h }: Hole, depth: number, frame: string, glass: string, rail = 0.06) {
  k.at(0, 0, -depth, 0, () => {
    const inner = { x: x + rail, y: y + rail, w: w - 2 * rail, h: h - 2 * rail }
    pierced(k, [x, x + w], [y, y + h], [inner], frame)
    pierced(k, [inner.x, inner.x + inner.w], [inner.y, inner.y + inner.h], [], glass)
  })
}

/** Level roof or terrace inside a building, from an outline in any order. */
export function deck(k: Kit, ring: Vec2[], y: number, finish: string) {
  for (const f of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = f.map((i) => ring[i])
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(turn) < 1e-4) continue
    sheet(
      k,
      (turn > 0 ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, y, z]),
      finish
    )
  }
}
