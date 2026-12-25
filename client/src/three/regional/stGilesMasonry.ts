import { masonry, opening, sheet, type Opening, type Point } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'

// Cut brick, ochre dressings and long leaded lancets of St Giles’ Church.
// Everything is in wall space with the brick face at z = 0 and +Z outdoors.
export const brick = 'stock:#c6c0ad'
export const ochre = 'stone:#d5bd8d'
export const pale = 'stone:#d9d0b8'
export const slate = 'slate:#abb8b0'
export const ridgeTile = 'slate:#b0573c'
export const lead = 'metal:#8a9094'
export const iron = 'metal:#2f3236'
const leaded = 'leaded:#4b545b'
const sides = [-1, 1]

export type Lancet = Opening & { spring: number; rise: number }

/** A pointed opening. The rise runs from the spring line to the apex. */
export function lancet(x: number, w: number, sill: number, apex: number, depth = 0.24, rise = 0.88 * w): Lancet {
  return { ...opening(x, w, sill, apex, depth), spring: apex - rise, rise }
}

// Two arcs with their centres on the spring line meet at the apex. Points
// run from the left jamb to the right, evenly spaced in angle.
export function arc(r: number, rise: number, n = 5): [number, number][] {
  const radius = (r * r + rise * rise) / (2 * r),
    c = radius - r,
    top = Math.acos(Math.max(-1, Math.min(1, -c / radius)))
  const half: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + ((top - Math.PI) * i) / n
    half.push([i === n ? 0 : c + radius * Math.cos(a), i === n ? rise : radius * Math.sin(a)])
  }
  return [...half, ...half.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])]
}

// A raised arch moulding between two concentric curves, closed on its face
// and on both returns. The ends rest on capitals or strips of ashlar.
export function hood(
  k: Kit,
  x: number,
  spring: number,
  r: number,
  rise: number,
  band: number,
  from: number,
  to: number,
  tint: string,
  n = 5
) {
  const a = arc(r, rise, n),
    b = arc(r + band, rise + band * 1.12, n)
  for (let i = 1; i < a.length; i++) {
    const p = (q: [number, number], z: number): Point => [x + q[0], spring + q[1], z]
    sheet(k, p(a[i - 1], to), p(a[i], to), p(b[i], to), p(b[i - 1], to), tint)
    sheet(k, p(b[i - 1], to), p(b[i], to), p(b[i], from), p(b[i - 1], from), tint)
    sheet(k, p(a[i], to), p(a[i - 1], to), p(a[i - 1], from), p(a[i], from), tint, 0.7)
  }
}

// Fill the corners above a pointed opening, line its arch and glaze it.
export function glaze(k: Kit, o: Lancet, tint: string, { glass = leaded, bars = 0.42, lining = '#a18b62' } = {}) {
  const { x, w, sill, spring, rise, depth } = o
  corners(k, o, tint, lining)
  const curve = arc(w / 2, rise)
  const z = -depth + 0.012
  sheet(k, [x - w / 2, sill, z], [x + w / 2, sill, z], [x + w / 2, spring, z], [x - w / 2, spring, z], glass)
  for (let i = 1; i < curve.length; i++)
    k.tri(
      [x, spring, z],
      [x + curve[i][0], spring + curve[i][1], z],
      [x + curve[i - 1][0], spring + curve[i - 1][1], z],
      glass
    )
  // Iron saddle bars cross the leading. Shorten them under the arch.
  if (bars)
    for (let y = sill + bars; y < spring + rise * 0.86; y += bars) {
      const t = Math.max(0, (y - spring) / rise)
      k.box(x, y, z + 0.022, w * Math.sqrt(1 - t) - 0.02, 0.032, 0.03, iron)
    }
}

export function corners(k: Kit, { x, w, spring, rise, depth }: Lancet, tint: string, lining = '#a18b62') {
  const curve = arc(w / 2, rise)
  const at = ([u, v]: [number, number], z: number): Point => [x + u, spring + v, z]
  const mid = (curve.length - 1) / 2
  for (let i = 1; i < curve.length; i++) {
    const corner: Point = [x + ((i <= mid ? -1 : 1) * w) / 2, spring + rise, 0]
    k.tri(at(curve[i - 1], 0), at(curve[i], 0), corner, tint)
    sheet(
      k,
      at(curve[i], 0),
      at(curve[i - 1], 0),
      at(curve[i - 1], -depth),
      at(curve[i], -depth),
      lining,
      0.8,
      0.45
    )
  }
}

/** A brick wall with pointed windows cut through its face. */
export function lancetWall(
  k: Kit,
  w: number,
  base: number,
  h: number,
  windows: Lancet[],
  doors: Lancet[] = [],
  bars = 0.42,
  lining = '#a18b62'
) {
  masonry(k, w, base, h, brick, [...windows, ...doors], lining)
  for (const o of windows) {
    glaze(k, o, brick, { bars, lining })
    // The sill is a steep weathered slope, flush with the wall below it.
    const l = o.x - o.w / 2,
      r = o.x + o.w / 2
    sheet(
      k,
      [l, o.sill, 0.02],
      [r, o.sill, 0.02],
      [r, o.sill + o.depth, -o.depth + 0.014],
      [l, o.sill + o.depth, -o.depth + 0.014],
      ochre
    )
  }
  for (const o of doors) corners(k, o, brick, lining)
}

// A round shaft with a moulded base and a bell capital under each hood.
export function shaft(k: Kit, x: number, bottom: number, top: number, r = 0.075, z = 0.085, tint = ochre) {
  k.cyl(x, (bottom + top) / 2, z, r, r, top - bottom, tint, 8)
  k.cyl(x, bottom + 0.05, z, r * 1.2, r * 1.75, 0.1, tint, 8)
  k.cyl(x, top - 0.1, z, r * 1.95, r * 1.05, 0.2, tint, 8)
  k.box(x, top + 0.028, z - 0.02, r * 4.2, 0.062, r * 3.6, pale)
}

export type Stage = { proj: number; top: number; slope?: number }

// A brick buttress on the face of a wall. Each stage ends in a sloped
// stone weathering that meets the narrower stage above, or the wall.
export function buttress(
  k: Kit,
  x: number,
  w: number,
  base: number,
  stages: Stage[],
  { quoins = 0, plinth = 0 }: { quoins?: number; plinth?: number } = {}
) {
  let bottom = base
  stages.forEach(({ proj, top, slope = 0.6 }, i) => {
    const next = stages[i + 1]?.proj ?? 0
    k.box(x, (bottom + top) / 2, proj / 2 - 0.02, w, top - bottom, proj + 0.04, brick)
    const l = x - w / 2 - 0.02,
      r = x + w / 2 + 0.02,
      f = proj + 0.05
    k.box(x, top + 0.035, f / 2, w + 0.04, 0.075, f, pale)
    sheet(
      k,
      [l, top + 0.07, f],
      [r, top + 0.07, f],
      [r, top + slope, next],
      [l, top + slope, next],
      'stone:#a4987f'
    )
    k.tri([r, top + 0.07, f], [r, top + 0.07, next], [r, top + slope, next], pale)
    k.tri([l, top + 0.07, next], [l, top + 0.07, f], [l, top + slope, next], pale)
    // Long and short ochre blocks turn both front corners.
    if (quoins)
      for (let y = bottom + (i ? 0.12 : plinth + 0.2), n = i; y + 0.26 < top; y += 0.3, n++)
        for (const s of sides) {
          const long = n % 2 ? 0.34 : 0.2,
            deep = n % 2 ? 0.2 : 0.34
          k.box(x + s * (w / 2 + 0.008 - long / 2), y + 0.14, proj + 0.004, long, 0.285, 0.022, ochre)
          k.box(x + s * (w / 2 + 0.002), y + 0.14, proj - deep / 2, 0.022, 0.285, deep, ochre)
        }
    bottom = top
  })
  if (plinth) {
    const { proj } = stages[0]
    k.box(x, (base + plinth) / 2, proj / 2 + 0.05, w + 0.2, plinth - base, proj + 0.1, brick)
    k.box(x, plinth + 0.045, proj / 2 + 0.045, w + 0.17, 0.1, proj + 0.12, ochre)
  }
}

// Foiled wheel window. The cusps are circles of glass cut in a stone disc.
export function wheel(k: Kit, x: number, y: number, r: number, foils: number) {
  const disc = (u: number, v: number, z: number, d: number, s: number, tint: string, n = 24) =>
    k.cyl(x + u, y + v, z, s, s, d, tint, n, Math.PI / 2)
  disc(0, 0, 0, 0.16, r * 1.24, pale)
  disc(0, 0, 0.03, 0.16, r * 1.1, ochre)
  disc(0, 0, 0.045, 0.16, r, 'stone:#9c8055')
  disc(0, 0, 0.055, 0.16, r * 0.36, '#343a40', 16)
  for (let i = 0; i < foils; i++) {
    const a = Math.PI / 2 + (2 * Math.PI * i) / foils
    disc(r * 0.62 * Math.cos(a), r * 0.62 * Math.sin(a), 0.055, 0.16, r * 0.29, '#343a40', 14)
  }
}

// Black dial with cream Roman numerals in a stone ring. The hands are fixed.
export function dial(k: Kit, x: number, y: number, r: number) {
  k.at(x, y, 0, 0, () => {
    const cream = '#e6d9a8'
    k.cyl(0, 0, 0.02, r * 1.09, r * 1.09, 0.2, pale, 32, Math.PI / 2)
    k.cyl(0, 0, 0.034, r, r, 0.2, cream, 32, Math.PI / 2)
    k.cyl(0, 0, 0.044, r * 0.94, r * 0.94, 0.2, '#1c1d20', 32, Math.PI / 2)
    const mark = (a: number, u: number, v: number, w: number, h: number, lean = 0) => {
      const c = Math.cos(a),
        s = Math.sin(a)
      k.box(u * c - v * s, u * s + v * c, 0.148, w, h, 0.012, cream, 0, 0, a + lean)
    }
    const hours = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    const size = (l: string) => (l === 'I' ? 0.066 : 0.125) * r
    hours.forEach((label, i) => {
      const a = (-i * Math.PI) / 6
      let u = -[...label].reduce((n, l) => n + size(l), 0) / 2
      for (const l of label) {
        const v = u + size(l) / 2
        if (l === 'I') mark(a, v, r * 0.76, r * 0.034, r * 0.25)
        else
          for (const s of sides)
            mark(a, v + (l === 'V' ? s * r * 0.026 : 0), r * 0.76, r * 0.032, r * 0.26, s * (l === 'V' ? -0.21 : 0.42))
        u += size(l)
      }
    })
    const hand = (a: number, from: number, to: number, w: number, z: number) =>
      k.box((-Math.sin(a) * (from + to)) / 2, (Math.cos(a) * (from + to)) / 2, z, w, to - from, 0.014, '#d9bd6a', 0, 0, a)
    hand(-0.78, -r * 0.12, r * 0.5, r * 0.075, 0.16)
    hand(-2.86, -r * 0.16, r * 0.8, r * 0.05, 0.176)
    k.cyl(0, 0, 0.17, r * 0.06, r * 0.06, 0.05, '#d9bd6a', 10, Math.PI / 2)
  })
}

/** A roof slope as one slab, from the eaves (z, y) up to the ridge (Z, Y). */
export function slope(
  k: Kit,
  left: number,
  right: number,
  [z, y]: [number, number],
  [Z, Y]: [number, number],
  tint = slate,
  thick = 0.12
) {
  const run = Math.hypot(Z - z, Y - y),
    angle = z > Z ? Math.atan2(Y - y, z - Z) : -Math.atan2(Y - y, Z - z)
  const nz = Math.sin(angle),
    ny = Math.cos(angle)
  k.box(
    (left + right) / 2,
    (y + Y) / 2 - (ny * thick) / 2,
    (z + Z) / 2 - (nz * thick) / 2,
    right - left,
    thick,
    run,
    tint,
    angle
  )
}

// Roll and pierced crest of the red terracotta ridge.
export function crest(k: Kit, left: number, right: number, y: number, z: number) {
  k.box((left + right) / 2, y, z, right - left, 0.13, 0.2, ridgeTile)
  const n = Math.round((right - left) / 0.46)
  for (let i = 0; i < n; i++)
    k.box(left + ((i + 0.5) * (right - left)) / n, y + 0.13, z, 0.3, 0.17, 0.05, ridgeTile)
}
