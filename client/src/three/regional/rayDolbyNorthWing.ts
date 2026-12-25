import { terrainHeight } from '@camwalk/shared'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { sheet } from './placeParts'
import { soffit } from './rayDolbyParts'
import { dolbySite, faces, levels, linkTop, northTop, onFace, tint, toMap } from './rayDolbyPlan'

// North wing and glass link of the Ray Dolby Centre. No photograph of these
// faces was found. The plans and section in the Architects' Journal (September
// 2025) draw the skewed bays on the east end, the ledges on the north side, the
// outside doors and the long workshop window. An interior photograph (Jestico +
// Whiles, 2025) shows that window's mullions. Everything else is an estimate.

export type Opening = { x: number; y: number; w: number; h: number }
const { concrete, joint, dark } = tint

/** Upright rectangle on the current face, at depth z. */
export const plate = (k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) =>
  sheet(
    k,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    finish
  )

/** White wall between two heights with recessed openings. X and Y are the middle and foot of each. */
export function panels(
  k: Kit,
  [left, right]: [number, number],
  [low, high]: [number, number],
  openings: Opening[] = [],
  depth = 0.3,
  finish = concrete
) {
  const cuts = [
    ...new Set(
      [left, right, ...openings.flatMap(({ x, w }) => [x - w / 2, x + w / 2])].map((x) => +x.toFixed(3))
    ),
  ]
    .filter((x) => x >= left - 1e-3 && x <= right + 1e-3)
    .sort((a, b) => a - b)
  cuts.slice(1).forEach((b, i) => {
    const a = cuts[i],
      mid = (a + b) / 2
    let y = low
    for (const o of openings.filter((o) => Math.abs(o.x - mid) < o.w / 2).sort((p, q) => p.y - q.y)) {
      if (o.y > y + 1e-3) plate(k, mid, y, 0, b - a, o.y - y, finish)
      y = o.y + o.h
    }
    if (high > y + 1e-3) plate(k, mid, y, 0, b - a, high - y, finish)
  })
  for (const { x, y, w, h } of openings) {
    const l = x - w / 2,
      r = x + w / 2,
      t = y + h
    for (const [a, b] of [
      [l, y, r, y],
      [r, y, r, t],
      [r, t, l, t],
      [l, t, l, y],
    ].map(([p, q, s, u]) => [
      [p, q],
      [s, u],
    ]))
      sheet(
        k,
        [
          [a[0], a[1], 0],
          [b[0], b[1], 0],
          [b[0], b[1], -depth],
          [a[0], a[1], -depth],
        ],
        finish
      )
  }
}

/** The parts of a line that no opening covers. */
function clear([from, to]: [number, number], gaps: [number, number][]) {
  const parts: [number, number][] = []
  let at = from
  for (const [a, b] of gaps.sort((p, q) => p[0] - q[0])) {
    if (a > at + 0.01) parts.push([at, Math.min(a, to)])
    at = Math.max(at, b)
  }
  if (to > at + 0.01) parts.push([at, to])
  return parts
}

/** Panel joints: one line at each height, and uprights at an even pitch. Both stop at openings. */
export function joints(
  k: Kit,
  [left, right]: [number, number],
  [low, high]: [number, number],
  heights: number[],
  pitch = 7.2,
  openings: Opening[] = []
) {
  for (const y of heights) {
    const gaps = openings
      .filter((o) => o.y < y && o.y + o.h > y)
      .map(({ x, w }): [number, number] => [x - w / 2, x + w / 2])
    for (const [a, b] of clear([left, right], gaps)) plate(k, (a + b) / 2, y, 0.012, b - a, 0.025, joint)
  }
  const n = Math.max(1, Math.round((right - left) / pitch))
  for (let i = 1; i < n; i++) {
    const x = left + ((right - left) * i) / n
    const gaps = openings
      .filter((o) => Math.abs(o.x - x) < o.w / 2)
      .map(({ y, h }): [number, number] => [y, y + h])
    for (const [a, b] of clear([low, high], gaps)) plate(k, x, a, 0.012, 0.025, b - a, joint)
  }
}

/**
 * Dark ribbon window in units of about 3.6 m, each with an opening light and small
 * lights along the top. Courts use flat bars, as nobody can walk up to them.
 */
export function ribbon(k: Kit, { x, y, w, h }: Opening, { depth = 0.3, unit = 3.6, flat = false } = {}) {
  plate(k, x, y, -depth, w, h, tint.ribbon)
  const n = Math.max(1, Math.round(w / unit)),
    size = w / n
  const bar = (u: number, v: number, across: number, up: number) =>
    flat
      ? plate(k, u, v - up / 2, 0.04 - depth, across, up, dark)
      : k.box(u, v, 0.05 - depth, across, up, 0.11, dark)
  for (let i = 0; i <= n; i++) bar(x - w / 2 + i * size, y + h / 2, 0.1, h)
  for (let i = 0; i < n; i++)
    for (const t of [0.34, 0.6]) bar(x - w / 2 + (i + t) * size, y + h * 0.37, 0.06, h * 0.74)
  for (const t of [0, 0.74, 1]) bar(x, y + h * t, w, 0.07)
}

/** Clear glazed link with full height glass fins standing in front. */
export function finned(
  k: Kit,
  w: number,
  [low, high]: [number, number],
  floors: number[],
  { count = 12, reach = 0.62, fin = tint.frosted }: { count?: number; reach?: number; fin?: string } = {}
) {
  plate(k, 0, low, -0.12, w, high - low, tint.clear)
  for (const y of floors) k.box(0, y, -0.07, w, 0.12, 0.12, dark)
  k.box(0, high + 0.2, 0, w, 0.4, 0.34, concrete)
  const pitch = w / count
  for (let i = 0; i <= count; i++) {
    const x = Math.min(w / 2 - 0.03, Math.max(0.03 - w / 2, i * pitch - w / 2))
    k.box(x, (low + high) / 2, -0.07, 0.06, high - low, 0.1, tint.steel)
    if (i && i < count) k.box(x, (low + high) / 2 + 0.15, reach / 2, 0.04, high - low + 0.3, reach, fin)
  }
}

/** Plain pair of doors with its foot at y. */
export function doors(k: Kit, x: number, y: number, w = 1.9, finish = 'metal:#c3c5c3', h = 2.3) {
  k.box(x, y + h / 2, 0.015, w + 0.16, h + 0.1, 0.05, tint.steel)
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 4, y + h / 2, 0.045, w / 2 - 0.03, h - 0.04, 0.03, finish)
    k.box(x + s * 0.11, y + 1.05, 0.09, 0.03, 0.4, 0.04, dark)
  }
}

export function rayDolbyNorthWing(k: Kit) {
  const { first, second } = levels,
    top = northTop
  const level = foundationLevel(dolbySite)
  /** Pavement just outside a wall, relative to the ground floor. */
  const outside = (u: number, v: number) =>
    k.scope === 'building' ? 0 : terrainHeight(...toMap([u, v])) - level + 0.02

  onFace(k, faces.linkNorth, (w, base) => {
    k.box(0, (base + 0.05) / 2, -0.2, w, 0.05 - base, 0.42, concrete)
    finned(k, w, [0.05, linkTop.north - 0.4], [first, second])
  })
  onFace(k, faces.northReturn, (w, base) => {
    panels(k, [-w / 2, w / 2], [base, top])
    joints(k, [-w / 2, w / 2], [base, top], [first, second])
  })

  // East end: stair tower, a tall glazed slot at the corridor, then the offices.
  onFace(k, faces.northEast, (w, base) => {
    const at = (u: number) => u - 96.84 - w / 2,
      left = -w / 2,
      right = w / 2
    const slot = { x: at(99.6), y: 0.7, w: 0.9, h: 10.4 }
    panels(k, [left, at(106)], [base, top], [slot], 0.35)
    plate(k, slot.x, slot.y, -0.35, slot.w, slot.h, tint.ribbon)
    for (const y of [first, second]) k.box(slot.x, y, -0.3, slot.w, 0.12, 0.1, dark)
    joints(k, [left, at(106)], [base, top], [first, second], 4.6, [slot])

    const x = at(107.15),
      foot = outside(107.15, 19.3)
    panels(k, [at(106), at(108.3)], [base, top], [{ x, y: base, w: 2.3, h: 11.9 - base }], 0.7)
    plate(k, x, base, -0.7, 2.3, 11.9 - base, tint.clear)
    for (const y of [first, second, foot + 2.35]) k.box(x, y, -0.66, 2.3, 0.14, 0.1, dark)
    for (const s of [-1, 0, 1]) k.box(x + s * 1.1, (foot + 11.9) / 2, -0.66, 0.07, 11.9 - foot, 0.1, dark)
    for (const s of [-1, 1]) k.box(x + s * 0.12, foot + 1.1, -0.58, 0.03, 0.5, 0.04, tint.steel)

    // Each glazed bay turns a little to the south, as on the avenue front.
    const bay = 4.83,
      bays = [0, 1, 2].map((i) => at(114.82 + i * bay))
    const upper = bays.map((x) => ({ x, y: 8.55, w: bay - 0.7, h: 2.9 }))
    panels(k, [at(108.3), right], [base, first + 0.35], [], 0.3)
    panels(k, [at(108.3), at(112.4)], [first + 0.35, second + 0.1])
    for (const [i, x] of bays.entries()) {
      const l = x - bay / 2,
        r = x + bay / 2,
        y = first + 0.35,
        t = second - 0.3
      k.box(l + 0.2, (y + t) / 2, -0.55, 0.4, t - y, 1.1, concrete)
      if (i === 2) k.box(right - 0.11, (y + t) / 2, -0.55, 0.22, t - y, 1.1, concrete)
      sheet(
        k,
        [
          [l + 0.4, y, -0.12],
          [r, y, -1.08],
          [r, t, -1.08],
          [l + 0.4, t, -0.12],
        ],
        tint.ribbon
      )
      for (const s of [0.02, 0.5, 0.98]) {
        const u = l + 0.4 + s * (bay - 0.4)
        k.box(u, (y + t) / 2, -0.08 - s * 0.96, 0.07, t - y, 0.1, dark)
      }
      for (const v of [y, t])
        sheet(
          k,
          [
            [l + 0.4, v, 0],
            [r, v, 0],
            [r, v, -1.08],
            [l + 0.4, v, -0.12],
          ],
          v === y ? concrete : tint.soffit
        )
    }
    panels(k, [at(112.4), right], [second - 0.3, second + 0.1])
    panels(k, [at(108.3), right], [second + 0.1, top], upper, 0.45)
    for (const o of upper) ribbon(k, o, { depth: 0.45, unit: o.w })
    joints(k, [at(108.3), right], [base, first + 0.35], [first + 0.32], 4.8)
    joints(k, [at(108.3), at(112.4)], [first + 0.35, top], [second + 0.1], 9)
  })

  // North side. White ledges mark the floors. Laboratory doors open on the path,
  // and one window 20 m long lights the double height workshop.
  onFace(k, faces.northFront, (w, base) => {
    const at = (v: number) => v - 19.81 - w / 2,
      left = -w / 2,
      right = w / 2
    const span = (a: number, b: number, y: number, h: number): Opening => ({
      x: at((a + b) / 2),
      y,
      w: b - a,
      h,
    })
    const ground = [
      [23.9, 25.4],
      [27.2, 28.4],
      [30.2, 32],
      [34.2, 37.8],
      [38.4, 42],
    ].map(([a, b]) => span(a, b, 0.95, 2.1))
    const offices = [span(20.7, 49.3, first + 1.35, 2.15), span(20.7, 76.6, second + 1.2, 2.7)]
    const workshop = span(50.7, 70.8, 0.9, 6.1)
    panels(k, [left, right], [base, top], [...ground, ...offices, workshop])
    for (const o of ground) ribbon(k, o, { unit: 1.9 })
    for (const o of offices) ribbon(k, o)
    plate(k, workshop.x, workshop.y, -0.3, workshop.w, workshop.h, tint.ribbon)
    for (let i = 0; i <= 10; i++)
      k.box(workshop.x + (i / 10 - 0.5) * workshop.w, workshop.y + 3.05, -0.25, 0.08, 6.1, 0.12, dark)
    for (const y of [0.9, 4.6, 7]) k.box(workshop.x, y, -0.25, workshop.w, 0.09, 0.12, dark)
    for (const [v, width] of [
      [22.6, 1],
      [26.3, 1],
      [29.3, 1],
      [33.1, 1],
      [43.4, 1.9],
    ])
      doors(k, at(v), outside(127.4, v), width)

    for (const [y, h] of [
      [first, 0.45],
      [second, 0.45],
      [top - 0.32, 0.64],
    ]) {
      k.box(0, y, 0.25, w, h, 0.5, concrete)
      const under = y - h / 2 - 0.006
      soffit(k, [
        [left, under, 0.5],
        [left, under, 0],
        [right, under, 0],
        [right, under, 0.5],
      ])
    }
    joints(k, [left, right], [base, top], [], 7.2, [...ground, ...offices, workshop])
  })
}
