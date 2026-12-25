import { masonry, opening, panel, sheet, type Opening, type Point } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'

// Windows, doors and dressings of the small terraces around Mawson Road.
// Openings are cut through the brick, so the glass stands back in a
// painted reveal. Sizes were scaled from the 2020 house photographs at
// https://capturingcambridge.org/petersfield/mawson-road/ and are estimates.
export const white = '#f1ede2',
  joinery = '#f3efe5',
  iron = 'enamel:#24272a',
  lead = 'metal:#8f969d',
  slate = 'slate:#a09798'
const upper = 'glass:#354153',
  lower = 'glass:#2e3643'

/** A hole in the wall and the joinery, dressings or door that fills it. */
export type Part = { hole: Opening; draw: (k: Kit) => void }
/** Glazing bars per sash: plain, halved, margin lights or small panes. */
export type Bars = 1 | 2 | 3 | 'margin'
type Head = (k: Kit, x: number, y: number, w: number) => void

// A convex plate standing off the wall, with its edges closed.
export function plate(k: Kit, ring: [number, number][], back: number, front: number, tint: string) {
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = ring[i],
      [u, v] = ring[(i + 1) % ring.length]
    if (i > 1) k.tri([ring[0][0], ring[0][1], front], [...ring[i - 1], front], [x, y, front], tint)
    sheet(k, [x, y, back], [u, v, back], [u, v, front], [x, y, front], tint)
  }
}

// Straight painted lintel. The ends of a splayed one lean outwards.
export function lintel(height = 0.24, over = 0.12, splay = 0, tint = white): Head {
  return (k, x, y, w) => {
    const l = w / 2 + over
    plate(
      k,
      [
        [x - l, y - 0.006],
        [x + l, y - 0.006],
        [x + l + splay, y + height],
        [x - l - splay, y + height],
      ],
      -0.03,
      0.018,
      tint
    )
  }
}

// Gauged brick set on end. Separate wedges in two shades, dropping at
// the jambs for a shallow camber.
export function gauge(tints: [string, string], rise = 0, height = 0.23, splay = 0.09): Head {
  return (k, x, y, w) => {
    const n = Math.max(8, Math.round(w / 0.085))
    const point = (i: number, top: boolean): Point => {
      const t = (2 * i) / n - 1
      const drop = rise * t * t
      return [x + t * (w / 2 + 0.03 + (top ? splay : 0)), y - drop + (top ? height + drop * 0.55 : 0), 0.013]
    }
    for (let i = 0; i < n; i++)
      sheet(k, point(i, false), point(i + 1, false), point(i + 1, true), point(i, true), tints[i % 2])
    if (rise)
      for (let i = 0; i < n; i++) {
        const [a, b] = [point(i, false), point(i + 1, false)]
        sheet(k, b, a, [a[0], a[1], -0.1], [b[0], b[1], -0.1], tints[1], 0.75, 0.5)
      }
  }
}

// Painted stone with a flat top and a curved underside.
export function camber(tint = white, height = 0.3, rise = 0.085): Head {
  return (k, x, y, w) => {
    const n = 8,
      top = y + height - rise
    const soffit = (i: number): [number, number] => {
      const t = (2 * i) / n - 1
      return [x + t * (w / 2 + 0.005), y - rise * t * t]
    }
    const lean = 0.1
    for (let i = 0; i < n; i++) {
      const [a, b] = [soffit(i), soffit(i + 1)]
      const s = (2 * i) / n - 1,
        t = (2 * i + 2) / n - 1
      const e = w / 2 + lean
      sheet(k, [...a, 0.018], [...b, 0.018], [x + t * e, top, 0.018], [x + s * e, top, 0.018], tint)
      sheet(k, [...b, 0.018], [...a, 0.018], [...a, -0.11], [...b, -0.11], tint, 0.86, 0.6)
    }
    const l = w / 2 + lean
    sheet(k, [x - l, top, 0.018], [x + l, top, 0.018], [x + l, top, 0], [x - l, top, 0], tint)
  }
}

export function sashes(k: Kit, o: Opening, bars: Bars = 1, paint = joinery, blind = 0) {
  const { x, w, sill, head, depth } = o,
    h = head - sill,
    mid = (sill + head) / 2,
    z = -depth
  panel(k, x, mid + h / 4, z + 0.026, w, h / 2, upper, 0.96, 0.6)
  panel(k, x, mid - h / 4, z + 0.006, w, h / 2, lower, 0.96, 0.9)
  if (blind) panel(k, x, head - blind / 2, z + 0.031, w - 0.1, blind, '#b4ad9d', 0.86, 0.6)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.028), mid, z + 0.034, 0.056, h, 0.072, paint)
    const level = mid + (s * h) / 4,
      face = z + (s > 0 ? 0.034 : 0.014)
    const columns = bars === 'margin' ? [-0.34, 0.34] : bars === 3 ? [-1 / 6, 1 / 6] : bars === 2 ? [0] : []
    for (const t of columns) k.box(x + t * (w - 0.1), level, face, 0.022, h / 2, 0.022, paint)
    if (bars === 3) k.box(x, level, face, w - 0.1, 0.022, 0.02, paint)
  }
  k.box(x, head - 0.028, z + 0.034, w, 0.056, 0.072, paint)
  k.box(x, sill + 0.038, z + 0.026, w, 0.076, 0.064, paint)
  k.box(x, mid, z + 0.034, w - 0.09, 0.052, 0.062, paint)
}

type Style = {
  bars?: Bars
  head?: Head
  paint?: string
  sill?: string
  depth?: number
  blind?: number
  glass?: string
}

export function sash(
  x: number,
  sill: number,
  w: number,
  h: number,
  { bars = 1, head, paint, sill: stone = white, depth = 0.11, blind }: Style = {}
): Part {
  const hole = opening(x, w, sill, sill + h, depth)
  return {
    hole,
    draw(k) {
      sashes(k, hole, bars, paint, blind)
      k.box(x, sill - 0.045, 0.045 - depth / 2, w + 0.2, 0.09, depth + 0.1, stone)
      head?.(k, x, sill + h, w)
    },
  }
}

/** Side-hung lights under a transom, for later windows and shopfronts. */
export function casement(
  x: number,
  sill: number,
  w: number,
  h: number,
  columns: number,
  transom: number,
  { head, paint = joinery, sill: stone = white, depth = 0.1, glass = upper }: Style = {}
): Part {
  const hole = opening(x, w, sill, sill + h, depth)
  return {
    hole,
    draw(k) {
      const z = -depth
      panel(k, x, sill + h / 2, z + 0.01, w, h, glass, 0.96, 0.6)
      for (let i = 0; i <= columns; i++) {
        const edge = i === 0 ? 0.03 : i === columns ? -0.03 : 0
        k.box(x + w * (i / columns - 0.5) + edge, sill + h / 2, z + 0.04, 0.06, h, 0.07, paint)
      }
      for (const y of [0.032, h - 0.032]) k.box(x, sill + y, z + 0.038, w, 0.064, 0.066, paint)
      if (transom) k.box(x, sill + transom * h, z + 0.042, w, 0.062, 0.074, paint)
      k.box(x, sill - 0.045, 0.045 - depth / 2, w + 0.2, 0.09, depth + 0.1, stone)
      head?.(k, x, sill + h, w)
    },
  }
}

export type Leaf = 'panel' | 'board' | 'glazed'
export function leaf(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paint: string,
  style: Leaf = 'panel'
) {
  k.box(x, y + h / 2, z, w, h, 0.045, paint)
  const front = z + 0.024
  if (style === 'board') {
    for (let i = 1; i < 6; i++)
      k.box(x + w * (i / 6 - 0.5), y + h / 2, front, 0.012, h - 0.04, 0.006, '#2b2f30')
  } else {
    for (const s of [-1, 1]) {
      const u = x + s * w * 0.225,
        v = w * 0.33
      const glazed = style === 'glazed'
      k.box(u, y + h * 0.21, front, v, h * 0.26, 0.012, '#23282a')
      k.box(u, y + h * 0.21, front + 0.004, v - 0.05, h * 0.26 - 0.05, 0.014, paint)
      k.box(u, y + h * 0.68, front, v, h * 0.48, 0.012, glazed ? 'glass:#4b5a60' : '#23282a')
      if (!glazed) k.box(u, y + h * 0.68, front + 0.004, v - 0.05, h * 0.48 - 0.05, 0.014, paint)
    }
    k.box(x, y + h * 0.405, front + 0.014, 0.25, 0.055, 0.016, 'metal:#c0a266')
  }
  k.box(x + w * 0.41, y + h * 0.47, front + 0.03, 0.045, 0.06, 0.05, 'metal:#c0a266')
}

type DoorStyle = { leaf?: Leaf; light?: number; head?: Head; frame?: string; depth?: number }
// The threshold meets the pavement, the lintel stays level with the row.
export function door(
  x: number,
  w: number,
  top: number,
  floor: number,
  base: number,
  paint: string,
  { leaf: style, light = 0.32, head, frame = joinery, depth = 0.13 }: DoorStyle = {}
): Part {
  return {
    hole: opening(x, w, base, top, depth),
    draw(k) {
      const step = floor + 0.07,
        z = -depth,
        h = top - light - step - 0.05
      for (const s of [-1, 1])
        k.box(x + s * (w / 2 - 0.035), (top + step) / 2, z + 0.05, 0.07, top - step, 0.1, frame)
      k.box(x, top - 0.03, z + 0.05, w, 0.06, 0.1, frame)
      if (light) {
        k.box(x, top - light - 0.02, z + 0.05, w, 0.06, 0.1, frame)
        panel(k, x, top - light / 2 - 0.02, z + 0.02, w - 0.13, light - 0.06, 'glass:#6d7c84', 0.9, 0.6)
      }
      leaf(k, x, step, z + 0.022, w - 0.13, h, paint, style)
      k.box(x, (step + base) / 2, 0.02 - depth / 2, w + 0.1, step - base, depth + 0.16, 'stone:#bdb3a2')
      head?.(k, x, top, w)
    },
  }
}

const arcs = 14
/** Round head of a given radius, from the left springing to the right. */
function arc(x: number, y: number, r: number): [number, number][] {
  return Array.from({ length: arcs + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / arcs)
    return [x + r * Math.cos(t), y + r * Math.sin(t)]
  })
}

// A curved band with its front, underside and top. The front face covers
// the square corners of the hole behind it.
export function ring(
  k: Kit,
  x: number,
  y: number,
  inner: number,
  outer: number,
  back: number,
  front: number,
  tint: string
) {
  const a = arc(x, y, inner),
    b = arc(x, y, outer)
  for (let i = 0; i < arcs; i++) {
    sheet(k, [...a[i], front], [...a[i + 1], front], [...b[i + 1], front], [...b[i], front], tint)
    sheet(k, [...a[i + 1], front], [...a[i], front], [...a[i], back], [...a[i + 1], back], tint, 0.72, 0.5)
    sheet(k, [...b[i], front], [...b[i + 1], front], [...b[i + 1], 0], [...b[i], 0], tint)
  }
}

/** Glass, panelling or plaster behind a round head. */
export function lunette(k: Kit, x: number, y: number, r: number, z: number, tint: string) {
  const a = arc(x, y, r)
  for (let i = 0; i < arcs; i++) k.tri([x, y, z], [...a[i + 1], z], [...a[i], z], tint)
}

// The recessed porches of Albert Houses. A white arch stands on moulded
// blocks, with a plastered passage running back to the door.
export function porch(
  x: number,
  floor: number,
  base: number,
  paint: string,
  side: number,
  tint = white,
  deep = 1.02
): Part {
  const r = 0.4,
    spring = 2.06
  return {
    hole: opening(x, 2 * r, base, spring + r, 0.12),
    draw(k) {
      const step = floor + 0.08
      const l = x - r,
        t = x + r,
        top = spring + r,
        z = -0.12
      const plaster = '#dcd6c8'
      sheet(k, [l, top, z], [l, base, z], [l, base, -deep], [l, top, -deep], plaster, 0.9, 0.5)
      sheet(k, [t, base, z], [t, top, z], [t, top, -deep], [t, base, -deep], plaster, 0.9, 0.5)
      sheet(k, [t, top, z], [l, top, z], [l, top, -deep], [t, top, -deep], plaster, 0.7, 0.4)
      sheet(k, [l, step, 0.02], [t, step, 0.02], [t, step, -deep], [l, step, -deep], '#6d4a3e', 0.95, 0.55)
      sheet(k, [l, base, 0.02], [t, base, 0.02], [t, step, 0.02], [l, step, 0.02], 'stone:#a79b8b')
      panel(k, x, (step + top) / 2, -deep + 0.01, 2 * r, top - step, '#8f897c', 0.7, 0.5)
      leaf(k, x, step + 0.02, -deep + 0.04, 2 * r - 0.12, 1.98, paint)
      k.box(x, step + 2.04, -deep + 0.05, 2 * r, 0.06, 0.07, joinery)
      panel(k, x, step + 2.2, -deep + 0.05, 2 * r - 0.12, 0.25, 'glass:#5a676e', 0.8, 0.6)
      ring(k, x, spring, r, 0.612, -0.12, 0.055, tint)
      for (const s of [-1, 1]) {
        const u = x + s * (r + 0.106)
        k.box(u, spring - 0.08, -0.02, 0.212, 0.165, 0.17, tint)
        k.box(u, spring - 0.012, -0.012, 0.225, 0.04, 0.19, tint)
      }
      // The key tapers downwards to a point in front of the arch.
      const y = spring + r - 0.03,
        Y = spring + 0.73
      const a: Point = [x - 0.055, y, 0.06],
        b: Point = [x + 0.055, y, 0.06],
        c: Point = [x + 0.115, Y, 0.06],
        d: Point = [x - 0.115, Y, 0.06],
        e: Point = [x + side * 0.004, Y - 0.11, 0.17]
      k.tri(a, b, e, tint)
      k.tri(b, c, e, tint)
      k.tri(c, d, e, tint)
      k.tri(d, a, e, tint)
    },
  }
}

type Bay = {
  /** Width at the wall, width of the front face and projection. */
  w?: number
  front?: number
  out?: number
  sill?: number
  head?: number
  roof?: number
  tint?: string
  /** Brick or painted dado under the sill. */
  dado?: string
  bars?: Bars
  columns?: boolean
}

// Canted ground-floor bay. Colonnettes stand at the four corners and a
// curved apron hangs from the cornice between them.
export function bay(
  k: Kit,
  x: number,
  floor: number,
  {
    w = 2.36,
    front = 1.24,
    out = 0.56,
    sill = 0.82,
    head = 2.36,
    roof = 3.33,
    tint = white,
    dado = 'stock:#b8afa1',
    bars = 'margin',
    columns = true,
  }: Bay = {}
) {
  const cornice = head + 0.42
  const outline: [number, number][] = [
    [-w / 2, 0],
    [-front / 2, out],
    [front / 2, out],
    [w / 2, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    for (let i = 1; i < 4; i++) {
      const [u, v] = outline[i - 1],
        [a, b] = outline[i]
      const span = Math.hypot(a - u, b - v)
      k.at((a + u) / 2, 0, (b + v) / 2, Math.atan2(v - b, a - u), () => {
        panel(k, 0, (sill + floor) / 2 - 0.08, 0, span, sill - floor + 0.16, dado, 0.7, 1)
        k.box(0, sill - 0.045, -0.005, span + 0.07, 0.095, 0.17, tint)
        const glass = opening(0, span - 0.13, sill, head, 0.09)
        sashes(k, glass, i === 2 ? bars : 1, tint)
        for (const s of [-1, 1])
          k.box(s * (span / 2 - 0.032), (sill + head) / 2, -0.055, 0.066, head - sill, 0.12, tint)
        // Four short facets follow the curved underside of the apron.
        const n = 6,
          half = span / 2 + 0.0125
        const y = (j: number) => head - 0.1 * ((2 * j) / n - 1) ** 2
        for (let j = 0; j < n; j++) {
          const l = half * ((2 * j) / n - 1),
            r = half * ((2 * j + 2) / n - 1)
          sheet(k, [l, y(j), 0.03], [r, y(j + 1), 0.03], [r, cornice, 0.03], [l, cornice, 0.03], tint)
          sheet(
            k,
            [r, y(j + 1), 0.03],
            [l, y(j), 0.03],
            [l, y(j), -0.08],
            [r, y(j + 1), -0.08],
            tint,
            0.85,
            0.6
          )
        }
        k.box(0, cornice - 0.035, 0.03, span + 0.07, 0.06, 0.1, tint)
        k.box(0, cornice + 0.04, 0.045, span + 0.11, 0.09, 0.15, iron)
      })
    }
    for (const [i, [u, v]] of outline.entries()) {
      const z = Math.max(0.05, v)
      if (!columns) continue
      k.cyl(u, (sill + head) / 2 - 0.03, z, 0.052, 0.058, head - sill - 0.12, tint, 10)
      k.cyl(u, head - 0.06, z, 0.092, 0.058, 0.09, tint, 10)
      k.cyl(u, sill + 0.05, z, 0.066, 0.088, 0.09, tint, 10)
      if (i > 0 && i < 3) k.cyl(u, sill - 0.05, z, 0.075, 0.075, 0.1, tint, 10)
    }
    // Slate hip with lead rolls down the arrises and a flashed top edge.
    const y = cornice + 0.075,
      top = 0.26
    const eave = outline.map(([u, v], i): Point => [u * 1.06, y, i === 0 || i === 3 ? 0.02 : v + 0.1])
    const l: Point = [-top, roof, 0.03],
      r: Point = [top, roof, 0.03]
    const run = Math.hypot(roof - y, out)
    k.tri(eave[1], eave[2], r, slate, [
      [-front / 2, 0],
      [front / 2, 0],
      [top, run],
    ])
    k.tri(eave[1], r, l, slate, [
      [-front / 2, 0],
      [top, run],
      [-top, run],
    ])
    k.tri(eave[0], eave[1], l, slate, [
      [0, 0],
      [0.8, 0],
      [0.7, run],
    ])
    k.tri(eave[2], eave[3], r, slate, [
      [0, 0],
      [0.8, 0],
      [0.1, run],
    ])
    k.rod(...eave[1], ...l, 0.036, lead, 6)
    k.rod(...eave[2], ...r, 0.036, lead, 6)
    k.box(0, roof + 0.03, 0.02, 2 * top + 0.12, 0.12, 0.03, lead)
  })
}

/** Cut the parts out of one stretch of wall, then fill them. */
export function wall(
  k: Kit,
  w: number,
  base: number,
  h: number,
  tint: string,
  parts: Part[] = [],
  lining = '#ded8ca'
) {
  masonry(
    k,
    w,
    base,
    h,
    tint,
    parts.map((p) => p.hole),
    lining
  )
  for (const part of parts) part.draw(k)
}

// Carry the brickwork on into the point of a gable, course by course, with
// real openings. Openings in the gable may start a little under the eaves.
export function gableWall(
  k: Kit,
  w: number,
  base: number,
  h: number,
  rise: number,
  tint: string,
  parts: Part[],
  lining = '#ded8ca'
) {
  const low = parts.filter((p) => p.hole.head <= h),
    high = parts.filter((p) => p.hole.head > h)
  const holes = high.map((p) => p.hole).sort((a, b) => a.x - b.x)
  const from = Math.min(h, ...holes.map((o) => o.sill))
  wall(k, w, base, from, tint, low, lining)
  const edge = (y: number) => (w / 2) * (1 - Math.max(0, y - h) / rise)
  const levels = [...new Set([from, h, h + rise, ...holes.flatMap((o) => [o.sill, o.head])])].sort(
    (a, b) => a - b
  )
  for (let i = 1; i < levels.length; i++) {
    const lo = levels[i - 1],
      hi = levels[i]
    let left: [number, number] = [-edge(lo), -edge(hi)]
    const pier = (right: [number, number]) => {
      k.tri([left[0], lo, 0], [right[0], lo, 0], [right[1], hi, 0], tint)
      if (right[1] > left[1]) k.tri([left[0], lo, 0], [right[1], hi, 0], [left[1], hi, 0], tint)
    }
    for (const o of holes) {
      if (o.sill >= hi || o.head <= lo) continue
      pier([o.x - o.w / 2, o.x - o.w / 2])
      left = [o.x + o.w / 2, o.x + o.w / 2]
    }
    pier([edge(lo), edge(hi)])
  }
  for (const { x, w, sill: a, head: b, depth } of holes) {
    const l = x - w / 2,
      r = x + w / 2,
      z = -depth
    sheet(k, [l, b, 0], [l, a, 0], [l, a, z], [l, b, z], lining, 1, 0.54)
    sheet(k, [r, a, 0], [r, b, 0], [r, b, z], [r, a, z], lining, 1, 0.54)
    sheet(k, [l, a, 0], [r, a, 0], [r, a, z], [l, a, z], lining, 1, 0.65)
    sheet(k, [r, b, 0], [l, b, 0], [l, b, z], [r, b, z], lining, 0.78, 0.4)
  }
  for (const part of high) part.draw(k)
}

// Two timber boards and a point, following the slope of a gable.
export function barge(k: Kit, w: number, h: number, rise: number, tint: string, deep = 0.2, z = 0.09) {
  const run = w / 2 + 0.16,
    fall = (0.16 * rise) / (w / 2),
    long = Math.hypot(run, rise + fall),
    angle = Math.atan2(rise + fall, run)
  for (const s of [-1, 1])
    k.box(
      (s * run) / 2,
      h + (rise - fall) / 2 - (deep / 2 - 0.05) / Math.cos(angle),
      z,
      long,
      deep,
      0.045,
      tint,
      0,
      0,
      -s * angle
    )
}
