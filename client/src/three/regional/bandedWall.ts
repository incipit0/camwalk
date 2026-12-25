import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'

// Long curved walls built from horizontal courses. A run follows the glass
// in footprint order, with the outdoors on its right-hand side. Depths are
// metres in front of that line, so every course turns a corner on the same
// mitre and a facet never opens a slit between two panels.
export type Run = { points: Vec2[]; starts: number[]; turns: number[]; length: number }

export function wallRun(points: Vec2[]): Run {
  const starts = [0]
  const headings: Vec2[] = []
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0],
      dz = points[i][1] - points[i - 1][1]
    const w = Math.hypot(dx, dz)
    headings.push([dx / w, dz / w])
    starts.push(starts[i - 1] + w)
  }
  // Tangent of half the change in direction, positive on an outside corner.
  const turns = points.map((_, i) => {
    const p = headings[i - 1],
      q = headings[i]
    return p && q ? (p[1] * q[0] - p[0] * q[1]) / (1 + p[0] * q[0] + p[1] * q[1]) : 0
  })
  return { points, starts, turns, length: starts[starts.length - 1] }
}

/** A point in front of the run, on the mitre between adjacent facets. */
export function alongRun(run: Run, s: number, depth = 0): Vec2 {
  let i = 0
  while (i < run.points.length - 2 && run.starts[i + 1] <= s) i++
  const [x, z] = run.points[i],
    [u, v] = run.points[i + 1]
  const w = run.starts[i + 1] - run.starts[i]
  const dx = (u - x) / w,
    dz = (v - z) / w
  const t = (s - run.starts[i]) / w
  const shift = depth * (t * run.turns[i + 1] - (1 - t) * run.turns[i])
  const d = s - run.starts[i] + shift
  return [x + dx * d - dz * depth, z + dz * d + dx * depth]
}

/** Paint in the wall space of a chord from s to t. */
export function onRun(k: Kit, run: Run, s: number, t: number, depth: number, paint: (w: number) => void) {
  const a = alongRun(run, s, depth),
    b = alongRun(run, t, depth)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

type Span = [from: number, to: number]

/** One horizontal course between two heights and two depths. */
export function course(
  k: Kit,
  run: Run,
  [low, high]: [number, number],
  [back, front]: [number, number],
  finish: string,
  [from, to]: Span = [0, run.length],
  tilt = 0
) {
  for (let i = 0; i < run.points.length - 1; i++) {
    const s = Math.max(from, run.starts[i]),
      t = Math.min(to, run.starts[i + 1])
    if (t - s < 0.001) continue
    const mitre = (n: number) => Math.max(run.turns[n] * back, run.turns[n] * front)
    const left = s === run.starts[i] ? mitre(i) : 0,
      right = t === run.starts[i + 1] ? mitre(i + 1) : 0
    const [x, z] = run.points[i],
      [u, v] = run.points[i + 1]
    const mid = (s - left + t + right) / 2 - run.starts[i],
      w = run.starts[i + 1] - run.starts[i]
    k.at(x + ((u - x) * mid) / w, 0, z + ((v - z) * mid) / w, yawOf([x, z], [u, v]), () =>
      k.box(
        0,
        (low + high) / 2,
        (back + front) / 2,
        t - s + left + right,
        high - low,
        front - back,
        finish,
        tilt
      )
    )
  }
}

/** Even positions along a run which always include any sharp corner. */
export function bays(run: Run, pitch: number, [from, to]: Span = [0, run.length]): Span[] {
  const stops = [from]
  run.starts.forEach((s, i) => {
    if (s > from + 0.3 && s < to - 0.3 && Math.abs(run.turns[i]) > 0.2) stops.push(s)
  })
  stops.push(to)
  const spans: Span[] = []
  for (let i = 1; i < stops.length; i++) {
    const w = stops[i] - stops[i - 1],
      n = Math.max(1, Math.round(w / pitch))
    for (let j = 0; j < n; j++) spans.push([stops[i - 1] + (w * j) / n, stops[i - 1] + (w * (j + 1)) / n])
  }
  return spans
}

/** A ribbon of separate flat panes with a post at every joint. */
export function ribbon(
  k: Kit,
  run: Run,
  [low, high]: [number, number],
  {
    pitch,
    span,
    glass,
    frame,
    transom,
  }: { pitch: number; span?: Span; glass: string | string[]; frame: string; transom?: number }
) {
  const y = (low + high) / 2,
    h = high - low
  const tints = typeof glass === 'string' ? [glass] : glass
  const spans = bays(run, pitch, span)
  spans.forEach(([s, t], i) => {
    onRun(k, run, s, t, 0, (w) => {
      k.box(0, y, -0.045, w + 0.01, h, 0.05, tints[(i * 5 + Math.round(low * 7)) % tints.length])
      k.box(-w / 2, y, -0.02, 0.085, h, 0.11, frame)
      if (i === spans.length - 1) k.box(w / 2, y, -0.02, 0.085, h, 0.11, frame)
      if (transom) k.box(0, transom, -0.015, w, 0.06, 0.09, frame)
      // The head sits in the shadow of the shelf above.
      k.box(0, low + 0.028, -0.012, w, 0.056, 0.07, frame)
    })
  })
}

/** Clipped ivy over a low bed. The leaves are seeded by their position. */
export function ivy(k: Kit, run: Run, [low, high]: [number, number], front: number, span?: Span) {
  course(k, run, [low, high - 0.06], [0.02, front - 0.06], 'grass:#7f9a5c', span)
  const random = (n: number) => {
    const v = Math.sin(n * 127.1 + run.length * 31.7) * 43758.5453
    return v - Math.floor(v)
  }
  const [from, to] = span ?? [0, run.length]
  const n = Math.round((to - from) * 14)
  for (let i = 0; i < n; i++) {
    const s = from + ((i + random(i)) / n) * (to - from)
    const top = i % 3 === 0
    const y = top ? high - 0.05 + 0.05 * random(i + 0.3) : 0.03 + (high - 0.06) * random(i + 0.7)
    const d = top ? 0.06 + (front - 0.1) * random(i + 0.5) : front - 0.05
    const [x, z] = alongRun(run, s, d)
    const a = 0.1 + 0.09 * random(i + 0.9)
    const tint = ['#93b56a', '#abc97a', '#7b9a58', '#c0d58c'][i % 4]
    k.box(x, y, z, a, a, 0.045, 'grass:' + tint, 6 * random(i + 0.1), 6 * random(i + 0.2), 6 * random(i + 0.4))
  }
}

/** A level deck over any simple outline, facing up. */
export function flatRoof(k: Kit, points: Vec2[], y: number, finish: string) {
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    points.map((p) => new Vector2(...p)),
    []
  )) {
    const [p, q, r] = [a, b, c].map((i) => points[i])
    const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0
    const [s, t] = up ? [q, r] : [r, q]
    k.tri([p[0], y, p[1]], [s[0], y, s[1]], [t[0], y, t[1]], finish)
  }
}
