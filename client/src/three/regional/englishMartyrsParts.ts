import type { Kit } from '../kit'
import {
  archLine,
  archRing,
  ashlarFace,
  foil,
  light,
  plate,
  reveal,
  ribbon,
  type Arch,
  type Dressing,
  type Pt,
} from './bodleyMasonry'

// Stone parts for the Church of Our Lady and the English Martyrs. Bath stone from Corsham Down,
// weathered darker on every ledge, under reddish-brown tiles.
export const stone = 'portland:#cdc4b1',
  mould = 'portland:#aba293',
  tile = 'slate:#93695a',
  oak = 'matte:#4d3a2b',
  dark = 'matte:#2a2725',
  lead = 'metal:#83898c'
export const dressed: Dressing = { stone, mould, glass: 'leaded:#4d565f' }
const louvred: Dressing = { stone, mould, glass: dark }
export const both = [-1, 1]

/** Regular prism or taper round an upright axis. Eight sides put a face to each side of the church. */
export function taper(
  k: Kit,
  [x, z]: Pt,
  [y, Y]: Pt,
  [r, R]: Pt,
  tint: string,
  { sides = 8, skip = [] }: { sides?: number; skip?: number[] } = {}
) {
  const at = (i: number, a: number): Pt => {
    const t = ((i + 0.5) * 2 * Math.PI) / sides
    return [x + a * Math.sin(t), z + a * Math.cos(t)]
  }
  const wide = 2 * Math.sin(Math.PI / sides)
  for (let i = 0; i < sides; i++) {
    if (skip.includes(i)) continue
    const [a, b, c, d] = [at(i, r), at(i + 1, r), at(i + 1, R), at(i, R)]
    const s = i * wide * Math.max(r, R),
      uv: Pt[] = [
        [s, y],
        [s + wide * r, y],
        [s + (wide * (r + R)) / 2, Y],
        [s + (wide * (r - R)) / 2, Y],
      ]
    ashlarFace(k, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], tint, [uv[0], uv[1], uv[2]])
    if (R > 0.02) ashlarFace(k, [a[0], y, a[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], tint, [uv[0], uv[2], uv[3]])
  }
}
/** Work on each side of a prism of eight, with +Z outdoors and X from the middle of the side. */
export function sidesOf(k: Kit, [x, z]: Pt, r: number, some: number[], paint: () => void) {
  for (const i of some) k.at(x, 0, z, (i * Math.PI) / 4, () => k.at(0, 0, r * Math.cos(Math.PI / 8), 0, paint))
}

/** Square shaft under a steep cap with a knob on top. */
export function pinnacle(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  const shaft = h * 0.42
  k.box(x, y + shaft / 2, z, w, shaft, w, stone)
  k.box(x, y + shaft, z, w * 1.3, 0.12, w * 1.3, mould)
  taper(k, [x, z], [y + shaft, y + h], [w * 0.68, 0.03], stone, { sides: 4 })
  k.box(x, y + shaft + 0.45 * (h - shaft), z, w * 1.05, 0.12, w * 1.05, mould, 0, Math.PI / 4)
  k.box(x, y + h, z, 0.2, 0.2, 0.2, mould, 0, Math.PI / 4)
}

/** Stone cross on a gable or cap, in the plane of its wall. */
export function cross(k: Kit, x: number, y: number, z: number, h: number) {
  k.box(x, y + h / 2, z, 0.12, h, 0.12, mould)
  k.box(x, y + h * 0.66, z, h * 0.62, 0.12, 0.12, mould)
}

/** String course along a wall. */
export function string(k: Kit, a: number, b: number, y: number, out = 0.14, h = 0.18) {
  k.box((a + b) / 2, y, out / 2 - 0.02, Math.abs(b - a), h, out + 0.04, mould)
}

/** Parapet with a row of sunk quatrefoils, drawn as dark lozenges, between two mouldings. */
export function pierced(k: Kit, a: number, b: number, y: number, h = 0.95, deep = 0.3) {
  const w = b - a,
    n = Math.max(1, Math.round(w / 0.8))
  k.box((a + b) / 2, y + h / 2, -deep / 2 + 0.06, w, h, deep, stone)
  for (const v of [0.04, h]) k.box((a + b) / 2, y + v, -deep / 2 + 0.08, w, 0.13, deep + 0.12, mould)
  const r = h * 0.29
  for (let i = 0; i < n; i++) {
    const x = a + ((i + 0.5) * w) / n
    plate(
      k,
      [
        [x - r, y + h / 2],
        [x, y + h / 2 - r],
        [x + r, y + h / 2],
        [x, y + h / 2 + r],
      ],
      [],
      0.07,
      dark
    )
  }
}

/** Battlements along a wall. */
export function crenels(k: Kit, a: number, b: number, y: number, n: number, tint = stone, cap = mould) {
  const w = b - a,
    step = w / (2 * n - 1)
  k.box((a + b) / 2, y + 0.3, -0.12, w, 0.6, 0.3, tint)
  for (let i = 0; i < n; i++) {
    const x = a + (2 * i + 0.5) * step
    k.box(x, y + 0.9, -0.12, step, 0.6, 0.3, tint)
    k.box(x, y + 1.23, -0.12, step + 0.08, 0.1, 0.4, cap)
  }
}

/** Raised stones along both slopes of a gable, with a cross at the top. */
export function coping(k: Kit, x: number, half: number, foot: number, apex: number, top = 1.1) {
  const line: Pt[] = [
    [x - half - 0.1, foot],
    [x, apex + 0.12],
    [x + half + 0.1, foot],
  ]
  ribbon(k, line, 0.42, -0.42, 0.1, mould)
  for (const s of both) k.box(x + s * half, foot - 0.12, -0.14, 0.6, 0.42, 0.6, mould)
  if (top) cross(k, x, apex + 0.2, -0.16, top)
}

const small = 4
/** Opening of a window with its splayed order. */
export const opened = (a: Arch, drop = 0.42) => archRing(a, 0.15, drop, small)
/**
 * Pointed window of one to three lights under circles. Those beside the pavement have the depth of the
 * tracery and a hood. High ones are only seen from across the road and go without.
 */
export function traceried(k: Kit, a: Arch, lights: number, near: boolean) {
  const pitch = a.w / lights,
    spring = a.spring - (lights > 1 ? pitch * 0.3 : 0),
    apex = lights > 1 ? spring + pitch * 0.8 : a.apex - 0.08
  const holes = Array.from({ length: lights }, (_, i) =>
    archRing({ x: a.x + (i + 0.5 - lights / 2) * pitch, w: pitch - 0.12, sill: a.sill, spring, apex }, 0, 0, 2)
  )
  const rise = a.apex - apex
  if (lights === 2) holes.push(foil(a.x, apex + rise * 0.32, Math.min(pitch * 0.42, rise * 0.4), 4, 0, 2))
  if (lights === 3) {
    for (const s of both) holes.push(foil(a.x + (s * pitch) / 2, apex + pitch * 0.12, pitch * 0.36, 4, 0, 2))
    holes.push(foil(a.x, apex + pitch * 0.8, pitch * 0.32, 4, 0, 2))
  }
  const ring = archRing(a, 0, 0, small)
  reveal(k, opened(a), ring, 0, 0.32, stone, 0.62)
  plate(k, ring, holes, -0.32, stone)
  if (near) for (const h of holes) reveal(k, h, h, -0.32, 0.12, stone, 0.62)
  plate(k, ring, [], near ? -0.44 : -0.38, dressed.glass)
  if (near) ribbon(k, archLine(a, 0.23, small), 0.14, -0.02, 0.1, mould)
}

/** Large window over the west door: six lights under three rows of circles. */
export function greatTracery(a: Arch): Pt[][] {
  const pitch = a.w / 6,
    spring = a.spring - 0.55
  const circles: [number, number, number][] = [
    [-2, 0.75, 0.4],
    [0, 0.75, 0.4],
    [2, 0.75, 0.4],
    [-1, 1.5, 0.42],
    [1, 1.5, 0.42],
    [0, 2.35, 0.46],
    [-1, 2.55, 0.2],
    [1, 2.55, 0.2],
    [0, 3.3, 0.3],
  ]
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      light(a.x + (i - 2.5) * pitch, pitch - 0.12, a.sill, spring, spring + 0.75)
    ),
    ...circles.map(([x, y, r]) => foil(a.x + x * pitch, a.spring + y * 1.02, r, 4, Math.PI / 4, 3)),
  ]
}

const circle = (x: number, y: number, r: number, n: number): Pt[] =>
  Array.from({ length: n }, (_, i): Pt => {
    const t = (i * 2 * Math.PI) / n
    return [x + r * Math.cos(t), y + r * Math.sin(t)]
  })
export const roseHole = (x: number, y: number, r: number) => circle(x, y, r + 0.2, 20)
/** Round window of a transept: eight petals round a middle, set in a splayed ring. */
export function rose(k: Kit, x: number, y: number, r: number) {
  const inner = circle(x, y, r, 20)
  reveal(k, roseHole(x, y, r), inner, 0, 0.4, stone, 0.66)
  const petals = Array.from({ length: 8 }, (_, i) => {
    const t = ((i + 0.5) * Math.PI) / 4
    return foil(x + r * 0.67 * Math.cos(t), y + r * 0.67 * Math.sin(t), r * 0.235, 3, t, 3)
  })
  plate(k, inner, [foil(x, y, r * 0.36, 6, 0, 2), ...petals], -0.4, stone)
  plate(k, inner, [], -0.55, dressed.glass)
  ribbon(k, [...circle(x, y, r + 0.28, 20), [x + r + 0.28, y]], 0.16, -0.02, 0.1, mould)
}

/** Belfry opening: two lights in two tiers under a circle, with louvres in the dark behind. */
export function belfry(k: Kit, a: Arch, middle: number) {
  const half = a.w / 4
  const holes = both.flatMap((s) => [
    light(a.x + s * half, a.w / 2 - 0.16, a.sill + 0.1, middle - 1, middle - 0.3),
    light(a.x + s * half, a.w / 2 - 0.16, middle + 0.25, a.spring - 0.2, a.spring + 0.5),
  ])
  holes.push(foil(a.x, a.spring + (a.apex - a.spring) * 0.52, a.w * 0.17))
  reveal(k, archRing(a, 0.15, 0.3), archRing(a, 0, 0), 0, 0.42, stone, 0.6)
  plate(k, archRing(a, 0.012, 0.012), holes, -0.42, stone)
  plate(k, archRing(a, 0.012, 0.012), [], -0.6, louvred.glass)
  for (let y = a.sill + 0.5; y < middle - 0.7; y += 0.6) k.box(a.x, y, -0.52, a.w - 0.1, 0.1, 0.1, mould, 0.5)
  ribbon(k, archLine(a, 0.22), 0.14, -0.02, 0.1, mould)
}

export const portalHole = (a: Arch) => archRing(a, 0.75, 0)
/** Deep doorway under a gablet: three orders, oak leaves and a carved head. */
export function portal(k: Kit, a: Arch, top: number) {
  for (const [i, out] of [0.75, 0.5, 0.25].entries()) {
    const z = -0.32 * i
    reveal(k, archRing(a, out, 0), archRing(a, out - 0.25, 0), z, 0.32, stone, 0.72)
    ribbon(k, archLine(a, out - 0.06), 0.1, z - 0.06, z + 0.07, mould)
  }
  const line = archLine(a, 0)
  plate(k, [[a.x + a.w / 2, a.spring], ...line.slice(1, -1), [a.x - a.w / 2, a.spring]], [], -0.9, mould)
  for (const s of both) {
    k.box(a.x + (s * a.w) / 4, (a.sill + a.spring) / 2, -0.93, a.w / 2 - 0.03, a.spring - a.sill, 0.08, oak)
    for (const y of [0.25, 0.75])
      k.box(a.x + (s * a.w) / 4, a.sill + y * (a.spring - a.sill), -0.87, a.w / 2 - 0.2, 0.09, 0.03, dark)
  }
  k.box(a.x, (a.sill + a.spring) / 2, -0.86, 0.14, a.spring - a.sill, 0.12, mould)
  // Statue between the leaves, and the gablet with its cross
  k.box(a.x, a.spring + 0.35, -0.74, 0.36, 1, 0.26, stone)
  const half = a.w / 2 + 0.95
  const hood = archLine(a, 0.78)
  plate(
    k,
    [
      [a.x + half, a.spring + 0.9],
      [a.x, top],
      [a.x - half, a.spring + 0.9],
      ...hood
        .slice()
        .reverse()
        .filter(([, y]) => y > a.spring + 0.9),
    ],
    [foil(a.x, a.apex + (top - a.apex) * 0.5, 0.2)],
    0.24,
    stone
  )
  ribbon(
    k,
    [
      [a.x - half - 0.1, a.spring + 0.85],
      [a.x, top + 0.1],
      [a.x + half + 0.1, a.spring + 0.85],
    ],
    0.24,
    0,
    0.36,
    mould
  )
  k.box(a.x, top + 0.55, 0.18, 0.3, 0.95, 0.24, stone)
}

/** Niche with a figure in it. */
export function figure(k: Kit, x: number, y: number, h: number) {
  plate(k, light(x, h * 0.42, y, y + h * 0.72, y + h), [], 0.015, dark)
  k.box(x, y + h * 0.38, 0.06, h * 0.2, h * 0.7, 0.12, stone)
  k.box(x, y - 0.04, 0.07, h * 0.44, 0.1, 0.16, mould)
}

/** Clock in a dark blue case on a bracket, with a dial to each side along the road. */
export function clock(k: Kit, x: number, y: number, z: number) {
  const navy = 'enamel:#26344a'
  k.box(x, y, z + 1.35, 0.85, 2.2, 2.2, navy)
  k.box(x, y + 1.18, z + 1.35, 1, 0.16, 2.36, navy)
  k.box(x, y + 1.34, z + 1.35, 0.7, 0.16, 1.9, navy)
  for (let i = 0; i < 4; i++) k.box(x, y - 1.3 - i * 0.5, z + 0.95 - i * 0.25, 0.6, 0.52, 1.9 - i * 0.5, stone)
  for (const s of both)
    k.at(x + s * 0.44, y, z + 1.35, (s * Math.PI) / 2, () => {
      plate(k, circle(0, 0, 0.92, 20), [], 0, '#ece9dd')
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6
        k.box(0.76 * Math.sin(t), 0.76 * Math.cos(t), 0.008, 0.06, 0.2, 0.01, dark, 0, 0, -t)
      }
      k.box(0.16, 0.18, 0.016, 0.07, 0.52, 0.01, dark, 0, 0, -0.72)
      k.box(-0.1, 0.3, 0.016, 0.05, 0.72, 0.01, dark, 0, 0, 0.32)
    })
}
