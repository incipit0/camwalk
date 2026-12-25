import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { rigid, terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { coat } from './homeFinish'
import { pave, sheet, type P3 } from './placeParts'

/** Ornament on wall `i` of a mapped house. +X runs from the left corner and +Z faces outdoors. */
export function onWall(k: Kit, id: string, i: number, paint: (w: number) => void) {
  const site: Feature = region.buildings.find((b) => b.id === id)!
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  rigid(k, foundationLevel(site), () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
  )
}

/** The raw finish behind a colour of the street files. */
export const finish = (name: string) => coat(name).tint

/** Dark timbers over cream plaster in a gable between two points at the eaves. */
export function timbers(k: Kit, [l, r]: Vec2, eaves: number, ridge: number, window = 1.1) {
  const wood = 'matte:#2f2823',
    mid = (l + r) / 2,
    half = (r - l) / 2 - 0.1,
    rise = ridge - eaves - 0.25,
    foot = eaves + 0.08,
    z = 0.035
  const top = (x: number) => foot + rise * (1 - Math.abs(x - mid) / half)
  sheet(
    k,
    [
      [mid - half, foot, z],
      [mid + half, foot, z],
      [mid, foot + rise, z],
    ],
    'matte:#e6dcc4'
  )
  k.box(mid, foot + 0.09, z + 0.02, half * 2, 0.18, 0.06, wood)
  const collar = foot + rise * 0.56,
    wide = half * 0.44
  k.box(mid, collar, z + 0.02, wide * 2, 0.14, 0.06, wood)
  const n = Math.round(half / 0.55)
  for (let i = -n + 1; i < n; i++) {
    const x = mid + (i * half) / n,
      high = top(x) - 0.1
    if (high - foot < 0.35 || Math.abs(x - mid) < window / 2) continue
    k.box(x, (foot + high) / 2, z + 0.02, 0.13, high - foot, 0.05, wood)
  }
  k.box(mid, (collar + foot + rise) / 2, z + 0.02, 0.13, foot + rise - collar - 0.1, 0.05, wood)
  // Two casements below the collar.
  const low = foot + 0.35,
    high = collar - 0.1
  k.box(mid, (low + high) / 2, z + 0.02, window, high - low, 0.05, 'glass:#3d454b')
  for (const u of [-0.5, 0, 0.5])
    k.box(mid + u * window, (low + high) / 2, z + 0.05, 0.08, high - low, 0.05, wood)
  k.box(mid, low - 0.03, z + 0.06, window + 0.2, 0.08, 0.12, wood)
}

/** One round arch cut out of a flat panel between `l` and `r`, seen from both sides. */
export function arch(
  k: Kit,
  l: number,
  r: number,
  spring: number,
  top: number,
  z: number,
  thick: number,
  tint: string
) {
  const x = (l + r) / 2,
    radius = (r - l) / 2,
    n = 8
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j) => Math.PI * (1 - j / n))
    const p = [x + radius * Math.cos(a), spring + radius * Math.sin(a)],
      q = [x + radius * Math.cos(b), spring + radius * Math.sin(b)]
    const f = z + thick / 2,
      g = z - thick / 2
    sheet(
      k,
      [
        [p[0], p[1], f],
        [q[0], q[1], f],
        [q[0], top, f],
        [p[0], top, f],
      ],
      tint
    )
    sheet(
      k,
      [
        [q[0], q[1], g],
        [p[0], p[1], g],
        [p[0], top, g],
        [q[0], top, g],
      ],
      tint
    )
    sheet(
      k,
      [
        [p[0], p[1], g],
        [q[0], q[1], g],
        [q[0], q[1], f],
        [p[0], p[1], f],
      ],
      tint
    )
  }
}

/** Hipped roof against a wall, `w` wide and `d` deep. */
export function leanTo(
  k: Kit,
  x: number,
  w: number,
  d: number,
  eaves: number,
  top: number,
  tiles: string,
  trim: string
) {
  const [l, r] = [x - w / 2, x + w / 2],
    cut = d * 0.55
  const a: P3 = [l, eaves, d],
    b: P3 = [r, eaves, d],
    c: P3 = [r - cut, top, 0.02],
    e: P3 = [l + cut, top, 0.02]
  sheet(k, [a, b, c, e], tiles)
  sheet(k, [b, [r, eaves, 0.02], c], tiles)
  sheet(k, [[l, eaves, 0.02], a, e], tiles)
  sheet(
    k,
    [
      [l, eaves - 0.02, 0.02],
      [r, eaves - 0.02, 0.02],
      [r, eaves - 0.02, d],
      [l, eaves - 0.02, d],
    ],
    trim
  )
  k.box(x, eaves - 0.03, d, w + 0.02, 0.14, 0.05, trim)
  for (const u of [l, r]) k.box(u, eaves - 0.03, d / 2, 0.05, 0.14, d, trim)
}

/** Low light in a steel post. */
export function bollard(k: Kit, [x, z]: Vec2) {
  terrain(k, () => {
    k.cyl(x, 0.4, z, 0.07, 0.07, 1, 'matte:#a4a8a7', 10)
    k.cyl(x, 0.82, z, 0.055, 0.055, 0.1, '#e8e2cd', 10)
    k.cyl(x, 0.9, z, 0.08, 0.08, 0.05, 'matte:#a4a8a7', 10)
  })
}

/** A band of paving between two lines of equal length, cut into pieces so that it follows the ground. */
export function path(k: Kit, line: Vec2[], wide: number, y: number, tint: string) {
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [((b[0] - a[0]) / d) * (wide / 2), ((b[1] - a[1]) / d) * (wide / 2)]
    pave(
      k,
      [
        [a[0] - v, a[1] + u],
        [b[0] - v, b[1] + u],
        [b[0] + v, b[1] - u],
        [a[0] + v, a[1] - u],
      ],
      y,
      tint
    )
  })
}
