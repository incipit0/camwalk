import type { Feature, Vec2 } from '../../../geo'
import { sashWindow } from '../../blocks/sashWindow'
import type { Elevation } from '../../blocks/types'
import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { coat, panel } from '../homeFinish'
import { clip, heightAt, type Plane } from '../homePlan'
import type { Place } from '../placePainters'
import {
  gardenWall,
  glazed,
  houseDoor,
  pave,
  sheet,
  shrub,
  stack,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import { alpha, carlyle, wall } from './plans/searle'

// The painted house on the corner of Alpha Road and Carlyle Road, its garden, and
// the eight-sided hut in Alexandra Gardens.
//
// House: photographs of both fronts, https://www.geograph.org.uk/photo/783674 and
// https://www.geograph.org.uk/photo/783676 (14 April 2008). Hut: beside the bowls
// pavilion in https://www.geograph.org.uk/photo/4734568 (4 July 2007).
// Eaves and ridge of the house: Environment Agency 1 m height survey, 11 December
// 2019. The survey has no figure for the hut.
//
// Estimates: the front door and its gate, which bushes hide, the back of the house,
// the slope behind the ridge, the size of the hut and the side its doors are on.

// The finishes of the terraces next door, so that they share a batch.
const paint = coat('painted:#e3d8b9'),
  cream = '#e3d8b9'
const [slate, gault, chimney, clay] = ['slate:#66686c', 'gault:#ab9a76', 'gault:#9c8b69', 'plain:#96593f'].map(
  (finish) => coat(finish).tint
)
const trim = '#eceae2',
  lead = 'metal:#b4b9bc',
  dark = '#3b3733'
const eaves = 7,
  ridge = 9.2,
  /** From each street front to the ridge. */
  half = 3.85,
  /** Length of the tall part along Alpha Road. */
  tall = 9.8

const between = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** Distance behind the wall from a to b, as a plane over the map. */
function behind(a: Vec2, b: Vec2, scale = 1, rest = 0): Plane {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = ((b[1] - a[1]) / d) * scale,
    z = ((a[0] - b[0]) / d) * scale
  return [x, z, rest - x * a[0] - z * a[1]]
}
const less = (p: Plane, q: Plane): Plane => [q[0] - p[0], q[1] - p[1], q[2] - p[2]]

/** White surround of a window with a flat arch, a raised key and a sill. */
function sash(k: Kit, x: number, sill: number, w: number, h: number, lights: 1 | 2 = 1) {
  sashWindow(k, x, sill + h / 2, 0, w, h, lights, trim)
  k.box(x, sill + h + 0.1, 0.02, w + 0.3, 0.24, 0.06, trim)
  k.box(x, sill + h + 0.16, 0.03, 0.18, 0.34, 0.08, trim)
  k.box(x, sill - 0.05, 0.06, w + 0.22, 0.1, 0.16, trim)
}
const upper = 4.65
const pair = (k: Kit, x: number) => {
  for (const s of [-1, 1]) sash(k, x + s * 0.48, upper, 0.82, 1.65)
}
/** Square bay with glass on three sides below a flat cornice. */
function bay(k: Kit, x: number, y: number) {
  const w = 2.3,
    out = 0.8
  k.box(x, y + 0.35, out / 2, w, 0.95, out, cream)
  k.box(x, y + 2.95, out / 2, w, 0.34, out, cream)
  k.box(x, y + 3.16, out / 2 + 0.05, w + 0.2, 0.12, out + 0.1, trim)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.09), y + 1.8, out - 0.09, 0.18, 2, 0.18, cream)
  k.at(x, 0, out - 0.09, 0, () =>
    glazed(k, 0, y + 0.86, w - 0.36, 1.92, { frame: trim, transom: 0.68, sill: '' })
  )
  for (const s of [-1, 1])
    k.at(x + s * (w / 2 - 0.09), 0, out / 2 - 0.09, (s * Math.PI) / 2, () =>
      glazed(k, 0, y + 0.86, out - 0.2, 1.92, { frame: trim, lights: 1, transom: 0.68, sill: '' })
    )
}
/** White gabled front on the slope, between slated cheeks. */
function dormer(k: Kit, x: number) {
  const w = 1.15,
    foot = 7.55,
    top = 8.7,
    peak = 9.25,
    slope = (ridge - eaves) / half,
    face = -(foot - eaves) / slope,
    back = (y: number) => -(y - eaves) / slope - 0.05
  k.at(x, 0, face, 0, () => {
    k.box(0, (foot + top) / 2, -0.03, w, top - foot, 0.06, trim)
    sheet(
      k,
      [
        [-w / 2, top, 0],
        [w / 2, top, 0],
        [0, peak, 0],
      ],
      trim
    )
    glazed(k, 0, foot + 0.12, 0.86, 1.02, { frame: trim, sill: '' })
  })
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2,
      cheek: P3[] = [
        [u, foot, face],
        [u, top, back(top)],
        [u, top, face],
      ],
      side: P3[] = [
        [u + s * 0.12, top - 0.1, face + 0.12],
        [u + s * 0.12, top - 0.1, back(top - 0.1)],
        [x, peak, back(peak)],
        [x, peak, face + 0.12],
      ]
    sheet(k, s > 0 ? cheek.reverse() : cheek, slate)
    sheet(k, s > 0 ? side : side.reverse(), slate)
  }
}

function cornerHouse(k: Kit, site: Feature) {
  const [a, b, c, d, e, f, g] = site.points
  const p = between(a, g, tall / Math.hypot(g[0] - a[0], g[1] - a[1]))
  const main = [a, b, c, d, p]
  walls(
    k,
    site,
    eaves,
    (face, base, i) => {
      const { w } = face
      // The party wall and the back are drawn up to the slates below.
      if (i === 2 || i === 3) return
      panel(k, -w / 2, w / 2, base, eaves, 0, paint)
      k.box(0, eaves - 0.2, 0.05, w + 0.1, 0.12, 0.1, dark)
      k.box(0, eaves - 0.34, 0.03, w + 0.06, 0.1, 0.06, cream)
      if (i === 4) {
        const u = -w / 2,
          foot = threshold(k, site, face, u + 4.2)
        bay(k, u + 1.35, 0)
        for (const x of [1.35, 4.2]) sash(k, u + x, upper, 0.8, 1.65)
        sash(k, u + 7.4, upper, 1.05, 1.65, 2)
        houseDoor(k, u + 4.2, foot, '#39513f', trim)
        k.box(u + 4.2, foot + 2.3, 0.02, 1.4, 0.24, 0.06, trim)
        sash(k, u + 7.4, 0.75, 1.5, 1.7, 2)
        for (const x of [2.7, 5.6]) dormer(k, u + x)
      } else if (i === 0) {
        sash(k, 0, upper, 1.05, 1.65, 2)
        sash(k, 0, 0.75, 0.86, 1.7)
      } else {
        const u = -w / 2
        pair(k, u + 2.1)
        for (const s of [-1, 1]) sash(k, u + 2.1 + s * 0.46, 0.75, 0.88, 1.75)
        k.sign(u + 0.62, 4.75, 0.03, 1.05, 0.2, 'CARLYLE ROAD', '#24262a', '#eceae2')
        bay(k, u + 6.1, 0)
        pair(k, u + 6.1)
        k.box(u + 4.05, 3.4, 0.06, 0.08, 6.9, 0.08, dark)
      }
    },
    main
  )

  // Two slopes to each street and one across the corner meet in a point. The
  // ridges run back from there, with a valley between the slopes behind them.
  const rise = (ridge - eaves) / half
  const fromAlpha = behind(p, a),
    fromCarlyle = behind(b, c),
    fromCorner = behind(a, b)
  // The corner slope is a little flatter, so that it reaches the same point.
  const point = (() => {
    const [m, n, o] = less([0, 0, half], fromAlpha),
      [q, r, s] = less([0, 0, half], fromCarlyle),
      det = m * r - n * q
    return [(n * s - o * r) / det, (o * q - m * s) / det] as Vec2
  })()
  const gentle = fromCorner.map((v) => (v * half) / heightAt(fromCorner, point)) as Plane
  const over = 0.28
  // Large enough to be cut by each eaves line.
  let whole: Vec2[] = [
    [point[0] - 30, point[1] - 30],
    [point[0] + 30, point[1] - 30],
    [point[0] + 30, point[1] + 30],
    [point[0] - 30, point[1] + 30],
  ]
  for (const plane of [
    behind(p, a, 1, over),
    behind(a, b, 1, over),
    behind(b, c, 1, over),
    behind(c, d),
    behind(d, p, 1, 0.12),
  ])
    whole = clip(whole, plane)
  const top = (plane: Plane, falls = false): Plane =>
    falls
      ? [-plane[0] * rise, -plane[1] * rise, ridge + (half - plane[2]) * rise]
      : [plane[0] * rise, plane[1] * rise, eaves + plane[2] * rise]
  const middle: Plane = [0, 0, half]
  const slopes: [Plane, Plane[]][] = [
    [top(fromAlpha), [less(fromAlpha, fromCarlyle), less(fromAlpha, gentle), less(fromAlpha, middle)]],
    [top(gentle), [less(gentle, fromAlpha), less(gentle, fromCarlyle), less(gentle, middle)]],
    [top(fromCarlyle), [less(fromCarlyle, fromAlpha), less(fromCarlyle, gentle), less(fromCarlyle, middle)]],
    [top(fromAlpha, true), [less(fromAlpha, fromCarlyle), less(middle, fromAlpha)]],
    [top(fromCarlyle, true), [less(fromCarlyle, fromAlpha), less(middle, fromCarlyle)]],
  ]
  const height = (q: Vec2) => {
    const s = heightAt(fromAlpha, q),
      t = heightAt(fromCarlyle, q),
      near = Math.min(s, t)
    return eaves + rise * (near < half ? near : 2 * half - near)
  }
  for (const [plane, limits] of slopes) {
    const ring = limits.reduce((r, limit) => clip(r, limit), whole).reverse()
    if (ring.length < 3) continue
    const points = ring.map(([x, z]): P3 => [x, heightAt(plane, [x, z]), z])
    // Courses of slate start along the lowest edge.
    const low = points.map((q, i) => q[1] + points[(i + 1) % points.length][1])
    const first = low.indexOf(Math.min(...low))
    sheet(k, [...points.slice(first), ...points.slice(0, first)], slate)
  }
  // Gutters, then pale lead on both hips.
  const eave = (q: Vec2, r: Vec2) =>
    k.at((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, yawOf(q, r), () =>
      k.box(0, eaves - 0.2, over, Math.hypot(r[0] - q[0], r[1] - q[1]) + 0.3, 0.1, 0.11, dark)
    )
  for (const [q, r] of [
    [p, a],
    [a, b],
    [b, c],
  ])
    eave(q, r)
  for (const q of [a, b]) k.rod(q[0], eaves + 0.02, q[1], point[0], ridge + 0.02, point[1], 0.09, lead, 6)
  // Walls under the open ends of both roofs.
  for (const [q, r] of [
    [c, d],
    [d, p],
  ]) {
    const n = 8
    for (let i = 0; i < n; i++) {
      const s = between(q, r, i / n),
        t = between(q, r, (i + 1) / n)
      sheet(
        k,
        [
          [s[0], -0.12, s[1]],
          [t[0], -0.12, t[1]],
          [t[0], height(t), t[1]],
          [s[0], height(s), s[1]],
        ],
        gault
      )
    }
  }

  // Low rooms behind, in line with the front.
  walls(
    k,
    site,
    3,
    ({ w }, base, i) => {
      if (i > 3) return
      if (i === 3) panel(k, -w / 2, w / 2, base, 3, 0, paint)
      else k.box(0, (base + 3) / 2, -0.1, w, 3 - base, 0.2, gault)
      k.box(0, 3.03, -0.08, w + 0.05, 0.08, 0.3, 'stone:#c9c0b0')
      if (i === 3) glazed(k, 0, 1, 1.1, 1.2, { frame: trim })
    },
    [d, e, f, g, p]
  )
  for (const ring of [
    [p, e, f, g],
    [p, d, e],
  ])
    sheet(
      k,
      ring.map(([x, z]): P3 => [x, 2.96, z]),
      'metal:#6f7478'
    )

  // Chimneys: at the free end, and a tall one on the slope to Carlyle Road.
  const yaw = yawOf(p, a),
    [m, n] = between(p, d, half / Math.hypot(d[0] - p[0], d[1] - p[1]))
  k.at(m, 0, n, yaw + Math.PI / 2, () => stack(k, 0, 0.36, 7.6, 11, chimney, 4))
  const [u, v] = between(between(b, c, 0.52), point, 0.55)
  k.at(u, 0, v, yawOf(b, c), () => {
    // This one is broad on every side, with three courses stepping out under the pots.
    k.box(0, 9.3, 0, 1.35, 3.6, 0.95, chimney)
    for (const [y, more] of [
      [10.55, 0.1],
      [10.85, 0.12],
      [11, 0.22],
    ])
      k.box(0, y, 0, 1.35 + more, 0.15, 0.95 + more, chimney)
    for (const x of [-0.42, 0, 0.42])
      for (const z of [-0.2, 0.2]) k.cyl(x, 11.3, z, 0.1, 0.13, 0.46, '#c9b48c', 8)
  })
}

/** Boarded hut under a pointed roof of red clay. */
function hut(k: Kit, site: Feature) {
  const boards = 'matte:#2c2b29',
    red = '#7d2f2b',
    height = 2.35,
    peak = 4.3
  const n = site.points.length
  const x = site.points.reduce((s, p) => s + p[0], 0) / n,
    z = site.points.reduce((s, p) => s + p[1], 0) / n
  walls(k, site, height, (face, base, i) => {
    const { w } = face
    k.box(0, (base + height) / 2, -0.05, w, height - base, 0.1, boards)
    for (let y = 0.3; y < height; y += 0.3) k.box(0, y, 0.004, w, 0.02, 0.012, '#3b3936')
    k.box(-w / 2, height / 2, 0, 0.12, height, 0.12, red)
    if (i !== 2) return
    const y = threshold(k, site, face, 0)
    for (const s of [-1, 1]) {
      const at = s * 0.46
      k.box(at, y + 1, 0.03, 0.9, 2, 0.05, red)
      for (const v of [0.05, 1, 1.95]) k.box(at, y + v, 0.065, 0.9, 0.09, 0.03, trim)
      for (const v of [-0.41, 0.41]) k.box(at + v, y + 1, 0.065, 0.08, 2, 0.03, trim)
      for (const v of [0.52, 1.48])
        for (const t of [-1, 1]) k.box(at, y + v, 0.06, 1.12, 0.07, 0.025, trim, 0, 0, t * 0.82)
    }
  })
  const rim = site.points.map((p) => between([x, z], p, 1.14))
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % n]
    sheet(
      k,
      [
        [p[0], height - 0.16, p[1]],
        [q[0], height - 0.16, q[1]],
        [x, peak, z],
      ],
      clay
    )
    // Soffit, seen from below.
    sheet(
      k,
      [
        [q[0], height - 0.17, q[1]],
        [p[0], height - 0.17, p[1]],
        [x, height - 0.17, z],
      ],
      dark
    )
  })
  k.ball(x, peak + 0.04, z, 0.12, 0.2, 0.12, clay)
}

export default {
  *paint(k) {
    const [bed, path] = ['aggregate:#76604d', 'stone:#aaa498']
    pave(k, [alpha(22.9), alpha(7.2), alpha(8.6, 1.2), alpha(22.9, 1.35)], -0.012, bed)
    yield
    pave(
      k,
      [alpha(7.2), carlyle(3.9), carlyle(13.5), carlyle(13.7, 1.5), carlyle(5.7, 1), alpha(8.6, 1.2)],
      -0.012,
      bed
    )
    yield
    pave(k, [alpha(15.4, -0.25), alpha(14.1, -0.25), alpha(14.1, 1.3), alpha(15.4, 1.3)], 0.004, path)
    yield
    for (const line of wall) {
      gardenWall(k, line, 0.72, 'stock:#c4b48c', 'stone:#b9ab8d')
      yield
    }
    for (const [at, size, tint] of [
      [alpha(12.6, 0.6), 1.3, '#7c8a6c'],
      [alpha(11, 0.62), 1.6, '#6d7f58'],
      [alpha(9.2, 0.7), 1.55, '#7c8a6c'],
      [alpha(7.4, 1.4), 1.8, '#7c8a6c'],
      [carlyle(5.2, 0.62), 1.55, '#7c8a6c'],
      [carlyle(8.4, 0.6), 1.5, '#6f8f45'],
      [carlyle(12.8, 0.5), 1.2, '#6f8f45'],
      [alpha(20.8, 0.55), 1.1, '#6d7f58'],
    ] as const) {
      shrub(k, ...at, size, tint)
      yield
    }
  },
  homes: { w136107245: cornerHouse, w158220601: hut },
} satisfies Place
