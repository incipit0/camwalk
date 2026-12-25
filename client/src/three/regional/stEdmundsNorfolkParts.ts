import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lamplit, type P3 } from './stEdmundsShell'

// Pieces shared by the range, tower and wing of the Norfolk Building.
// Wall space has +X to the viewer's right, +Z outdoors and Y from the floor.
export const tone = {
  plum: 'brick:#877c80',
  russet: 'brick:#b0a19c',
  orange: 'brick:#d5c3b0',
  /** Duller brick above the upper string course of the east half. */
  umber: 'brick:#aba8b2',
  brown: 'stock:#e4d8cd',
  mottled: 'stock:#d2baa8',
  buff: 'stock:#f7e6c8',
  tile: 'slate:#ffb898',
  verge: 'brick:#fff0e2',
  moulding: 'brick:#73676b',
  stone: 'portland:#efe1c2',
  slate: 'slate:#c6cde0',
  greenSlate: 'slate:#dbe6e2',
  ridge: 'brick:#e9b3a6',
  lead: '#636a70',
  iron: '#1d1e20',
  white: '#ece9e1',
  timber: '#4a2f26',
  hostelBrown: 'stock:#cdb5a2',
  glass: 'glass:#38434f',
  curtain: 'glass:#7f8584',
}
const came = '#8c918f'

export type Hole = { x: number; s: number; w: number; h: number; arched?: boolean; bare?: boolean }

export function rect(k: Kit, x0: number, x1: number, y0: number, y1: number, finish: string, z = 0) {
  if (x1 - x0 < 0.002 || y1 - y0 < 0.002) return
  k.tri([x0, y0, z], [x1, y0, z], [x1, y1, z], finish)
  k.tri([x0, y0, z], [x1, y1, z], [x0, y1, z], finish)
}

/** Masonry around real openings, with a lining as deep as the reveal. */
export function openWall(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  holes: Hole[],
  finish: string,
  depth = 0.14
) {
  const cuts = holes.filter((o) => o.x > x0 && o.x < x1 && o.s < y1 && o.s + o.h > y0)
  const ys = [...new Set([y0, y1, ...cuts.flatMap((o) => [o.s, o.s + o.h])])]
    .filter((y) => y >= y0 && y <= y1)
    .sort((a, b) => a - b)
  for (let i = 1; i < ys.length; i++) {
    const mid = (ys[i - 1] + ys[i]) / 2
    let x = x0
    for (const o of cuts.filter((o) => o.s < mid && o.s + o.h > mid).sort((a, b) => a.x - b.x)) {
      rect(k, x, o.x - o.w / 2, ys[i - 1], ys[i], finish)
      x = o.x + o.w / 2
    }
    rect(k, x, x1, ys[i - 1], ys[i], finish)
  }
  for (const o of cuts) if (!o.bare) lining(k, o, finish, depth)
}

function lining(k: Kit, { x, s, w, h, arched }: Hole, finish: string, d: number) {
  const a = x - w / 2,
    b = x + w / 2,
    t = s + h
  const jamb = (u: number, z0: number, z1: number) => {
    k.tri([u, s, z0], [u, s, z1], [u, t, z1], finish, [
      [z0, s],
      [z1, s],
      [z1, t],
    ])
    k.tri([u, s, z0], [u, t, z1], [u, t, z0], finish, [
      [z0, s],
      [z1, t],
      [z0, t],
    ])
  }
  jamb(a, 0, -d)
  jamb(b, -d, 0)
  if (arched) return
  k.tri([a, t, -d], [b, t, -d], [b, t, 0], finish)
  k.tri([a, t, -d], [b, t, 0], [a, t, 0], finish)
}

/** Wall between two curves sampled at the same positions. */
export function fill(k: Kit, line: [x: number, low: number, high: number][], finish: string, z = 0) {
  for (let i = 1; i < line.length; i++) {
    const [a, p, q] = line[i - 1],
      [b, r, s] = line[i]
    if (b - a < 0.001) continue
    if (r < s) k.tri([a, p, z], [b, r, z], [b, s, z], finish)
    if (p < q) k.tri([a, p, z], [b, s, z], [a, q, z], finish)
  }
}

/** Walls along a path, west to east on a south side and south to north on an east side. */
export function along(k: Kit, path: Vec2[], paint: (w: number, i: number) => void) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      dx = path[i][0] - x,
      dz = path[i][1] - z
    k.at(x + dx / 2, 0, z + dz / 2, Math.atan2(-dz, dx), () => paint(Math.hypot(dx, dz), i - 1))
  }
}

/** Flat polygon in the same order as a wall path. */
export function deck(k: Kit, ring: Vec2[], y: number, finish: string, down = false) {
  for (let i = 2; i < ring.length; i++) {
    const t = [ring[0], ring[i - 1], ring[i]].map(([x, z]): P3 => [x, y, z])
    if (down) k.tri(t[0], t[2], t[1], finish)
    else k.tri(t[0], t[1], t[2], finish)
  }
}

/** Scatters the lit windows by position and sill. About one in six has its light on. */
export const glows = (x: number, s: number) => Math.abs(Math.round(x + s * 37)) % 6 === 0

/** White sash, two panes wide and four high, in a deep box frame. */
export function sash(k: Kit, x: number, s: number, w: number, h: number, bars = false, lit = false) {
  const side = 0.085,
    foot = s + 0.115,
    head = s + h - 0.05,
    y = s + h / 2
  k.box(x, y, -0.105, w, h, 0.05, tone.glass)
  // A strip of light between the curtains, with dark glass all round it.
  if (lit) rect(k, x - w / 2 + 0.19, x + w / 2 - 0.19, foot + 0.1, head - 0.22, lamplit, -0.074)
  for (const u of [-1, 1]) {
    const edge = x + (u * (w - side)) / 2
    rect(k, edge - side / 2, edge + side / 2, s, s + h, tone.white, -0.058)
  }
  rect(k, x - w / 2, x + w / 2, s, foot, tone.white, -0.056)
  rect(k, x - w / 2, x + w / 2, head, s + h, tone.white, -0.056)
  k.box(x, y, -0.062, w - 0.05, 0.05, 0.05, tone.white)
  k.box(x, (foot + head) / 2, -0.066, 0.026, head - foot, 0.03, tone.white)
  if (h > 1.2)
    for (const v of [foot, head]) k.box(x, (v + y) / 2, -0.068, w - 2 * side, 0.024, 0.026, tone.white)
  if (bars) for (const i of [-1, 0, 1]) k.box(x + (i * w) / 4, y, -0.035, 0.028, h - 0.06, 0.024, tone.white)
}

/** Buff lintel with its two short shoulders, thin sill and mullion. */
export function dressing(k: Kit, x: number, s: number, w: number, h: number, mullion: boolean) {
  const t = s + h
  k.box(x, t + 0.15, 0.005, w + 0.46, 0.3, 0.06, tone.stone)
  for (const side of [-1, 1]) k.box(x + side * (w / 2 + 0.115), t - 0.15, 0.005, 0.23, 0.3, 0.06, tone.stone)
  k.box(x, s - 0.045, 0.02, w + 0.24, 0.09, 0.19, tone.stone)
  if (mullion) k.box(x, s + h / 2, -0.045, 0.23, h, 0.14, tone.stone)
}

/** Leaded casements in a cream stone frame, flush with the brickwork. In a lit
 * room only alternate lights show the lamp. */
export function stoneCasement(
  k: Kit,
  x: number,
  s: number,
  w: number,
  h: number,
  lights: number,
  transom = 0,
  lit = glows(x, s)
) {
  const pitch = w / lights,
    pane = pitch - 0.17,
    y = s + h / 2
  // Rows of leads, about 20 cm apart above and below the transom.
  const rows = [
    [0, transom],
    [transom, h],
  ].flatMap(([low, high]) => {
    const n = Math.round((high - low) / 0.21)
    return Array.from({ length: Math.max(0, n - 1) }, (_, i) => s + low + ((i + 1) / n) * (high - low))
  })
  k.box(x, y, -0.12, w, h, 0.05, '#25231f')
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5) * pitch - w / 2
    const half = Math.min(pane / 2 - 0.08, 0.2)
    k.box(u, y, -0.09, pane, h - 0.1, 0.026, (i + lights) % 3 ? tone.glass : 'glass:#59636a')
    if (lit && i % 2 === 0) rect(k, u - half, u + half, s + 0.15, s + h - 0.25, lamplit, -0.073)
    if (i) k.box(u - pitch / 2, y, -0.05, 0.085, h, 0.13, tone.stone)
    const n = Math.round(pane / 0.15)
    for (let j = 1; j < n; j++) {
      const v = u + (j / n - 0.5) * pane
      leadStrip(k, v, s + 0.05, v, s + h - 0.05, -0.068)
    }
    for (const v of rows) leadStrip(k, u - pane / 2, v, u + pane / 2, v, -0.068)
  }
  if (transom) k.box(x, s + transom, -0.045, w, 0.09, 0.13, tone.stone)
  for (const side of [-1, 1]) k.box(x + side * (w / 2 + 0.08), y, 0.002, 0.16, h, 0.05, tone.stone)
  k.box(x, s + h + 0.09, 0.006, w + 0.32, 0.18, 0.06, tone.stone)
  k.box(x, s - 0.06, 0.022, w + 0.36, 0.12, 0.1, tone.stone)
}

/** Dark timber window strip. Alternate lights, counted from `first`, hold an
 * opening casement below a fanlight. `rail` is their joint as a share of the
 * height. In a lit room only some of the middle lights show the lamp. */
export function ribbon(
  k: Kit,
  x: number,
  s: number,
  w: number,
  h: number,
  lights: number,
  lead = false,
  rail = 0.57,
  first = 1,
  lit = glows(x + w, s)
) {
  const pitch = w / lights,
    left = x - w / 2,
    y = s + h / 2
  for (const v of [s + 0.045, s + h - 0.045]) k.box(x, v, 0.03, w, 0.09, 0.1, tone.timber)
  // One sheet of glass for each run of like panes. The mullions cover the joints,
  // and the outer sheets stop behind the end posts.
  const glaze = (from: number, to: number, finish: string) => {
    const a = from ? from * pitch : 0.03,
      b = to < lights ? to * pitch : w - 0.03
    k.box(left + (a + b) / 2, y, 0.005, b - a, h - 0.1, 0.03, finish)
  }
  const ends = lights > 3 ? 1 : 0
  if (ends) for (const i of [0, lights - 1]) glaze(i, i + 1, tone.curtain)
  glaze(ends, lights - ends, tone.glass)
  if (lit)
    for (let i = ends; i < lights - ends; i += 2) {
      const u = left + (i + 0.5) * pitch
      rect(k, u - pitch / 2 + 0.1, u + pitch / 2 - 0.1, s + 0.15, s + h - 0.22, lamplit, 0.024)
    }
  for (let i = 0; i < lights; i++) {
    const u = left + (i + 0.5) * pitch
    if (i) k.box(u - pitch / 2, y, 0.03, 0.055, h - 0.1, 0.09, tone.timber)
    if (i % 2 === first) {
      const top = h * rail
      k.box(u, s + top, 0.035, pitch - 0.04, 0.055, 0.05, tone.iron)
      if (lead)
        for (const side of [-1, 1])
          k.box(u + side * (pitch / 2 - 0.045), s + top / 2 + 0.04, 0.035, 0.035, top - 0.08, 0.05, tone.iron)
    }
    if (lead) for (const v of [u - pitch / 6, u + pitch / 6]) leadStrip(k, v, s + 0.09, v, s + h - 0.09, 0.028)
  }
  for (const side of [-1, 1]) k.box(x + side * (w / 2 - 0.035), y, 0.03, 0.07, h - 0.1, 0.09, tone.timber)
  if (!lead) return
  for (let i = 1; i < 7; i++) {
    const v = s + 0.09 + (i / 7) * (h - 0.18)
    leadStrip(k, left + 0.05, v, left + w - 0.05, v, 0.028)
  }
}
/** Thin strip of window lead, listed left to right or upwards. */
const leadStrip = (k: Kit, a: number, p: number, b: number, q: number, z: number) =>
  stroke(
    k,
    [
      [a, p],
      [b, q],
    ],
    0.012,
    z,
    came
  )

/** Incised or painted line on a wall face, two triangles a segment. */
export function stroke(k: Kit, line: Vec2[], w: number, z: number, finish: string) {
  for (let i = 1; i < line.length; i++) {
    const [a, p] = line[i - 1],
      [b, q] = line[i]
    const d = Math.hypot(b - a, q - p),
      u = ((p - q) / d) * (w / 2),
      v = ((b - a) / d) * (w / 2)
    k.tri([a - u, p - v, z], [b - u, q - v, z], [b + u, q + v, z], finish)
    k.tri([a - u, p - v, z], [b + u, q + v, z], [a + u, p + v, z], finish)
  }
}

/** Black cast-iron pipe with a hopper head. Points run downwards. */
export function downpipe(k: Kit, line: Vec2[], hopper = true) {
  const [x, y] = line[0]
  if (hopper) k.box(x, y + 0.1, 0.13, 0.27, 0.24, 0.2, tone.iron)
  for (let i = 1; i < line.length; i++)
    k.rod(line[i - 1][0], line[i - 1][1], 0.1, line[i][0], line[i][1], 0.1, 0.045, tone.iron, 6)
  if (line.length === 2) k.box(x, (y + line[1][1]) / 2, 0.08, 0.15, 0.07, 0.12, tone.iron)
}

/** Red ridge tiles with a pierced crest suggested by short upstands. */
export function ridge(k: Kit, a: P3, b: P3, crest = true) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    d = Math.hypot(dx, dz)
  k.at((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, Math.atan2(-dz, dx), () => {
    k.box(0, 0.035, 0, d, 0.13, 0.24, tone.ridge)
    if (!crest) return
    const n = Math.max(1, Math.round(d / 0.42))
    for (let i = 0; i < n; i++)
      k.box(((i + 0.5) / n - 0.5) * d, 0.145, 0, (d / n) * 0.62, 0.1, 0.05, tone.ridge)
  })
}
