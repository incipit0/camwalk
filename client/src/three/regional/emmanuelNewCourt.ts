import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { panel, sheet, type Point } from '../blocks/botolphMasonry'
import { spray } from '../XuGarden'

// Shared masonry, joinery and planting for the north and east sides of New
// Court, Emmanuel College. Colours are estimates from the photographs in the
// three site records (w161131046, w161131059, w161131063).
export const render = 'plaster:#d8b8a4'
export const dressing = 'stone:#b89c80'
export const label = 'stone:#8f7a66'
export const slate = 'slate:#909198'
export const white = '#fff9e8'
export const lead = 'metal:#6d6f70'
export const iron = 'metal:#272722'
export const box = ['#7f9a68', '#8fa873', '#a3b983']
const pane = 'glass:#53616a'
const sides = [-1, 1]

// The rubble scan has rock-faced blocks half a metre long. These walls are
// thin courses of pale limestone, so draw out the stock scan on their upright
// faces instead: about 38 cm by 8 cm, with the same lime joints.
export const limestone = (tint: string) => 'stock:' + tint
export function thinCourses(k: Kit): Kit {
  const fine = Object.create(k) as Kit
  fine.tri = (a, b, c, tint, uv, shade) => {
    if (!tint.startsWith('stock:')) return k.tri(a, b, c, tint, uv, shade)
    const flat = uv ?? [a, b, c].map((p): [number, number] => [p[0], p[1]])
    k.tri(
      a,
      b,
      c,
      tint,
      flat.map(([u, v]): [number, number] => [u * 0.58, v * 0.94]),
      shade
    )
  }
  return fine
}

export const along = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]

// A flat roof slope from its eaves AB to any further points in order. Run the
// slates up the fall whatever the compass bearing, with the outside facing up.
export function slope(k: Kit, points: Point[], tint: string) {
  const [a, b] = points
  const run = Math.hypot(b[0] - a[0], b[2] - a[2])
  const u: Point = [(b[0] - a[0]) / run, 0, (b[2] - a[2]) / run]
  const uv = points.map((p): [number, number] => {
    const d: Point = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
    const s = d[0] * u[0] + d[2] * u[2]
    return [s, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - s * s))]
  })
  for (let i = 2; i < points.length; i++) {
    const p = points[i - 1],
      q = points[i]
    const up = (p[2] - a[2]) * (q[0] - a[0]) - (p[0] - a[0]) * (q[2] - a[2])
    if (up > 0) k.tri(a, p, q, tint, [uv[0], uv[i - 1], uv[i]])
    else k.tri(a, q, p, tint, [uv[0], uv[i], uv[i - 1]])
  }
}

// Offset every wall of a convex, clockwise plan towards the inside.
export function inset(ring: Vec2[], d: number) {
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u: Vec2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    return { p: [a[0] + u[1] * d, a[1] - u[0] * d] as Vec2, u }
  })
  return lines.map((m, i): Vec2 => {
    const l = lines[(i + lines.length - 1) % lines.length]
    const det = l.u[0] * m.u[1] - l.u[1] * m.u[0]
    const t = ((m.p[0] - l.p[0]) * m.u[1] - (m.p[1] - l.p[1]) * m.u[0]) / det
    return [l.p[0] + t * l.u[0], l.p[1] + t * l.u[1]]
  })
}

export type Arch = { x: number; half: number; spring: number; rise: number; tudor?: boolean }

// The Tudor doors have a tight curve at each side and a slight point. The
// arches of the passage are semicircles.
export function profile({ x, half, spring, rise, tudor }: Arch, n = 14): Vec2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n,
      c = Math.cos(a)
    const curve = 0.88 * (1 - Math.abs(c) ** 2.7) ** 0.56 + 0.12 * (1 - Math.abs(c))
    return [x - half * c, spring + rise * (tudor ? curve : Math.sin(a))]
  })
}

// The square hole behind an arch clears its crown by a few centimetres.
const clearance = 0.03
export const archOpening = (arch: Arch, sill: number, depth: number) => ({
  x: arch.x,
  w: 2 * arch.half,
  sill,
  head: arch.spring + arch.rise + clearance,
  depth,
})

// Turn the square opening left by masonry() into an arch: fill the spandrels
// flush with the wall, then line the curved soffit back to the given depth.
export function archHead(k: Kit, arch: Arch, depth: number, wall: string, lining: string, front = true) {
  const p = profile(arch),
    top = arch.spring + arch.rise + clearance
  let run = 0
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      [c, d] = p[i]
    if (front) sheet(k, [a, b, 0], [c, d, 0], [c, top, 0], [a, top, 0], wall)
    const end = run + Math.hypot(c - a, d - b)
    const uv: [number, number][] = [
      [run, 0],
      [end, 0],
      [end, depth],
      [run, depth],
    ]
    k.tri([a, b, 0], [a, b, -depth], [c, d, -depth], lining, [uv[0], uv[3], uv[2]])
    k.tri([a, b, 0], [c, d, -depth], [c, d, 0], lining, [uv[0], uv[2], uv[1]])
    run = end
  }
}

// A filled arch, from the threshold to the underside of its curve.
export function archPanel(k: Kit, arch: Arch, base: number, z: number, tint: string) {
  const { x, half, spring } = arch
  panel(k, x, (base + spring) / 2, z, 2 * half, spring - base, tint)
  const p = profile(arch)
  for (let i = 1; i < p.length; i++) k.tri([x, spring, z], [...p[i], z], [...p[i - 1], z], tint)
}

// A moulding of short lengths following the curve, d outside its edge.
export function archMould(k: Kit, arch: Arch, d: number, z: number, w: number, depth: number, tint: string) {
  const p = profile({ ...arch, half: arch.half + d, rise: arch.rise + d })
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      [c, e] = p[i]
    k.box(
      (a + c) / 2,
      (b + e) / 2,
      z,
      Math.hypot(c - a, e - b) + w * 0.42,
      w,
      depth,
      tint,
      0,
      0,
      Math.atan2(e - b, c - a)
    )
  }
}

// Label moulds stand over every square window. They drop a third of a metre
// at the ends and turn outwards to a small stop.
export function hood(k: Kit, x: number, head: number, w: number) {
  k.box(x, head + 0.22, 0.068, w + 0.66, 0.087, 0.176, label)
  k.box(x, head + 0.151, 0.039, w + 0.545, 0.063, 0.118, dressing)
  for (const s of sides) {
    const u = x + s * (w / 2 + 0.275)
    k.box(u, head + 0.021, 0.047, 0.083, 0.33, 0.134, label)
    k.box(u + s * 0.036, head - 0.169, 0.061, 0.179, 0.073, 0.162, label)
  }
}

export const light = 0.505
export const mullion = 0.115
export const jamb = 0.15
export const pairWidth = (lights: number) => lights * light + (lights - 1) * mullion
export const tudorOpening = (x: number, lights: number, sill: number, head: number) => ({
  x,
  w: pairWidth(lights) + 2 * jamb,
  sill: sill - 0.09,
  head: head + 0.1,
  depth: 0.2,
})

// Each light has its own vertical sash, one pane wide and four high, behind
// splayed stone jambs. 7018271 and 7818082 show the same joinery on both sides.
export function tudorWindow(k: Kit, x: number, sill: number, head: number, lights: number, curtain = 0) {
  const w = pairWidth(lights),
    h = head - sill,
    y = (sill + head) / 2
  const r = w / 2,
    outer = r + jamb,
    back = -0.18
  for (const s of sides) {
    const a: Point = [x + s * outer, sill - 0.09, 0.004],
      b: Point = [x + s * r, sill, back]
    const c: Point = [x + s * r, head, back],
      d: Point = [x + s * outer, head + 0.1, 0.004]
    if (s < 0) sheet(k, a, b, c, d, dressing, 1, 0.94)
    else sheet(k, b, a, d, c, dressing, 1, 0.94)
  }
  sheet(
    k,
    [x - outer, sill - 0.09, 0.004],
    [x + outer, sill - 0.09, 0.004],
    [x + r, sill, back],
    [x - r, sill, back],
    dressing
  )
  sheet(
    k,
    [x - r, head, back],
    [x + r, head, back],
    [x + outer, head + 0.1, 0.004],
    [x - outer, head + 0.1, 0.004],
    label,
    0.7,
    0.86
  )
  k.box(x, sill - 0.12, 0.024, w + 0.42, 0.075, 0.123, dressing)
  for (let i = 0; i < lights; i++) {
    const u = x + (i - (lights - 1) / 2) * (light + mullion)
    panel(k, u, y, back + 0.005, light, h, pane)
    for (const s of sides) k.box(u + s * (light / 2 - 0.021), y, back + 0.026, 0.045, h, 0.052, white)
    k.box(u, head - 0.026, back + 0.026, light - 0.08, 0.056, 0.05, white)
    k.box(u, sill + 0.047, back + 0.026, light - 0.08, 0.098, 0.05, white)
    k.box(u, y + 0.024, back + 0.036, light - 0.08, 0.043, 0.066, white)
    for (const s of sides) panel(k, u, y + 0.03 + s * h * 0.236, back + 0.027, light - 0.085, 0.024, white)
    if (curtain && (i || curtain > 1))
      panel(k, u + (i ? 1 : -1) * 0.145, y + 0.05, back + 0.011, 0.13, h - 0.2, '#bfb8a8')
  }
  if (lights > 1) k.box(x, y, back + 0.058, mullion, h, 0.13, dressing)
  hood(k, x, head, w)
}

// Stone mullions and transoms with rectangular leaded lights. The leads run
// behind the stonework, a hand's breadth apart.
export function mullioned(
  k: Kit,
  x: number,
  w: number,
  sill: number,
  head: number,
  lights: number,
  transoms: number[],
  stone: string,
  depth: number
) {
  const h = head - sill,
    y = (sill + head) / 2,
    z = -depth
  const r = w / 2,
    outer = r + 0.13
  for (const s of sides) {
    const a: Point = [x + s * outer, sill - 0.07, 0.004],
      b: Point = [x + s * r, sill, z]
    const c: Point = [x + s * r, head, z],
      d: Point = [x + s * outer, head + 0.1, 0.004]
    if (s < 0) sheet(k, a, b, c, d, stone, 1, 0.94)
    else sheet(k, b, a, d, c, stone, 1, 0.94)
    k.box(x + s * (outer + 0.045), y, 0.009, 0.11, h + 0.35, 0.032, stone)
  }
  sheet(
    k,
    [x - outer, sill - 0.07, 0.004],
    [x + outer, sill - 0.07, 0.004],
    [x + r, sill, z],
    [x - r, sill, z],
    stone
  )
  sheet(
    k,
    [x - r, head, z],
    [x + r, head, z],
    [x + outer, head + 0.1, 0.004],
    [x - outer, head + 0.1, 0.004],
    stone,
    0.7,
    0.86
  )
  k.box(x, head + 0.155, 0.012, w + 0.48, 0.12, 0.042, stone)
  k.box(x, sill - 0.105, 0.029, w + 0.48, 0.085, 0.121, stone)
  panel(k, x, y, z + 0.006, w, h, 'glass:#4a545a', 1, 0.88)
  const pitch = w / lights
  for (let i = 0; i < lights; i++)
    for (let j = 1; j < 4; j++) panel(k, x + (i + j / 4) * pitch - r, y, z + 0.013, 0.014, h, lead)
  const rows = Math.round(h / 0.193)
  for (let j = 1; j < rows; j++) panel(k, x, sill + (h * j) / rows, z + 0.015, w, 0.014, lead)
  for (let i = 1; i < lights; i++) k.box(x + i * pitch - r, y, z + 0.082, 0.1, h, 0.15, stone)
  for (const t of transoms) k.box(x, t, z + 0.089, w, 0.095, 0.158, stone)
}

export const mullionedOpening = (x: number, w: number, sill: number, head: number, depth: number) => ({
  x,
  w: w + 0.26,
  sill: sill - 0.07,
  head: head + 0.1,
  depth: depth + 0.02,
})

// Copper bracket lantern as over the passage arch in P9042335.
export function lantern(k: Kit, x: number, y: number) {
  k.box(x, y + 0.505, 0.056, 0.075, 0.29, 0.043, iron)
  k.rod(x, y + 0.57, 0.05, x, y + 0.6, 0.37, 0.016, iron, 5)
  k.rod(x, y + 0.36, 0.05, x, y + 0.59, 0.28, 0.012, iron, 5)
  k.rod(x, y + 0.6, 0.37, x, y + 0.45, 0.37, 0.014, iron, 5)
  k.cyl(x, y + 0.4, 0.37, 0.036, 0.187, 0.142, iron, 4, 0, Math.PI / 4)
  k.cyl(x, y + 0.16, 0.37, 0.163, 0.103, 0.34, 'glass:#8a8f86', 4, 0, Math.PI / 4)
  k.cyl(x, y - 0.024, 0.37, 0.115, 0.069, 0.043, iron, 4, 0, Math.PI / 4)
  for (const s of sides)
    for (const t of sides)
      k.rod(
        x + s * 0.074,
        y - 0.01,
        0.37 + t * 0.074,
        x + s * 0.117,
        y + 0.33,
        0.37 + t * 0.117,
        0.009,
        iron,
        4
      )
}

export function pipe(k: Kit, x: number, base: number, top: number, tint: string, hopper = true) {
  k.rod(x, base, 0.115, x, top, 0.115, 0.05, tint, 8)
  for (let y = 1.6; y < top - 0.5; y += 2.13) k.box(x, y, 0.073, 0.187, 0.072, 0.147, tint)
  if (!hopper) return
  k.box(x, top - 0.12, 0.116, 0.247, 0.21, 0.217, tint)
  k.cyl(x, top - 0.283, 0.116, 0.112, 0.053, 0.13, tint, 8)
}

export const summer = ['#a3b878', '#c2cc84', '#90aa6f', '#b4c07a']
export const autumn = ['#c3c06f', '#ffd06a', '#ffb457', '#f5bd62', '#b3bd72', '#ffc566']

// Leaves on wires against a wall, on sprigs of the shared branch cutout that
// lie almost flat against the masonry. Follow the outline of the growth with a
// height range at every position instead of one rectangular mat.
export function climber(
  k: Kit,
  seed: number,
  left: number,
  right: number,
  count: number,
  range: (t: number) => [number, number],
  tints: string[],
  z = 0.05
) {
  const r = rng(seed)
  for (let i = 0; i < count; i++) {
    const t = (i + r()) / count
    const [low, high] = range(t)
    const x = left + (right - left) * t,
      y = low + (high - low) * r()
    const turn = r(2.2)
    for (let j = 0; j < 4; j++) {
      const size = 0.3 + r(0.24)
      const a = turn + j * 1.72
      const c = Math.cos(a) * size,
        v = Math.sin(a) * size
      const foot = z + r(0.05),
        lift = 0.06 + r(0.17),
        twist = r(0.18) - 0.09
      const point = (u: number, w: number): Point => [
        x + u * c - w * 0.624 * v,
        y + u * v + w * 0.624 * c,
        foot + u * lift + Math.abs(w) * 0.06 + w * twist,
      ]
      const p = [point(0, -0.33), point(0, 0.67), point(1, 0.67), point(1, -0.33)]
      const tint = 'xuLeaves:' + tints[Math.floor(r(tints.length))]
      k.tri(p[0], p[2], p[1], tint, [
        [0, 0],
        [1, 1],
        [1, 0],
      ])
      k.tri(p[0], p[3], p[2], tint, [
        [0, 0],
        [0, 1],
        [1, 1],
      ])
    }
  }
}

// Low clipped box, with a loose edge to the top. Call inside terrain().
export function hedge(k: Kit, a: Vec2, b: Vec2, h: number, d: number, seed: number) {
  const [x, z] = along(a, b, 0.5),
    w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const r = rng(seed)
  k.at(x, 0, z, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    k.box(0, h / 2 - 0.04, 0, w + d, h + 0.04, d, 'grass:#7f9a58')
    for (let u = -w / 2; u <= w / 2; u += 0.2)
      for (const s of sides)
        rigid(k, k.ground(u, 0), () => spray(k, r, [u, h - 0.07 - r(0.1), s * d * 0.4], 0.13, box, 2))
  })
}

// Narrow churchyard evergreens behind the railings on Emmanuel Street. The
// 2022 surface gives their tops, the photographs their outline.
export function evergreen(k: Kit, x: number, z: number, h: number, radius: number, seed: number, yew: boolean) {
  const r = rng(seed)
  const tints = yew
    ? ['#8a9a4c', '#a3a84e', '#6f8345', '#7d9150']
    : ['#5f7750', '#6d8459', '#54694a', '#76895a']
  rigid(k, k.ground(x, z), () => {
    k.rod(x, -0.1, z, x, h * 0.86, z, 0.06 + h * 0.011, '#5b4a3a', 7)
    const tiers = Math.round(h * (yew ? 2.1 : 1.75))
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1)
      const y = h * (yew ? 0.1 + 0.8 * t : 0.09 + 0.85 * t)
      const spread =
        radius *
        (yew ? Math.sqrt(1 - (0.94 * t) ** 2) : (1 - t) ** 0.72 * (0.93 + 0.07 * Math.sin(5 * i)) + 0.05)
      // A dark core hides the sky between the outer branches.
      k.cyl(x, y, z, spread * 0.36, spread * 0.55, (h / tiers) * 1.35, 'grass:#5d7446', 7, 0, i)
      const n = 4 + Math.round(3.4 * spread)
      for (let j = 0; j < n; j++) {
        const a = (j + r(0.7)) * ((2 * Math.PI) / n) + i
        const d = spread * (0.45 + r(0.42))
        spray(k, r, [x + d * Math.cos(a), y + r(0.35), z + d * Math.sin(a)], 0.7 + 0.25 * spread, tints, 3)
      }
    }
  })
}
