import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'
import { panel as face, quad } from './millPanels'

// Narrow painted rings, including the two etched Tu Casa transfers.
export function ovalBorder(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  line: number,
  finish: string,
  count: number,
  start = 0,
  end = 2 * Math.PI
) {
  let outer: Point | undefined, inner: Point | undefined
  for (let i = 0; i <= count; i++) {
    const t = start + (i * (end - start)) / count,
      u = Math.cos(t),
      v = Math.sin(t)
    const a: Point = [x + (w / 2) * u, y + (h / 2) * v, z],
      b: Point = [x + (w / 2 - line) * u, y + (h / 2 - line) * v, z]
    if (outer && inner) quad(k, outer, a, b, inner, finish)
    outer = a
    inner = b
  }
}

// The canted bays on Mill Road share a straight front and two cheeks.
// At each height, offset the three faces along their normals and intersect
// them to get the mitres. Adjacent courses reuse the same four points.
export function baySections(k: Kit, half: number, run: number, depth: number, wrapUV = false) {
  const cheek = Math.hypot(run, depth),
    angle = Math.atan2(depth, run),
    edgeAt = (p: number) => half + run + (p * cheek) / depth,
    cornerAt = (p: number) => half + (p * (cheek - run)) / depth
  function ring(y: number, p: number): [Point, Point, Point, Point] {
    const edge = edgeAt(p),
      corner = cornerAt(p)
    return [
      [-edge, y, 0],
      [-corner, y, depth + p],
      [corner, y, depth + p],
      [edge, y, 0],
    ]
  }
  type Draw = (width: number, side: number) => void
  function sides(draw: Draw) {
    for (const s of [-1, 1]) k.at(s * (half + run / 2), 0, depth / 2, s * angle, () => draw(cheek, s))
  }
  let bottom: ReturnType<typeof ring> | undefined
  return {
    sides,
    each(draw: Draw) {
      k.at(0, 0, depth, 0, () => draw(half * 2, 0))
      sides(draw)
    },
    // Square-edged courses are three instanced slabs. Set the returns back
    // slightly on the top and bottom to keep overlapping joints hidden.
    course(y: number, h: number, p: number, finish: string) {
      const x = cornerAt(p),
        end = edgeAt(p),
        z = depth + p,
        d = p + 0.012
      k.box(0, y, z - d / 2, 2 * x, h, d, finish)
      const sideX = (x + end - (d * depth) / cheek) / 2,
        sideZ = (z - (d * run) / cheek) / 2,
        span = (z * cheek) / depth
      for (const s of [-1, 1]) k.box(s * sideX, y, sideZ, span, h - 0.004, d, finish, 0, s * angle)
    },
    // A finish on the first level closes the underside. Omit it to skip
    // the enclosed backing at an opening or at a change of section.
    sweep(y: number, p: number, finish?: string | null) {
      const top = ring(y, p)
      if (finish && !bottom) quad(k, ...top, finish)
      if (finish && bottom) {
        // At the town end, align the stone grain to each vertical face.
        // The shallow weatherings keep the usual projection from above.
        const wrap = wrapUV && Math.abs(depth + p - bottom[1][2]) <= y - bottom[0][1]
        for (let i = 0; i < 3; i++) {
          const a = bottom[i],
            b = bottom[i + 1],
            c = top[i + 1],
            d = top[i]
          if (wrap) {
            const span = i === 1 ? b[0] - a[0] : (bottom[1][2] * cheek) / depth
            k.tri(a, b, c, finish, [
              [0, a[1]],
              [span, b[1]],
              [span, y],
            ])
            k.tri(a, c, d, finish, [
              [0, a[1]],
              [span, y],
              [0, y],
            ])
          } else quad(k, a, b, c, d, finish)
        }
      }
      bottom = top
      return top
    },
    close(finish: string) {
      if (bottom) quad(k, ...bottom, finish)
    },
  }
}

type Drapery = 'clear' | 'blind' | 'curtains' | 'net' | 'shutters'

// These are mostly one-over-one sashes, without the fine grid of the
// market-window texture. Shade folds as part of the reflective pane so
// they pick up changes of sky and viewpoint, even in the narrow cheeks.
export function largeSash(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paint: string,
  drapery: Drapery,
  rail: number | null = 0,
  recessed = false
) {
  // The stone reveals of a recessed sash enclose all but the painted
  // front of its casing. Exposed frames need their side faces as well.
  if (recessed) face(k, x, y, z, w, h, paint)
  else k.box(x, y, z + 0.021, w, h, 0.049, paint)
  const glassW = w - 0.096,
    glassH = h - 0.096,
    top = y + glassH / 2,
    pane = z + (recessed ? 0.004 : 0.049)
  if (drapery === 'shutters') {
    face(k, x, y, pane, glassW, glassH, 'glass:#bfc6ca')
    // No. 19's meeting rail encloses the middle slat on all six lights.
    for (let i = 4; i >= -4; i--)
      if (i) face(k, x, y + (i * glassH) / 9, pane + 0.004, glassW, 0.019, '#686864')
    face(k, x, y, pane + 0.008, 0.038, glassH, paint)
  } else if (drapery === 'net') {
    // Nets cover the full opening. Keep the dark folds, omitting the
    // panes behind them and the back half of each pleat.
    face(k, x, y, pane, glassW, glassH, 'glass:#b7b8ba')
    const count = Math.ceil(glassW * 4)
    for (let i = 0; i < count; i++) {
      const centre = x + ((i + 0.5) / count - 0.5) * glassW
      face(k, centre, y, pane + 0.004, (glassW * 0.406) / count, glassH, 'glass:#a1a3a7')
    }
  } else {
    // The meeting rail hides the join between the two lights.
    if (rail === null) face(k, x, y, pane, glassW, glassH, 'glass:#505e70')
    else {
      const upper = glassH / 2 - rail
      face(k, x, y - upper / 2, pane, glassW, glassH - upper, 'glass:#505e70')
      face(k, x, top - upper / 2, pane, glassW, upper, drapery === 'blind' ? 'glass:#bfc6ca' : 'glass:#63778d')
    }
    if (drapery === 'curtains') {
      const fold = glassW * 0.098
      for (const s of [-1, 1]) {
        const edge = x + (s * glassW) / 2
        face(k, edge - (s * fold) / 2, y, pane + 0.004, fold, glassH, 'glass:#a1a3a7')
        face(k, edge - s * fold * 1.5, y, pane + 0.004, fold, glassH, 'glass:#b7b8ba')
      }
    }
  }
  if (rail !== null) k.box(x, y + rail, pane + 0.008, w - 0.026, 0.055, 0.025, paint)
}
