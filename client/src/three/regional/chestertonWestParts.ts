import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Shared by the painters of places/chestertonWest.ts.

/** Work from corner a, with +X towards b and +Z outdoors. */
export const from = (k: Kit, a: Vec2, b: Vec2, paint: () => void) => k.at(a[0], 0, a[1], yawOf(a, b), paint)

/** Work from the middle of the wall between two corners. */
export const on = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))

/** Outside of the wall between two corners, with the height of its top at each. */
export const face = (k: Kit, a: Vec2, b: Vec2, base: number, [l, r]: Vec2, finish: string) =>
  sheet(
    k,
    [
      [a[0], base, a[1]],
      [b[0], base, b[1]],
      [b[0], r, b[1]],
      [a[0], l, a[1]],
    ],
    finish
  )

/** Narrow battens which give a boarded wall its upright lines. The wall is centred on the origin. */
export function battens(
  k: Kit,
  w: number,
  base: number,
  top: (x: number) => number,
  finish: string,
  gap = 0.45
) {
  const n = Math.max(1, Math.round(w / gap))
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * w,
      h = top(x) - base
    k.box(x, base + h / 2, 0.01, 0.035, h, 0.04, finish)
  }
}

/**
 * Seamed metal roof bent along X. `edges` gives the front and back of the eaves,
 * `rise` the height, both at a place along X.
 */
export function bent(
  k: Kit,
  [x0, x1]: Vec2,
  steps: number,
  edges: (x: number) => Vec2,
  rise: (x: number) => number,
  finish: string,
  trim: string
) {
  const stops = Array.from({ length: steps + 1 }, (_, i) => x0 + ((x1 - x0) * i) / steps)
  stops.slice(1).forEach((X, i) => {
    const x = stops[i],
      [f, b] = edges(x),
      [F, B] = edges(X),
      [y, Y] = [rise(x), rise(X)]
    const top: P3[] = [
      [x, y, f],
      [X, Y, F],
      [X, Y, B],
      [x, y, b],
    ]
    sheet(k, top, finish)
    sheet(k, top.map(([u, v, w]): P3 => [u, v - 0.2, w]).reverse(), trim)
    k.rod(X, Y + 0.02, F, X, Y + 0.02, B, 0.025, finish, 4)
    for (const [p, q] of [
      [top[0], top[1]],
      [top[2], top[3]],
    ])
      sheet(k, [[p[0], p[1] - 0.2, p[2]], [q[0], q[1] - 0.2, q[2]], q, p], trim)
  })
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const [f, b] = edges(x),
      y = rise(x)
    const [p, q] = s > 0 ? [f, b] : [b, f]
    sheet(
      k,
      [
        [x, y - 0.2, p],
        [x, y - 0.2, q],
        [x, y, q],
        [x, y, p],
      ],
      trim
    )
  }
}
