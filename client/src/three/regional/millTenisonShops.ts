import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { elevation, masonry, opening, type Opening } from '../blocks/botolphMasonry'
import { sashWindow } from '../blocks/sashWindow'
import { terrain, type Kit } from '../kit'
import { length, nearest } from '../streetPlan'
import { panel, quad, slates, strip } from './millPanels'

// 70 to 96 Mill Road, either side of Tenison Road. Every outline here runs
// with its start on the viewer's left. The survey gives the plan. Heights
// come from the 2022 surface and Keith Edkins' photographs of 25 December
// 2020, and window and moulding sizes are scaled from the same photographs.
// https://www.geograph.org.uk/photo/6713631
// https://www.geograph.org.uk/photo/6713681
export type Point = [number, number, number]
export type Quad = [Vec2, Vec2, Vec2, Vec2]
export { elevation, masonry, opening, panel, quad, strip, type Opening }

// The brick scans are warm and dark. These tints were matched to the shaded
// fronts in the photographs, after correcting for their cool white balance.
export const sooty = 'stock:#b3bfb9',
  gault = 'stock:#eef4ea',
  yellow = 'stock:#fffbe2',
  limed = 'paintedStock:#eeeae0',
  render = '#efece4',
  red = 'brick:#f2efd6',
  redShade = 'brick:#b9a894',
  slate = 'slate:#a09798',
  clay = 'brick:#b4654f',
  dressed = 'portland:#d2cab9',
  buff = '#cfbd97',
  white = '#f1ede2',
  sashPaint = '#f3efe5',
  iron = 'enamel:#24272a',
  lead = 'metal:#6d6e70'
// 70 and 72 share one roof, as do 82, 84 and 86. Each group has a common
// datum, because the individual foundations differ by a few centimetres.
export const westRow = { datum: 9.98, eaves: 6.6, ridge: 8.9 },
  cornerRow = { datum: 10.03, eaves: 6.8, ridge: 8.9 }
export const pane = 'plateGlass:#a1b7be',
  dark = 'glass:#354153'
const sides = [-1, 1] as const

export const mix = ([x, z]: Vec2, [u, v]: Vec2, t: number): Vec2 => [x + (u - x) * t, z + (v - z) * t]
/** A point measured along a party wall from the street. */
export const along = (a: Vec2, b: Vec2, d: number): Vec2 => mix(a, b, d / length(a, b))

// ---- Shell -----------------------------------------------------------------

/** A flank with level or raking coping, closed right down to the footing. */
export function flank(
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  left: number,
  right: number,
  brick: string,
  options: {
    apex?: number
    holes?: Opening[]
    lining?: string
    /** Start above a shop that runs through below. */
    foot?: number
    paint?: (w: number) => void
  } = {}
) {
  elevation(k, site, a, b, (w, base) => {
    const low = Math.min(left, right)
    masonry(k, w, options.foot ?? base, low, brick, options.holes, options.lining)
    if (options.apex) k.tri([-w / 2, low, 0], [w / 2, low, 0], [0, options.apex, 0], brick)
    else if (left !== right) {
      const x = left > right ? -w / 2 : w / 2
      k.tri([-w / 2, low, 0], [w / 2, low, 0], [x, Math.max(left, right), 0], brick)
    }
    options.paint?.(w)
  })
}

const lift = ([x, z]: Vec2, y: number): Point => [x, y, z]

/** Courses of a slope, carried a little way past the wall and over the gutter. */
export function slope(
  k: Kit,
  a: Vec2,
  b: Vec2,
  c: Vec2,
  d: Vec2,
  eaves: number,
  ridge: number,
  tint: string,
  over: number
) {
  const run = (length(a, d) + length(b, c)) / 2
  const drop = ((ridge - eaves) * over) / run
  const A = mix(a, d, -over / length(a, d)),
    B = mix(b, c, -over / length(b, c))
  slates(k, lift(A, eaves - drop), lift(B, eaves - drop), lift(c, ridge), tint, lift(d, ridge))
}

export type Ridge = {
  eaves: number
  ridge: number
  slate?: string
  /** Metres of hip at the left and right ends. Zero leaves a gable. */
  hips?: [number, number]
  crest?: string
  over?: number
}

/** A pitched roof with its ridge parallel to the first edge of the outline. */
export function pitched(k: Kit, [a, b, c, d]: Quad, spec: Ridge) {
  const { eaves, ridge, hips = [0, 0], over = 0.17 } = spec
  const tint = spec.slate ?? slate
  const l = mix(a, d, 0.5),
    r = mix(b, c, 0.5)
  const L = along(l, r, hips[0]),
    R = along(r, l, hips[1])
  slope(k, a, b, R, L, eaves, ridge, tint, over)
  slope(k, c, d, L, R, eaves, ridge, tint, over)
  if (hips[0]) slates(k, lift(d, eaves), lift(a, eaves), lift(L, ridge), tint)
  if (hips[1]) slates(k, lift(b, eaves), lift(c, eaves), lift(R, ridge), tint)
  const crest = spec.crest ?? clay
  k.rod(...lift(L, ridge + 0.015), ...lift(R, ridge + 0.015), 0.085, crest, 6)
  // Butted ridge tiles, with a small roll over every joint.
  const w = length(L, R),
    n = Math.max(1, Math.round(w / 0.46))
  for (let i = 0; i <= n; i++) k.ball(...lift(mix(L, R, i / n), ridge + 0.045), 0.074, 0.082, 0.074, crest)
  for (const [end, corners] of [
    [L, [d, a]],
    [R, [b, c]],
  ] as const) {
    if (!hips[end === L ? 0 : 1]) continue
    for (const p of corners) k.rod(...lift(p, eaves + 0.02), ...lift(end, ridge + 0.02), 0.066, lead, 6)
  }
  return { left: l, right: r }
}

/** Half-round gutter on a painted board, following a level eave. */
export function gutter(k: Kit, w: number, y: number, tint = iron, z = 0.13) {
  k.cyl(0, y, z, 0.066, 0.066, w, tint, 8, 0, 0, Math.PI / 2)
  k.box(0, y - 0.012, z / 2 - 0.01, w, 0.125, z, tint)
}

export function downpipe(k: Kit, x: number, top: number, foot: number, tint = iron) {
  k.rod(x, top, 0.13, x, top - 0.21, 0.075, 0.042, tint, 7)
  k.cyl(x, (top - 0.2 + foot) / 2, 0.075, 0.041, 0.041, top - 0.2 - foot, tint, 7)
  for (let y = foot + 0.35; y < top - 0.35; y += 1.45) k.box(x, y, 0.05, 0.14, 0.045, 0.1, tint)
}

/** A stack on the party line. Local X runs along the ridge. */
export function stack(
  k: Kit,
  [x, z]: Vec2,
  yaw: number,
  spec: {
    w: number
    d: number
    foot: number
    top: number
    brick: string
    band?: string
    pots?: number
    /** Pots side by side along the ridge. */
    rows?: number
    pot?: string
  }
) {
  const { w, d, foot, top, brick, band = brick, pots = 4, rows = 1, pot = '#b5694c' } = spec
  k.at(x, 0, z, yaw, () => {
    k.box(0, (foot + top) / 2, 0, w, top - foot, d, brick)
    k.box(0, top - 0.34, 0, w + 0.07, 0.075, d + 0.07, band)
    k.box(0, top - 0.17, 0, w + 0.13, 0.15, d + 0.13, brick)
    k.box(0, top - 0.055, 0, w + 0.2, 0.075, d + 0.2, band)
    k.box(0, top + 0.03, 0, w - 0.02, 0.1, d - 0.02, '#8f897f')
    for (let i = 0; i < pots; i++) {
      const line = Math.ceil(pots / rows),
        v = line === 1 ? 0 : ((i % line) / (line - 1) - 0.5) * (d - 0.36),
        u = rows === 1 ? 0 : (Math.floor(i / line) / (rows - 1) - 0.5) * (w - 0.4)
      const h = 0.5 + 0.09 * ((i * 5) % 3)
      k.cyl(u, top + 0.05 + h / 2, v, 0.105, 0.135, h, pot, 9)
      k.cyl(u, top + 0.05 + h, v, 0.13, 0.13, 0.065, pot, 9)
      k.cyl(u, top + 0.086 + h, v, 0.088, 0.088, 0.012, '#2c2622', 9)
    }
  })
}

/** Walls and slates of a main range behind its street front, with both gables closed. */
export function mainRange(
  k: Kit,
  site: Feature,
  q: Quad,
  spec: Ridge & {
    wall: string
    /** Finish of the exposed gables, left and right of the street front. */
    gables?: [string, string]
    rear?: Opening[]
    /** Height of the painted lintels over the rear windows. */
    lintel?: number
    left?: { holes?: Opening[]; foot?: number; paint?: (w: number) => void }
    /** False when the caller builds this gable with windows above the eaves. */
    right?: { holes?: Opening[]; foot?: number; paint?: (w: number) => void } | false
    lining?: string
  }
) {
  const { eaves, ridge, wall, gables = [wall, wall], hips = [0, 0], lining = '#8d8373' } = spec
  const ends = pitched(k, q, spec)
  const [a, b, c, d] = q
  if (spec.right !== false)
    flank(k, site, b, c, eaves, eaves, gables[1], {
      apex: hips[1] ? undefined : ridge,
      holes: spec.right?.holes,
      foot: spec.right?.foot,
      lining,
      paint: spec.right?.paint,
    })
  flank(k, site, d, a, eaves, eaves, gables[0], {
    apex: hips[0] ? undefined : ridge,
    holes: spec.left?.holes,
    foot: spec.left?.foot,
    lining,
    paint: spec.left?.paint,
  })
  flank(k, site, c, d, eaves, eaves, wall, {
    holes: spec.rear,
    lining,
    paint: (w) => {
      gutter(k, w, eaves - 0.03)
      for (const o of spec.rear ?? []) sash(k, o, 1, { head: spec.lintel ?? 0.18 })
    },
  })
  return ends
}

/** Rear wing with a low ridge running back from the main range, or a single slope. */
export function wing(
  k: Kit,
  site: Feature,
  q: Quad,
  spec: {
    eaves: number
    ridge?: number
    brick: string
    form: 'gable' | 'left' | 'right' | 'flat'
    /** Sashes on the right, end and left walls: centre, sill, width, height. */
    lights?: [number, number, number, number][][]
    doors?: number[]
  }
) {
  const [a, b, c, d] = q
  const { eaves, brick, form, lights = [], doors = [] } = spec
  const top = spec.ridge ?? eaves + 0.9
  // The high side of a lean-to rests on the party wall.
  const l = form === 'left' ? top : eaves,
    r = form === 'right' ? top : eaves
  const walls = [
    [b, c, r, r],
    [c, d, r, l],
    [d, a, l, l],
  ] as const
  walls.forEach(([p, s, u, v], i) => {
    const holes = (lights[i] ?? []).map(([x, sill, w, h]) => opening(x, w, sill, sill + h, 0.09))
    if (i === 1) for (const x of doors) holes.push(opening(x, 0.9, 0.02, 2.12, 0.09))
    flank(k, site, p, s, u, v, brick, {
      apex: i === 1 && form === 'gable' ? top : undefined,
      holes,
      lining: '#8d8373',
      paint: (w) => {
        for (const o of holes) {
          if (o.sill < 0.1) {
            k.box(o.x, 1.06, -0.075, 0.9, 2.1, 0.05, '#5a5f5c')
            k.box(o.x, 1.55, -0.045, 0.62, 0.8, 0.03, dark)
          } else {
            sashWindow(k, o.x, (o.sill + o.head) / 2, -0.09, o.w, o.head - o.sill, 1, sashPaint)
            k.box(o.x, o.sill - 0.04, 0, o.w + 0.16, 0.08, 0.16, white)
          }
        }
        if (form !== 'flat' && i !== 1 && (i ? l : r) === eaves) gutter(k, w, eaves - 0.02)
      },
    })
  })
  if (form === 'flat') {
    const [A, B, C, D] = q.map((p) => lift(p, eaves))
    quad(k, A, B, C, D, 'metal:#7d7f80')
    for (const [p, s] of walls)
      elevation(k, site, p, s, (w) => k.box(0, eaves + 0.03, -0.09, w + 0.02, 0.11, 0.26, 'stone:#b9b3a6'))
  } else if (form === 'gable') {
    pitched(k, [b, c, d, a], { eaves, ridge: top, over: 0.1 })
  } else {
    const high = form === 'left' ? [d, a] : [b, c],
      low = form === 'left' ? [b, c] : [d, a]
    slope(k, low[0], low[1], high[0], high[1], eaves, top, slate, 0.1)
  }
}

// ---- Upper storeys ----------------------------------------------------------

/** Closed sashes set back behind the brickwork, under a painted head. */
export function sash(
  k: Kit,
  o: Opening,
  lights: 1 | 2 | 3 = 1,
  options: { head?: number; ears?: number; paint?: string; sill?: string; curtain?: number } = {}
) {
  const { head = 0.22, ears = 0.12, paint = sashPaint, sill = white, curtain = 0 } = options
  const h = o.head - o.sill
  sashWindow(k, o.x, o.sill + h / 2, -o.depth, o.w, h, lights, paint)
  if (curtain) drapes(k, o.x, o.sill + 0.07, o.w - 0.12, h - 0.14, -o.depth + 0.033, curtain)
  if (head) k.box(o.x, o.head + head / 2, -0.05, o.w + 2 * ears, head, 0.15, white)
  k.box(o.x, o.sill - 0.05, -0.01, o.w + 0.24, 0.1, 0.2, sill)
}

/** Pale cloth gathered to the jambs, just in front of the reflecting glass. */
export function drapes(k: Kit, x: number, sill: number, w: number, h: number, z: number, part: number) {
  for (const s of sides) {
    const n = 4,
      span = (w / 2) * part
    for (let i = 0; i < n; i++) {
      const u = x + s * (w / 2 - (span * (i + 0.5)) / n)
      panel(k, u, sill + h / 2, z, span / n, h, i % 2 ? '#b0aea5' : '#bcbab0')
    }
  }
}

/** A sash or fixed light with thin bars, centred in its own wall frame. */
export function gridLight(
  k: Kit,
  w: number,
  sill: number,
  head: number,
  cols: number,
  rows: number,
  paint = sashPaint,
  rail = true
) {
  const h = head - sill,
    y = (sill + head) / 2
  k.box(0, y, -0.03, w, h, 0.03, dark)
  for (const s of sides) {
    k.box(s * (w / 2 - 0.03), y, 0, 0.06, h, 0.07, paint)
    k.box(0, y + s * (h / 2 - 0.035), 0, w - 0.12, 0.07, 0.07, paint)
  }
  for (let i = 1; i < cols; i++) k.box((i / cols - 0.5) * (w - 0.12), y, -0.006, 0.021, h - 0.14, 0.024, paint)
  for (let i = 1; i < rows; i++) {
    const meeting = rail && i * 2 === rows
    k.box(
      0,
      y + (i / rows - 0.5) * (h - 0.14),
      meeting ? 0.008 : -0.004,
      w - 0.12,
      meeting ? 0.062 : 0.021,
      meeting ? 0.058 : 0.026,
      paint
    )
  }
}

/** Joinery between two points on plan. Local X runs left to right from the street. */
export function run(k: Kit, [x, z]: Vec2, [u, v]: Vec2, paint: (w: number) => void) {
  k.at((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () => paint(Math.hypot(u - x, v - z)))
}

export type Bay = {
  /** Width at the wall, and the run and depth of each splay. */
  width: number
  splay: number
  depth: number
  sill: number
  head: number
  cols: [number, number]
  rows: number
  paint?: string
}
export const bayPlan = (x: number, b: Bay, grow = 0): Vec2[] => [
  [x - b.width / 2 - grow, 0],
  [x - b.width / 2 + b.splay - grow * 0.7, b.depth + grow],
  [x + b.width / 2 - b.splay + grow * 0.7, b.depth + grow],
  [x + b.width / 2 + grow, 0],
]

/** Level ring of moulding round a canted bay, closed over the top and below. */
export function bayBand(k: Kit, x: number, b: Bay, y: number, h: number, grow: number, tint: string) {
  const p = bayPlan(x, b, grow)
  for (let i = 0; i < 3; i++) run(k, p[i], p[i + 1], (w) => panel(k, 0, y + h / 2, 0, w, h, tint))
  for (const v of [y, y + h]) {
    const [A, B, C, D] = p.map(([u, z]): Point => [u, v, z])
    if (v === y) quad(k, A, D, C, B, tint)
    else quad(k, A, B, C, D, tint)
  }
}

/** Three-sided bay with separate sashes on its front and splays. */
export function cantedBay(k: Kit, x: number, b: Bay) {
  const p = bayPlan(x, b)
  const { paint = sashPaint, sill, head } = b
  for (let i = 0; i < 3; i++)
    run(k, p[i], p[i + 1], (w) => gridLight(k, w - 0.13, sill, head, b.cols[i % 2], b.rows, paint))
  for (const [i, [u, z]] of p.entries()) {
    const inner = i % 3 !== 0
    k.box(u, (sill + head) / 2, z - (inner ? 0.035 : -0.02), 0.15, head - sill, 0.12, paint)
  }
}

/** Stepped brick corbels, hanging below an oversailing course. */
export function corbels(k: Kit, xs: number[], y: number, brick: string, drop = 0.42, w = 0.24, out = 0.09) {
  for (const x of xs) {
    k.box(x, y - drop / 2, out / 2, w, drop, out, brick)
    k.box(x, y - drop - 0.045, out * 0.39, w - 0.045, 0.085, out * 0.78, brick)
    k.box(x, y - drop - 0.125, out * 0.24, w - 0.1, 0.08, out * 0.49, brick)
  }
}

/** Red strings either side of a course of spaced dentils. */
export function dentils(k: Kit, w: number, y: number, h: number, brick = red, step = 0.21) {
  k.box(0, y + h - 0.035, 0.035, w, 0.07, 0.11, brick)
  k.box(0, y + 0.035, 0.015, w, 0.07, 0.05, brick)
  const n = Math.round(w / step)
  for (let i = 0; i < n; i++)
    k.box(((i + 0.5) / n - 0.5) * w, y + h / 2, 0.022, (w / n) * 0.56, h - 0.14, 0.07, brick)
}

// ---- Shopfronts --------------------------------------------------------------

export type Room = {
  l: number
  r: number
  depth: number
  head: number
  tint: string
  floor?: string
  /** Metres the right wall closes in per metre of depth, behind a skewed flank. */
  skew?: number
}

/** The first few metres of the shop behind the glass. */
export function room(k: Kit, { l, r, depth, head, tint, floor = '#6f5f50', skew = 0 }: Room) {
  const back = r - skew * depth,
    x = (l + back) / 2,
    w = back - l
  panel(k, x, head / 2, -depth, w, head, tint)
  const y = 0.025
  quad(k, [l, y, -0.01], [r, y, -0.01], [back, y, -depth], [l, y, -depth], floor)
  quad(k, [l, head, -depth], [back, head, -depth], [r, head, -0.01], [l, head, -0.01], '#a8a296')
  quad(k, [l, 0, -0.01], [l, 0, -depth], [l, head, -depth], [l, head, -0.01], tint)
  quad(k, [back, 0, -depth], [r, 0, -0.01], [r, head, -0.01], [back, head, -depth], tint)
}

/** Stone nosing that closes the front edge of a recessed lobby floor. */
export function threshold(k: Kit, l: number, r: number, z = 0.02, tint = 'stone:#a29b90') {
  k.box((l + r) / 2, -0.06, z, r - l, 0.19, 0.07, tint)
}

export type Glazing = { mullions?: number[]; transom?: number; stile?: number; rail?: number; deep?: number }

/** Plate glass in a frame, centred on the current wall frame. */
export function glazing(k: Kit, w: number, sill: number, head: number, paint: string, g: Glazing = {}) {
  const { mullions = [], transom, stile = 0.07, rail = 0.08, deep = 0.09 } = g
  const y = (sill + head) / 2,
    h = head - sill
  panel(k, 0, y, -0.02, w - 0.02, h - 0.02, pane)
  for (const s of sides) {
    k.box(s * (w / 2 - stile / 2), y, 0, stile, h, deep, paint)
    k.box(0, y + s * (h / 2 - rail / 2), 0, w - 2 * stile, rail, deep, paint)
  }
  for (const x of mullions) k.box(x, y, 0, 0.05, h - 2 * rail, deep - 0.02, paint)
  if (transom) k.box(0, transom, 0, w - 2 * stile, 0.055, deep - 0.01, paint)
}

/** Fascia board with a coved cornice and a dressed lead top. */
export function fascia(
  k: Kit,
  l: number,
  r: number,
  bottom: number,
  top: number,
  paint: string,
  options: { cornice?: string; out?: number } = {}
) {
  const { cornice = paint, out = 0.13 } = options
  const x = (l + r) / 2,
    w = r - l
  k.box(x, (bottom + top) / 2, out / 2 - 0.05, w, top - bottom, out + 0.1, paint)
  k.box(x, bottom + 0.03, out / 2 - 0.03, w, 0.06, out + 0.14, cornice)
  k.box(x, top + 0.03, out / 2 - 0.02, w, 0.06, out + 0.17, cornice)
  k.box(x, top + 0.09, out / 2, w, 0.06, out + 0.24, cornice)
  const z = out + 0.13
  quad(k, [l, top + 0.12, z], [r, top + 0.12, z], [r, top + 0.2, 0], [l, top + 0.2, 0], lead)
}

/** Triangular block across the face of a console. */
export function pediment(k: Kit, x: number, y: number, w: number, rise: number, z: number, paint: string) {
  const l: Point = [x - w / 2, y, z],
    r: Point = [x + w / 2, y, z],
    t: Point = [x, y + rise, z]
  k.tri(l, r, t, paint)
  quad(k, l, t, [x, y + rise, -0.02], [x - w / 2, y, -0.02], paint)
  quad(k, r, [x + w / 2, y, -0.02], [x, y + rise, -0.02], t, paint)
  quad(k, [x - w / 2, y, -0.02], [x + w / 2, y, -0.02], r, l, paint)
}

/** Broad pilaster of 90–96, with a sunk lozenge and a gabled console. */
export function gabledPier(k: Kit, x: number, w: number, paint: string, edge: string) {
  k.box(x, 1.42, 0.06, w, 2.86, 0.16, paint)
  k.box(x, 0.27, 0.075, w + 0.05, 0.6, 0.2, paint)
  k.box(x, 0.6, 0.075, w + 0.03, 0.05, 0.18, paint)
  for (const s of sides) {
    const v = 1.62 + s * 0.05
    for (const d of sides) {
      strip(k, x + d * w * 0.27, v, x, v + s * 0.2, 0.146, 0.034, edge)
      strip(k, x + d * w * 0.15, v, x, v + s * 0.1, 0.146, 0.026, edge)
    }
  }
  k.box(x, 2.8, 0.09, w + 0.05, 0.07, 0.24, paint)
  // Scrolled bracket under the gabled block.
  for (const d of sides) {
    k.box(x + d * w * 0.25, 2.97, 0.13, w * 0.28, 0.3, 0.2, paint)
    k.cyl(x + d * w * 0.25, 2.92, 0.235, 0.062, 0.062, w * 0.28, paint, 10, 0, 0, Math.PI / 2)
    k.cyl(x + d * w * 0.25, 3.05, 0.28, 0.078, 0.078, w * 0.28, paint, 10, 0, 0, Math.PI / 2)
  }
  k.box(x, 3.27, 0.15, w + 0.06, 0.34, 0.36, paint)
  k.box(x, 3.455, 0.165, w + 0.14, 0.05, 0.41, paint)
  pediment(k, x, 3.48, w + 0.16, 0.3, 0.37, paint)
  for (const s of sides) strip(k, x + s * (w / 2 + 0.05), 3.505, x, 3.755, 0.376, 0.035, edge)
}

/** Glazed or solid leaf with its frame, fanlight and threshold. */
export function doorway(
  k: Kit,
  x: number,
  w: number,
  head: number,
  paint: string,
  options: {
    leaf?: string
    transom?: number
    kick?: number
    solid?: boolean
    double?: boolean
    hand?: 1 | -1
    glass?: string
    z?: number
  } = {}
) {
  const { leaf = paint, transom = 2.14, kick = 0.42, solid, double, hand = 1, glass = pane, z = 0 } = options
  k.at(x, 0, z, 0, () => {
    for (const s of sides) k.box(s * (w / 2 - 0.035), head / 2, 0, 0.07, head, 0.1, paint)
    k.box(0, head - 0.035, 0, w - 0.14, 0.07, 0.1, paint)
    if (head - transom > 0.2) {
      k.box(0, transom, 0, w - 0.14, 0.07, 0.1, paint)
      panel(k, 0, (transom + head) / 2, -0.015, w - 0.14, head - transom - 0.08, glass)
    }
    k.box(0, 0.02, 0.02, w, 0.05, 0.22, 'stone:#a29b90')
    const top = Math.min(transom, head) - 0.04,
      n = double ? 2 : 1,
      span = (w - 0.14) / n
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * span,
        d = double ? (i ? -1 : 1) : hand
      if (solid) {
        k.box(u, top / 2 + 0.02, -0.02, span - 0.01, top - 0.05, 0.05, leaf)
        for (const s of sides)
          for (const [y, h] of [
            [0.5, 0.62],
            [1.22, 0.62],
            [1.78, 0.32],
          ]) {
            k.box(u + s * span * 0.225, y, 0.006, span * 0.34, h, 0.012, '#1f1a18')
            k.box(u + s * span * 0.225, y, 0.012, span * 0.34 - 0.05, h - 0.05, 0.018, leaf)
          }
      } else {
        for (const s of sides) k.box(u + s * (span / 2 - 0.05), top / 2, -0.01, 0.095, top, 0.05, leaf)
        k.box(u, top - 0.06, -0.01, span - 0.19, 0.12, 0.05, leaf)
        k.box(u, kick / 2 + 0.02, -0.01, span - 0.19, kick, 0.05, leaf)
        panel(k, u, (top + kick) / 2 - 0.03, -0.015, span - 0.19, top - kick - 0.1, glass)
      }
      k.box(u + d * (span / 2 - 0.06), 1.05, 0.05, 0.028, solid ? 0.13 : 0.34, 0.045, 'metal:#c9c4b6')
      if (!double) k.box(u, solid ? 0.99 : kick - 0.08, 0.021, 0.27, 0.06, 0.02, 'metal:#b49a5c')
    }
  })
}

/** Tall white Victorian console, with stacked rolls beneath a pointed cap. */
export function pointedConsole(k: Kit, x: number, w: number, paint: string, shade: string) {
  k.box(x, 1.4, 0.05, w, 2.8, 0.14, paint)
  k.box(x, 0.22, 0.065, w + 0.05, 0.46, 0.18, paint)
  for (const y of [0.98, 1.6, 2.2]) k.box(x, y, 0.066, w + 0.03, 0.05, 0.16, paint)
  for (const s of sides) panel(k, x + s * w * 0.18, 1.3, 0.122, 0.018, 2.4, shade)
  for (const d of sides)
    for (let i = 0; i < 4; i++) {
      const r = 0.045 + i * 0.012
      k.cyl(x + d * w * 0.3, 2.76 + i * 0.11, 0.1 + i * 0.035, r, r, w * 0.26, paint, 9, 0, 0, Math.PI / 2)
    }
  k.box(x, 3.32, 0.12, w + 0.02, 0.32, 0.34, paint)
  pediment(k, x, 3.48, w + 0.1, 0.24, 0.31, paint)
  k.tri([x - w * 0.2, 3.24, 0.294], [x + w * 0.2, 3.24, 0.294], [x, 3.5, 0.294], shade)
}

/** Shelves of boxed and bottled goods against the back or side of a room. */
export function goods(k: Kit, x: number, z: number, w: number, rows: number, tints: string[], seed = 1) {
  k.box(x, 0.2 + rows * 0.19, z - 0.13, w, rows * 0.38 + 0.4, 0.03, '#4a3f36')
  for (let j = 0; j < rows; j++) {
    const y = 0.35 + j * 0.38
    k.box(x, y, z, w, 0.03, 0.26, '#8d7558')
    const n = Math.floor(w / 0.17)
    for (let i = 0; i < n; i++) {
      const m = (i * 7 + j * 3 + seed) % 11
      if (m === 4) continue
      const h = 0.14 + (m % 4) * 0.045
      k.box(x + ((i + 0.5) / n - 0.5) * w, y + 0.015 + h / 2, z + 0.02, 0.125, h, 0.15, tints[m % tints.length])
    }
  }
}

/** Café table with a pedestal and two chairs. */
export function table(k: Kit, x: number, z: number, top = '#a9713f', seat = '#4d3a2f') {
  k.box(x, 0.75, z, 0.66, 0.04, 0.58, top)
  k.cyl(x, 0.39, z, 0.03, 0.03, 0.7, '#2b2b2c', 7)
  k.cyl(x, 0.045, z, 0.22, 0.24, 0.035, '#2b2b2c', 10)
  for (const s of sides) {
    const u = x + s * 0.56
    k.box(u, 0.45, z, 0.38, 0.04, 0.38, seat)
    k.box(u + s * 0.18, 0.7, z, 0.03, 0.5, 0.36, seat)
    for (const p of sides)
      for (const q of sides) k.box(u + p * 0.16, 0.23, z + q * 0.16, 0.028, 0.42, 0.028, seat)
  }
}

export function pendant(k: Kit, x: number, z: number, top: number, drop: number, shade = '#2f2d2b') {
  k.box(x, top - drop / 2, z, 0.012, drop, 0.012, shade)
  k.cyl(x, top - drop, z, 0.035, 0.12, 0.13, shade, 10)
  k.ball(x, top - drop - 0.075, z, 0.045, 0.045, 0.045, 'light:#ffdca0')
}

/** Side view of a bicycle in strips, for the outline on the glass and the stock behind. */
export function bicycle(k: Kit, x: number, y: number, z: number, r: number, tint: string, thick = 1) {
  const hub = r * 1.58
  const line = (a: number, b: number, c: number, d: number, w: number) =>
    strip(k, x + a * r, y + b * r, x + c * r, y + d * r, z, w * r * thick, tint)
  for (const s of sides) {
    const n = 22,
      c = (s * hub) / r
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1.04) * 2 * Math.PI) / n
      line(c + Math.cos(a), Math.sin(a), c + Math.cos(b), Math.sin(b), 0.085)
      // Mudguards over the upper quarter of each wheel.
      if (i > 5 && i < 11)
        line(c + 1.14 * Math.cos(a), 1.14 * Math.sin(a), c + 1.14 * Math.cos(b), 1.14 * Math.sin(b), 0.09)
    }
  }
  const f = hub / r
  // Frame, fork, stays and the closed chain case.
  line(-0.2, -0.08, -0.75, 1.42, 0.1)
  line(-0.68, 1.22, 0.92, 1.2, 0.085)
  line(-0.18, -0.05, 1.0, 1.02, 0.1)
  line(0.84, 1.72, 1.04, 0.88, 0.1)
  line(1.04, 0.88, f, 0, 0.08)
  line(-f, 0, -0.7, 1.24, 0.06)
  line(-f, 0, -0.18, -0.06, 0.34)
  line(-1.04, 1.48, -0.42, 1.52, 0.17)
  line(0.52, 1.84, 0.9, 1.78, 0.09)
  line(0.9, 1.72, 1.16, 1.56, 0.07)
}

// ---- Ground ------------------------------------------------------------------

const kerbs = new Map<string, { road: Feature; edge: number }>(
  (
    [
      ['w1530338643', 1.88],
      ['w143954797', 1.48],
      ['w143954795', 1.48],
    ] as const
  ).map(([id, foot]) => [id, { road: region.roads.find((f) => f.id === id)!, edge: 2.95 + foot }])
)

/** Extend the public paving across the strip between its mapped edge and the wall. */
export function apron(k: Kit, site: Feature, a: Vec2, b: Vec2, way: string, ends: [number, number] = [0, 0]) {
  const { road, edge } = kerbs.get(way)!
  // Footing below the joinery, where the ground falls a little from the floor.
  elevation(k, site, a, b, (w) => k.box(0, -0.1, -0.045, w, 0.2, 0.07, 'stone:#77736b'))
  if (k.scope === 'building') return
  elevation(k, site, a, b, (w) => {
    const dx = (b[0] - a[0]) / w,
      dz = (b[1] - a[1]) / w
    const reach = (u: number) => {
      const x = a[0] + dx * (u + w / 2),
        z = a[1] + dz * (u + w / 2)
      let d = Infinity
      for (let i = 1; i < road.points.length; i++)
        d = Math.min(d, nearest(x, z, road.points[i - 1], road.points[i]))
      return Math.min(3.2, Math.sqrt(d) - edge + 0.16)
    }
    terrain(k, () => {
      const l = -w / 2 - ends[0],
        r = w / 2 + ends[1],
        n = Math.ceil((r - l) / 1.3)
      for (let i = 0; i < n; i++) {
        const u = l + ((r - l) * i) / n,
          v = l + ((r - l) * (i + 1)) / n
        const p = reach(u),
          q = reach(v)
        if (Math.min(p, q) < 0.02) continue
        const y = -0.041
        quad(k, [u, y, p], [v, y, q], [v, y, -0.02], [u, y, -0.02], 'pavement:#cbc5b9')
      }
    })
  })
}
