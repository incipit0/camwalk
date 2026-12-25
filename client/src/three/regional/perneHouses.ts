import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { coat, face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import { casement, onFacet, paintWall, type Hole } from './homeFronts'
import { clip, heightAt, type HomePlan, type Plane } from './homePlan'
import { alongEdge, wallTop } from './homeRoof'

// Shells for the three houses across Cherry Hinton Road from the end of the
// walk. Everything is measured from the left end of the street front as seen
// from the road: U to the right, V away from the road, heights above the
// foundation. Roof planes are [a, b, c] with height a·U + b·V + c.
export type House = {
  k: Kit
  /** Outline from the front left corner round to the right, the back and home. */
  ring: Vec2[]
  /** Foot of the wall between two points of the outline. */
  foot: (p: Vec2, q: Vec2) => number
  toMap: (p: Vec2) => Vec2
}
export function house(k: Kit, b: Feature, left: number, right: number, paint: (h: House) => void) {
  const a = b.points[left],
    c = b.points[right]
  const long = Math.hypot(c[0] - a[0], c[1] - a[1])
  const x = (c[0] - a[0]) / long,
    z = (c[1] - a[1]) / long
  const toMap = ([u, v]: Vec2): Vec2 => [a[0] + x * u + z * v, a[1] + z * u - x * v]
  const n = b.points.length,
    step = (right - left + n) % n === 1 ? 1 : -1
  const ring = b.points.map((_, i): Vec2 => {
    const [px, pz] = b.points[(left + step * i + n * n) % n]
    return [(px - a[0]) * x + (pz - a[1]) * z, (px - a[0]) * z - (pz - a[1]) * x]
  })
  const level = foundationLevel(b)
  const foot = (p: Vec2, q: Vec2) =>
    k.scope === 'building' ? -0.12 : wallProfile(toMap(p), toMap(q), level, -0.12).base
  k.at(a[0], 0, a[1], yawOf(a, c), () => paint({ k, ring, foot, toMap }))
}

// The top row of the tile scan is a ridge. Start again below it.
const courses = 2.79
function tile(k: Kit, ring: Vec2[], plane: Plane, cover: string, start: number) {
  const paint = coat(cover)
  const [a, b, c] = plane
  const steep = Math.hypot(a, b),
    climb = steep / Math.hypot(1, steep)
  const along = ([u, v]: Vec2) => (b * u - a * v) / steep
  const up = (p: Vec2) => (heightAt(plane, p) - start) / climb
  const band = courses / paint.scale
  const heights = ring.map(up)
  const low = Math.min(...heights),
    top = Math.max(...heights)
  for (let n = Math.floor(low / band); n * band < top - 1e-4; n++) {
    let piece = ring
    if (n * band > low) piece = clip(piece, [a, b, c - start - n * band * climb])
    if (piece.length && (n + 1) * band < top) piece = clip(piece, [-a, -b, start + (n + 1) * band * climb - c])
    if (piece.length)
      face(
        k,
        piece.map((p): Point => [p[0], heightAt(plane, p), -p[1]]),
        paint,
        piece.map((p): Vec2 => [along(p), up(p) - n * band])
      )
  }
}
/** The lowest of the planes at each point of a convex outline. `only` leaves the rest to another roof. */
export function roof(k: Kit, planes: Plane[], ring: Vec2[], cover: string, start: number, only?: number[]) {
  planes.forEach((plane, i) => {
    if (only && !only.includes(i)) return
    let piece = ring
    planes.forEach((other, j) => {
      if (i !== j && piece.length)
        piece = clip(piece, [other[0] - plane[0], other[1] - plane[1], other[2] - plane[2]])
    })
    if (piece.length) tile(k, piece, plane, cover, start)
  })
}
export function crest(k: Kit, p: Point, q: Point, tint: string, r = 0.1) {
  k.rod(p[0], p[1] + 0.02, -p[2], q[0], q[1] + 0.02, -q[2], r, tint, 6)
}
/** Board, soffit and gutter below a level edge of the roof. */
export function eaves(k: Kit, p: Vec2, q: Vec2, y: number, deep: number, board: string, gutter: string) {
  alongEdge(k, p, q, (w) => {
    k.box(w / 2, y - 0.1, -deep / 2, w, 0.13, deep, board)
    k.box(w / 2, y - 0.03, 0.045, w, 0.09, 0.1, gutter)
  })
}
/** Boards up the slopes of a gable. */
export function barge(k: Kit, p: Vec2, q: Vec2, planes: Plane[], wide: number, tint: string) {
  const tops = wallTop(planes, { p, q })
  alongEdge(k, p, q, () => {
    for (let i = 1; i < tops.length; i++) {
      const [x0, y0] = tops[i - 1],
        [x1, y1] = tops[i]
      const d = Math.hypot(x1 - x0, y1 - y0)
      if (d < 0.1) continue
      const turn = Math.atan2(y1 - y0, x1 - x0)
      const drop = wide / 2 - 0.02
      k.box(
        (x0 + x1) / 2 + Math.sin(turn) * drop,
        (y0 + y1) / 2 - Math.cos(turn) * drop,
        -0.02,
        d + 0.02,
        wide,
        0.06,
        tint,
        0,
        0,
        turn
      )
    }
  })
}
/** Wall from the ground to the roof above it, with its openings cut out. */
export function wall(
  h: House,
  p: Vec2,
  q: Vec2,
  planes: Plane[],
  paint: Coat | ((y: number) => Coat),
  holes: Hole[] = [],
  base?: number
) {
  alongEdge(h.k, p, q, (w) =>
    paintWall(h.k, {
      w,
      base: base ?? h.foot(p, q),
      tops: wallTop(planes, { p, q }),
      holes,
      paint: typeof paint === 'function' ? paint : () => paint,
      phase: p[0] + p[1],
    })
  )
}
export const level = (y: number): Plane[] => [[0, 0, y]]

type Glazing = NonNullable<HomePlan['options']['glazing']>
export type Light = {
  x: number
  low: number
  w: number
  h: number
  lights: number
  glazing: Glazing
  frame: string
  sill?: string
  deep?: number
}
export const opening = ({ x, low, w, h, lights, deep = 0.1 }: Light): Hole => ({
  kind: 'window',
  x,
  w,
  low,
  top: low + h,
  deep,
  lights,
})
export function window(k: Kit, { x, low, w, h, lights, glazing, frame, sill = frame, deep = 0.1 }: Light) {
  casement(k, x, low, w, h, -deep, lights, glazing, frame, Math.round(x * 3))
  k.box(x, low - 0.03, 0.05 - deep / 2, w + 0.12, 0.06, deep + 0.1, sill)
}

export type Band = [sill: number, head: number]
/** Bay with glazing in bands. The line runs from the left to the right, each point as [U, distance from the wall]. */
export function bay(
  k: Kit,
  line: Vec2[],
  bands: Band[],
  about: {
    base: number
    top: number
    lower: Coat
    apron: Coat
    head: Coat
    frame: string
    sill?: string
    lights: number
    glazing: Glazing
  }
) {
  const { frame, sill = frame } = about
  const longest = Math.max(...line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1])))
  for (let i = 1; i < line.length; i++)
    onFacet(k, line[i - 1], line[i], (l) => {
      let y = about.base
      const main = l > longest - 0.01
      bands.forEach(([low, high], n) => {
        const paint = n ? about.apron : main ? about.lower : shaded(about.lower, 0.92)
        panel(k, 0, l, y, low, 0, paint, line[i - 1][0])
        if (l < 0.34) {
          // A narrow return has a single pane between two posts.
          sheet(k, 0, l, low, high, 0, frame)
          if (l > 0.2) sheet(k, 0.07, l - 0.07, low + 0.09, high - 0.09, 0.006, 'glass:#3d4a57')
        } else
          casement(k, l / 2, low, l, high - low, -0.07, main ? about.lights : 1, about.glazing, frame, i + n)
        k.box(l / 2, low - 0.025, 0.02, l + 0.05, 0.06, 0.13, sill)
        y = high
      })
      panel(k, 0, l, y, about.top, 0, about.head)
    })
  for (const [u, out] of line.slice(1, -1))
    for (const [low, high] of bands) k.box(u, (low + high) / 2, out - 0.03, 0.09, high - low, 0.09, frame)
}

/** Brick stack with a string course, an oversailing cap and its pots in rows. */
export function stack(
  k: Kit,
  [u, v]: Vec2,
  [wide, deep]: Vec2,
  [low, top]: Vec2,
  brick: string,
  pots: { rows: number; each: number; tall?: number; tint?: string; high?: number }
) {
  const paint = coat(brick).tint
  k.at(u, 0, -v, 0, () => {
    k.box(0, (low + top) / 2, 0, wide, top - low, deep, paint)
    const string = low + (top - low) * 0.66
    k.box(0, string, 0, wide + 0.09, 0.09, deep + 0.09, paint)
    for (const [y, out, high] of [
      [top - 0.31, 0.06, 0.08],
      [top - 0.22, 0.12, 0.1],
      [top - 0.1, 0.18, 0.15],
    ])
      k.box(0, y, 0, wide + out, high, deep + out, paint)
    k.box(0, top, 0, wide + 0.04, 0.07, deep + 0.04, '#837c6f')
    const { rows, each, tall = -1, tint = '#a4553d', high = 0.34 } = pots
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < each; i++) {
        const x = rows > 1 ? (r / (rows - 1) - 0.5) * (wide - 0.34) : 0,
          z = each > 1 ? (i / (each - 1) - 0.5) * (deep - 0.34) : 0
        const h = i + r * each === tall ? high * 2.2 : high + ((i * 5 + r * 3) % 3) * 0.04
        k.cyl(x, top + 0.03 + h / 2, z, 0.1, 0.125, h, tint, 8)
      }
  })
}

const steps = 8
/** Round head for an opening cut square up to its crown. */
export function archHead(
  k: Kit,
  x: number,
  w: number,
  crown: number,
  wallCoat: Coat,
  ringTint: string,
  wide = 0.2
) {
  const r = w / 2,
    spring = crown - r
  const arc = (radius: number, i: number): Vec2 => {
    const t = Math.PI - (i * Math.PI) / steps
    return [x + radius * Math.cos(t), spring + radius * Math.sin(t)]
  }
  const at = (p: Vec2, z: number): Point => [p[0], p[1], z]
  for (let i = 0; i < steps; i++) {
    const [a, b, c, d] = [arc(r, i), arc(r, i + 1), arc(r + wide, i + 1), arc(r + wide, i)]
    const corner: Vec2 = [x + (i < steps / 2 ? -r : r), crown]
    face(k, [at(a, 0), at(b, 0), at(corner, 0)], wallCoat, [a, b, corner])
    face(k, [at(a, 0.03), at(b, 0.03), at(c, 0.03), at(d, 0.03)], flat(ringTint, 1), [a, b, c, d])
    face(k, [at(b, 0.03), at(a, 0.03), at(a, -0.35), at(b, -0.35)], flat(ringTint, 0.6), [a, b, b, a])
  }
}
/** Panelled or glazed door in its frame, with the threshold at `low`. */
export function door(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  about: { paint: string; frame: string; glass?: [from: number, to: number]; light?: number }
) {
  const { paint, frame, glass, light = 0 } = about
  k.box(x, low + h / 2, z + 0.02, w, h, 0.06, frame)
  const tall = h - light - 0.07
  k.box(x, low + tall / 2, z + 0.05, w - 0.14, tall, 0.05, paint)
  if (light)
    sheet(k, x - w / 2 + 0.08, x + w / 2 - 0.08, low + tall + 0.07, low + h - 0.06, z + 0.056, 'glass:#4a5a66')
  if (glass)
    sheet(k, x - w / 2 + 0.2, x + w / 2 - 0.2, low + glass[0], low + glass[1], z + 0.08, 'glass:#46545f')
  k.box(x - w / 2 + 0.17, low + 1.02, z + 0.09, 0.035, 0.14, 0.05, 'metal:#b7b2a4')
}
