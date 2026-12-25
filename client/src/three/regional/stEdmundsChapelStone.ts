import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { P3 } from './stEdmundsShell'

// Stonework of the 1916 chapel at St Edmund's College. Every opening is a
// real recess: a flush dressed frame with toothed jambs, a moulded splay,
// cusped tracery and glass 20 cm behind the brick face. Local +Z is outdoors.
export const chapelStone = 'portland:#efe5cf'
const shaded = 'portland:#cfc4aa',
  weathered = 'portland:#a9a290',
  came = 'metal:#3b3e40'

/** Clear width between the jambs, sill, springing, height above it and pitch at the crown. */
export type Arch = { w: number; sill: number; spring: number; rise: number; slope: number }

// A four-centred arch reads as a tight haunch running into a nearly
// straight crown. The same parameters give matching points on each order.
function arc({ w, sill, spring, rise, slope }: Arch): Vec2[] {
  const n = rise ? 7 : 1
  const half = Array.from({ length: n }, (_, i): Vec2 => {
    const t = i / n,
      s = 1 - t
    const x2 = w * 0.27
    return [
      s * s * s * (w / 2) + 3 * s * s * t * (w / 2) + 3 * s * t * t * x2,
      spring +
        3 * s * s * t * rise * 0.74 +
        3 * s * t * t * Math.max(rise * 0.6, rise - x2 * slope) +
        t * t * t * rise,
    ]
  })
  return [
    [-w / 2, sill],
    ...half.map(([x, y]): Vec2 => [-x, y]),
    [0, spring + rise],
    ...half.reverse(),
    [w / 2, sill],
  ]
}
const grow = (a: Arch, d: number): Arch => ({
  ...a,
  w: a.w + 2 * d,
  rise: a.rise && a.rise + d,
  spring: a.spring + (a.rise ? 0 : d),
})

/** Flat wall with openings, triangulated in the local wall plane. */
export function cutFace(k: Kit, outline: Vec2[], holes: Vec2[][], finish: string, z = 0) {
  const rings = [outline, ...holes].map((ring) => ring.map((p) => new Vector2(...p)))
  const flat = rings.flat()
  for (const ids of ShapeUtils.triangulateShape(rings[0], rings.slice(1))) {
    const [a, b, c] = ids.map((i) => flat[i])
    const turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    if (Math.abs(turn) < 1e-9) continue
    const [p, q, r] = turn > 0 ? [a, b, c] : [a, c, b]
    k.tri([p.x, p.y, z], [q.x, q.y, z], [r.x, r.y, z], finish)
  }
}

/** Solid of constant section in the wall plane, from z0 (back) to z1 (front). */
export function prism(k: Kit, ring: Vec2[], z0: number, z1: number, finish: string) {
  cutFace(k, ring, [], finish, z1)
  cutFace(k, ring, [], finish, z0)
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    k.tri([...p, z0], [...q, z0], [...q, z1], finish, [
      [0, 0],
      [d, 0],
      [d, z1 - z0],
    ])
    k.tri([...p, z0], [...q, z1], [...p, z1], finish, [
      [0, 0],
      [d, z1 - z0],
      [0, z1 - z0],
    ])
  })
}

function band(k: Kit, inner: Vec2[], zi: number, outer: Vec2[], zo: number, finish: string) {
  for (let i = 1; i < inner.length; i++) {
    const a: P3 = [...inner[i - 1], zi],
      b: P3 = [...inner[i], zi],
      c: P3 = [...outer[i], zo],
      d: P3 = [...outer[i - 1], zo]
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
}

export type Opening = Arch & {
  x: number
  lights: number
  /** Width of the flush dressed frame and of the splay inside it. */
  frame: number
  splay: number
  /** Extra reach of alternate jamb stones. */
  tooth: number
  /** Rectangular leading, as columns and rows in each light. */
  leads?: Vec2
}

/** Outline to remove from the brickwork, in the same wall frame. */
export const reveal = (o: Opening): Vec2[] => arc(grow(o, o.splay)).map(([x, y]): Vec2 => [x + o.x, y])

function jambs(k: Kit, o: Arch, frame: number, tooth: number, from: number, to: number) {
  const n = Math.max(2, Math.round((to - from) / 0.27)),
    h = (to - from) / n
  for (let i = 0; i < n; i += 2)
    for (const s of [-1, 1])
      k.box(
        s * (o.w / 2 + frame + tooth / 2 - 0.006),
        from + (i + 0.5) * h,
        0.006,
        tooth + 0.012,
        h,
        0.032,
        chapelStone
      )
}

/** Dressed frame around an arch. Leaves the reveal open at depth zb. */
function surround(k: Kit, o: Arch, frame: number, splay: number, tooth: number, zb: number) {
  const edge = grow(o, splay)
  band(k, arc(edge), 0.022, arc(grow(o, splay + frame)), 0.022, chapelStone)
  // Outside return of the frame, so its projection catches the light.
  band(k, arc(grow(o, splay + frame)), 0.022, arc(grow(o, splay + frame)), -0.01, shaded)
  const mid = grow(o, splay * 0.42)
  band(k, arc(mid), -0.055, arc(edge), 0.022, shaded)
  band(k, arc(grow(o, splay * 0.3)), -0.062, arc(mid), -0.055, chapelStone)
  band(k, arc(o), zb, arc(grow(o, splay * 0.3)), -0.062, chapelStone)
  jambs(k, edge, frame, tooth, o.sill, o.spring)
}

export function chapelWindow(k: Kit, o: Opening) {
  k.at(o.x, 0, 0, 0, () => {
    const { w, sill, spring, rise, lights, frame, splay } = o
    // Narrow lights sit nearer the face, so they still read obliquely.
    const zs = w < 0.7 ? -0.098 : -0.115,
      zg = w < 0.7 ? -0.145 : -0.19
    surround(k, o, frame, splay, o.tooth, zg)
    const full = w + 2 * (splay + frame)
    k.box(0, sill - 0.055, -0.04, full + 0.02, 0.13, 0.25, weathered, 0.21)
    const top = spring + rise
    k.box(0, (sill + top) / 2, zg - 0.012, w, top - sill, 0.024, o.leads ? 'glass:#6d7c86' : 'leaded:#5a6672')
    const crownRing = arc(o)
    const crown = (x: number) => {
      for (let i = 2; i < crownRing.length - 1; i++) {
        const [a, p] = crownRing[i - 1],
          [b, q] = crownRing[i]
        if (x <= b) return b - a < 1e-6 ? q : p + ((q - p) * (x - a)) / (b - a)
      }
      return spring
    }
    const pitch = w / lights,
      bar = Math.min(0.085, pitch * 0.17)
    for (let j = 1; j < lights; j++) {
      const x = (j - lights / 2) * pitch,
        h = crown(x) - sill
      k.box(x, sill + h / 2, zs - 0.026, bar, h, 0.1, chapelStone)
      k.box(x, sill + h / 2, zs + 0.03, bar * 0.45, h, 0.03, chapelStone)
    }
    // Heads of the lights. Cusps bite into a pointed arch, and the cut
    // stone fills everything between that edge and the main arch.
    for (let j = 0; j < lights; j++) {
      const c = (j + 0.5 - lights / 2) * pitch,
        r = pitch / 2
      const foot = rise ? Math.min(crown(c - r + 0.001), crown(c + r - 0.001)) - r * 0.35 : top - r * 1.25
      const tip = (rise ? Math.min(crown(c), top) : top) - 0.055
      const n = 12
      const lower = (s: number) => {
        const a = Math.abs(s)
        const cusp = 0.15 * r * Math.max(0, 1 - Math.abs(a - 0.56) / 0.2)
        return foot + (tip - foot) * (1 - a ** 1.75) - cusp
      }
      for (let i = 0; i < n; i++) {
        const s = (i / n) * 2 - 1,
          t = ((i + 1) / n) * 2 - 1
        const a = c + s * r,
          b = c + t * r,
          ya = lower(s),
          yb = lower(t)
        const A: P3 = [a, ya, zs],
          B: P3 = [b, yb, zs],
          C: P3 = [b, Math.max(yb, crown(b)), zs],
          D: P3 = [a, Math.max(ya, crown(a)), zs]
        k.tri(A, B, C, chapelStone)
        k.tri(A, C, D, chapelStone)
        k.tri([a, ya, zg], [b, yb, zg], B, shaded)
        k.tri([a, ya, zg], B, A, shaded)
      }
      if (!o.leads) continue
      const [cols, rows] = o.leads
      for (let i = 1; i < cols; i++)
        k.box(c + (i / cols - 0.5) * pitch, (sill + tip) / 2, zg + 0.004, 0.011, tip - sill, 0.012, came)
      for (let i = 1; i < rows; i++)
        k.box(c, sill + ((tip - sill) * i) / rows, zg + 0.005, pitch - bar, 0.011, 0.012, came)
    }
  })
}

const oak = '#4b3426',
  dark = '#33241b',
  iron = 'metal:#2c2926'

/** Porch doorway. y0 is the threshold, w and rise describe the oak leaf. */
export const porchDoor = (y0: number): Arch => ({
  w: 1.02,
  sill: y0,
  spring: y0 + 1.5,
  rise: 0.56,
  slope: 0.48,
})
export const doorReveal = (o: Arch) => arc(grow(o, 0.13))
export function chapelDoor(k: Kit, o: Arch) {
  const zb = -0.24
  surround(k, o, 0.15, 0.13, 0.17, zb)
  const top = o.spring + o.rise
  // Bases of the two moulded orders.
  for (const s of [-1, 1]) k.box(s * (o.w / 2 + 0.07), o.sill + 0.1, -0.075, 0.15, 0.2, 0.2, chapelStone)
  k.box(0, (o.sill + top) / 2, zb - 0.03, o.w, top - o.sill, 0.06, oak)
  const ring = arc(o)
  const crown = (x: number) => {
    for (let i = 2; i < ring.length - 1; i++) {
      const [a, p] = ring[i - 1],
        [b, q] = ring[i]
      if (x <= b) return b - a < 1e-6 ? q : p + ((q - p) * (x - a)) / (b - a)
    }
    return o.spring
  }
  // Traceried oak leaf. Six panels between moulded muntins, small cusped
  // heads on the lock rail and again under the arch.
  const n = 6,
    pitch = o.w / n,
    rail = o.sill + 1.42
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * pitch
    const h = crown(Math.max(-o.w / 2 + 0.02, Math.min(o.w / 2 - 0.02, x))) - o.sill
    k.box(x, o.sill + h / 2, zb + 0.013, 0.036, h, 0.032, dark)
  }
  for (const y of [o.sill + 0.17, rail + 0.075]) k.box(0, y, zb + 0.012, o.w, 0.034, 0.03, dark)
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5 - n / 2) * pitch
    for (const y of [rail, Math.min(rail + 0.5, crown(c) - 0.09)])
      for (const s of [-1, 1]) {
        const e: P3 = [c + (s * pitch) / 2, y - 0.075, zb + 0.022],
          f: P3 = [c + (s * pitch) / 2, y + 0.06, zb + 0.022],
          g: P3 = [c, y + 0.06, zb + 0.022]
        k.tri(...(s > 0 ? ([e, f, g] as const) : ([e, g, f] as const)), dark)
      }
  }
  k.box(0, o.sill + 0.085, zb + 0.02, o.w, 0.15, 0.022, iron)
  k.box(0.37, o.sill + 1.02, zb + 0.032, 0.07, 0.2, 0.02, iron)
  for (let i = 0; i < 8; i++) {
    const p = (a: number): P3 => [0.37 + 0.052 * Math.sin(a), o.sill + 0.99 + 0.052 * Math.cos(a), zb + 0.056]
    k.rod(...p((i * Math.PI) / 4), ...p(((i + 1) * Math.PI) / 4), 0.009, iron, 4)
  }
  k.box(0, o.sill - 0.03, -0.08, o.w + 0.36, 0.08, 0.36, weathered)
}

/** Eight looped petals on a tapering shaft. Origin at the apex of the coping. */
export function wheelCross(k: Kit) {
  const tone = 'portland:#8f8873'
  k.box(0, 0.06, 0, 0.36, 0.24, 0.4, chapelStone)
  k.cyl(0, 0.25, 0, 0.1, 0.17, 0.18, tone, 8)
  k.cyl(0, 0.42, 0, 0.055, 0.1, 0.18, tone, 8)
  const y0 = 0.74,
    steps = 7
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    const p = (i: number): P3 => {
      const t = (i / steps) * 2 * Math.PI
      const r = 0.2 - 0.155 * Math.cos(t),
        s = 0.088 * Math.sin(t) * (0.55 + r * 1.75)
      return [r * Math.sin(a) + s * Math.cos(a), y0 + r * Math.cos(a) - s * Math.sin(a), 0]
    }
    for (let i = 0; i < steps; i++) k.rod(...p(i), ...p(i + 1), 0.029, tone, 4)
  }
  k.cyl(0, y0, 0, 0.066, 0.066, 0.1, tone, 8, Math.PI / 2)
}

/** Cast-iron rainwater pipe with its hopper, on the face of a wall. */
export function rainPipe(k: Kit, x: number, top: number, bottom: number, hopper = true) {
  const black = 'enamel:#25272a'
  if (hopper) {
    k.box(x, top - 0.06, 0.115, 0.25, 0.1, 0.2, black)
    k.box(x, top - 0.18, 0.1, 0.17, 0.16, 0.16, black)
  }
  k.cyl(x, (top - 0.2 + bottom) / 2, 0.085, 0.045, 0.045, top - 0.2 - bottom, black, 8)
  for (let y = top - 0.5; y > bottom + 0.4; y -= 1.75) k.box(x, y, 0.07, 0.17, 0.055, 0.11, black)
}
