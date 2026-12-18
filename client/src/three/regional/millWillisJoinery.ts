import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'

// Detail shared by the oriels opposite Willis Road and the two rows of
// projecting bays on the north side. Instance the frames and use open
// surfaces for fine beads and for the swept returns of projecting bays.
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
  const cheek = Math.hypot(run, depth),
    angle = Math.atan2(depth, run)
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
      for (const s of [-1, 1]) k.at(s * (half + run / 2), 0, depth / 2, s * angle, () => draw(cheek, s))
    },
    // Three instanced slabs for a square-edged course. The front corners
    // meet the same mitres as the sloping sweeps. Set the returns back
    // slightly on the top and bottom to keep overlapping joints hidden.
    course(y: number, h: number, p: number, finish: string) {
      const [x, , z] = corner(1, y, p),
        end = edge(1, y, p)[0],
        d = p + 0.012
      k.box(0, y, z - d / 2, 2 * x, h, d, finish)
      const sideX = (x + end - (d * depth) / cheek) / 2
      const sideZ = (z - (d * run) / cheek) / 2
      for (const s of [-1, 1])
        k.box(s * sideX, y, sideZ, Math.hypot(end - x, z), h - 0.004, d, finish, 0, s * angle)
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
    for (let i = 0; i < 9; i++)
      face(k, x, top - ((i + 0.5) * glassH) / 9, pane + 0.004, glassW, 0.019, '#686864')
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
