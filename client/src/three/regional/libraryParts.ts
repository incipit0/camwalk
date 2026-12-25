import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import { length, yawOf } from '../streetPlan'
import { along, sheet, type P3 } from './placeParts'

// Shared by the Old Library, the community centre, the Gatehouse, the former
// school and the court between them. Sizes are metres.
export const lead = 'metal:#7f8a93',
  white = '#efeee8',
  black = 'metal:#2a2c2d',
  slate = 'slate:#6f7780'
export type Hole = [left: number, right: number, sill: number, head: number]

/** Work in the frame of a wall between two map points, with +Z outdoors and x = 0 in the middle. */
export const wall = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))

/** Upright rectangle facing local +Z. Its scan follows local X and Y across neighbours. */
export function panel(k: Kit, l: number, r: number, low: number, high: number, finish: string, z = 0) {
  k.tri([l, low, z], [r, low, z], [r, high, z], finish)
  k.tri([l, low, z], [r, high, z], [l, high, z], finish)
}

/** Upright wall with real openings. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, holes: Hole[], finish: string, z = 0) {
  const cuts = [...new Set([l, r, ...holes.flatMap(([a, b]) => [a, b])])]
    .filter((x) => x >= l && x <= r)
    .sort((a, b) => a - b)
  cuts.slice(1).forEach((x, i) => {
    const mid = (x + cuts[i]) / 2
    let from = low
    for (const [, , sill, head] of holes.filter(([a, b]) => a < mid && b > mid).sort((a, b) => a[2] - b[2])) {
      if (sill > from + 0.001) panel(k, cuts[i], x, from, sill, finish, z)
      from = Math.max(from, head)
    }
    if (high > from + 0.001) panel(k, cuts[i], x, from, high, finish, z)
  })
}

/** Lining of an opening between two depths, open at the front and back. */
export function lining(k: Kit, [l, r, s, t]: Hole, front: number, back: number, finish: string) {
  const side = (p: P3, q: P3, u: P3, v: P3) => sheet(k, [p, q, u, v], finish)
  side([l, s, front], [l, s, back], [l, t, back], [l, t, front])
  side([r, s, back], [r, s, front], [r, t, front], [r, t, back])
  side([l, s, front], [r, s, front], [r, s, back], [l, s, back])
  side([l, t, back], [r, t, back], [r, t, front], [l, t, front])
}

/** Horizontal course on a wall, from its face to a projection. */
export const band = (k: Kit, l: number, r: number, low: number, high: number, out: number, finish: string) =>
  k.box((l + r) / 2, (low + high) / 2, out / 2 - 0.02, r - l, high - low, out + 0.04, finish)

type Arch = { x: number; spring: number; w: number; rise: number }
/** Points along an arch from right to left, at a distance outside its curve. */
function curve({ x, spring, w, rise }: Arch, out: number, n: number): Vec2[] {
  const r = (w * w) / 8 / rise + rise / 2,
    y = spring + rise - r,
    half = Math.asin(Math.min(1, w / 2 / r)),
    wide = rise > w / 2 - 0.001 ? Math.PI / 2 : half
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = wide - (2 * wide * i) / n
    return [x + (r + out) * Math.sin(a), y + (r + out) * Math.cos(a)]
  })
}

/**
 * Bricks on edge round the head of an opening. `fill` closes the corners between
 * the curve and a rectangular hole that ends at its crown.
 */
export function archBand(
  k: Kit,
  arch: Arch,
  thick: number,
  front: number,
  back: number,
  finish: string,
  { fill = '', n = 6, plane = 0 } = {}
) {
  const inner = curve(arch, 0, n),
    outer = curve(arch, thick, n)
  const crown = arch.spring + arch.rise
  let run = 0
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [inner[i], outer[i], outer[i + 1], inner[i + 1]]
    const next = run + length(b, c)
    // The courses run across the ring.
    const uv: Vec2[] = [
      [0, run],
      [thick, run],
      [thick, next],
      [0, next],
    ]
    const at = (p: Vec2, z: number): P3 => [p[0], p[1], z]
    k.tri(at(a, front), at(b, front), at(c, front), finish, [uv[0], uv[1], uv[2]])
    k.tri(at(a, front), at(c, front), at(d, front), finish, [uv[0], uv[2], uv[3]])
    sheet(k, [at(d, front), at(d, back), at(a, back), at(a, front)], finish)
    if (front > plane + 0.01) sheet(k, [at(b, front), at(b, plane), at(c, plane), at(c, front)], finish)
    if (fill && i !== n / 2 - 0.5) {
      const s = inner[i][0] + inner[i + 1][0] > 2 * arch.x ? 1 : -1
      k.tri([arch.x + (s * arch.w) / 2, crown, plane], at(d, plane), at(a, plane), fill)
    }
    run = next
  }
}

/** Two over two sash below a segmental brick arch, set back in the wall. `y` is the sill. */
export function archedSash(k: Kit, x: number, y: number, w: number, h: number, brick: string, arch: string) {
  const rise = 0.12 * w + 0.04,
    r = w / 2 - 0.035
  const ring = { x, spring: y + h - rise, w, rise }
  archBand(k, ring, 0.28, 0.012, -0.1, arch, { fill: brick, n: 6 })
  for (const s of [-1, 1])
    sheet(
      k,
      [
        [x + (s * w) / 2, y, s > 0 ? -0.1 : 0],
        [x + (s * w) / 2, y, s > 0 ? 0 : -0.1],
        [x + (s * w) / 2, y + h - rise, s > 0 ? 0 : -0.1],
        [x + (s * w) / 2, y + h - rise, s > 0 ? -0.1 : 0],
      ],
      brick
    )
  panel(k, x - w / 2, x + w / 2, y, y + h, 'glass:#3d4850', -0.1)
  archBand(
    k,
    { ...ring, w: w - 0.14, rise: rise * 0.85, spring: ring.spring - 0.03 },
    0.09,
    -0.05,
    -0.1,
    white,
    {
      n: 4,
      plane: -0.05,
    }
  )
  for (const s of [-1, 1]) k.box(x + s * r, y + (h - rise) / 2, -0.07, 0.07, h - rise, 0.06, white)
  k.box(x, y + h * 0.5, -0.07, w, 0.06, 0.07, white)
  k.box(x, y + 0.04, -0.07, w, 0.08, 0.07, white)
  k.box(x, y + (h - 0.02) / 2, -0.075, 0.03, h - 0.06, 0.05, white)
  k.box(x, y - 0.05, 0.02, w + 0.16, 0.1, 0.14, arch)
}

/** Plain modern window. The opening is [left, right, sill, head]. */
export function casement(
  k: Kit,
  [l, r, s, t]: Hole,
  { frame = 'metal:#d3d4d0', back = 0, lights = 1, rail = 0, glass = 'glass:#46535b' } = {}
) {
  const w = r - l,
    h = t - s,
    z = back + 0.03
  panel(k, l, r, s, t, glass, back + 0.004)
  for (let i = 0; i <= lights; i++) {
    const edge = i === 0 ? 0.025 : i === lights ? -0.025 : 0
    k.box(l + (w * i) / lights + edge, (s + t) / 2, z, 0.05, h, 0.06, frame)
  }
  for (const y of [s + 0.025, t - 0.025, ...(rail ? [s + rail] : [])])
    k.box((l + r) / 2, y, z, w, 0.05, 0.058, frame)
}

/** Vertical-bar railing between two points at ground level, in map coordinates. */
export function barRail(k: Kit, a: Vec2, b: Vec2, height: number, finish = black, gap = 0.12) {
  along(k, [a, b], 1.9, (size, _, last) => {
    const n = Math.max(1, Math.round(size / gap))
    for (const y of [0.12, height - 0.08]) k.box(0, y, 0, size, 0.04, 0.03, finish)
    for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, height / 2, 0, 0.016, height - 0.02, 0.016, finish)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.06, height + 0.12, 0.06, finish)
  })
}

/** Old brick wall with half-round coping and flat piers on both faces. */
export function pierWall(
  k: Kit,
  line: Vec2[],
  height: number,
  finish: string,
  { every = 3.5, depth = 0.24, pier = 0.12 } = {}
) {
  along(k, line, every, (size, _, last) => {
    k.box(0, height / 2 - 0.15, 0, size + 0.01, height + 0.3, depth, finish)
    k.box(0, height + 0.04, 0, size + 0.01, 0.08, depth + 0.05, 'brick:#8d7a68')
    for (const x of last ? [-size / 2 + 0.24, size / 2 - 0.24] : [-size / 2 + 0.24]) {
      k.box(x, height / 2 - 0.12, 0, 0.46, height + 0.3, depth + 2 * pier, finish)
      k.box(x, height + 0.1, 0, 0.5, 0.1, depth + 2 * pier + 0.05, 'stone:#a69a88')
    }
  })
}

/** Black light bollard, 1 m high, with a white lens below its cap. */
export function bollard(k: Kit, x: number, z: number) {
  terrain(k, () => {
    k.cyl(x, 0.36, z, 0.075, 0.09, 0.8, 'matte:#26292a', 8)
    k.cyl(x, 0.83, z, 0.07, 0.07, 0.14, '#e9ecea', 8)
    k.cyl(x, 0.95, z, 0.045, 0.085, 0.1, 'matte:#26292a', 8)
  })
}

/** Slatted bench on two steel plates, along the local X of the given yaw. */
export function bench(k: Kit, x: number, z: number, yaw: number, w = 2.2) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.12), 0.18, 0, 0.05, 0.5, 0.48, 'metal:#5c6265')
      for (let i = 0; i < 5; i++) k.box(0, 0.45, (i - 2) * 0.105, 0.98, 0.05, 0.085, 'matte:#a3917b')
      for (let i = 0; i < 5; i++)
        for (const s of [-1, 1])
          k.box(s * (w / 4 + 0.245), 0.45, (i - 2) * 0.105, w / 2 - 0.49, 0.05, 0.085, 'matte:#a3917b')
    })
  )
}

/** Two stakes and a rail that hold a young tree. */
export function stakes(k: Kit, x: number, z: number, yaw = 0.4) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.cyl(s * 0.42, 0.5, 0, 0.04, 0.045, 1.25, 'matte:#a98b62', 6)
      k.box(0, 1.02, 0.05, 0.9, 0.09, 0.05, 'matte:#a98b62')
    })
  )
}

/**
 * Creeper on a wall, in patches of small sprays. `top` keeps it below a gable and
 * `patch` is the covered share. Each spray is one triangle.
 */
export function creeper(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  count: number,
  colours: string[],
  { size = 0.36, clear = [] as Hole[], z = 0.03, patch = 0.7, top = (_x: number) => high } = {}
) {
  const looks = colours.map(foliage)
  for (let i = 0; i < count; i++) {
    const x = l + ((i * 0.75488 + 0.31) % 1) * (r - l),
      y = low + ((i * 0.56984 + 0.17) % 1) * (high - low),
      tall = size * (0.7 + ((i * 0.3819) % 1) * 0.6)
    const wave = 0.5 + 0.28 * Math.sin(x * 1.9 + y * 0.7 + l) + 0.22 * Math.sin(y * 2.3 - x * 1.1 + r)
    if (wave > patch || y > Math.min(high, top(x)) - tall * 0.65) continue
    if (clear.some(([a, b, s, t]) => x > a - 0.12 && x < b + 0.12 && y > s - 0.2 && y < t + 0.1)) continue
    const lean = (((i * 0.4142) % 1) - 0.5) * 2.4,
      half = tall * 0.45,
      out = 0.04 + ((i * 0.271) % 1) * 0.12
    const [c, s] = [Math.cos(lean), Math.sin(lean)],
      { tints, light = 1 } = looks[Math.floor(((x * 0.45 + y * 0.3 + (i % 5) * 0.22 + 9) % 1) * looks.length)]
    leafCard(
      k,
      (across, up) => [
        x + s * tall * (up - 0.4) + c * half * across,
        y + c * tall * (up - 0.4) - s * half * across,
        z + out * (0.4 + Math.max(0, up)) + (i % 3) * 0.012,
      ],
      tints[i % tints.length],
      [0.65 * light, 1.05 * light]
    )
  }
}
