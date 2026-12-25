import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat } from './homeFinish'
import { panel } from './hughesHall'
import { pitched, sheet, type P3 } from './placeParts'

// Shared parts for Leckhampton and Bahrain House. Each building is drawn in metres on
// its own grid: X runs along it to the east and Z to the south, from one mapped corner.

/** Colour of brick or roof tile as read from a photograph, with the colour of the scan divided out. */
export const seen = (finish: string) => coat(finish).tint

/** Work on a grid turned clockwise by some degrees about a map point. */
export const grid = (k: Kit, [x, z]: Vec2, degrees: number, paint: () => void) =>
  k.at(x, 0, z, (-degrees * Math.PI) / 180, paint)

/** A wall from a to b, left to right as seen from outdoors. X starts at a and Z points outdoors. */
export const face = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))

/** Plain walls round a ring, then whatever belongs on each of them. Null leaves one out. */
export function shell(
  k: Kit,
  ring: Vec2[],
  [base, top]: Vec2,
  finish: string,
  on: Record<number, ((w: number) => void) | null> = {}
) {
  ring.forEach((a, i) => {
    const paint = on[i]
    if (paint === null) return
    face(k, a, ring[(i + 1) % ring.length], (w) => {
      panel(k, 0, w, base, top, 0, finish)
      paint?.(w)
    })
  })
}
/** Ring of a rectangle. Its walls face south, east, north and west in this order. */
export const rect = (x: number, X: number, z: number, Z: number): Vec2[] => [
  [x, Z],
  [X, Z],
  [X, z],
  [x, z],
]
/** Level roof over any ring. */
export function deck(k: Kit, ring: Vec2[], y: number, finish: string) {
  for (const corners of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = corners.map((i) => ring[i])
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0
    sheet(
      k,
      (up ? [a, b, c] : [a, c, b]).map(([x, z]): P3 => [x, y, z]),
      finish
    )
  }
}

type Cap = {
  eaves: number
  ridge: number
  finish: string
  wall: string
  /** Distance of each hip from the end: west and east, or south and north. */
  hips?: Vec2
  over?: number
  verge?: number
  trim?: string
}
/** Pitched roof over a rectangle, with its ridge along X or along Z. */
export function cap(k: Kit, [x, X, z, Z]: [number, number, number, number], along: 'x' | 'z', roof: Cap) {
  const [w, d] = [(X - x) / 2, (Z - z) / 2]
  k.at((x + X) / 2, 0, (z + Z) / 2, along === 'x' ? 0 : Math.PI / 2, () =>
    pitched(k, { ...roof, w: along === 'x' ? w : d, d: along === 'x' ? d : w })
  )
}

/** Brick stack with an oversailing head and a row of pots along its longer side. */
export function chimney(k: Kit, [x, z]: Vec2, [w, d]: Vec2, [from, top]: Vec2, finish: string, pots = 3) {
  k.box(x, (from + top) / 2, z, w, top - from, d, finish)
  k.box(x, top - 0.42, z, w + 0.1, 0.1, d + 0.1, finish)
  k.box(x, top - 0.1, z, w + 0.18, 0.2, d + 0.18, finish)
  const step = (Math.max(w, d) - 0.1) / pots
  for (let i = 0; i < pots; i++) {
    const s = (i - (pots - 1) / 2) * step
    k.cyl(x + (w >= d ? s : 0), top + 0.2, z + (w < d ? s : 0), 0.1, 0.12, 0.4, '#a5644a', 8)
  }
}

/** Glass balustrade on a flat roof, along the open side of each line. */
export function glassRail(k: Kit, line: Vec2[], y: number, high = 1.05) {
  line.slice(1).forEach((b, i) =>
    face(k, line[i], b, (w) => {
      k.box(w / 2, y + high / 2, 0, w, high, 0.03, 'plateGlass:#a1b7be')
      k.box(w / 2, y + high, 0, w, 0.05, 0.06, 'metal:#5c6467')
    })
  )
}
