import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { archBand, on } from './groveParts'
import { arched, flat, wall, type Opening } from './hillsVillas'
import { coat } from './homeFinish'

// Parts of the church, the Sunday School, the public house and the two school
// buildings between Panton Street and Coronation Street. Sizes are metres.
// The brick and the slates match the houses of these streets.
export const gault = coat('gault:#ab9a76').tint,
  slate = coat('slate:#66686c').tint,
  stone = 'stone:#d3c6a8',
  black = 'matte:#24272a'

/** The walls run into the ground, except in the export of a single building. */
export const foot = (k: Kit) => (k.scope === 'building' ? -0.12 : -0.45)

/** A round-headed sash. The height includes the arch. */
export const roundLight = (
  x: number,
  y: number,
  w: number,
  h: number,
  more: Partial<Opening> = {}
): Opening => ({
  ring: arched(x, y, w, h, w / 2, 6),
  rows: [0.5],
  deep: 0.14,
  ...more,
})

/** Stone or brick on edge round the head of such a light. */
export const hood = (k: Kit, x: number, y: number, w: number, h: number, thick: number, finish: string) =>
  archBand(k, { x, w, y, h: h - w / 2, rise: w / 2 }, thick, finish)

/** Openings at even steps across a wall, clear of both ends. */
export const row = (w: number, n: number, end: number, make: (x: number) => Opening): Opening[] =>
  Array.from({ length: n }, (_, i) => make(end + ((i + 0.5) / n) * (w - 2 * end)))

/** A plain wall between two plan points, with an optional gable above it. */
export function side(
  k: Kit,
  a: Vec2,
  b: Vec2,
  [low, high]: Vec2,
  finish: string,
  { openings = () => [], ridge = 0 }: { openings?: (w: number) => Opening[]; ridge?: number } = {}
) {
  on(k, a, b, (w) =>
    wall(
      k,
      [[0, low], [w, low], [w, high], ...(ridge ? [[w / 2, ridge] as Vec2] : []), [0, high]],
      finish,
      openings(w)
    )
  )
}

/** Flush door with a glazed upper panel, on the current wall. */
export function door(k: Kit, x: number, y: number, [w, h]: Vec2, paint: string, frame: string, glass = true) {
  k.box(x, y + h / 2, 0.02, w + 0.14, h + 0.07, 0.05, frame)
  k.box(x, y + h / 2 - 0.02, 0.05, w, h - 0.04, 0.05, paint)
  if (glass) flat(k, x - w * 0.3, x + w * 0.3, y + h * 0.52, y + h * 0.88, 0.08, 'glass:#4c5a62')
  k.box(x + w * 0.38, y + 1.02, 0.09, 0.04, 0.14, 0.05, 'metal:#b9b4a6')
}
