import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lamplit, type P3 } from './stEdmundsShell'

// Stonework of the 1916 chapel at St Edmund's College. Every opening is a
// real recess: a flush dressed frame with toothed jambs, a moulded splay,
// branching tracery and glass 10 to 20 cm behind the brick face. Local +Z is
// outdoors.
export const chapelStone = 'portland:#efe5cf'
const shaded = 'portland:#cfc4aa',
  weathered = 'portland:#a9a290',
  came = 'metal:#3b3e40'

/** Clear width between the jambs, sill, springing, height above it and pitch at the crown. */
export type Arch = {
  w: number
  sill: number
  spring: number
  rise: number
  slope: number
  /** Facets in half the arch. */
  steps?: number
}

// A four-centred arch reads as a tight haunch running into a nearly
// straight crown. The same parameters give matching points on each order.
function arc({ w, sill, spring, rise, slope, steps = 7 }: Arch): Vec2[] {
  const n = rise ? steps : 1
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
/** Height of the arch above any point between its jambs. */
function soffit(o: Arch) {
  const ring = arc(o).slice(1, -1)
  return (x: number) => {
    const u = Math.max(-o.w / 2, Math.min(o.w / 2, x))
    for (let i = 1; i < ring.length; i++) {
      const [a, p] = ring[i - 1],
        [b, q] = ring[i]
      if (u <= b) return b - a < 1e-6 ? q : p + ((q - p) * (u - a)) / (b - a)
    }
    return o.spring
  }
}

/** Anticlockwise triangles of a flat outline with holes. */
export function triangles(outline: Vec2[], holes: Vec2[][] = []): [Vec2, Vec2, Vec2][] {
  const rings = [outline, ...holes].map((ring) => ring.map((p) => new Vector2(...p)))
  const flat = [outline, ...holes].flat()
  return ShapeUtils.triangulateShape(rings[0], rings.slice(1)).flatMap((ids) => {
    const [a, b, c] = ids.map((i) => flat[i])
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(turn) < 1e-9) return []
    return [turn > 0 ? [a, b, c] : [a, c, b]]
  })
}

/** Flat wall with openings, triangulated in the local wall plane. */
export function cutFace(k: Kit, outline: Vec2[], holes: Vec2[][], finish: string, z = 0) {
  for (const [p, q, r] of triangles(outline, holes)) k.tri([...p, z], [...q, z], [...r, z], finish)
}

/** Skin through rings of corners. at(j, i) must repeat after `sides`. Several finishes make a mottled face. */
export function skin(
  k: Kit,
  rings: number,
  sides: number,
  at: (j: number, i: number) => P3,
  ...finish: string[]
) {
  const face = (a: P3, b: P3, c: P3, n: number) => {
    const [p, q] = [b, c].map((v) => v.map((n, i) => n - a[i]))
    const area = Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0])
    if (area > 1e-7) k.tri(a, b, c, finish[n % finish.length])
  }
  for (let j = 1; j < rings; j++)
    for (let i = 0; i < sides; i++) {
      const p = at(j - 1, i),
        r = at(j, i + 1)
      face(p, at(j - 1, i + 1), r, 5 * i + 3 * j)
      face(p, r, at(j, i), 7 * i + 2 * j + 1)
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
  /** Panes across each light, for clear glass in rectangular leading. */
  panes?: number
  glass?: string
  /** Light with a lamplit room behind some of its panes, counted from the left. */
  lit?: number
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
    const { w, sill, spring, rise, slope, lights, frame, splay } = o
    // Narrow lights sit nearer the face, so they still read obliquely.
    const zs = w < 0.7 ? -0.075 : -0.115,
      zg = w < 0.7 ? -0.11 : -0.19
    surround(k, o, frame, splay, o.tooth, zg)
    const full = w + 2 * (splay + frame)
    k.box(0, sill - 0.055, -0.04, full + 0.02, 0.13, 0.25, weathered, 0.21)
    const crown = soffit(o)
    const bar = Math.min(0.11, (w / lights) * 0.24),
      clear = (w - (lights - 1) * bar) / lights
    cutFace(k, arc(o), [], o.panes ? 'glass:#2b3033' : 'leaded:#5a6672', zg)
    for (let j = 1; j < lights; j++) {
      // Chamfered mullion, running up into the main arch.
      const x = j * (clear + bar) - bar / 2 - w / 2,
        section: Vec2[] = [
          [-bar / 2, zg],
          [-bar / 2, zs - 0.012],
          [-bar * 0.2, zs + 0.03],
          [bar * 0.2, zs + 0.03],
          [bar / 2, zs - 0.012],
          [bar / 2, zg],
        ]
      const top = crown(x) + 0.02
      for (let i = 1; i < section.length; i++) {
        const [[a, p], [b, q]] = [section[i - 1], section[i]]
        const tint = i === 1 || i === 5 ? shaded : chapelStone
        k.tri([x + a, sill, p], [x + b, sill, q], [x + b, top, q], tint)
        k.tri([x + a, sill, p], [x + b, top, q], [x + a, top, p], tint)
      }
    }
    for (let j = 0; j < lights; j++) {
      const c = clear / 2 + j * (clear + bar) - w / 2
      // Each light has its own low head. A stone bar follows it and leaves
      // open eyelets wherever the main arch stands well above.
      const head = clear * (rise ? 0.9 * slope : 0.62)
      const foot = Math.min(
        crown(c) - (rise ? 0.1 : 0.07) - head,
        crown(c - clear / 2 + 0.012),
        crown(c + clear / 2 - 0.012)
      )
      const light: Arch = {
        w: clear,
        sill,
        spring: foot,
        rise: head,
        slope: slope || 0.7,
        steps: Math.min(5, o.steps ?? 5),
      }
      const inner = arc(light)
        .slice(1, -1)
        .map(([x, y]): Vec2 => [c + x, y])
      const outer = arc(grow(light, 0.05))
        .slice(1, -1)
        .map(([x, y]): Vec2 => {
          const main = crown(c + x)
          return [c + x, rise && main - y > 0.06 ? y : main + 0.02]
        })
      band(k, inner, zs, outer, zs, chapelStone)
      band(k, inner, zg, inner, zs, shaded)
      if (!o.panes) continue
      const tip = foot + head,
        quarry = 0.155
      cutFace(k, [[c - clear / 2, sill], ...inner, [c + clear / 2, sill]], [], o.glass!, zg + 0.004)
      if (o.lit === j) {
        // All but one pane across, three rows high above the bottom row.
        const x = c - clear / 2 + clear / o.panes,
          y = sill + quarry
        const glow: Vec2[] = [
          [x, y],
          [c + clear / 2, y],
          [c + clear / 2, y + 3 * quarry],
          [x, y + 3 * quarry],
        ]
        cutFace(k, glow, [], lamplit, zg + 0.008)
      }
      const lead = (x: number, y: number, a: number, b: number) => {
        const ring = [
          [x - a, y - b],
          [x + a, y - b],
          [x + a, y + b],
          [x - a, y + b],
        ].map(([u, v]): P3 => [u, v, zg + 0.012])
        k.tri(ring[0], ring[1], ring[2], came)
        k.tri(ring[0], ring[2], ring[3], came)
      }
      for (let i = 1; i < o.panes; i++)
        lead(c + (i / o.panes - 0.5) * clear, (sill + tip) / 2, 0.006, (tip - sill) / 2)
      for (let y = sill + quarry; y < tip - 0.03; y += quarry) lead(c, y, clear / 2, 0.006)
    }
  })
}

const oak = '#3f2a1c',
  edge = '#6d4e38',
  dark = '#241811',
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
  const crown = soffit(o)
  // Traceried oak leaf. Five panels between muntins with a worn, paler arris,
  // cusped heads at the lock rail, two tiers of tracery above and a carved
  // band. The muntins stop on the plain kick rail.
  const n = 5,
    pitch = (o.w - 0.06) / n,
    rail = o.sill + 1.42,
    z = zb + 0.004
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * pitch,
      stile = i % n === 0
    const foot = o.sill + (stile ? 0 : 0.175),
      h = crown(stile ? x * 0.96 : x) - foot
    k.box(x, foot + h / 2, zb + 0.012, stile ? 0.06 : 0.026, h, stile ? 0.02 : 0.036, stile ? dark : oak)
    if (!stile) k.box(x, foot + h / 2, zb + 0.03, 0.008, h, 0.008, edge)
  }
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5 - n / 2) * pitch,
      r = pitch / 2 - 0.012
    // Spandrels cut back to an ogee point over each panel.
    const cusps = (y: number, x: number, half: number, h: number) => {
      for (const s of [-1, 1]) {
        const at = (u: number, v: number): P3 => [x + s * u * half, y + v * h, z + 0.008]
        k.tri(at(1, -0.9), at(1, 0.35), at(0.62, 0), dark)
        k.tri(at(0.62, 0), at(1, 0.35), at(0, 0.35), dark)
        k.tri(at(1, 0.35), at(0.16, 0.5), at(0, 0.35), dark)
        k.tri(at(0.16, 0.5), at(0, 1.1), at(0, 0.35), dark)
      }
    }
    const high = crown(c) - 0.035
    cusps(rail, c, r, 0.085)
    k.box(c, (rail + 0.1 + high) / 2, z + 0.006, 0.014, high - rail - 0.1, 0.014, dark)
    for (const y of [rail + 0.27, high - 0.06]) for (const s of [-1, 1]) cusps(y, c + (s * r) / 2, r / 2, 0.06)
    // Quatrefoil in the band over the kick rail.
    k.box(c, o.sill + 0.25, z + 0.002, 2 * r, 0.13, 0.012, dark)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const at = (u: number, v: number): P3 => [c + u * r, o.sill + 0.25 + v * 0.06, z + 0.012]
        k.tri(at(0, 0), at(s * 0.86, t * 0.35), at(s * 0.35, t * 0.86), oak)
      }
  }
  k.box(0, o.sill + 0.09, zb + 0.012, o.w, 0.17, 0.024, '#241c18')
  k.box(0.37, o.sill + 1.02, zb + 0.032, 0.07, 0.2, 0.02, iron)
  for (let i = 0; i < 8; i++) {
    const p = (a: number): P3 => [0.37 + 0.052 * Math.sin(a), o.sill + 0.99 + 0.052 * Math.cos(a), zb + 0.056]
    k.rod(...p((i * Math.PI) / 4), ...p(((i + 1) * Math.PI) / 4), 0.009, iron, 4)
  }
  k.box(0, o.sill - 0.03, -0.08, o.w + 0.36, 0.08, 0.36, weathered)
}

/** Three leaf arms and four heart-shaped loops on a flared shaft. Origin at the apex of the coping. */
export function wheelCross(k: Kit) {
  const tone = 'portland:#8f8873'
  k.box(0, 0.06, 0, 0.36, 0.24, 0.4, weathered)
  const bell = [
    [0.18, 0.2],
    [0.25, 0.185],
    [0.3, 0.15],
    [0.35, 0.115],
    [0.43, 0.095],
    [0.62, 0.07],
    [0.8, 0.045],
  ]
  skin(
    k,
    bell.length,
    8,
    (j, i) => {
      const t = ((i + 0.5) * Math.PI) / 4
      return [bell[j][1] * Math.sin(t), bell[j][0], bell[j][1] * Math.cos(t)]
    },
    tone
  )
  const hub = 0.76
  // Turn a point r out along a spoke and s across it into the wall plane.
  const spoke = (a: number, r: number, s: number, z: number): P3 => [
    r * Math.sin(a) + s * Math.cos(a),
    hub + r * Math.cos(a) - s * Math.sin(a),
    z,
  ]
  const arm = [
    [0, 0.03, 0.05],
    [0.22, 0.05, 0.055],
    [0.31, 0.064, 0.06],
    [0.36, 0.042, 0.045],
    [0.395, 0, 0],
  ]
  for (const a of [-Math.PI / 2, 0, Math.PI / 2])
    skin(
      k,
      arm.length,
      4,
      (j, i) => {
        const t = (i * Math.PI) / 2,
          [r, w, d] = arm[j]
        return spoke(a, r, w * Math.sin(t), d * Math.cos(t))
      },
      tone
    )
  // Half of a loop: distance out, distance across and half-width of the bar.
  // It is thickest round the lobe and dips at the cleft on its axis.
  const half: P3[] = [
    [0.13, 0.045, 0.047],
    [0.2, 0.077, 0.052],
    [0.262, 0.096, 0.055],
    [0.306, 0.097, 0.055],
    [0.333, 0.08, 0.052],
    [0.337, 0.054, 0.045],
    [0.333, 0.026, 0.036],
  ]
  const loop: P3[] = [
    [0.085, 0, 0.036],
    ...half,
    [0.323, 0, 0.03],
    ...half.map(([r, s, w]): P3 => [r, -s, w]).reverse(),
  ]
  const m = loop.length
  for (const q of [1, 3, 5, 7])
    skin(
      k,
      m + 1,
      6,
      (j, i) => {
        const [r, s, w] = loop[j % m],
          [a, b] = loop[(j + m - 1) % m],
          [c, d] = loop[(j + 1) % m]
        const l = Math.hypot(c - a, d - b),
          t = ((i + 0.5) * Math.PI) / 3,
          out = w * Math.sin(t)
        return spoke((q * Math.PI) / 4, r + ((d - b) * out) / l, s - ((c - a) * out) / l, 0.06 * Math.cos(t))
      },
      tone
    )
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
