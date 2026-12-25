import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { P3 } from './placeParts'

// Shared by both parts of the Entrepreneurship Centre. Its floors run through
// two footprints with different ground levels, so every height here is in
// metres above the Cam, as measured by the 1 m laser survey.
export const floor = 11.76
export const steel = 'metal:#57636b',
  dark = 'metal:#3b4144',
  white = 'metal:#dfe1e0',
  red = 'matte:#c94a1f',
  chalk = 'matte:#dedbd3',
  concrete = 'matte:#aeada7',
  gabion = 'rubble:#dcc391',
  clear = 'plateGlass:#a5bac0'

/** Paint in map coordinates with heights above the Cam. */
export const aboveCam = (k: Kit, site: Feature, paint: () => void) =>
  k.at(0, -foundationLevel(site), 0, 0, paint)

/** Paint along a line. +X runs from a to b, and +Z faces outdoors on a mapped ring. */
export function side(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

/** Move a corner by its distance outside the edge before it and the edge after it. */
export function corner(before: Vec2, at: Vec2, after: Vec2, first: number, second: number): Vec2 {
  const normal = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  const m = normal(before, at),
    n = normal(at, after),
    det = m[0] * n[1] - m[1] * n[0]
  return [at[0] + (first * n[1] - second * m[1]) / det, at[1] + (m[0] * second - n[0] * first) / det]
}

/** Lowest ground under a ring, with enough depth to hide the foot of a wall. */
export const footOf = (ring: Vec2[]) => Math.min(...ring.map(([x, z]) => terrainHeight(x, z))) - 0.35

/** Level sheet over a simple ring in mapped order. It faces up, or down as a soffit. */
export function lid(k: Kit, ring: Vec2[], y: number, finish: string, down = false) {
  const flat = ring.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(flat, [])) {
    const [a, b, c] = face.map((i) => ring[i])
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0
    const p = (up === down ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, y, z])
    k.tri(p[0], p[1], p[2], finish)
  }
}

/** Upright faces round a ring, leaving out the edges listed in `skip`. */
export function band(k: Kit, ring: Vec2[], low: number, high: number, finish: string, skip: number[] = []) {
  ring.forEach((a, i) => {
    if (skip.includes(i)) return
    side(k, a, ring[(i + 1) % ring.length], (w) => {
      const l = -w / 2,
        r = w / 2
      k.tri([l, low, 0], [r, low, 0], [r, high, 0], finish)
      k.tri([l, low, 0], [r, high, 0], [l, high, 0], finish)
    })
  })
}

/** Upright steel or glass balustrade along a line, with its feet at y. */
export function balustrade(k: Kit, line: Vec2[], y: number, glass: boolean, height = 1.1) {
  line.slice(1).forEach((b, i) =>
    side(k, line[i], b, (w) => {
      const n = Math.max(1, Math.round(w / 1.6)),
        bay = w / n,
        last = i === line.length - 2
      for (let j = 0; j < n + (last ? 1 : 0); j++)
        k.box(j * bay - w / 2, y + height / 2 - 0.04, 0, 0.05, height + 0.04, 0.06, 'metal:#aeb3b4')
      k.rod(-w / 2, y + height, 0, w / 2, y + height, 0, 0.026, 'metal:#b9bebf', 6)
      if (glass)
        for (let j = 0; j < n; j++)
          k.box((j + 0.5) * bay - w / 2, y + 0.56, 0.02, bay - 0.1, 0.92, 0.012, clear)
      else for (let j = 1; j < 6; j++) k.box(0, y + (j * height) / 6, 0, w, 0.02, 0.02, 'metal:#aeb3b4')
    })
  )
}
