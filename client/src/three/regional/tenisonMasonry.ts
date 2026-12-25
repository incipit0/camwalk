import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, wallProfile } from '../foundations'
import { rng } from '../../art/pixel'
import { rigid, terrain, type Kit } from '../kit'
import { length, nearest, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { spray } from '../XuGarden'

// Brickwork shared by the north end of Tenison Road. Walls are single faces
// at z = 0 with real openings. Reveals, glass and joinery sit behind them.
export type Point = [number, number, number]

/** An opening in a wall. The rise is the height of a circular arch, zero for a flat head. */
export type Hole = { x: number; w: number; sill: number; head: number; rise?: number }

export const red = 'stock:#df7a5c',
  rubbed = '#a04a36',
  deepRed = 'stock:#a85c49',
  slate = 'slate:#a09798',
  ridgeTile = 'brick:#b4654f',
  white = '#f3efe5',
  pale = '#f1ede2',
  black = 'enamel:#24272a',
  pane = 'glass:#354153'

const steps = 14

// Anticlockwise from the bottom left, seen from the street. A positive
// margin grows the jambs and the arch but leaves the sill line alone.
export function ring({ x, w, sill, head, rise = 0 }: Hole, margin = 0): Vec2[] {
  const half = w / 2 + margin
  if (!rise)
    return [
      [x - half, sill],
      [x + half, sill],
      [x + half, head + margin],
      [x - half, head + margin],
    ]
  const r = (w * w) / 8 / rise + rise / 2,
    y = head - r,
    reach = Math.asin(Math.min(1, w / 2 / r))
  const out: Vec2[] = [
    [x - half, sill],
    [x + half, sill],
  ]
  for (let i = 0; i <= steps; i++) {
    const t = reach * (1 - (2 * i) / steps)
    out.push([x + (r + margin) * Math.sin(t), y + (r + margin) * Math.cos(t)])
  }
  return out
}

/** Any upright shape with openings. Brick courses keep running through the whole face. */
export function cut(k: Kit, outline: Vec2[], holes: Vec2[][], tint: string, z = 0, gain = 1) {
  const shade: Point | undefined = gain === 1 ? undefined : [gain, gain, gain]
  const rings = [outline, ...holes].map((r) => r.map((p) => new Vector2(...p)))
  const all = [outline, ...holes].flat()
  for (const [i, j, l] of ShapeUtils.triangulateShape(rings[0], rings.slice(1))) {
    const [a, b, c] = [all[i], all[j], all[l]]
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(turn) < 1e-9) continue
    const [q, r] = turn > 0 ? [b, c] : [c, b]
    k.tri([...a, z], [...q, z], [...r, z], tint, undefined, shade)
  }
}

/** A flat polygon in any plane. The first edge sets the direction of the courses. */
export function plane(k: Kit, points: Point[], tint: string) {
  const [o, e] = points
  const l = Math.hypot(e[0] - o[0], e[1] - o[1], e[2] - o[2])
  const u = [0, 1, 2].map((i) => (e[i] - o[i]) / l)
  const uv = points.map((p): Vec2 => {
    const d = [0, 1, 2].map((i) => p[i] - o[i])
    const along = d[0] * u[0] + d[1] * u[1] + d[2] * u[2]
    return [along, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along ** 2))]
  })
  for (let i = 2; i < points.length; i++)
    k.tri(points[0], points[i - 1], points[i], tint, [uv[0], uv[i - 1], uv[i]])
}

// The inside of an opening from the wall face back to the joinery. Shade the
// far edge a little: the shadow map alone cannot resolve a 12 cm recess.
export function reveal(
  k: Kit,
  outline: Vec2[],
  front: number,
  back: number,
  tint: string,
  sill = tint,
  gain = 1
) {
  const near = gain,
    far = 0.62 * gain
  const shade: Point | undefined = k.scope === 'district' ? [near, near, far] : undefined,
    rear: Point | undefined = k.scope === 'district' ? [near, far, far] : undefined
  let run = 0
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (l < 1e-6) return
    const p: Point = [...a, front],
      q: Point = [...b, front],
      r: Point = [...b, back],
      s: Point = [...a, back]
    const finish = i ? tint : sill
    const d = front - back
    k.tri(
      p,
      q,
      r,
      finish,
      [
        [0, run],
        [0, run + l],
        [d, run + l],
      ],
      shade
    )
    k.tri(
      p,
      r,
      s,
      finish,
      [
        [0, run],
        [d, run + l],
        [d, run],
      ],
      rear
    )
    run += l
  })
}

export function face(k: Kit, outline: Vec2[], z: number, tint: string) {
  for (let i = 2; i < outline.length; i++)
    k.tri([...outline[0], z], [...outline[i - 1], z], [...outline[i], z], tint)
}

/** The strip between two outlines with the same number of points. */
export function band(
  k: Kit,
  inner: Vec2[],
  outer: Vec2[],
  z: number,
  tint: string,
  from = 0,
  to = inner.length - 1
) {
  for (let i = from; i < to; i++) {
    const a = inner[i],
      b = inner[i + 1],
      c = outer[i + 1],
      d = outer[i]
    k.tri([...a, z], [...d, z], [...c, z], tint)
    k.tri([...a, z], [...c, z], [...b, z], tint)
  }
}

// Rubbed voussoirs. The courses turn with the arch, so each joint points to
// its centre. A moulded arch can stand further out than the 14 mm default.
export function arch(k: Kit, hole: Hole, depth: number, tint: string, z = 0.014) {
  const inner = ring(hole).slice(2),
    outer = ring(hole, depth).slice(2)
  let run = 0
  for (let i = 1; i < inner.length; i++) {
    const a = inner[i - 1],
      b = inner[i],
      c = outer[i],
      d = outer[i - 1]
    const l = Math.hypot(c[0] - d[0], c[1] - d[1])
    const uv: Vec2[] = [
      [0, run],
      [depth, run],
      [depth, run + l],
      [0, run + l],
    ]
    k.tri([...a, z], [...d, z], [...c, z], tint, [uv[0], uv[1], uv[2]])
    k.tri([...a, z], [...c, z], [...b, z], tint, [uv[0], uv[2], uv[3]])
    k.tri([...d, z], [...d, -0.01], [...c, -0.01], tint, [uv[0], uv[1], uv[2]])
    k.tri([...d, z], [...c, -0.01], [...c, z], tint, [uv[0], uv[2], uv[3]])
    if (z > 0) {
      k.tri([...a, 0], [...a, z], [...b, z], tint, [uv[0], uv[1], uv[2]])
      k.tri([...a, 0], [...b, z], [...b, 0], tint, [uv[0], uv[2], uv[3]])
    }
    run += l
  }
}

/** A flat gauged arch. The finely jointed bricks lean out from the centre. */
export function gauged(k: Kit, x: number, y: number, w: number, h: number, splay: number, tint: string) {
  const z = 0.016
  const at = (t: number, up: number, d = z): Point => [x + t * (w / 2 + up * splay), y + up * h, d]
  k.tri(at(-1, 0), at(1, 0), at(1, 1), tint)
  k.tri(at(-1, 0), at(1, 1), at(-1, 1), tint)
  const n = Math.round(w / 0.085)
  for (let i = 0; i <= n; i++) {
    const t = (2 * i) / n - 1
    k.box(
      x + t * (w / 2 + splay / 2),
      y + h / 2,
      0.008,
      0.009,
      Math.hypot(h, t * splay),
      0.022,
      '#c39a86',
      0,
      0,
      -Math.atan2(t * splay, h)
    )
  }
}

/** A straight moulding between two points in the plane of the wall. */
export function rake(
  k: Kit,
  [x, y]: Vec2,
  [u, v]: Vec2,
  z: number,
  h: number,
  d: number,
  tint: string,
  lift = 0,
  extra = 0
) {
  const l = Math.hypot(u - x, v - y),
    a = Math.atan2(v - y, u - x)
  k.box((x + u) / 2 - Math.sin(a) * lift, (y + v) / 2 + Math.cos(a) * lift, z, l + extra, h, d, tint, 0, 0, a)
}

/** Toothed brick quoins, four courses to a tooth. Side 1 grows towards +x. */
export function teeth(
  k: Kit,
  x: number,
  side: number,
  low: number,
  high: number,
  narrow: number,
  tint: string,
  z = 0.004
) {
  const n = Math.max(1, Math.round((high - low) / 0.3)),
    h = (high - low) / n
  k.box(x + (side * narrow) / 2, (low + high) / 2, z, narrow, high - low, 0.03, tint)
  for (let i = 0; i < n; i += 2)
    k.box(x + side * (narrow + 0.056), low + h * (i + 0.5), z, 0.114, h, 0.03, tint)
}

// A tall sash with small panes. The upper sash is the outer one.
export function smallSash(
  k: Kit,
  { x, w, sill, head }: Hole,
  z: number,
  cols: number,
  rows: number,
  paint = white,
  bar = 0.026
) {
  const y = (sill + head) / 2,
    h = head - sill,
    t = 0.05
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - t / 2), y, z + 0.035, t, h, 0.08, paint)
    k.box(x, y + s * (h / 2 - t / 2), z + 0.03, w - 2 * t, t, 0.07, paint)
    const mid = y + (s * (h / 2 - t)) / 2,
      span = h / 2 - t,
      out = z + (s > 0 ? 0.03 : 0.008)
    k.box(x, mid, out - 0.012, w - 2 * t, span, 0.024, s > 0 ? pane : 'glass:#2e3643')
    for (let i = 1; i < cols; i++)
      k.box(x + (i / cols - 0.5) * (w - 2 * t), mid, out + 0.009, bar, span, 0.022, paint)
    for (let i = 1; i < rows; i++)
      k.box(x, mid + (i / rows - 0.5) * span, out + 0.011, w - 2 * t, bar, 0.02, paint)
  }
  k.box(x, y, z + 0.028, w - 2 * t, 0.058, 0.06, paint)
}

/** A fixed frame divided into casements, each with its own small panes. */
export function casements(
  k: Kit,
  hole: Hole,
  z: number,
  lights: number,
  cols: number,
  rows: number,
  paint = white
) {
  const { x, w, sill, head, rise = 0 } = hole
  const outer = ring(hole),
    t = 0.06
  face(k, outer, z, pane)
  if (rise)
    band(
      k,
      ring({ ...hole, w: w - 2 * t, head: head - t, rise: rise * 0.94 }),
      outer,
      z + 0.05,
      paint,
      2,
      outer.length - 1
    )
  else k.box(x, head - t / 2, z + 0.03, w, t, 0.06, paint)
  const spring = head - rise
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - t / 2), (sill + spring) / 2, z + 0.03, t, spring - sill, 0.06, paint)
  k.box(x, sill + t / 2, z + 0.03, w - 2 * t, t, 0.06, paint)
  const top = (u: number) => {
    if (!rise) return head
    const r = (w * w) / 8 / rise + rise / 2
    return head - r + Math.sqrt(Math.max(0, r * r - (u - x) ** 2))
  }
  const pitch = w / lights
  for (let i = 0; i <= lights; i++) {
    const u = x - w / 2 + i * pitch
    if (i && i < lights) k.box(u, (sill + top(u)) / 2, z + 0.028, 0.095, top(u) - sill - 0.03, 0.062, paint)
    if (i === lights) break
    for (let j = 1; j < cols; j++) {
      const c = u + (j / cols) * pitch
      k.box(c, (sill + top(c)) / 2, z + 0.012, 0.024, top(c) - sill - 0.04, 0.024, paint)
    }
  }
  for (let j = 1; j < rows; j++)
    k.box(x, sill + (j / rows) * (spring - sill), z + 0.012, w - 0.06, 0.024, 0.022, paint)
}

/** Panelled door leaves, optionally glazed. The face of the leaf is near z. */
export function leaves(
  k: Kit,
  x: number,
  floor: number,
  w: number,
  h: number,
  z: number,
  count: number,
  paint: string,
  panels: [low: number, high: number, glass: boolean][]
) {
  const span = w / count
  for (let i = 0; i < count; i++) {
    const u = x + span * (i + 0.5 - count / 2)
    k.box(u, floor + h / 2, z - 0.02, span - 0.012, h, 0.045, paint)
    const inner = span - Math.min(0.26, span * 0.3)
    const split = !panels.some((p) => p[2]) && count === 1 ? 2 : 1
    for (const [low, high, glass] of panels)
      for (let j = 0; j < split; j++) {
        const pw = split === 2 ? inner / 2 - 0.035 : inner,
          px = u + (split === 2 ? (j - 0.5) * (inner / 2 + 0.035) : 0)
        const y = floor + (low + high) / 2
        k.box(px, y, z + 0.005, pw, high - low, 0.012, glass ? '#22252a' : 'matte:#2a2927')
        k.box(px, y, z + 0.009, pw - 0.03, high - low - 0.03, 0.012, glass ? 'glass:#2d3542' : paint)
      }
  }
}

type Paint = (w: number, base: number, ground: (x: number, z?: number) => number) => void

/** Place a wall in its own frame, with its foot buried and the pavement level to hand. */
export function onWall(k: Kit, site: Feature, edge: number, paint: Paint) {
  between(k, site, site.points[edge], site.points[(edge + 1) % site.points.length], paint)
}

/** The same frame for a wall between any two points on the plan. */
export function between(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: Paint) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    yaw = yawOf(a, b),
    level = foundationLevel(site),
    street = k.scope === 'district'
  const ground = (u: number, v = 0.25) =>
    street
      ? walkHeight(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)) - level
      : 0
  const base = street ? wallProfile(a, b, level, -0.12).base : -0.12
  k.at(x, 0, z, yaw, () => paint(length(a, b), base, ground))
}

const tenison = region.roads.find((f) => f.id === 'w143954797')!
// Carriageway half width and the mapped footway.
const footwayBack = 2.95 + 1.48

/** Distance along the outward normal of an edge to the back of the Tenison Road pavement. */
export function frontage(site: Feature, edge: number, way = tenison, offset = footwayBack) {
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length]
  const yaw = yawOf(a, b),
    w = length(a, b)
  const reach = (u: number) => {
    const t = u / w + 0.5
    const x = a[0] + (b[0] - a[0]) * t,
      z = a[1] + (b[1] - a[1]) * t
    const gap = (d: number) => {
      let best = Infinity
      for (let i = 1; i < way.points.length; i++)
        best = Math.min(
          best,
          nearest(x + d * Math.sin(yaw), z + d * Math.cos(yaw), way.points[i - 1], way.points[i])
        )
      return Math.sqrt(best) - offset
    }
    let low = 0,
      high = 12
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2
      if (gap(mid) > 0) low = mid
      else high = mid
    }
    return high
  }
  return { w, reach }
}

/** Level ground between a wall and the public pavement, following the slope of the street. */
export function apron(
  k: Kit,
  l: number,
  r: number,
  near: number,
  far: (x: number) => number,
  tint: string,
  y = -0.041
) {
  terrain(k, () => {
    const n = Math.max(1, Math.ceil((r - l) / 2.5))
    for (let i = 0; i < n; i++) {
      const u = l + ((r - l) * i) / n,
        v = l + ((r - l) * (i + 1)) / n
      const a: Point = [u, y, near],
        b: Point = [u, y, far(u)],
        c: Point = [v, y, far(v)],
        d: Point = [v, y, near]
      k.tri(a, b, c, tint)
      k.tri(a, c, d, tint)
    }
  })
}

/** Cast-iron rainwater pipe with a collar at each joint. */
export function downpipe(k: Kit, x: number, top: number, bottom: number, tint = black, z = 0.085) {
  k.cyl(x, (top + bottom) / 2, z, 0.038, 0.038, top - bottom, tint, 8)
  for (let y = top - 0.35; y > bottom + 0.4; y -= 1.85) k.cyl(x, y, z, 0.05, 0.05, 0.07, tint, 8)
}

/** A brick stack with corbelled head and a row of pots, spaced along its long side. */
export function stack(
  k: Kit,
  x: number,
  z: number,
  foot: number,
  top: number,
  w: number,
  d: number,
  tint: string,
  pots: number,
  clay: string,
  trim = tint
) {
  k.box(x, (foot + top) / 2, z, w, top - foot, d, tint)
  k.box(x, top - 0.23, z, w + 0.08, 0.075, d + 0.08, trim)
  k.box(x, top - 0.09, z, w + 0.13, 0.15, d + 0.13, tint)
  k.box(x, top + 0.02, z, w - 0.04, 0.07, d - 0.04, '#77726a')
  const along = d >= w
  for (let i = 0; i < pots; i++) {
    const t = ((i + 0.5) / pots - 0.5) * ((along ? d : w) - 0.06)
    const u = x + (along ? 0 : t),
      v = z + (along ? t : 0)
    k.cyl(u, top + 0.25, v, 0.092, 0.11, 0.42, clay, 8)
    k.cyl(u, top + 0.45, v, 0.115, 0.115, 0.055, clay, 8)
  }
}

const leafy = ['#b5cc80', '#9fb670', '#c3d38c', '#8ea76a', '#b0bf7c']

/** A loose clipped hedge. Leaf cards break the outline of a solid core. */
export function hedge(
  k: Kit,
  l: number,
  r: number,
  z: number,
  h: number,
  d: number,
  seed: number,
  { core = '#90a764', leaves = leafy, rough = 0.13 } = {}
) {
  terrain(k, () => {
    const random = rng(seed)
    const n = Math.max(1, Math.round((r - l) / 0.62)),
      pitch = (r - l) / n
    for (let i = 0; i < n; i++) {
      const x = l + pitch * (i + 0.5),
        top = h * (0.92 + random(rough))
      rigid(k, k.ground(x, z), () => {
        k.box(x, top * 0.46, z, pitch + 0.02, top * 0.92, d * 0.82, 'grass:' + core)
        k.ball(x, top * 0.86, z, pitch * 0.62, top * 0.15, d * 0.5, 'grass:' + core)
        k.ball(
          x + random(0.2) - 0.1,
          top * 0.42,
          z + d * 0.2,
          pitch * 0.6,
          top * 0.34,
          d * 0.36,
          'grass:' + core
        )
        spray(k, random, [x - 0.14, top - 0.1, z + 0.1], 0.25, leaves, 9)
        spray(k, random, [x + 0.16, top - 0.1, z - 0.12], 0.25, leaves, 7)
        for (const s of [-1, 1])
          for (const y of [0.3, 0.58, 0.82])
            spray(k, random, [x + random(0.3) - 0.15, top * y, z + s * d * 0.36], 0.29, leaves, 5)
      })
    }
  })
}
