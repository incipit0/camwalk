import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { block, deck, face, grow, onSide, rect } from './judgeParts'
import type { P3 } from './placeParts'

// Brick walls and white steel windows of the engineering laboratories, by J.
// Murray Easton. Local +X runs from left to right along a wall and +Z faces
// outdoors. One sheet of glass fills each opening and the bars lie on it.
export const brick = 'stock:#dfccc6',
  band = 'portland:#d8cfba',
  steel = '#e9e8e0',
  copper = 'metal:#8fae9b',
  felt = 'matte:#6b6d6c'
const panes = ['glass:#46525e', 'glass:#3d4955', 'glass:#5a6a78', 'glass:#424f5b', 'glass:#6d7b85']

export type Pattern = {
  /** Upright bars and cross bars as shares of the opening. */
  posts?: number[]
  rails?: number[]
  /** Pale upright panels, as in the tall drawing office windows. */
  wide?: number[]
}
export function steelWindow(
  k: Kit,
  [l, r]: Vec2,
  [y, Y]: Vec2,
  z: number,
  { posts = [], rails = [], wide = [] }: Pattern,
  seed: number
) {
  const w = r - l,
    h = Y - y,
    front = z + 0.04
  rect(k, l, r, y, Y, z, panes[seed % panes.length])
  // Roller blinds hang at different heights behind some of the glass.
  if (seed % 4 === 1) rect(k, l, r, Y - h * (seed % 3 ? 0.4 : 0.75), Y, z + 0.014, 'matte:#bdbbaf')
  for (const [a, b] of [
    [l, l + 0.07],
    [r - 0.07, r],
  ])
    rect(k, a, b, y, Y, front, steel)
  for (const [a, b] of [
    [y, y + 0.07],
    [Y - 0.07, Y],
  ])
    rect(k, l, r, a, b, front, steel)
  for (const t of posts) rect(k, l + w * t - 0.028, l + w * t + 0.028, y, Y, front, steel)
  for (const t of wide) block(k, [l + w * t - 0.09, l + w * t + 0.09], [y, Y], [z, front + 0.05], steel, 'flr')
  for (const t of rails) rect(k, l, r, y + h * t - 0.028, y + h * t + 0.028, front + 0.012, steel)
}

/** One storey of equal windows, by the middle of each opening. */
export type Row = Pattern & { y: number; h: number; w: number; at: number[]; sill?: string }
/** A brick wall with its storeys listed upwards. */
export function storeys(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  rows: Row[],
  seed = 0,
  finish = brick,
  depth = 0.14
) {
  let from = y
  for (const [j, row] of rows.entries()) {
    const top = row.y + row.h
    rect(k, x, X, from, row.y, 0, finish)
    let edge = x
    row.at.forEach((c, i) => {
      const l = c - row.w / 2,
        r = c + row.w / 2
      rect(k, edge, l, row.y, top, 0, finish)
      for (const [q, s] of [
        [l, 1],
        [r, -1],
      ]) {
        const jamb: P3[] = [
          [q, row.y, 0],
          [q, row.y, -depth],
          [q, top, -depth],
          [q, top, 0],
        ]
        face(k, s > 0 ? jamb : jamb.reverse(), finish)
      }
      block(k, [l, r], [top, top + 0.1], [-depth, 0], finish, 'u')
      block(k, [l - 0.06, r + 0.06], [row.y - 0.09, row.y], [-depth, 0.06], row.sill ?? band, 'ft')
      steelWindow(k, [l, r], [row.y, top], -depth, row, seed + i * 3 + j * 7 + ((i * i) % 5))
      edge = r
    })
    rect(k, edge, X, row.y, top, 0, finish)
    from = top
  }
  rect(k, x, X, from, Y, 0, finish)
}

/** Middles of n equal bays. */
export const bays = (x: number, X: number, n: number) =>
  Array.from({ length: n }, (_, i) => x + ((X - x) * (i + 0.5)) / n)

/** Flat roof with a thin copper edge that stands out from the walls all round. */
export function flatRoof(k: Kit, ring: Vec2[], y: number, out = 0.5, trim = copper, finish = felt) {
  const edge = grow(ring, out)
  const at = ([u, v]: Vec2): P3 => [u, y, v]
  deck(k, edge, y + 0.24, finish)
  ring.forEach((p, i) => {
    const j = (i + 1) % ring.length
    onSide(k, edge[i], edge[j], (w) => rect(k, 0, w, y, y + 0.24, 0, trim))
    k.tri(at(p), at(ring[j]), at(edge[j]), '#cfc9ba')
    k.tri(at(p), at(edge[j]), at(edge[i]), '#cfc9ba')
  })
}

/** Glazed double door on the face of a wall, with a thin canopy. */
export function glassDoor(k: Kit, x: number, y: number, w = 1.7, h = 2.35, canopy = true) {
  block(k, [x - w / 2 - 0.08, x + w / 2 + 0.08], [y, y + h + 0.08], [0, 0.05], steel, 'flrt')
  for (const s of [-1, 1]) {
    const m = x + (s * w) / 4
    rect(k, m - w / 4 + 0.05, m + w / 4 - 0.05, y + 0.12, y + h - 0.05, 0.062, 'glass:#46525c')
    k.box(x + s * 0.09, y + 1.1, 0.1, 0.03, 0.4, 0.04, 'metal:#a9adad')
  }
  if (canopy) block(k, [x - w / 2 - 0.4, x + w / 2 + 0.4], [y + h + 0.25, y + h + 0.4], [0, 1.1], band, 'flrtu')
}

/**
 * Steps along the foot of a wall. The landing runs from u to U and the treads go
 * down beyond U. Local +Z faces away from the wall.
 */
export function sideSteps(k: Kit, u: number, U: number, foot: number, top: number, ground: number, deep = 1.5) {
  const n = Math.max(2, Math.round((top - ground) / 0.16)),
    run = (foot - U) / (n - 1),
    concrete = 'portland:#d0cabd',
    s = Math.sign(run)
  for (let i = 0; i < n; i++) {
    const a = i ? U + (i - 1) * run : u,
      b = i ? a + run : U,
      y = top - (i * (top - ground)) / n
    block(
      k,
      [Math.min(a, b), Math.max(a, b)],
      [ground - 0.2, y],
      [0, deep],
      concrete,
      i ? (s > 0 ? 'ftr' : 'ftl') : 'flrt'
    )
  }
  // The rail follows the outer edge.
  const z = deep - 0.08,
    low = top - ((n - 1) * (top - ground)) / n
  const rail = 'metal:#23262a'
  k.rod(u, top + 0.95, z, U, top + 0.95, z, 0.022, rail, 5)
  k.rod(U, top + 0.95, z, foot, low + 0.95, z, 0.022, rail, 5)
  k.rod(u, top + 0.95, z, u, top + 0.95, 0.05, 0.022, rail, 5)
  for (const [x, y] of [
    [u, top],
    [(u + U) / 2, top],
    [U, top],
    [(U + foot) / 2, (top + low) / 2],
    [foot - s * 0.05, low],
  ])
    k.rod(x, y - 0.05, z, x, y + 0.95, z, 0.018, rail, 5)
}
