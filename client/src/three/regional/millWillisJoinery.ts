import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'

// Detail shared by the oriels opposite Willis Road and the two rows of
// projecting bays on the north side. Use the exposed faces of each piece of
// joinery. A closed box per moulding, rail or bead is expensive at this scale.
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, finish: string) {
  k.tri(a, b, c, finish)
  k.tri(a, c, d, finish)
}

export function face(k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], finish)
}

export function stripe(
  k: Kit,
  x: number,
  y: number,
  u: number,
  v: number,
  z: number,
  w: number,
  finish: string
) {
  const scale = w / (2 * Math.hypot(u - x, v - y)),
    dx = (y - v) * scale,
    dy = (u - x) * scale
  quad(k, [x - dx, y - dy, z], [u - dx, v - dy, z], [u + dx, v + dy, z], [x + dx, y + dy, z], finish)
}

// Four raking surfaces between the outer arris and the inset panel.
export function bevel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  margin: number,
  recess: number,
  finish: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2,
    d = z - recess,
    a: Point = [l + margin, b + margin, d],
    c: Point = [r - margin, b + margin, d],
    e: Point = [r - margin, t - margin, d],
    f: Point = [l + margin, t - margin, d]
  quad(k, [l, b, z], [r, b, z], c, a, finish)
  quad(k, [r, b, z], [r, t, z], e, c, finish)
  quad(k, [r, t, z], [l, t, z], f, e, finish)
  quad(k, [l, t, z], [l, b, z], a, f, finish)
}

export function ellipse(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  line: number,
  finish: string,
  count = 20
) {
  const at = (i: number, d: number): Point => {
    const t = (i * Math.PI * 2) / count
    return [x + (w / 2 - d) * Math.cos(t), y + (h / 2 - d) * Math.sin(t), z]
  }
  for (let i = 0; i < count; i++) quad(k, at(i, 0), at(i + 1, 0), at(i + 1, line), at(i, line), finish)
}

// Offsets measured normal to each face. Compute the mitres once at every
// change of section so the returns meet even at strongly oblique angles.
export function baySections(k: Kit, half: number, run: number, depth: number) {
  const cheek = Math.hypot(run, depth)
  const edge = (s: number, y: number, p: number): Point => [s * (half + run + (p * cheek) / depth), y, 0]
  const corner = (s: number, y: number, p: number): Point => [
    s * (half + (p * (cheek - run)) / depth),
    y,
    depth + p,
  ]
  return {
    corner,
    edge,
    each(draw: (w: number, side: number) => void) {
      k.at(0, 0, depth, 0, () => draw(half * 2, 0))
      for (const s of [-1, 1])
        k.at(s * (half + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () => draw(cheek, s))
    },
    sweep(y: number, p: number, top: number, projection: number, finish: string) {
      const a = corner(-1, y, p),
        b = corner(1, y, p),
        c = corner(1, top, projection),
        d = corner(-1, top, projection)
      quad(k, a, b, c, d, finish)
      quad(k, edge(-1, y, p), a, d, edge(-1, top, projection), finish)
      quad(k, b, edge(1, y, p), edge(1, top, projection), c, finish)
    },
    close(y: number, p: number, finish: string) {
      quad(k, edge(-1, y, p), corner(-1, y, p), corner(1, y, p), edge(1, y, p), finish)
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
  rail: number | null = 0
) {
  const glassW = w - 0.096,
    glassH = h - 0.096,
    half = glassW / 2,
    top = y + glassH / 2
  bevel(k, x, y, z + 0.065, w, h, 0.048, 0.044, paint)
  // Close the jambs against the bay. Their depth is particularly visible
  // from Willis Road and when looking along the line of oriels.
  const base = y - h / 2,
    head = y + h / 2
  for (const s of [-1, 1]) {
    const edge = x + (s * w) / 2
    quad(k, [edge, base, z], [edge, base, z + 0.065], [edge, head, z + 0.065], [edge, head, z], paint)
  }
  if (w > 0.9)
    quad(
      k,
      [x - w / 2, base, z],
      [x + w / 2, base, z],
      [x + w / 2, base, z + 0.065],
      [x - w / 2, base, z + 0.065],
      paint
    )
  face(k, x, y, z + 0.009, w, h, 'glass:#505e70')
  if (drapery === 'blind' || drapery === 'shutters') {
    const drop = drapery === 'blind' ? glassH * 0.49 : glassH
    face(k, x, top - drop / 2, z + 0.014, glassW, drop, 'glass:#bfc6ca')
    face(k, x, top - drop, z + 0.018, glassW, 0.027, '#625f59')
    if (drapery === 'shutters') {
      face(k, x, y, z + 0.017, 0.038, glassH, paint)
      for (let i = 0; i < 12; i++)
        face(k, x, top - ((i + 0.5) * glassH) / 12, z + 0.016, glassW, 0.019, '#686864')
    }
  } else if (rail !== null) face(k, x, (top + y + rail) / 2, z + 0.011, glassW, top - y - rail, 'glass:#63778d')
  if (drapery === 'curtains' || drapery === 'net') {
    const net = drapery === 'net'
    const n = Math.ceil(w * (net ? 6 : 3))
    for (const s of [-1, 1]) {
      const step = (glassW * (net ? 0.488 : 0.19)) / n
      const fold = (i: number, upper: boolean): Point => [
        x + s * (half - step * (i + 0.139 * Math.sin(2.04 * i)) * (upper ? 1 : net ? 0.977 : 0.856)),
        upper ? top : top - glassH,
        z + 0.016 + (i % 2) * 0.004,
      ]
      for (let i = 0; i < n; i++) {
        const tone = i % 2 ? 'glass:#a1a3a7' : i % 3 ? 'glass:#abaeb3' : 'glass:#b7b8ba'
        quad(k, fold(i, false), fold(i + 1, false), fold(i + 1, true), fold(i, true), tone)
      }
    }
  }
  if (rail !== null) {
    face(k, x, y + rail - 0.024, z + 0.053, w - 0.074, 0.055, '#4d4945')
    face(k, x, y + rail, z + 0.068, w - 0.026, 0.055, paint)
  }
}
