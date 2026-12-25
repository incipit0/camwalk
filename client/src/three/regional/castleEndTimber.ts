import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { length, nearest, roadWidth, yawOf } from '../streetPlan'
import { localFootway } from './roadSection'
import { walkHeight } from '../walkHeight'

// Shared carpentry for the old houses on Northampton Street and the north
// end of Magdalene Street. Each house is drawn in the frame of its own front:
// x runs left to right from the first corner, y rises from a chosen street
// datum and z points at the street. All sizes are in metres.
export type V3 = [number, number, number]
export type P2 = [number, number]
export const both = [-1, 1]

export const ivory = '#ece8dc',
  black = 'metal:#262624',
  plinthBlack = 'matte:#2b2a28',
  lead = 'metal:#7f8487',
  stock = 'stock:#f3e6c8',
  paneGlass = 'glass:#4d5a60'

export type Front = {
  k: Kit
  site: Feature
  w: number
  datum: number
  /** Foot of the masonry below the datum. */
  base: number
  /** Height of the pavement beside the wall, relative to the datum. */
  grade: (x: number, out?: number) => number
  /** Convert a survey point to this frame. */
  local: (p: Vec2) => P2
}

export function front(k: Kit, site: Feature, edge: number, datum: number, paint: (f: Front) => void) {
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length]
  const yaw = yawOf(a, b),
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    level = foundationLevel(site) + datum
  const street = k.scope === 'district'
  k.at(a[0], datum, a[1], yaw, () =>
    paint({
      k,
      site,
      w: length(a, b),
      datum,
      base: street ? wallProfile(a, b, level, -0.12).base : -0.12,
      grade: (x, out = 0.22) =>
        street ? walkHeight(a[0] + x * c + out * s, a[1] - x * s + out * c) - level : 0,
      local: ([x, z]) => {
        const u = x - a[0],
          v = z - a[1]
        return [u * c - v * s, u * s + v * c]
      },
    })
  )
}

// Continue along any other wall of the same house. The ring runs from left to
// right as seen from outside, so +Z is again outdoors.
export function along(k: Kit, a: P2, b: P2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

export type Hole = { x: number; y: number; w: number; h: number }
const ring = (points: P2[]) => points.map(([x, y]) => new Vector2(x, y))

// One upright sheet of masonry or plaster with real openings. Holes are
// centred on x and measured up from their sill.
export function sheet(k: Kit, outline: P2[], z: number, tint: string, holes: Hole[] = []) {
  const contour = ring(outline)
  if (ShapeUtils.isClockWise(contour)) contour.reverse()
  const cuts = holes.map(({ x, y, w, h }) =>
    ring([
      [x - w / 2, y],
      [x - w / 2, y + h],
      [x + w / 2, y + h],
      [x + w / 2, y],
    ])
  )
  const all = [...contour, ...cuts.flat()]
  for (const face of ShapeUtils.triangulateShape(contour, cuts)) {
    const corners = face.map((i): V3 => [all[i].x, all[i].y, z])
    if (tint.startsWith('#')) limewash(k, corners, tint)
    else k.tri(corners[0], corners[1], corners[2], tint)
  }
}
// Brushed coats over old plaster are never one flat colour. Shade the corners
// of 1 m patches by a few per cent, with a little damp near the foot.
function limewash(k: Kit, corners: V3[], tint: string) {
  const xs = corners.map((p) => p[0]),
    ys = corners.map((p) => p[1])
  const light = ([x, y]: V3) =>
    0.955 +
    0.045 * Math.sin(1.7 * x + 0.8 * y) * Math.sin(1.9 * y - 0.6 * x + 1) -
    0.07 * Math.exp(-2.4 * Math.max(0, y))
  for (let i = Math.floor(Math.min(...xs)); i < Math.max(...xs); i++)
    for (let j = Math.floor(Math.min(...ys)); j < Math.max(...ys); j++) {
      let p = clip(corners, (v) => v[0] - i)
      p = clip(p, (v) => i + 1 - v[0])
      p = clip(p, (v) => v[1] - j)
      p = clip(p, (v) => j + 1 - v[1])
      for (let m = 2; m < p.length; m++)
        k.tri(p[0], p[m - 1], p[m], tint, undefined, [light(p[0]), light(p[m - 1]), light(p[m])])
    }
}
export function plain(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  tint: string,
  holes?: Hole[]
) {
  sheet(
    k,
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    z,
    tint,
    holes
  )
}
// The four returns of an opening, facing inwards.
export function reveal(k: Kit, { x, y, w, h }: Hole, z: number, depth: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    t = y + h,
    b = z - depth
  const quad = (p: V3, q: V3, s: V3, u: V3) => {
    k.tri(p, q, s, tint)
    k.tri(p, s, u, tint)
  }
  quad([l, y, b], [l, y, z], [l, t, z], [l, t, b])
  quad([r, y, z], [r, y, b], [r, t, b], [r, t, z])
  quad([l, y, z], [l, y, b], [r, y, b], [r, y, z])
  quad([l, t, b], [l, t, z], [r, t, z], [r, t, b])
}

// Underside of a jetty.
export function soffit(k: Kit, points: P2[], y: number, tint: string) {
  const contour = ring(points)
  for (const face of ShapeUtils.triangulateShape(contour, [])) {
    const [a, b, c] = face.map((i): V3 => [contour[i].x, y, contour[i].y])
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
    if (up) k.tri(a, c, b, tint)
    else k.tri(a, b, c, tint)
  }
}

export type Plane = [p: number, q: number, r: number] // y = p + q x + r z
export const height = ([p, q, r]: Plane, x: number, z: number) => p + q * x + r * z
/** Intersection of two roof planes with a vertical plane u x + v z = w. */
export function meet(a: Plane, b: Plane, [u, v, w]: V3): V3 {
  const m = a[1] - b[1],
    n = a[2] - b[2],
    c = b[0] - a[0],
    det = m * v - n * u
  const x = (c * v - n * w) / det,
    z = (m * w - c * u) / det
  return [x, height(a, x, z), z]
}

function clip(points: V3[], side: (p: V3) => number) {
  const out: V3[] = []
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length],
      f = side(a),
      g = side(b)
    if (f >= 0) out.push(a)
    if (f * g < 0) {
      const t = f / (f - g)
      out.push([0, 1, 2].map((j) => a[j] + t * (b[j] - a[j])) as V3)
    }
  })
  return out
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a)
  return [a[0] / l, a[1] / l, a[2] / l]
}

// A plain-tile slope with its courses level and in scale. The shared scan has
// 103 mm courses with one ridge row, so start again after 26 courses to keep
// that row out of the slope. A dip carries the sag of an old roof. Tiles are
// 5 cm thick at the listed open edges.
const run = 26 * 0.1036
export function tiled(
  k: Kit,
  points: V3[],
  tint: string,
  { open = [], dip }: { open?: number[]; dip?: (x: number, z: number) => number } = {}
) {
  let n: V3 = [0, 0, 0]
  points.forEach((a, i) => {
    const c = cross(a, points[(i + 1) % points.length])
    n = [n[0] + c[0], n[1] + c[1], n[2] + c[2]]
  })
  const flip = n[1] < 0
  n = unit(flip ? [-n[0], -n[1], -n[2]] : n)
  const up = unit([-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]])
  const side = cross(up, n)
  const top = Math.max(...points.map((p) => dot(p, up)))
  const drop = (p: V3): V3 => (dip ? [p[0], p[1] - dip(p[0], p[2]), p[2]] : p)
  const plan = points.map((p) => new Vector2(dot(p, side), dot(p, up)))
  for (const face of ShapeUtils.triangulateShape(plan, [])) {
    const corners = face.map((i) => points[i])
    const [a, b, c] = corners.map((p) => plan[points.indexOf(p)])
    if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) corners.reverse()
    const low = Math.min(...corners.map((p) => dot(p, up)))
    const us = corners.map((p) => dot(p, side))
    const step = dip ? 1.9 : 1e6
    for (let j = 0; top - j * run > low + 1e-6; j++) {
      const band = clip(
        clip(corners, (p) => top - j * run - dot(p, up)),
        (p) => dot(p, up) - (top - (j + 1) * run)
      )
      if (band.length < 3) continue
      for (let i = Math.floor(Math.min(...us) / step); i * step < Math.max(...us); i++) {
        const piece = dip
          ? clip(
              clip(band, (p) => dot(p, side) - i * step),
              (p) => (i + 1) * step - dot(p, side)
            )
          : band
        const uv = (p: V3): P2 => [dot(p, side), 2.797 - (top - j * run - dot(p, up))]
        for (let m = 2; m < piece.length; m++) {
          const [p, q, r] = [piece[0], piece[m - 1], piece[m]]
          k.tri(drop(p), drop(q), drop(r), tint, [uv(p), uv(q), uv(r)])
        }
        if (!dip) break
      }
    }
  }
  for (const i of open) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      count = dip ? Math.max(1, Math.ceil(length([a[0], a[2]], [b[0], b[2]]) / 1.9)) : 1
    for (let j = 0; j < count; j++) {
      const at = (t: number, y: number): V3 => {
        const p = drop([0, 1, 2].map((m) => a[m] + (b[m] - a[m]) * t) as V3)
        return [p[0], p[1] - y, p[2]]
      }
      const p = at(j / count, 0.055),
        q = at((j + 1) / count, 0.055),
        r = at((j + 1) / count, 0),
        s = at(j / count, 0)
      const quad = flip ? [q, p, s, r] : [p, q, r, s]
      const edge = 'matte:#5d4c42'
      k.tri(quad[0], quad[1], quad[2], edge)
      k.tri(quad[0], quad[2], quad[3], edge)
    }
  }
}

// Front to rear profile of a roof as [z, y] pairs, with z falling from the
// eaves over the street. The first and last points are the open tile edges.
export type Section = P2[]
export function roofAt(section: Section, z: number) {
  for (let i = 1; i < section.length; i++) {
    const [a, y] = section[i - 1],
      [b, v] = section[i]
    if (z <= a && z >= b) return y + ((v - y) * (a - z)) / (a - b)
  }
  return z > section[0][0] ? section[0][1] : section[section.length - 1][1]
}
/** Where the street slope first reaches a height. */
export function depthAt(section: Section, y: number) {
  for (let i = 1; i < section.length; i++) {
    const [a, u] = section[i - 1],
      [b, v] = section[i]
    if (y <= v) return a + ((b - a) * (y - u)) / (v - u)
  }
  return section[1][0]
}

export type RoofOptions = {
  x0: number
  x1: number
  /** Metres that each end moves in x for each metre of z, at a bend. */
  skew0?: number
  skew1?: number
  tint: string
  sag?: number
  /** Finish and foot of the closed end walls. Omit where a neighbour is higher. */
  left?: { tint: string; base: number }
  right?: { tint: string; base: number }
  ridge?: string | false
  /** Width of a pale flashing along the mansard break. */
  flash?: string
}
export function pitched(k: Kit, section: Section, o: RoofOptions) {
  const { x0, x1, skew0 = 0, skew1 = 0, tint, sag = 0 } = o
  const l = (z: number) => x0 + skew0 * z,
    r = (z: number) => x1 + skew1 * z
  const crest = section.reduce((a, b) => (b[1] > a[1] ? b : a))
  const eave = section[0][1]
  // An old roof settles most at the middle of the ridge and hardly at all at
  // the eaves. The second term is the slight wave of the battens.
  const dip = sag
    ? (x: number, z: number) => {
        const t = Math.min(1, Math.max(0, (x - l(z)) / (r(z) - l(z))))
        const rise = Math.max(0, (roofAt(section, z) - eave) / (crest[1] - eave))
        return sag * rise * (Math.sin(Math.PI * t) + 0.22 * Math.sin(2.1 * x) * Math.sin(Math.PI * t))
      }
    : undefined
  for (let i = 1; i < section.length; i++) {
    const [a, y] = section[i - 1],
      [b, v] = section[i]
    const open: number[] = []
    if (i === 1) open.push(0)
    if (i === section.length - 1) open.push(2)
    if (o.right) open.push(1)
    if (o.left) open.push(3)
    tiled(
      k,
      [
        [l(a) - (o.left ? 0.05 : 0), y, a],
        [r(a) + (o.right ? 0.05 : 0), y, a],
        [r(b) + (o.right ? 0.05 : 0), v, b],
        [l(b) - (o.left ? 0.05 : 0), v, b],
      ],
      tint,
      { open, dip }
    )
  }
  if (o.ridge !== false) {
    const count = sag ? Math.max(2, Math.round((x1 - x0) / 1.9)) : 1,
      z = crest[0]
    for (let i = 0; i < count; i++) {
      const at = (t: number): V3 => {
        const x = l(z) + (r(z) - l(z)) * t
        return [x, crest[1] - (dip?.(x, z) ?? 0) + 0.005, z]
      }
      k.rod(...at(i / count), ...at((i + 1) / count), 0.095, o.ridge ?? 'slate:#7d6253', 8)
    }
  }
  if (o.flash) {
    const [z, y] = section[1]
    const u = l(z),
      v = r(z)
    k.box((u + v) / 2, y - 0.01, z + 0.035, v - u, 0.1, 0.05, o.flash)
  }
  // Fill the gables between the wall line and the underside of the tiles.
  const profile = section.map(([z, y]): P2 => [z, y - 0.03])
  for (const [side, end] of [
    [-1, o.left],
    [1, o.right],
  ] as const) {
    if (!end) continue
    const at = side < 0 ? l : r
    const inner = profile.filter(([z]) => z <= 0 && z >= section[section.length - 1][0] + 0.12)
    const f = profile[0],
      b = profile[profile.length - 1]
    const line: P2[] = [
      [0, roofAt(profile, 0)],
      ...inner.filter(([z]) => z < -0.01 && z !== f[0]),
      [b[0] + 0.14, roofAt(profile, b[0] + 0.14)],
    ]
    const rear = line[line.length - 1][0]
    const slant = Math.hypot(1, side < 0 ? skew0 : skew1)
    const from: P2 = [at(side < 0 ? rear : 0), side < 0 ? rear : 0],
      to: P2 = [at(side < 0 ? 0 : rear), side < 0 ? 0 : rear]
    along(k, from, to, () => {
      const u = (z: number) => slant * (side < 0 ? z - rear : -z)
      const top = line.map(([z, y]): P2 => [u(z), y])
      if (side < 0) top.reverse()
      sheet(
        k,
        [[top[0][0], end.base], [top[top.length - 1][0], end.base], ...top.slice().reverse()],
        0,
        end.tint
      )
    })
  }
}

// Half-round iron gutter on the eaves line with a swan-neck and downpipe.
export function gutter(k: Kit, x0: number, x1: number, y: number, z: number) {
  k.rod(x0, y, z, x1, y, z, 0.058, black, 8)
}
export function downpipe(k: Kit, x: number, top: number, foot: number, z: number, from = z) {
  if (from > z + 0.05) k.rod(x, top, from, x, top - 0.24, z + 0.07, 0.036, black, 7)
  k.rod(x, top - (from > z + 0.05 ? 0.23 : 0), z + 0.07, x, foot, z + 0.07, 0.038, black, 7)
  for (const t of [0.25, 0.72]) k.box(x, foot + (top - foot) * t, z + 0.06, 0.11, 0.05, 0.1, black)
}

export type Window = {
  cols: number
  rows: number
  /** Side-by-side casements or sashes in a single frame. */
  lights?: number
  frame?: string
  bar?: string
  /** Painted stile around each light. */
  stile?: string
  sash?: boolean
  /** Depth of the frame behind the wall face, with an opening already cut. */
  set?: number
  sill?: string | false
  /** Drawn curtain, as a fraction of the height or 'net'. */
  drape?: number | 'net' | 'sides'
  z?: number
  f?: number
}
// x is the centre and y the sill. Everything sits on the wall plane z, with
// the outer frame a little proud of the plaster.
export function paned(k: Kit, x: number, y: number, w: number, h: number, o: Window) {
  const { cols, rows, lights = 1, frame = ivory, bar = ivory, sash, set = 0, drape } = o
  const stile = o.stile ?? bar,
    z = (o.z ?? 0) - set,
    f = o.f ?? 0.07,
    cy = y + h / 2
  for (const s of both) {
    k.box(x + (s * (w - f)) / 2, cy, z + 0.018, f, h, 0.075, frame)
    k.box(x, cy + (s * (h - f)) / 2, z + 0.018, w - 2 * f, f, 0.075, frame)
  }
  if (o.sill !== false) k.box(x, y - 0.03, z + 0.05 + set / 2, w + 0.12, 0.06, 0.15 + set, o.sill ?? frame)
  const iw = w - 2 * f,
    ih = h - 2 * f
  k.box(x, cy, z + 0.004, iw, ih, 0.014, paneGlass)
  if (drape === 'net') k.box(x, cy, z + 0.0125, iw - 0.03, ih - 0.03, 0.004, '#b9bab3')
  else if (drape === 'sides')
    for (const s of both) k.box(x + s * iw * 0.38, cy, z + 0.0125, iw * 0.2, ih - 0.03, 0.004, '#c9c2b2')
  else if (drape) k.box(x, y + h - f - (ih * drape) / 2, z + 0.0125, iw - 0.03, ih * drape, 0.004, '#cfc9ba')
  const pitch = iw / lights
  for (let i = 0; i < lights; i++) {
    const cx = x + pitch * (i + 0.5 - lights / 2),
      m = lights > 1 ? 0.03 : 0,
      lw = pitch - m
    if (i) k.box(cx - pitch / 2, cy, z + 0.022, 0.05, ih, 0.062, frame)
    const t = 0.036
    for (const s of both) {
      k.box(cx + (s * (lw - t)) / 2, cy, z + 0.022, t, ih, 0.034, stile)
      k.box(cx, cy + (s * (ih - t)) / 2, z + 0.022, lw - 2 * t, t, 0.034, stile)
    }
    for (let j = 1; j < cols; j++)
      k.box(cx + (lw - 2 * t) * (j / cols - 0.5), cy, z + 0.02, 0.023, ih - 2 * t, 0.024, bar)
    for (let j = 1; j < rows; j++) {
      const rail = sash && j * 2 === rows
      k.box(
        cx,
        cy + (ih - 2 * t) * (j / rows - 0.5),
        z + (rail ? 0.026 : 0.02),
        lw - 2 * t,
        rail ? 0.046 : 0.023,
        rail ? 0.044 : 0.024,
        bar
      )
    }
  }
}

export type Door = {
  z?: number
  kind?: 'plank' | 'panel' | 'half' | 'glazed'
  frame?: string
  set?: number
  knob?: number
  step?: string
}
// The threshold meets the pavement under this door, and the leaf hangs from a
// fixed head so neighbouring doors keep a level lintel.
export function door(k: Kit, x: number, foot: number, w: number, head: number, tint: string, o: Door = {}) {
  const { kind = 'panel', set = 0, knob = 1 } = o
  const z = (o.z ?? 0) - set,
    h = head - foot,
    cy = foot + h / 2,
    f = 0.075,
    frame = o.frame ?? tint
  for (const s of both) k.box(x + (s * (w + f)) / 2, cy, z + 0.03, f, h, 0.1, frame)
  k.box(x, head + f / 2, z + 0.03, w + 2 * f, f, 0.1, frame)
  k.box(x, cy, z + 0.008, w, h, 0.03, tint)
  k.box(x, foot + 0.035, z + 0.06, w + 0.06, 0.07, 0.17, o.step ?? 'stone:#a49d90')
  if (kind === 'plank') {
    const n = Math.max(4, Math.round(w / 0.15))
    for (let i = 1; i < n; i++)
      k.box(x + w * (i / n - 0.5), cy + 0.03, z + 0.0245, 0.012, h - 0.09, 0.006, '#1f2a30')
  } else if (kind === 'glazed') {
    k.box(x, foot + h * 0.58, z + 0.026, w * 0.7, h * 0.66, 0.01, paneGlass)
    k.box(x, foot + h * 0.13, z + 0.028, w * 0.66, h * 0.13, 0.016, tint)
  } else {
    const rows: [number, number][] =
      kind === 'half'
        ? [[0.17, 0.2]]
        : [
            [0.17, 0.19],
            [0.5, 0.3],
            [0.85, 0.16],
          ]
    for (const [c, t] of rows)
      for (const s of both) {
        k.box(x + s * w * 0.22, foot + h * c, z + 0.026, w * 0.34, h * t, 0.012, '#1d2428')
        k.box(x + s * w * 0.22, foot + h * c, z + 0.03, w * 0.29, h * t - 0.05, 0.014, tint)
      }
    if (kind === 'half') {
      k.box(x, foot + h * 0.67, z + 0.026, w * 0.74, h * 0.5, 0.01, paneGlass)
      for (const s of both) k.box(x + s * w * 0.12, foot + h * 0.67, z + 0.033, 0.024, h * 0.5, 0.018, tint)
      for (const s of [-1, 0, 1])
        k.box(x, foot + h * (0.67 + s * 0.125), z + 0.033, w * 0.74, 0.024, 0.018, tint)
    }
    k.box(x, foot + 0.93, z + 0.031, 0.26, 0.055, 0.014, '#2a2c2c')
  }
  k.ball(x + knob * (w / 2 - 0.09), foot + 1.02, z + 0.055, 0.028, 0.028, 0.028, 'metal:#a98b58')
}
export function hood(k: Kit, x: number, y: number, w: number, out: number, tint: string, z = 0) {
  k.box(x, y + 0.05, z + out / 2, w, 0.075, out + 0.02, tint)
  k.box(x, y - 0.03, z + out / 2 - 0.05, w - 0.12, 0.085, out - 0.08, tint)
  for (const s of both) {
    k.box(x + s * (w / 2 - 0.12), y - 0.13, z + out * 0.36, 0.055, 0.17, out * 0.62, tint)
    k.box(x + s * (w / 2 - 0.12), y - 0.28, z + out * 0.14, 0.05, 0.17, out * 0.26, tint)
  }
}

export type Dormer = {
  x: number
  w: number
  sill: number
  head: number
  cheek: string
  tint: string
  paint: (z: number) => void
}
// A gabled dormer stands where the slope reaches its sill. Its cheeks are
// buried in the slope and its small roof runs back to meet the tiles.
export function gabled(k: Kit, section: Section, o: Dormer & { rise: number; span?: P2 }) {
  const { x, w, sill, head, rise, cheek, tint } = o
  const z = depthAt(section, sill),
    back = depthAt(section, head),
    [a, b] = o.span ?? [x - w / 2, x + w / 2],
    mid = (a + b) / 2,
    peak = depthAt(section, head + rise)
  dormerBox(k, o, z, back)
  k.tri([a, head, z], [b, head, z], [mid, head + rise, z], cheek)
  const lip = 0.09,
    slope = rise / ((b - a) / 2)
  for (const s of both) {
    const edge = mid + s * ((b - a) / 2 + lip),
      y = head - lip * slope
    tiled(
      k,
      [
        [edge, y + 0.05, z + 0.1],
        [mid, head + rise + 0.05, z + 0.1],
        [mid, head + rise + 0.05, peak - 0.1],
        [edge, y + 0.05, depthAt(section, y) - 0.12],
      ],
      tint,
      { open: [0, 3] }
    )
  }
  k.rod(mid, head + rise + 0.05, z + 0.11, mid, head + rise + 0.05, peak - 0.05, 0.055, tint, 6)
}
function dormerBox(k: Kit, { x, w, sill, head, cheek, paint }: Dormer, z: number, back: number) {
  plain(k, x - w / 2, x + w / 2, sill - 0.1, head, z, cheek)
  for (const s of both) {
    const u = x + (s * w) / 2
    const [p, q, r]: V3[] = [
      [u, sill - 0.12, z],
      [u, head, z],
      [u, head, back - 0.05],
    ]
    const uv: [number, number][] = [
      [0, 0],
      [0, head - sill],
      [z - back, head - sill],
    ]
    if (s > 0) k.tri(p, r, q, cheek, [uv[0], uv[2], uv[1]])
    else k.tri(p, q, r, cheek, uv)
  }
  k.box(x, sill - 0.03, z + 0.09, w + 0.08, 0.035, 0.24, lead, 0.5)
  paint(z)
}
// A dormer under a flat or gently sloping cover that dies into the roof.
export function flat(k: Kit, section: Section, o: Dormer & { cover: string; fall?: number }) {
  const { x, w, sill, head, cover, fall = 0.18 } = o
  const z = depthAt(section, sill),
    back = depthAt(section, head)
  dormerBox(k, o, z, back)
  const lip = 0.09,
    rear = depthAt(section, head + fall)
  const points: V3[] = [
    [x - w / 2 - lip, head + 0.03, z + 0.13],
    [x + w / 2 + lip, head + 0.03, z + 0.13],
    [x + w / 2 + lip, head + fall + 0.03, rear - 0.05],
    [x - w / 2 - lip, head + fall + 0.03, rear - 0.05],
  ]
  if (cover.startsWith('slate')) tiled(k, points, cover, { open: [0, 1, 3] })
  else {
    const run = Math.hypot(z + 0.18 - rear, fall)
    k.box(
      x,
      head + fall / 2 + 0.03,
      (z + 0.08 + rear) / 2,
      w + 2 * lip,
      0.05,
      run,
      cover,
      Math.atan2(fall, z + 0.18 - rear)
    )
  }
}

export type Stack = {
  x: number
  z: number
  w: number
  d: number
  foot: number
  top: number
  tint?: string
  pots: [across: number, deep: number]
  pot?: string
  tall?: number
}
export function chimney(k: Kit, o: Stack) {
  const { x, z, w, d, foot, top, tint = stock, pots, pot = '#9c5a43', tall = 0.42 } = o
  const shaft = top - 0.32
  k.box(x, (foot + shaft) / 2, z, w, shaft - foot, d, tint)
  // Two oversailing courses, a plain band and a weathered cap.
  k.box(x, shaft + 0.04, z, w + 0.07, 0.08, d + 0.07, tint)
  k.box(x, shaft + 0.17, z, w + 0.13, 0.18, d + 0.13, tint)
  k.box(x, shaft + 0.29, z, w + 0.05, 0.06, d + 0.05, 'stone:#8f8672')
  for (let i = 0; i < pots[0]; i++)
    for (let j = 0; j < pots[1]; j++) {
      const u = x + ((i + 0.5) / pots[0] - 0.5) * (w - 0.08),
        v = z + ((j + 0.5) / pots[1] - 0.5) * (d - 0.08),
        h = tall * (1 + 0.12 * ((i + 2 * j) % 3))
      k.cyl(u, top + h / 2, v, 0.095, 0.115, h, pot, 10)
      k.cyl(u, top + h, v, 0.12, 0.12, 0.05, pot, 10)
      k.cyl(u, top + h + 0.027, v, 0.08, 0.08, 0.012, '#201c1a', 10)
    }
}
// Stepped lead where a stack leaves the slope, on the street side.
export function apron(k: Kit, section: Section, x: number, z: number, w: number, d: number) {
  const face = z + d / 2,
    y = roofAt(section, face)
  k.box(x, y + 0.06, face + 0.02, w + 0.16, 0.16, 0.03, lead)
}

// A lit shop case behind small panes. The wall already has the opening, so
// keep all stock behind its face. The contents are plain props, no trader.
export type Goods = 'pictures' | 'pots' | 'tables'
export function shopCase(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  goods: Goods,
  seed: number
) {
  const d = 0.62,
    back = z - d,
    warm = '#cbbfa8'
  k.box(x, y + h / 2, back - 0.02, w, h, 0.04, warm)
  for (const s of both) k.box(x + s * (w / 2 + 0.02), y + h / 2, z - d / 2 - 0.02, 0.04, h, d, '#b3a78f')
  k.box(x, y + 0.02, z - d / 2 - 0.02, w, 0.04, d, '#8c7253')
  k.box(x, y + h + 0.02, z - d / 2 - 0.02, w, 0.04, d, '#a99f8c')
  k.box(x, y + h - 0.04, z - 0.2, w * 0.7, 0.03, 0.05, 'light:#ffe6b4')
  const tone = ['#6f8790', '#b06d4b', '#d9cfb9', '#4c5a4d', '#c3a05c', '#7d5a63']
  if (goods === 'pictures') {
    const n = Math.max(2, Math.round(w / 0.62))
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + 0.5) / n - 0.5),
        t = h * (0.36 + 0.09 * ((i + seed) % 3)),
        v = y + h * 0.28 + t / 2,
        p = (w / n) * 0.72
      k.box(u, v, back + 0.05, p, t, 0.03, i % 2 ? '#5a4030' : '#dcd4c2')
      k.box(u, v, back + 0.07, p * 0.84, t * 0.86, 0.01, '#f0ead9')
      k.box(u, v + t * 0.09, back + 0.078, p * 0.62, t * 0.4, 0.008, tone[(i + seed) % 6])
      k.box(u, v - t * 0.17, back + 0.078, p * 0.62, t * 0.14, 0.008, tone[(i + seed + 2) % 6])
    }
  }
  if (goods === 'tables') {
    // Half curtain on a rail with two lamps, for a dining room or salon.
    k.box(x, y + h * 0.52, z - 0.24, w * 0.98, 0.02, 0.02, 'metal:#a98b58')
    k.box(x, y + h * 0.27, z - 0.25, w * 0.96, h * 0.48, 0.015, '#d8d1bf')
    const folds = Math.round(w / 0.11)
    for (let i = 0; i < folds; i++)
      k.box(
        x + w * 0.95 * ((i + 0.5) / folds - 0.5),
        y + h * 0.27,
        z - 0.236,
        0.045,
        h * 0.475,
        0.02,
        '#e6e0d0'
      )
    for (const s of w > 1.3 ? both : [0]) {
      k.cyl(x + s * w * 0.26, y + h - 0.32, z - 0.42, 0.05, 0.12, 0.13, '#3a3632', 10)
      k.box(x + s * w * 0.26, y + h - 0.13, z - 0.42, 0.012, 0.27, 0.012, '#2c2a28')
      k.ball(x + s * w * 0.26, y + h - 0.4, z - 0.42, 0.045, 0.045, 0.045, 'light:#ffe0a0')
    }
    return
  }
  k.box(x, y + 0.2, z - 0.3, w * 0.94, 0.03, 0.34, '#a98a62')
  const n = Math.max(2, Math.round(w / 0.33))
  for (let i = 0; i < n; i++) {
    if ((i + seed) % 4 === 3) continue
    const u = x + w * 0.9 * ((i + 0.5) / n - 0.5),
      t = 0.13 + 0.055 * ((i * 2 + seed) % 4),
      r = 0.05 + 0.014 * ((i + seed) % 3)
    k.cyl(u, y + 0.215 + t / 2, z - 0.3, r * 0.62, r, t, tone[(i * 2 + seed) % 6], 10)
    if (i % 2) k.cyl(u, y + 0.215 + t + 0.03, z - 0.3, r * 0.8, r * 0.5, 0.06, tone[(i * 2 + seed) % 6], 10)
  }
}
// Small-paned shop window over its case.
export function shopWindow(
  k: Kit,
  { x, y, w, h }: Hole,
  z: number,
  cols: number,
  rows: number,
  frame: string,
  bar: string,
  goods: Goods,
  seed: number
) {
  shopCase(k, x, y, w, h, z - 0.05, goods, seed)
  k.box(x, y + h / 2, z - 0.045, w, h, 0.008, 'plateGlass:#a1b7be')
  const f = 0.075
  for (const s of both) {
    k.box(x + (s * (w + f)) / 2, y + h / 2, z + 0.012, f, h + 2 * f, 0.09, frame)
    k.box(x, y + h / 2 + (s * (h + f)) / 2, z + 0.012, w, f, 0.09, frame)
    k.box(x + s * (w / 2 - 0.025), y + h / 2, z - 0.02, 0.05, h, 0.06, bar)
    k.box(x, y + h / 2 + s * (h / 2 - 0.025), z - 0.02, w - 0.1, 0.05, 0.06, bar)
  }
  k.box(x, y - f - 0.02, z + 0.05, w + 2 * f + 0.06, 0.05, 0.16, frame)
  for (let i = 1; i < cols; i++)
    k.box(x + w * (i / cols - 0.5), y + h / 2, z - 0.02, 0.028, h - 0.1, 0.045, bar)
  for (let i = 1; i < rows; i++) k.box(x, y + h * (i / rows), z - 0.02, w - 0.1, 0.028, 0.045, bar)
}

// Black tarred plinth, following the pavement in short level steps so it
// neither floats nor swallows a low sill.
export function plinth(
  k: Kit,
  f: Front,
  x0: number,
  x1: number,
  z: number,
  tall = 0.24,
  gaps: P2[] = [],
  tint = plinthBlack
) {
  const cuts = [x0, x1, ...gaps.flat()].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i]
    if (b - a < 0.02 || gaps.some(([l, r]) => (a + b) / 2 > l && (a + b) / 2 < r)) continue
    const p = f.grade(a) + tall,
      q = f.grade(b) + tall
    const y = f.base
    const [l, r, s, t]: V3[] = [
      [a, y, z + 0.022],
      [b, y, z + 0.022],
      [b, q, z + 0.022],
      [a, p, z + 0.022],
    ]
    k.tri(l, r, s, tint)
    k.tri(l, s, t, tint)
    k.tri(t, s, [b, q, z - 0.01], tint)
    k.tri(t, [b, q, z - 0.01], [a, p, z - 0.01], tint)
  }
}

// Pavement below a jetty. The mapped footway stops at the upper wall line, so
// carry its level back to the set-back ground floor in short pieces.
export function underJetty(k: Kit, f: Front, points: P2[], tint = 'flags:#bdb5a8') {
  if (k.scope === 'building') return
  const lay = (a: P2, b: P2, c: P2, d: P2) => {
    const [p, q, r, s] = [a, b, c, d].map(([x, z]): V3 => [x, f.grade(x, z) - 0.034, z])
    k.tri(p, q, r, tint)
    k.tri(p, r, s, tint)
  }
  // Two parallel lines, the street side first and both from left to right.
  const [a, b, c, d] = points,
    n = Math.ceil(length(a, b) / 1.5)
  const mix = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  for (let i = 0; i < n; i++)
    lay(mix(a, b, i / n), mix(a, b, (i + 1) / n), mix(d, c, (i + 1) / n), mix(d, c, i / n))
}

// The mapped footway stops short of some walls. Lay the same flags across the
// gap, a little below the footway so that its own surface wins where they lap.
export function setback(
  k: Kit,
  f: Front,
  ids: string[],
  x0: number,
  x1: number,
  tint = 'pavement:#cbc5b9',
  from = 0
) {
  if (k.scope === 'building') return
  const spans = region.roads
    .filter((r) => ids.includes(r.id))
    .flatMap((r) => {
      const path = r.tags.highway === 'footway'
      const edge = roadWidth(r) / 2 + (path ? 0 : /primary|tertiary/.test(r.tags.highway) ? 1.88 : localFootway)
      return r.points.slice(1).map((q, i) => ({ p: f.local(r.points[i]), q: f.local(q), edge }))
    })
  const reach = (x: number) => {
    for (let z = 0; z < 6; z += 0.1)
      if (spans.some(({ p, q, edge }) => nearest(x, z, p, q) < edge ** 2)) return z + 0.12
    return 0
  }
  const n = Math.ceil((x1 - x0) / 1.1),
    y = -0.045
  k.at(0, -f.datum, 0, 0, () =>
    terrain(k, () => {
      for (let i = 0; i < n; i++) {
        const a = x0 + ((x1 - x0) * i) / n,
          b = x0 + ((x1 - x0) * (i + 1)) / n,
          c = reach(a),
          d = reach(b)
        if (!c || !d) continue
        k.tri([a, y, from], [a, y, c], [b, y, d], tint, [
          [a, from],
          [a, c],
          [b, d],
        ])
        k.tri([a, y, from], [b, y, d], [b, y, from], tint, [
          [a, from],
          [b, d],
          [b, from],
        ])
      }
    })
  )
}

// A single-pitch outshut against a taller wall. Corners run high left, high
// right, low right, low left, seen from above with the high side at the front.
export function leanTo(
  k: Kit,
  corners: [P2, P2, P2, P2],
  high: number,
  low: number,
  foot: number,
  wall: string,
  tint: string
) {
  const [a, b, c, d] = corners
  const ends = [high, high, low, low]
  for (const i of [1, 2, 3]) {
    const p = corners[i],
      q = corners[(i + 1) % 4]
    along(k, p, q, (w) =>
      sheet(
        k,
        [
          [0, foot],
          [w, foot],
          [w, ends[(i + 1) % 4]],
          [0, ends[i]],
        ],
        0,
        wall
      )
    )
  }
  const t = 0.12 / length(a, d)
  const out = (p: P2, q: P2): V3 => [
    p[0] + (p[0] - q[0]) * t,
    low - (high - low) * t + 0.03,
    p[1] + (p[1] - q[1]) * t,
  ]
  tiled(k, [out(d, a), [a[0], high + 0.03, a[1]], [b[0], high + 0.03, b[1]], out(c, b)], tint, {
    open: [0, 2, 3],
  })
}

// A lower range at the back. Corners run front left, front right, back right,
// back left, and the ridge follows the first side unless across is set.
export type Range = {
  corners: [P2, P2, P2, P2]
  eave: number
  ridge: number
  foot: number
  wall: string
  tint: string
  across?: boolean
  /** Paint each wall in its own frame, in ring order from the front. */
  face?: (side: number, w: number) => void
  skip?: number[]
}
export function rearRange(k: Kit, o: Range) {
  const { eave, ridge, foot, wall, tint } = o
  const c = o.across ? [o.corners[1], o.corners[2], o.corners[3], o.corners[0]] : o.corners
  const [a, b, d, e] = c
  const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const L = mid(a, e),
    R = mid(b, d)
  c.forEach((p, i) => {
    const q = c[(i + 1) % 4],
      side = o.across ? (i + 1) % 4 : i
    if (o.skip?.includes(side)) return
    along(k, p, q, (w) => {
      const top: P2[] =
        i % 2
          ? [
              [w, eave],
              [w / 2, ridge],
              [0, eave],
            ]
          : [
              [w, eave],
              [0, eave],
            ]
      sheet(k, [[0, foot], [w, foot], ...top], 0, wall)
      o.face?.(side, w)
    })
  })
  // Extend each slope a little past the walls.
  const out = (p: P2, m: P2, t: number): P2 => [p[0] + (p[0] - m[0]) * t, p[1] + (p[1] - m[1]) * t]
  const span = length(a, L),
    t = 0.16 / span,
    dy = (ridge - eave) * t
  const end = 0.05 / length(L, R)
  const l = out(L, R, end),
    r = out(R, L, end)
  const shift = (p: P2, from: P2, to: P2): P2 => [p[0] + to[0] - from[0], p[1] + to[1] - from[1]]
  for (const [p, q, m, n] of [
    [a, b, R, L],
    [d, e, L, R],
  ] as const) {
    const far = m === R ? r : l,
      near = m === R ? l : r
    const pp = shift(out(p, n, t), n, near),
      qq = shift(out(q, m, t), m, far)
    tiled(
      k,
      [
        [pp[0], eave - dy + 0.03, pp[1]],
        [qq[0], eave - dy + 0.03, qq[1]],
        [far[0], ridge + 0.03, far[1]],
        [near[0], ridge + 0.03, near[1]],
      ],
      tint,
      { open: [0, 1, 3] }
    )
  }
  k.rod(l[0], ridge + 0.03, l[1], r[0], ridge + 0.03, r[1], 0.085, 'slate:#7d6253', 6)
}
