import type { Vec2 } from '../../geo'
import { panel, type Opening } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { coat } from './homeFinish'
import { deck, face, wall } from './trumpingtonRowParts'

// Shared by the laboratories, the polar institute and the school around Union Road.
// Everything stands in the frame which `fronted` gives: +X runs along the front from its
// left end as seen from the street, +Z faces the street and Y starts at the ground.

/** A finish of the house kit, so that these painters and the rows draw the same brick. */
export const like = (finish: string) => coat(finish).tint
export const pale = '#e6e4da',
  dark = '#33383c',
  steel = 'metal:#8d9599',
  pane = 'glass:#44525d'

/** Middles of n equal bays between two points of a wall. */
export const even = (from: number, to: number, n: number) =>
  Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)

/** Openings in ranks: middles along the wall, one width, then sill and head of every storey. */
export const ranks = (xs: number[], w: number, rows: Vec2[], depth = 0.14): Opening[] =>
  xs.flatMap((x) => rows.map(([sill, head]) => ({ x, w, sill, head, depth })))

type Look = {
  /** Lights across, and the heights of the bars as a share of the opening. */
  across?: number
  bars?: number[]
  frame?: string
  glass?: string
  /** Pale surround on the face of the wall, as wide as this. */
  edge?: number
  trim?: string
  sill?: string
}
/** Metal or timber window of the last century in an opening: a pane, its bars and a sill. */
export function light(k: Kit, { x, w, sill, head, depth }: Opening, look: Look = {}) {
  const { across = 2, bars = [], frame = pale, glass = pane, edge = 0, trim = pale, sill: ledge = '' } = look,
    [h, mid] = [head - sill, (head + sill) / 2]
  panel(k, x, mid, -depth, w, h, glass, 0.86, 1)
  for (const s of [-1, 1]) panel(k, x + s * (w / 2 - 0.03), mid, 0.03 - depth, 0.06, h, frame)
  for (const y of [sill + 0.03, head - 0.03]) panel(k, x, y, 0.032 - depth, w, 0.06, frame)
  for (let i = 1; i < across; i++) panel(k, x + (i / across - 0.5) * w, mid, 0.03 - depth, 0.055, h, frame)
  for (const t of bars) panel(k, x, sill + t * h, 0.034 - depth, w, 0.05, frame)
  if (edge) {
    for (const s of [-1, 1]) panel(k, x + (s * (w + edge)) / 2, mid, 0.02, edge, h + 2 * edge, trim)
    for (const y of [sill - edge / 2, head + edge / 2]) panel(k, x, y, 0.02, w, edge, trim)
  }
  if (ledge) k.box(x, sill - 0.05, 0.03, w + 0.12, 0.09, 0.14, ledge)
}

/** What one wall of a part shows. The number is the width of the wall. */
export type Side = (w: number) => {
  holes?: Opening[]
  look?: Look
  /** Draw the windows on the wall, which saves their reveals where nobody comes near. */
  flat?: boolean
  more?: () => void
}
export type Part = {
  /** Left and right end, then the front and the back as distances behind the front line. */
  at: [left: number, right: number, front: number, back: number]
  foot?: number
  top: number
  wall: string
  /** Flat roof below the top of its walls. `false` where something stands on it. */
  roof?: string | false
  coping?: string
  lining?: string
  /** A missing wall is plain, `false` leaves it out where a taller part hides it. */
  front?: Side | false
  right?: Side | false
  back?: Side | false
  left?: Side | false
}
/** Box-shaped part of a larger building with windows in any of its walls. */
export function part(k: Kit, o: Part) {
  const { at, top, foot = -0.5, wall: finish, roof = 'matte:#6b6d6c', coping, lining = '#b9b3a4' } = o,
    [l, r, f, b] = at
  const sides: [Vec2, Vec2, Side | false | undefined][] = [
    [[l, -f], [r, -f], o.front],
    [[r, -f], [r, -b], o.right],
    [[r, -b], [l, -b], o.back],
    [[l, -b], [l, -f], o.left],
  ]
  for (const [p, q, side] of sides) {
    if (side === false) continue
    face(k, p, q, (w) => {
      const { holes = [], look, flat, more } = side?.(w) ?? {}
      wall(k, [0, w], [foot, top], finish, flat ? [] : holes, lining)
      for (const hole of holes) light(k, flat ? { ...hole, depth: -0.03 } : hole, look)
      if (coping) k.box(w / 2, top + 0.03, -0.12, w + 0.12, 0.16, 0.36, coping)
      more?.()
    })
  }
  if (roof)
    deck(
      k,
      [
        [l, -f],
        [l, -b],
        [r, -b],
        [r, -f],
      ],
      top - (coping ? 0.12 : 0),
      roof
    )
}

const court = like('gault:#c0ad93'),
  bronze = 'metal:#6d4f45',
  shade = 'glass:#3f4b53'
/**
 * Street front of the school's sports building: brick blocks which stand out over the pavement at
 * different heights, slim doors in the wall under them and dark glass in the gaps, with a bronze
 * storey set back above. Each block is its left end, its right end and its top.
 */
export function steppedFront(k: Kit, w: number, blocks: [left: number, right: number, top: number][]) {
  const [low, high] = [3.3, 9.4]
  wall(k, [0, w], [-0.5, high], court)
  for (const [l, r, top] of blocks) {
    const x = (l + r) / 2
    k.box(x, (low + top) / 2, 0.1, r - l, top - low, 1.1, court)
    k.box(x, top + 0.04, 0.1, r - l + 0.06, 0.08, 1.16, '#6b6259')
    k.box(l + 0.7, 1.15, 0.01, 0.95, 2.5, 0.06, '#4a453f')
  }
  const ends = [0, ...blocks.flatMap(([l, r]) => [l, r]), w]
  for (let i = 0; i < ends.length; i += 2) {
    const [l, r] = [ends[i], ends[i + 1]]
    if (r - l < 0.5) continue
    panel(k, (l + r) / 2, 6.3, 0.02, r - l, 4.6, shade, 0.85, 1)
    for (const y of [4.1, 6.4, 8.5]) k.box((l + r) / 2, y, 0.04, r - l, 0.1, 0.08, '#4a453f')
    panel(k, (l + r) / 2, 1.7, 0.02, Math.min(1.2, r - l), 2.6, shade)
  }
}
/** The bronze storeys behind that front, with upright seams and two tall windows. */
export function bronzeStorey(k: Kit, at: Part['at'], top: number, plain: Partial<Part> = {}) {
  part(k, {
    at,
    foot: 9.2,
    top,
    wall: bronze,
    coping: bronze,
    roof: 'matte:#4d5052',
    front: (w) => ({
      holes: ranks(even(0.6, w - 0.6, Math.max(1, Math.round(w / 5))), 1.8, [[9.9, top - 0.7]], 0.2),
      look: { across: 2, frame: dark, glass: shade },
      more() {
        const n = Math.round(w / 0.6)
        for (let i = 1; i < n; i++) k.box((i * w) / n, (9.3 + top) / 2, 0.02, 0.04, top - 9.4, 0.06, '#5d433b')
      },
    }),
    ...plain,
  })
}
export { court, bronze }

const buff = like('gault:#b99a62'),
  tiles = 'slate:#74574a',
  joinery = '#4a3d34'
/**
 * One wall of the school's music rooms: buff brick, then a strip of small lights in dark timber under
 * the eaves. An upper floor on posts starts at `foot`, over a wall set back in its shade.
 */
export function clerestory(k: Kit, w: number, [foot, sill, top]: [number, number, number]) {
  wall(k, [0, w], [foot, sill], buff)
  panel(k, w / 2, (sill + top) / 2, -0.1, w, top - sill, 'glass:#46535a')
  const n = Math.max(1, Math.round(w / 1.15))
  for (let i = 0; i <= n; i++) k.box((i * w) / n, (sill + top) / 2, -0.03, 0.12, top - sill, 0.16, joinery)
  for (const y of [sill + 0.05, top - 0.06]) k.box(w / 2, y, -0.02, w, 0.14, 0.18, joinery)
}
/** Eaves of dark boards along a wall, as deep as the roof stands out. */
export function eavesBoard(k: Kit, w: number, y: number, out: number) {
  k.box(w / 2, y, out / 2, w + out, 0.05, out, joinery)
  k.box(w / 2, y + 0.06, out, w + out * 0.8, 0.2, 0.06, joinery)
}
export { buff, tiles, joinery }
