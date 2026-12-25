import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'

// Bay parts for the Dorothy Garrod Building, Newnham College, by Walters &
// Cohen, completed in 2018. The 8.28 m module and the window heights are
// scaled from the architects' detail drawing and Dennis Gilbert's photographs.
// Rib spacing and brick heights follow the closest view of one panel.
// https://www.archdaily.com/912335/dorothy-garrod-building-walters-and-cohen-architects
// https://www.brick.org.uk/brick-bulletin/dorothy-garrod
// The scan is a strong red already, so the tints only warm and darken it.
export const garrodBrick = 'brick:#f6dccb',
  lobbyBrick = 'brick:#d2b9ab',
  dark = 'enamel:#262a2e',
  gap = '#1b1412'
const soldier = 'brick:#e9c6b3',
  sill = 'brick:#b98f7f',
  pane = ['glass:#3b4a5c', 'glass:#354153', 'glass:#43546a'],
  groundPane = 'glass:#3d4043'
const thick = 0.3,
  // Hold each end just inside the corner so its cap stays behind the next wall.
  inset = 0.004

// A plan with one axis along each front. Local X runs along the first
// wall, local Z towards the south for the three sites that use it.
export function plan([x, z]: Vec2, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return { x, z, yaw, map: (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c] }
}
export type Plan = ReturnType<typeof plan>

export type Wall = { w: number; base: number; foot: number; top: number }

// One upright wall, left to right from outdoors. The base goes below the
// lowest ground along it. The foot clears the highest.
export function wall(
  k: Kit,
  site: Feature,
  { map }: Plan,
  a: Vec2,
  b: Vec2,
  top: number,
  paint: (wall: Wall) => void,
  from?: number
) {
  let base = from ?? -0.12,
    foot = Math.max(from ?? 0, 0)
  if (k.scope === 'district' && from === undefined) {
    const p = map(...a),
      q = map(...b),
      level = foundationLevel(site)
    base = wallProfile(p, q, level, -0.12).base
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)
    const out = yawOf(p, q)
    foot = -Infinity
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const x = p[0] + (q[0] - p[0]) * t + 0.3 * Math.sin(out),
        z = p[1] + (q[1] - p[1]) * t + 0.3 * Math.cos(out)
      foot = Math.max(foot, walkHeight(x, z) - level)
    }
  }
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
    paint({ w: Math.hypot(b[0] - a[0], b[1] - a[1]), base, foot, top })
  )
}

// A block of masonry with its outer face at z.
export function course(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  tint: string,
  z = 0,
  depth = thick
) {
  if (x1 - x0 < 0.001 || y1 - y0 < 0.001) return
  k.box((x0 + x1) / 2, (y0 + y1) / 2, z - depth / 2, x1 - x0, y1 - y0, depth, tint)
}

export function coping(k: Kit, w: number, top: number, tint = dark, depth = 0.36) {
  k.box(0, top + 0.018, 0.022 - depth / 2, w + 0.036, 0.05, depth, tint)
}

export const ribPitch = 0.216
const rowHeight = 0.1155

// Bricks laid at 45 degrees make a run of square ribs. Their edges reach
// the wall face and the valleys lie half a pitch behind it. In the lower
// part every other brick is left out on alternate sides of each valley.
export function sawtooth(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  open: number,
  tint = garrodBrick
) {
  const n = Math.max(2, Math.round((x1 - x0) / ribPitch)),
    p = (x1 - x0) / n,
    side = p * Math.SQRT1_2 * 1.03
  course(k, x0, x1, y0, y1, tint, -p / 2 - 0.004, thick - p / 2)
  for (let i = 0; i <= n; i++)
    k.box(
      x0 + i * p,
      (y0 + y1) / 2,
      -p / 2 - 0.008,
      side,
      y1 - y0 - (i % 2) * 0.002,
      side,
      tint,
      0,
      Math.PI / 4
    )
  // Deepen the valleys, which stay dark even on the shaded fronts.
  for (let i = 0; i < n; i++)
    k.box(x0 + (i + 0.5) * p, (y0 + y1) / 2, -p / 2 - 0.004, 0.034, y1 - y0 - 0.004, 0.034, 'brick:#8a7164')
  const h = rowHeight * 0.86,
    z = -p * 0.21
  for (let row = 0, y = open - rowHeight; y > y0 + 0.02; row++, y -= rowHeight) {
    const s = row % 2 ? 1 : -1
    for (let i = 0; i < n; i++) {
      const v = x0 + (i + 0.5) * p
      const l = s > 0 ? v + 0.004 : v - 0.054,
        r = l + 0.05
      k.tri([l, y, z], [r, y, z], [r, y + h, z], gap)
      k.tri([l, y, z], [r, y + h, z], [l, y + h, z], gap)
    }
  }
}

// Shaded head and sill courses, dark aluminium frame and one or two lights.
type Light = 'fixed' | 'street' | 'court' | 'clear'
function light(k: Kit, x: number, w: number, y0: number, y1: number, kind: Light) {
  if (kind === 'clear') return clearPane(k, x, w, y0, y1)
  const h = y1 - y0,
    y = (y0 + y1) / 2,
    z = -0.212
  k.box(x, y, z - 0.05, w + 0.02, h + 0.02, 0.09, dark)
  // Vary the reflection a little from room to room, repeatably.
  const tone = pane[Math.abs(Math.round(x * 7 + y0 * 3)) % pane.length]
  const glaze = (l: number, r: number, tint: string) =>
    k.box(x + (l + r) / 2, y, z, r - l, h - 0.13, 0.024, tint)
  const half = w / 2
  if (kind === 'fixed') glaze(-half + 0.045, half - 0.045, groundPane)
  else if (kind === 'street') {
    // The narrow opening light has its own, deeper frame on the right.
    const split = half - 0.33 * w
    glaze(-half + 0.055, split, tone)
    glaze(split + 0.15, half - 0.095, tone)
    k.box(x + split + 0.075, y, z + 0.006, 0.13, h, 0.05, dark)
  } else
    for (const s of [-1, 1]) {
      glaze(s < 0 ? -half + 0.08 : 0.055, s < 0 ? -0.055 : half - 0.08, tone)
      k.box(x + s * 0.05, y0 + h * 0.45, z + 0.028, 0.02, 0.24, 0.03, '#9a9c9c')
    }
}

// One large sheet in a thin dark frame, with the room visible behind it.
// Two rows of small dots mark the glass, as on the avenue front.
export function clearPane(k: Kit, x: number, w: number, y0: number, y1: number, dots = true) {
  const h = y1 - y0,
    y = (y0 + y1) / 2,
    z = -0.22
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.025), y, z, 0.07, h + 0.02, 0.12, dark)
    k.box(x, y + s * (h / 2 - 0.02), z, w, 0.06, 0.12, dark)
  }
  k.box(x, y, z, w - 0.1, h - 0.08, 0.016, 'plateGlass:#a1b7be')
  if (!dots) return
  for (const v of [0.92, 1.42])
    for (let i = 0; i < 7; i++)
      k.cyl(x + ((i - 3) * (w - 0.24)) / 6, y0 + v, z + 0.012, 0.021, 0.021, 0.006, '#d9dcd8', 6, Math.PI / 2)
}

// A plain lit room behind the ground-floor glass. Timber lining and ring
// lamps appear in the photographs. The furniture is only illustrative.
export function room(k: Kit, x0: number, x1: number, floor: number, head: number, depth: number) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    h = head - floor
  k.box(x, floor + h / 2, -depth, w, h, 0.1, '#c79f72')
  k.box(x, floor - 0.03, -depth / 2 - 0.12, w, 0.06, depth - 0.2, '#8f6b4a')
  k.box(x, head + 0.03, -depth / 2 - 0.12, w, 0.06, depth - 0.2, '#e3d8c3')
  for (const u of [x0, x1]) k.box(u, floor + h / 2, -depth / 2 - 0.12, 0.08, h, depth - 0.2, '#bd9268')
  // Vertical boards on the back wall.
  for (let i = 1, count = Math.round(w / 0.72); i < count; i++)
    k.box(x0 + (w * i) / count, floor + h / 2, 0.056 - depth, 0.014, h, 0.012, '#92704b')
  const n = Math.max(1, Math.round(w / 4.1))
  for (let i = 0; i < n; i++) {
    const u = x0 + (w * (i + 0.5)) / n
    k.cyl(u, head - 0.42, -depth * 0.6, 0.46, 0.46, 0.035, 'light:#ffd994', 14)
    k.cyl(u, head - 0.4, -depth * 0.6, 0.38, 0.38, 0.04, '#e3d8c3', 14)
    k.box(u, head - 0.2, -depth * 0.6, 0.015, 0.4, 0.015, dark)
    k.cyl(u + 0.3, floor + 0.73, -depth * 0.62, 0.42, 0.42, 0.04, '#5b4636', 14)
    k.cyl(u + 0.3, floor + 0.36, -depth * 0.62, 0.04, 0.04, 0.72, dark, 8)
    for (const s of [-1, 1]) {
      k.box(u + 0.3 + s * 0.62, floor + 0.44, -depth * 0.62, 0.42, 0.05, 0.42, '#3d3a37')
      k.box(u + 0.3 + s * 0.83, floor + 0.66, -depth * 0.62, 0.04, 0.42, 0.4, '#3d3a37')
      for (const v of [-0.17, 0.17])
        for (const t of [-0.17, 0.17])
          k.box(u + 0.3 + s * 0.62 + v, floor + 0.21, t - depth * 0.62, 0.025, 0.42, 0.025, '#2d2b2a')
    }
    // Gathered curtain beside the window.
    for (let j = 0; j < 6; j++)
      k.cyl(u - w / n / 2 + 0.3 + j * 0.11, floor + h / 2, -0.62, 0.05, 0.05, h - 0.1, '#a58f77', 6)
  }
}

export function railing(k: Kit, x: number, z: number, w: number, y: number, h: number, step = 0.125) {
  for (const v of [0.04, h]) k.box(x, y + v, z, w, 0.045, 0.045, dark)
  const n = Math.round(w / step)
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * (w - 0.03), y + h / 2, z, 0.018, h - 0.04, 0.03, dark)
}

export type Column = { x: number; w: number; court?: boolean; clear?: boolean }

// Three openings, one above another. Street windows stand on a recessed
// brick apron, court windows reach the floor behind a railing.
export function windows(k: Kit, wall: Wall, { x, w, court, clear }: Column, tint = garrodBrick) {
  const { base, foot, top } = wall
  const l = x - w / 2,
    r = x + w / 2
  const floors = [
    [foot + 0.03, 2.92],
    [court ? 3.47 : 3.83, 6.2],
    [court ? 6.76 : 7.12, 9.46],
  ]
  course(k, l, r, base, floors[0][0], tint)
  floors.forEach(([low, high], i) => {
    light(k, x, w, low, high, court ? 'court' : i ? 'street' : clear ? 'clear' : 'fixed')
    const next = floors[i + 1]
    if (next) {
      // The apron starts about half a metre below the street window.
      const ledge = court ? next[0] : next[0] - 0.5
      course(k, l, r, high, ledge, tint)
      if (!court) course(k, l, r, ledge, next[0], tint, -0.085, thick - 0.085)
      k.box(x, next[0] - 0.012, -0.125, w, 0.06, court ? 0.27 : 0.2, sill)
      if (court) railing(k, x, -0.05, w - 0.02, next[0] + 0.02, 1.08)
    } else course(k, l, r, high, top, tint)
    // Bricks on end above each head.
    k.box(x, high + 0.056, -0.05, 0.112, w + 0.02, 0.11, soldier, 0, 0, Math.PI / 2)
  })
}

/** A closed panel has no gaps, for lengths of wall that nobody can approach. */
export type Panel = { x: number; w: number; closed?: boolean }

// Work from left to right, filling whatever the windows and panels leave.
export function bays(k: Kit, wall: Wall, columns: Column[], panels: Panel[], tint = garrodBrick, open = 2.94) {
  const { w, base, foot, top } = wall
  const parts = [
    ...columns.map((c) => ({ ...c, draw: () => windows(k, wall, c, tint) })),
    ...panels.map((p) => ({
      ...p,
      draw: () => {
        course(k, p.x - p.w / 2, p.x + p.w / 2, base, foot + 0.03, tint)
        sawtooth(k, p.x - p.w / 2, p.x + p.w / 2, foot + 0.03, top, p.closed ? 0 : open, tint)
      },
    })),
  ].sort((a, b) => a.x - b.x)
  let left = -w / 2 + inset
  for (const p of parts) {
    course(k, left, p.x - p.w / 2, base, top, tint)
    p.draw()
    left = p.x + p.w / 2
  }
  course(k, left, w / 2 - inset, base, top, tint)
  coping(k, w, top)
}

// Lengths of the repeating module, in metres before fitting to an edge.
export const bay = { panel: 2.16, pier: 0.54, window: 1.97, middle: 1 }
export const pairWidth = 2 * bay.window + bay.middle

// Lay out a row from its left end. 'pair', 'panel' and 'single' follow each
// other with the narrow pier between. Lead is the plain brick at the start.
export function layout(
  w: number,
  lead: number,
  scale: number,
  row: ('pair' | 'panel' | 'single')[],
  court = false
) {
  const columns: Column[] = [],
    panels: Panel[] = []
  let x = -w / 2 + lead
  row.forEach((kind, i) => {
    if (i) x += bay.pier * scale
    if (kind === 'panel') {
      panels.push({ x: x + (bay.panel * scale) / 2, w: bay.panel * scale })
      x += bay.panel * scale
      return
    }
    for (let j = 0; j < (kind === 'pair' ? 2 : 1); j++) {
      if (j) x += bay.middle * scale
      columns.push({ x: x + (bay.window * scale) / 2, w: bay.window * scale, court })
      x += bay.window * scale
    }
  })
  return { columns, panels, end: w / 2 - x }
}

// Level roof between two corners of the plan.
export function slab(
  k: Kit,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  y: number,
  tint: string,
  d = 0.16
) {
  k.box((u0 + u1) / 2, y - d / 2, (v0 + v1) / 2, u1 - u0, d, v1 - v0, tint)
}

// Frameless blue glass on the roof, in tall panes with thin dark joints.
export function pavilion(k: Kit, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) {
  const cu = (u0 + u1) / 2,
    cv = (v0 + v1) / 2,
    w = u1 - u0,
    d = v1 - v0
  k.box(cu, (y0 + y1) / 2, cv, w - 0.12, y1 - y0, d - 0.12, '#26303f')
  for (const [x, z, run, yaw] of [
    [cu, v0, w, Math.PI],
    [cu, v1, w, 0],
    [u0, cv, d, -Math.PI / 2],
    [u1, cv, d, Math.PI / 2],
  ] as const)
    k.at(x, 0, z, yaw, () => {
      const n = Math.round(run / 1.25)
      for (let i = 0; i < n; i++)
        k.box(
          (run * (i + 0.5)) / n - run / 2,
          (y0 + y1) / 2,
          -0.05,
          run / n - 0.035,
          y1 - y0 - 0.04,
          0.06,
          ['glass:#3f5c86', 'glass:#466792', 'glass:#39547c'][(i * 5 + 2) % 3]
        )
    })
  k.box(cu, y1 + 0.03, cv, w + 0.06, 0.1, d + 0.06, dark)
}
