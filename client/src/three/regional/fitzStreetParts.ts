import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { sheet, type P3 } from './placeParts'
import { arch, bar, between, cut, jambs, opening, quad, rect, type V2 } from './stoneYardParts'

// Late Georgian fronts, ironwork and roofs for both terraces of Fitzwilliam
// Street. In wall space X runs to the right, Y up and +Z towards the street.
export const white = '#f1eee6',
  iron = 'enamel:#1d1f21',
  lead = 'matte:#6f7579',
  slate = 'slate:#7f868d',
  steps = 'stone:#c9bfa9',
  glass = 'glass:#39444e'

export type Frame = {
  w: number
  /** Corners of the outline, from the left end of the front. */
  ring: Vec2[]
  /** Paving at a point outside, and the lowest footing of the walls. */
  pavement: (u: number, v: number) => number
  foot: number
}
/** Work from the street front of a house, with Y measured from a level in metres above the Cam. */
export function fronted(k: Kit, site: Feature, edge: number, datum: number, paint: (f: Frame) => void) {
  const n = site.points.length,
    level = foundationLevel(site)
  const corners = site.points.map((_, i) => site.points[(edge + i) % n])
  const [a, b] = corners,
    yaw = yawOf(a, b),
    [c, s] = [Math.cos(yaw), Math.sin(yaw)]
  const ring = corners.map(([x, z]): Vec2 => {
    const [p, q] = [x - a[0], z - a[1]]
    return [p * c - q * s, p * s + q * c]
  })
  const alone = k.scope === 'building'
  k.at(a[0], datum - level, a[1], yaw, () =>
    paint({
      w: ring[1][0],
      ring,
      pavement: (u, v) =>
        alone ? level - datum : walkHeight(a[0] + u * c + v * s, a[1] - u * s + v * c) - datum,
      foot: (alone ? level : Math.min(...corners.map(([x, z]) => terrainHeight(x, z)))) - datum - 0.2,
    })
  )
}

/** Centre of the sill, then the size. */
export type Light = {
  x: number
  y: number
  w: number
  h: number
  /** Panes across and rows in each sash. */
  panes?: Vec2
  head?: 'gauged' | 'painted'
  ironwork?: 'belly' | 'planted' | 'guard'
  curtain?: boolean
}
export type Door = {
  x: number
  /** Level of the threshold. */
  y: number
  kind: 'fan' | 'stone' | 'hood' | 'tympanum' | 'stucco'
  paint: string
}

/** Sash in the opening above (x, y), with its backing at z. */
function sash(k: Kit, { x, y, w, h, panes: [across, rows] = [3, 2], curtain }: Light, z: number) {
  const s = 0.05,
    [l, r] = [x - w / 2 + s, x + w / 2 - s],
    mid = y + h / 2
  quad(k, l, y, r, y + h, z, glass)
  if (curtain)
    for (const [p, q] of [
      [l, l + w * 0.24],
      [r - w * 0.24, r],
    ])
      quad(k, p, y, q, y + h, z + 0.01, '#bdb8ac')
  for (const e of [-1, 1]) k.box(x + (e * (w - s)) / 2, mid, z + 0.035, s, h, 0.07, white)
  quad(k, l, y, r, y + 0.08, z + 0.03, white)
  quad(k, l, y + h - 0.05, r, y + h, z + 0.05, white)
  k.box(x, mid, z + 0.035, w - 2 * s, 0.05, 0.06, white)
  for (let i = 1; i < across; i++) {
    const u = l + ((r - l) * i) / across
    quad(k, u - 0.012, y, u + 0.012, y + h, z + 0.024, white)
  }
  for (let i = 1; i < 2 * rows; i++) {
    if (i === rows) continue
    const v = y + (h * i) / (2 * rows)
    quad(k, l, v - 0.012, r, v + 0.012, z + 0.026, white)
  }
}

/** Window drawn on the face of a wall that is only seen from a distance. */
export function flat(k: Kit, x: number, y: number, w: number, h: number, sill = true) {
  const [l, r, mid] = [x - w / 2, x + w / 2, y + h / 2]
  quad(k, l, y, r, y + h, 0.014, glass)
  for (const [p, q, P, Q] of [
    [l, y, l + 0.07, y + h],
    [r - 0.07, y, r, y + h],
    [l, y, r, y + 0.07],
    [l, y + h - 0.07, r, y + h],
    [l, mid - 0.03, r, mid + 0.03],
    [x - w / 6 - 0.015, y, x - w / 6 + 0.015, y + h],
    [x + w / 6 - 0.015, y, x + w / 6 + 0.015, y + h],
  ])
    quad(k, p, q, P, Q, 0.028, white)
  if (sill) k.box(x, y - 0.04, 0.05, w + 0.14, 0.08, 0.1, 'stone:#cfc6b4')
}

/** Splayed head over an opening. Gauged bricks stand on end, a painted lintel stands proud. */
function head(k: Kit, { x, y, w, h, head }: Light, tint: string) {
  const [low, high, l, r] = [y + h, y + h + 0.28, x - w / 2 - 0.05, x + w / 2 + 0.05]
  if (head === 'gauged') {
    const at = (u: number, v: number): P3 => [u, v, 0.012]
    sheet(k, [at(r, low), at(r + 0.1, high), at(l - 0.1, high), at(l, low)], tint)
  } else if (head === 'painted') {
    const ring: V2[] = [
      [l, low],
      [r, low],
      [r + 0.17, high],
      [l - 0.17, high],
    ]
    cut(k, ring, [], 0.04, white)
    jambs(k, ring.reverse(), 0.04, 0, white)
  }
}

/** Thin bar through points given as Y and Z. Two crossed ribbons read from every side. */
function wire(k: Kit, x: number, line: V2[], r = 0.008) {
  line.slice(1).forEach(([y, z], i) => {
    const [v, w] = line[i]
    k.tri([x - r, v, w], [x + r, v, w], [x + r, y, z], iron)
    k.tri([x - r, v, w], [x + r, y, z], [x - r, y, z], iron)
    k.tri([x, v, w - r], [x, v, w + r], [x, y, z + r], iron)
    k.tri([x, v, w - r], [x, y, z + r], [x, y, z - r], iron)
  })
}

/** Bellied iron balconette on a white slab. Bars swell out near the foot. */
function belly(k: Kit, { x, y }: Light, planted: boolean) {
  const w = 1.34,
    n = 11
  k.box(x, y - 0.05, 0.14, w + 0.16, 0.09, 0.44, white)
  const line: V2[] = [
    [y + 0.05, 0.24],
    [y + 0.2, 0.35],
    [y + 0.42, 0.29],
    [y + 0.85, 0.2],
  ]
  for (let i = 0; i < n; i++) wire(k, x + (i / (n - 1) - 0.5) * w, line)
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2
    k.box(u, y + 0.85, 0.1, 0.022, 0.03, 0.2, iron)
    k.box(u, y + 0.05, 0.12, 0.022, 0.03, 0.24, iron)
    wire(k, u, [
      [y + 0.05, 0.12],
      [y + 0.85, 0.1],
    ])
    // The two scrolls in the middle.
    bar(k, arch(x + s * 0.085, y + 0.4, 0.075, 0.11, 3, true), 0.018, 0.312, 0, iron)
    bar(
      k,
      arch(x + s * 0.085, y + 0.4, 0.075, 0.11, 3, true).map(([p, q]): V2 => [p, 2 * y + 0.8 - q]),
      0.018,
      0.312,
      0,
      iron
    )
  }
  k.box(x, y + 0.855, 0.2, w, 0.03, 0.03, iron)
  k.box(x, y + 0.05, 0.24, w, 0.03, 0.024, iron)
  if (!planted) return
  k.box(x, y + 0.13, 0.2, 0.95, 0.18, 0.18, '#6b4a37')
  const rand = rng(Math.round(x * 97 + y * 31))
  for (let i = 0; i < 14; i++) sprig(k, [x + (rand() - 0.5) * 0.9, y + 0.2, 0.24], 0.24, rand)
  for (let i = 0; i < 16; i++)
    petal(k, [x + (rand() - 0.5) * 0.95, y + 0.24 + rand() * 0.2, 0.38], rand, '#c8473f')
}

type Random = ReturnType<typeof rng>
/** One leafy spray standing off a wall. */
function sprig(k: Kit, [x, y, z]: P3, size: number, rand: Random) {
  const lean = (rand() - 0.5) * 2.2,
    reach = size * (0.8 + 0.5 * rand()),
    [c, s] = [Math.cos(lean), Math.sin(lean)],
    out = 0.25 + 0.4 * rand()
  leafCard(
    k,
    (u, v) => [
      x + reach * (s * v + 0.32 * c * u),
      y + reach * (c * v - 0.32 * s * u),
      z + reach * out * v + reach * 0.1 * u,
    ],
    ['#93ad7f', '#a5ba8a', '#86a06f'][Math.floor(rand(3))],
    [0.6, 1.05]
  )
}
function petal(k: Kit, [x, y, z]: P3, rand: Random, tint: string) {
  const r = 0.035 + 0.02 * rand()
  k.tri([x - r, y - r, z], [x + r, y - r, z + 0.02], [x, y + r, z + 0.015], tint)
}
/** Rose trained up a wall between two points, in yellow bloom. */
export function climber(k: Kit, [l, r]: Vec2, [low, high]: Vec2, seed: number) {
  const rand = rng(seed),
    mid = (l + r) / 2
  for (const s of [-1, 0.4]) k.rod(mid, low, 0.1, mid + s * 0.35, (low + high) / 2, 0.08, 0.022, '#6d5a45', 4)
  for (let i = 0; i < 150; i++) {
    const v = rand(),
      // Wider towards the top, like a fan.
      u = mid + (rand() - 0.5) * (r - l) * (0.45 + 0.75 * v)
    const spot: P3 = [u, low + 0.5 + v * (high - low - 0.7), 0.06 + 0.16 * rand()]
    sprig(k, spot, 0.42, rand)
    if (i % 3 === 0) petal(k, [spot[0], spot[1] + 0.1, spot[2] + 0.2], rand, '#e6cb5c')
  }
}

function guard(k: Kit, { x, y, w }: Light) {
  k.box(x, y + 0.06, 0.13, w + 0.1, 0.025, 0.02, iron)
  k.box(x, y + 0.44, 0.13, w + 0.1, 0.025, 0.02, iron)
  for (let i = 0; i <= 8; i++)
    wire(k, x + (i / 8 - 0.5) * (w + 0.1), [
      [y, 0.13],
      [y + 0.44, 0.13],
    ])
}

function light(k: Kit, l: Light, tint: string) {
  const depth = 0.13
  jambs(k, rect(l.x - l.w / 2, l.y, l.x + l.w / 2, l.y + l.h), 0, -depth, white)
  sash(k, l, -depth)
  head(k, l, tint)
  if (l.ironwork === 'belly' || l.ironwork === 'planted') return belly(k, l, l.ironwork === 'planted')
  k.box(l.x, l.y - 0.045, -0.02, l.w + 0.14, 0.09, 0.2, white)
  if (l.ironwork === 'guard') guard(k, l)
}

/** Six-panelled leaf with its foot at y and its back at z. */
function leaf(k: Kit, x: number, y: number, z: number, w: number, h: number, paint: string) {
  k.box(x, y + h / 2, z + 0.025, w, h, 0.05, paint)
  // A dark line around each panel stands for the shade in its moulding.
  const groove = /#[c-f]/.test(paint) ? '#aaa69b' : '#0c0f16'
  for (const s of [-1, 1])
    for (const [a, b] of [
      [0.1, 0.32],
      [0.38, 0.72],
      [0.77, 0.94],
    ]) {
      const [u, half] = [x + s * w * 0.22, w * 0.16 + 0.018]
      quad(k, u - half, y + h * a - 0.018, u + half, y + h * b + 0.018, z + 0.062, groove)
      k.box(u, y + (h * (a + b)) / 2, z + 0.065, w * 0.32, h * (b - a), 0.02, paint)
    }
  k.box(x + w * 0.38, y + h * 0.47, z + 0.075, 0.05, 0.05, 0.05, 'metal:#c2a765')
  k.box(x, y + h * 0.35, z + 0.062, 0.24, 0.05, 0.024, 'metal:#c2a765')
}

const radius = 0.5
/** Opening of a doorway in the wall. */
function doorway({ x, y, kind }: Door, foot: number): V2[] {
  if (kind === 'hood' || kind === 'tympanum') return rect(x - 0.5, y - 0.02, x + 0.5, y + 2.3)
  if (kind === 'stucco') return opening(x, foot, 1.2, y + 2.3, 0.6, 5, true)
  return opening(x, y - 0.02, 2 * radius, y + 2.2, radius, 5, true)
}

/** Glazed half round over a door, with bars like the spokes of a wheel. */
function fanlight(k: Kit, x: number, y: number, r: number, z: number) {
  cut(k, arch(x, y, r, r, 5, true), [], z, glass)
  bar(k, arch(x, y, r - 0.02, r - 0.02, 5, true), 0.05, z + 0.03, 0, white)
  bar(k, arch(x, y, 0.17, 0.17, 3, true), 0.025, z + 0.03, 0, white)
  for (const a of [0.7, 1.571, 2.44])
    bar(
      k,
      [0.17, r - 0.03].map((d): V2 => [x + d * Math.cos(a), y + d * Math.sin(a)]),
      0.022,
      z + 0.03,
      0,
      white
    )
}

function entrance(k: Kit, door: Door, foot: number) {
  const { x, y, kind, paint } = door,
    ring = doorway(door, foot)
  if (kind === 'fan' || kind === 'stone') {
    const spring = y + 2.2,
      back = -0.3,
      face = kind === 'stone' ? 'stone:#cda96a' : white
    jambs(k, ring, 0.03, back, white)
    const r = radius + 0.075
    bar(k, [[x - r, y], ...arch(x, spring, r, r, 5, true), [x + r, y]], 0.15, 0.03, 0.03, face)
    if (kind === 'stone') {
      k.box(x, spring + radius + 0.09, 0.04, 0.17, 0.32, 0.1, face)
      for (const s of [-1, 1]) k.box(x + s * r, spring - 0.05, 0.03, 0.22, 0.09, 0.09, face)
    }
    leaf(k, x, y, back, 2 * radius, 2.08, paint)
    k.box(x, y + 2.14, back + 0.06, 2 * radius, 0.12, 0.12, white)
    fanlight(k, x, spring, radius, back + 0.02)
    return
  }
  if (kind === 'stucco') {
    // A deep panelled porch with one step, framed in thick painted stucco.
    const spring = y + 2.3,
      back = -0.5,
      r = 0.735
    jambs(k, ring, 0.05, back, white)
    bar(k, [[x - r, foot], ...arch(x, spring, r, r, 5, true), [x + r, foot]], 0.27, 0.05, 0.05, white)
    k.box(x, spring + 0.75, 0.04, 0.22, 0.32, 0.13, white)
    for (const s of [-1, 1]) {
      k.box(x + s * r, spring, 0.04, 0.33, 0.09, 0.13, white)
      for (const [a, b] of [
        [0.15, 0.85],
        [0.98, 2.15],
      ])
        k.box(x + s * 0.6, y + (a + b) / 2, back / 2, 0.03, b - a, 0.3, '#e4e0d6')
    }
    k.box(x, (foot + y) / 2, back / 2 - 0.03, 1.2, y - foot, -back - 0.06, steps)
    quad(k, x - 0.6, y, x + 0.6, spring + 0.02, back + 0.005, white)
    leaf(k, x, y, back + 0.01, 0.9, 2.1, paint)
    k.box(x, spring - 0.06, back + 0.05, 1.2, 0.1, 0.1, white)
    fanlight(k, x, spring, 0.6, back + 0.02)
    return
  }
  const back = -0.22,
    top = y + 2.4
  jambs(k, ring, 0, back, white)
  leaf(k, x, y, back, 1, 2.1, paint)
  k.box(x, y + 2.2, back + 0.05, 1, 0.2, 0.1, white)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.6, y + 1.16, 0.03, 0.2, 2.36, 0.06, white)
    for (const u of [-0.045, 0.045])
      quad(k, x + s * 0.6 + u - 0.011, y + 0.2, x + s * 0.6 + u + 0.011, y + 2.2, 0.072, '#cdc9be')
    k.box(x + s * 0.6, top - 0.1, 0.13, 0.08, 0.16, 0.2, white)
  }
  k.box(x, top, 0.17, 1.6, 0.06, 0.36, '#e2dfd5')
  if (kind !== 'tympanum') return
  cut(k, arch(x, top + 0.02, 0.5, 0.5, 5, true), [], 0.012, '#e6e3da')
  bar(k, arch(x, top + 0.02, 0.56, 0.56, 5, true), 0.12, 0.05, 0.05, white)
}

export type Front = {
  from: number
  to: number
  foot: number
  top: number
  brick: string
  lights: Light[]
  door?: Door
  /** Other openings, drawn by the caller. */
  holes?: V2[][]
}
/** Brick front with its windows and door, on z = 0. */
export function front(k: Kit, { from, to, foot, top, brick, lights, door, holes = [] }: Front) {
  const openings = [...holes, ...lights.map(({ x, y, w, h }) => rect(x - w / 2, y, x + w / 2, y + h))]
  if (door) openings.push(doorway(door, foot + 0.01))
  cut(k, rect(from, foot, to, top), openings, 0, brick)
  for (const l of lights) light(k, l, brick)
  if (door) entrance(k, door, foot + 0.01)
}

/** Projecting course across a front. */
export function course(k: Kit, from: number, to: number, y: number, finish: string, h = 0.07, d = 0.04) {
  k.box((from + to) / 2, y, d / 2, to - from, h, d, finish)
}

/** Rainwater pipe with a hopper at its head. */
export function pipe(k: Kit, x: number, from: number, to: number, hopper = true) {
  k.cyl(x, (from + to) / 2, 0.075, 0.045, 0.045, to - from, iron, 6)
  if (hopper) k.box(x, to + 0.08, 0.1, 0.2, 0.2, 0.17, iron)
  for (const t of [0.3, 0.66]) k.box(x, from + (to - from) * t, 0.05, 0.14, 0.05, 0.1, iron)
}

/** Stone flight against the wall, `run` deep. Each tread is one block. */
export function flight(k: Kit, x: number, w: number, foot: number, top: number, run: number, n = 3) {
  for (let i = 0; i < n; i++) {
    const h = top - ((top - foot) * i) / n,
      d = (run * (i + 1)) / n
    k.box(x, (foot - 0.12 + h) / 2, d / 2, w, h - foot + 0.12, d, steps)
  }
}

/** Spear railings on a stone kerb. `posts` marks the ends that carry an urn. */
export function railings(k: Kit, l: number, r: number, foot: number, z: number, posts: [boolean, boolean]) {
  const n = Math.max(1, Math.round((r - l) / 0.135)),
    w = r - l,
    x = (l + r) / 2
  k.box(x, foot, z, w, 0.2, 0.15, steps)
  k.box(x, foot + 0.98, z, w, 0.028, 0.035, iron)
  quad(k, l, foot + 0.18, r, foot + 0.21, z, iron)
  for (let i = 1; i < n; i++) {
    const u = l + (w * i) / n
    wire(k, u, [
      [foot + 0.1, z],
      [foot + 1.05, z],
    ])
    k.tri([u - 0.018, foot + 1.05, z], [u + 0.018, foot + 1.05, z], [u, foot + 1.15, z], iron)
  }
  for (const [i, u] of [l, r].entries()) {
    k.box(u, foot + 0.6, z, posts[i] ? 0.045 : 0.025, 1.16, posts[i] ? 0.045 : 0.025, iron)
    if (posts[i]) k.cyl(u, foot + 1.24, z, 0.016, 0.042, 0.14, iron, 5)
  }
}
/** Handrail falling with the steps from the wall to the post at z. */
export function returnRail(k: Kit, x: number, top: number, foot: number, z: number, bars = 4) {
  k.rod(x, top + 0.95, 0.04, x, foot + 1.12, z, 0.018, iron, 4)
  for (let i = 0; i < bars; i++) {
    const t = i / bars
    wire(k, x, [
      [top + (foot - top) * t + 0.02, 0.04 + (z - 0.04) * t],
      [top + 0.95 + (foot + 0.17 - top) * t, 0.04 + (z - 0.04) * t],
    ])
  }
}

type Roof = {
  /** Height at each distance behind the front, from the parapet gutter to the rear eaves. */
  profile: V2[]
  finish?: string
  parapet: number
  brick: string
  coping: string
  /** Lowest visible part of the left and right flank. */
  sides: Vec2
  /** Front pieces of the parapet when part of the front is set back. */
  fronts?: [from: number, to: number, z: number][]
}
/** Parapet, slopes and both flanks of a house between its front and two back corners. */
export function roof(
  k: Kit,
  w: number,
  left: Vec2,
  right: Vec2,
  { profile, finish = slate, parapet, brick, coping, sides, fronts = [[0, w, 0]] }: Roof
) {
  const deep = profile[profile.length - 1][0]
  const at = (d: number, y: number, side: 0 | 1): P3 => {
    const t = d / deep
    return side ? [w + (right[0] - w) * t, y, right[1] * t] : [left[0] * t, y, left[1] * t]
  }
  profile.slice(1).forEach(([d, y], i) => {
    const [e, v] = profile[i]
    const near = [at(e, v, 0), at(e, v, 1)],
      far = [at(d, y, 1), at(d, y, 0)]
    // Slates start their courses at the lower edge.
    sheet(k, y < v ? [...far, ...near] : [...near, ...far], Math.abs(y - v) < 0.25 * (d - e) ? lead : finish)
  })
  const thick = 0.32,
    [gutter] = profile
  for (const [from, to, z] of fronts) {
    k.at(0, 0, z - thick, Math.PI, () => quad(k, -to, gutter[1] - 0.05, -from, parapet, 0, brick))
    k.box((from + to) / 2, parapet + 0.03, z - thick / 2 + 0.02, to - from, 0.08, thick + 0.1, coping)
  }
  const flank = (low: number): V2[] => [
    [0, low],
    [0, parapet],
    [thick, parapet],
    ...(gutter[0] > thick + 0.01 ? [[thick, gutter[1]] as V2] : []),
    ...profile,
    [deep, low],
  ]
  between(k, [w, 0], right, () => cut(k, flank(sides[1]), [], 0, brick))
  between(k, left, [0, 0], (length) =>
    cut(
      k,
      flank(sides[0]).map(([d, y]): V2 => [length - d, y]),
      [],
      0,
      brick
    )
  )
  k.box(
    w / 2,
    0.02 + Math.max(...profile.map(([, y]) => y)),
    -profile.reduce((a, b) => (b[1] > a[1] ? b : a))[0],
    w,
    0.09,
    0.2,
    lead
  )
}

/** Boxed dormer on a slope that rises by `pitch` for each metre back. Its foot is at y. */
export function dormer(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  pitch: number,
  lights = 2
) {
  const [l, r, back] = [x - w / 2, x + w / 2, z - h / pitch]
  quad(k, l, y - 0.1, r, y + h, z, white)
  quad(k, l + 0.09, y + 0.12, r - 0.09, y + h - 0.12, z + 0.012, glass)
  for (let i = 1; i < 2 * lights; i++) {
    const u = l + 0.09 + ((w - 0.18) * i) / (2 * lights),
      e = i % 2 ? 0.012 : 0.03
    quad(k, u - e, y + 0.12, u + e, y + h - 0.12, z + 0.024, white)
  }
  quad(k, l + 0.09, y + h * 0.5 - 0.012, r - 0.09, y + h * 0.5 + 0.012, z + 0.024, white)
  k.at(r, 0, z, Math.PI / 2, () =>
    cut(
      k,
      [
        [0, y],
        [z - back, y + h],
        [0, y + h],
      ],
      [],
      0,
      lead
    )
  )
  k.at(l, 0, z, -Math.PI / 2, () =>
    cut(
      k,
      [
        [0, y],
        [back - z, y + h],
        [0, y + h],
      ],
      [],
      0,
      lead
    )
  )
  k.box(x, y + h + 0.03, (z + 0.08 + back) / 2, w + 0.12, 0.07, z + 0.08 - back, lead)
}

/** Broad stack along a party wall, with its long side from front to back. */
export function chimney(
  k: Kit,
  x: number,
  d: number,
  [from, top]: Vec2,
  brick: string,
  { w = 0.62, deep = 1.4, pots = 3, clay = '#c9a57c' } = {}
) {
  k.box(x, (from + top) / 2, -d, w, top - from, deep, brick)
  k.box(x, top - 0.16, -d, w + 0.1, 0.14, deep + 0.1, brick)
  k.box(x, top + 0.02, -d, w + 0.04, 0.05, deep + 0.04, 'stone:#a59c8c')
  for (let i = 0; i < pots; i++)
    k.cyl(x, top + 0.24, -d + ((i + 0.5) / pots - 0.5) * (deep - 0.2), 0.1, 0.13, 0.42, clay, 7)
}
