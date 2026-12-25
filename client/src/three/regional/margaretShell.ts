import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { garageDoor, houseDoor, pave, sheet, type P3 } from './placeParts'

// Houses at St Margaret's Road and Bandon Road, Girton, of about the 1930s by
// their style. No record of their date was found.
// Render, brick dressings, small-paned casements, pointed brick porches, brown
// plain tiles and stacks of four or five pots follow Geograph 667065 by Keith
// Edkins, 24 January 2008: https://www.geograph.org.uk/photo/667065
// Opening sizes are estimated from it.
//
// A house is drawn in the frame of its front wall. X runs right from the
// middle as seen from the street, and `d` runs back from the mapped wall.
export const tile = 'slate:#b98468',
  brick = 'brick:#b98a73',
  cream = '#ece8dc'
const felt = 'matte:#77787a'

/** A window or door, centred `at` metres along its wall in house coordinates. */
export type Fit = { at: number; paint: (k: Kit, floor: number) => void }
type Side = 'front' | 'right' | 'back' | 'left'
export type Block = {
  x: Vec2
  d: Vec2
  /** Top of the wall. */
  top: number
  /** Leave out for a flat roof. */
  ridge?: number
  /** Direction of the ridge. A ridge along `d` has its first hip at the front. */
  along?: 'x' | 'd'
  /**
   * Plan depth of the hip at each end. Zero gives a gable. A negative number
   * leaves the end open against a taller part or the other half of a pair.
   */
  hips?: Vec2
  over?: number
  wall: string
  /** Another finish up to this height, below a thin course. */
  lower?: [finish: string, height: number]
  finish?: string
  /** Fascia of a flat roof. */
  trim?: string
  /** Sides that stand inside another block. */
  joined?: Side[]
  /** Pointed porch in the front wall, 0.75 m deep. */
  porch?: { at: number; paint: string }
} & Partial<Record<Side, Fit[]>>

const quad = (k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) =>
  sheet(
    k,
    [
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
    ],
    finish
  )

/** White casement with small panes. Sill at y. */
export function casement(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  lights = 2,
  rows = 3,
  frame = cream
) {
  const mid = y + h / 2,
    size = w / lights
  k.box(x, mid, 0.012, w, h, 0.03, 'glass:#46505a')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.03), mid, 0.034, 0.07, h, 0.06, frame)
    k.box(x, mid + s * (h / 2 - 0.03), 0.034, w, 0.07, 0.06, frame)
  }
  for (let i = 0; i < lights; i++) {
    if (i) k.box(x - w / 2 + i * size, mid, 0.034, 0.09, h, 0.06, frame)
    if (rows > 1) quad(k, x - w / 2 + (i + 0.5) * size, mid, 0.033, 0.028, h, frame)
  }
  for (let i = 1; i < rows; i++) quad(k, x, y + (i * h) / rows, 0.032, w, 0.028, frame)
  k.box(x, y - 0.03, 0.05, w + 0.12, 0.07, 0.14, frame)
}
export const win = (at: number, y: number, w: number, h: number, lights = 2, rows = 3): Fit => ({
  at,
  paint: (k) => casement(k, 0, y, w, h, lights, rows),
})
export const door = (at: number, paint: string, light = true): Fit => ({
  at,
  paint: (k, floor) => houseDoor(k, 0, floor + 0.06, paint, cream, light),
})
export const garage = (at: number, w: number, paint: string): Fit => ({
  at,
  paint: (k, floor) => {
    garageDoor(k, 0, floor, w, paint, cream)
    // Shadow line below each rib, and a handle
    for (let i = 1; i < 7; i++) k.box(0, floor + i * 0.3 - 0.02, 0.063, w - 0.06, 0.014, 0.008, 'matte:#8d8b84')
    k.box(0, floor + 0.95, 0.08, 0.14, 0.05, 0.04, 'metal:#4a4c4d')
  },
})
/** Glazed garden doors. */
export const french = (at: number, w = 1.8): Fit => ({
  at,
  paint: (k, floor) => casement(k, 0, floor + 0.08, w, 2.05, Math.round(w / 0.7), 1),
})
/** Flat hood on two brackets over a door. */
export const hood = (at: number, w = 1.5): Fit => ({
  at,
  paint: (k, floor) => {
    k.box(0, floor + 2.42, 0.36, w, 0.12, 0.72, cream)
    k.box(0, floor + 2.5, 0.36, w + 0.06, 0.03, 0.78, 'metal:#8d9292')
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.1), floor + 2.2, 0.2, 0.07, 0.07, 0.5, cream, 0.8)
  },
})

/**
 * Square bay under the eaves with a window on each floor, or on the ground
 * floor alone when `floors` is 1.
 */
export const bay = (
  at: number,
  w: number,
  deep: number,
  top: number,
  wall: string,
  floors = 2,
  low = wall
): Fit => ({
  at,
  paint: (k) => {
    const split = 2.62
    for (const [from, to, finish] of floors > 1
      ? ([
          [-0.6, split, low],
          [split, top, wall],
        ] as const)
      : ([[-0.6, top, low]] as const))
      k.box(0, (from + to) / 2, deep / 2, w, to - from, deep, finish)
    k.at(0, 0, deep, 0, () => {
      casement(k, 0, 0.72, w - 0.24, 1.62, 3, 4)
      if (floors < 2) return
      casement(k, 0, top - 1.26, w - 0.24, 1.2, 3, 3)
      // Small raised lozenge on the panel between the two windows
      k.box(0, 3.2, 0.01, 0.17, 0.17, 0.04, 'matte:#6f5648', 0, 0, Math.PI / 4)
    })
  },
})

/** Tiled skirt over a bay or porch. It leans on the wall at `high`, and is hipped unless it fills a recess. */
export const canopy = (at: number, w: number, deep: number, low: number, high: number, hip = true): Fit => ({
  at,
  paint: (k) => {
    const l = -w / 2,
      r = w / 2,
      a = hip ? Math.min(deep, w / 2) : 0,
      finish = tile
    sheet(
      k,
      [
        [l, low, deep],
        [r, low, deep],
        [r - a, high, 0],
        [l + a, high, 0],
      ],
      finish
    )
    for (const s of [-1, 1]) {
      const ring: P3[] = [
        [s * r, low, deep],
        [s * r, low, 0],
        [s * (r - a), high, 0],
      ]
      sheet(k, s > 0 ? ring : ring.reverse(), finish)
      k.box(s * r, low - 0.05, deep / 2, 0.05, 0.14, deep, cream)
    }
    sheet(
      k,
      [
        [l, low - 0.03, 0],
        [r, low - 0.03, 0],
        [r, low - 0.03, deep],
        [l, low - 0.03, deep],
      ],
      cream
    )
    k.box(0, low - 0.05, deep, w + 0.05, 0.14, 0.05, cream)
    k.box(0, low + 0.01, deep + 0.07, w + 0.08, 0.08, 0.1, cream)
  },
})

/** Pitched roof on a block, with soffit, gutters and tiled ridges on every side. */
function roof(k: Kit, b: Block, ridge: number) {
  const { x, d, top, along = 'x', over = 0.4, wall, finish = tile } = b,
    size: Vec2 = [(x[1] - x[0]) / 2, (d[1] - d[0]) / 2],
    [w, half] = along === 'x' ? size : [size[1], size[0]],
    hips = b.hips ?? [half * 0.96, half * 0.96]
  const slope = (ridge - top) / half,
    low = top - slope * over,
    Z = half + over,
    ends = hips.map((h) => (h > 0 ? (over * h) / half : h ? 0 : 0.14)),
    X = [-w - ends[0], w + ends[1]],
    R = [hips[0] > 0 ? hips[0] - w : X[0], hips[1] > 0 ? w - hips[1] : X[1]]
  k.at((x[0] + x[1]) / 2, 0, -(d[0] + d[1]) / 2, along === 'x' ? 0 : Math.PI / 2, () => {
    for (const s of [-1, 1]) {
      const ring: P3[] = [
        [X[0], low, s * Z],
        [X[1], low, s * Z],
        [R[1], ridge, 0],
        [R[0], ridge, 0],
      ]
      sheet(k, s > 0 ? ring : [ring[1], ring[0], ring[3], ring[2]], finish)
      const eave: P3[] = [
        [X[0], low - 0.02, s * Z],
        [X[1], low - 0.02, s * Z],
        [w, low - 0.02, s * (half - 0.02)],
        [-w, low - 0.02, s * (half - 0.02)],
      ]
      sheet(k, s > 0 ? eave.reverse() : eave, cream)
      k.box((X[0] + X[1]) / 2, low - 0.05, s * (Z + 0.01), X[1] - X[0], 0.17, 0.04, cream)
      k.box((X[0] + X[1]) / 2, low - 0.01, s * (Z + 0.08), X[1] - X[0], 0.09, 0.1, cream)
    }
    hips.forEach((hip, i) => {
      const s = i ? 1 : -1,
        end = X[i]
      if (hip < 0) return
      if (!hip) {
        k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
          sheet(
            k,
            [
              [-half, top, 0],
              [half, top, 0],
              [0, ridge, 0],
            ],
            wall
          )
          const pitch = Math.atan2(ridge - low, Z),
            run = Math.hypot(ridge - low, Z)
          for (const t of [-1, 1])
            k.box((t * Z) / 2, (ridge + low) / 2 - 0.09, 0.13, run, 0.18, 0.04, cream, 0, 0, -t * pitch)
        })
        return
      }
      const ring: P3[] = [
        [end, low, Z],
        [end, low, -Z],
        [R[i], ridge, 0],
      ]
      sheet(k, s > 0 ? ring : [ring[1], ring[0], ring[2]], finish)
      const eave: P3[] = [
        [end, low - 0.02, -Z],
        [end, low - 0.02, Z],
        [s * (w - 0.02), low - 0.02, half],
        [s * (w - 0.02), low - 0.02, -half],
      ]
      sheet(k, s > 0 ? eave : [eave[1], eave[0], eave[3], eave[2]], cream)
      k.box(end + s * 0.01, low - 0.05, 0, 0.04, 0.17, 2 * Z, cream)
      k.box(end + s * 0.08, low - 0.01, 0, 0.1, 0.09, 2 * Z + 0.2, cream)
      for (const t of [-1, 1]) k.rod(end, low + 0.02, t * Z, R[i], ridge + 0.02, 0, 0.07, finish, 5)
    })
    k.rod(R[0], ridge + 0.02, 0, R[1], ridge + 0.02, 0, 0.09, finish, 6)
  })
}

const sides: Side[] = ['front', 'right', 'back', 'left']
/** One rectangular part of a house. */
export function block(k: Kit, base: number, level: number, b: Block) {
  const { x, d, top, ridge, wall, lower, trim = cream, joined = [], porch } = b
  const mx = (x[0] + x[1]) / 2,
    md = (d[0] + d[1]) / 2
  // Middle of each wall, its yaw, its width and the way house metres run along it.
  const frames: Record<Side, [number, number, number, number, (at: number) => number]> = {
    front: [mx, -d[0], 0, x[1] - x[0], (at) => at - mx],
    right: [x[1], -md, Math.PI / 2, d[1] - d[0], (at) => at - md],
    back: [mx, -d[1], Math.PI, x[1] - x[0], (at) => mx - at],
    left: [x[0], -md, -Math.PI / 2, d[1] - d[0], (at) => md - at],
  }
  for (const side of sides) {
    if (joined.includes(side)) continue
    const [u, z, yaw, w, along] = frames[side]
    k.at(u, 0, z, yaw, () => {
      const cut = side === 'front' ? porch : undefined
      const spans: Vec2[] = cut
        ? [
            [-w / 2, along(cut.at) - 0.55],
            [along(cut.at) + 0.55, w / 2],
          ]
        : [[-w / 2, w / 2]]
      const parts: [number, number, string][] = lower
        ? [
            [base, lower[1], lower[0]],
            [lower[1], top, wall],
          ]
        : [[base, top, wall]]
      for (const [from, to, finish] of parts) {
        for (const [l, r] of spans) quad(k, (l + r) / 2, (from + to) / 2, 0, r - l, to - from, finish)
        if (cut && to > 2.6)
          quad(k, along(cut.at), (Math.max(from, 2.6) + to) / 2, 0, 1.1, to - Math.max(from, 2.6), finish)
      }
      if (lower) k.box(0, lower[1], 0.02, w + 0.05, 0.09, 0.05, 'stone:#d8cdb8')
      if (cut)
        k.at(along(cut.at), 0, 0, 0, () =>
          pointed(k, base, level, cut.paint, lower && lower[1] > 2.2 ? lower[0] : wall)
        )
      for (const { at, paint } of b[side] ?? []) {
        const v = along(at)
        k.at(v, 0, 0, 0, () => paint(k, k.scope === 'building' ? 0 : k.ground(0, 0.35) - level))
      }
    })
  }
  if (ridge) return roof(k, b, ridge)
  const w = x[1] - x[0],
    deep = d[1] - d[0]
  k.box(mx, top + 0.03, -md, w + 0.16, 0.2, deep + 0.16, trim)
  k.at(mx, top + 0.135, -md, 0, () =>
    sheet(
      k,
      [
        [-w / 2, 0, deep / 2],
        [w / 2, 0, deep / 2],
        [w / 2, 0, -deep / 2],
        [-w / 2, 0, -deep / 2],
      ],
      felt
    )
  )
}

/** Recessed porch behind a pointed brick arch, 1.1 m wide. */
function pointed(k: Kit, base: number, level: number, paint: string, wall: string) {
  const floor = k.scope === 'building' ? 0.1 : Math.max(0.05, k.ground(0, 0.35) - level + 0.1),
    deep = 0.75,
    apex = 2.6
  const arc: Vec2[] = [
    [0.55, 1.65],
    [0.47, 2.02],
    [0.3, 2.34],
    [0, apex],
  ]
  k.box(0, (floor + base) / 2, -deep / 2 + 0.12, 1.1, floor - base, deep + 0.24, 'stone:#b9ab98')
  k.at(0, 0, -deep, 0, () => {
    quad(k, 0, 1.35, 0, 1.1, 2.7, 'matte:#e2dac9')
    houseDoor(k, 0, floor, paint, cream)
  })
  for (const s of [-1, 1]) {
    k.at(s * 0.55, 0, -deep / 2, (-s * Math.PI) / 2, () => quad(k, 0, 1.3, 0, deep, 2.6, brick))
    k.at(0, 0, 0, 0, () => {
      const wing = (points: P3[], finish: string) => sheet(k, s > 0 ? points : [...points].reverse(), finish)
      arc.slice(1).forEach(([x, y], i) => {
        const [px, py] = arc[i]
        // Spandrel above the arch, then a brick ring that stands 4 cm proud.
        wing(
          [
            [s * 0.55, apex, 0.01],
            [s * x, y, 0.01],
            [s * px, py, 0.01],
          ],
          wall
        )
        const out = (u: number, v: number): Vec2 => [u * 1.36, v + 0.05 + 0.27 * (1 - u / 0.55)]
        const [ax, ay] = out(px, py),
          [bx, by] = out(x, y)
        wing(
          [
            [s * px, py, 0.05],
            [s * ax, ay, 0.05],
            [s * bx, by, 0.05],
            [s * x, y, 0.05],
          ],
          brick
        )
      })
      k.box(s * 0.65, (base + 1.7) / 2, 0.025, 0.2, 1.7 - base, 0.05, brick)
    })
  }
  sheet(
    k,
    [
      [-0.55, apex, -deep],
      [0.55, apex, -deep],
      [0.55, apex, 0],
      [-0.55, apex, 0],
    ],
    'matte:#e2dac9'
  )
}

/** Broad stack along X with a corbelled head and its row of red pots. */
export function pots(k: Kit, x: number, d: number, from: number, top: number, n = 4, deep = 0.62) {
  const w = 0.3 + n * 0.26
  k.box(x, (from + top) / 2, -d, w, top - from, deep, brick)
  k.box(x, top - 0.2, -d, w + 0.1, 0.13, deep + 0.1, brick)
  k.box(x, top - 0.05, -d, w + 0.18, 0.13, deep + 0.18, brick)
  for (let i = 0; i < n; i++)
    k.cyl(x + (i - (n - 1) / 2) * 0.29, top + 0.17, -d, 0.095, 0.12, 0.36, '#a9563f', 8)
}

/** White downpipe on the front wall at x. */
export const pipe = (k: Kit, x: number, d: number, top: number) =>
  k.box(x, top / 2 - 0.15, -d + 0.06, 0.08, top + 0.1, 0.08, cream)

/** Work in the frame of the front wall of a house. `add` draws one block. */
export function house(
  k: Kit,
  site: Feature,
  edge: number,
  paint: (add: (b: Block) => void, half: number) => void
) {
  const level = foundationLevel(site),
    ring = site.points,
    a = ring[edge],
    b = ring[(edge + 1) % ring.length]
  const base =
    k.scope === 'building'
      ? -0.12
      : Math.min(...ring.map((p, i) => wallProfile(p, ring[(i + 1) % ring.length], level, -0.12).base)) - 0.25
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
    paint((part) => block(k, base, level, part), length(a, b) / 2)
  )
}

/** Metres along a straight street and to its right, as map X and Z. */
export const frame =
  (a: Vec2, b: Vec2) =>
  (s: number, r: number): Vec2 => {
    const d = length(a, b),
      u = (b[0] - a[0]) / d,
      v = (b[1] - a[1]) / d
    return [a[0] + s * u - r * v, a[1] + s * v + r * u]
  }
// The straight reach of St Margaret's Road from No. 18 to the turning head,
// and the two of Bandon Road beside these homes.
export const margaret = frame([-1883.3, -2570.5], [-1798.1, -2510.1])
export const bandonMouth = frame([-1853.8, -2549.5], [-1885.7, -2506.2])
export const bandon = frame([-1885.7, -2506.2], [-1911.3, -2440.3])

/** Paving between two distances along a street and two offsets. */
export const patch = (
  k: Kit,
  at: ReturnType<typeof frame>,
  [s, S]: Vec2,
  [r, R]: Vec2,
  finish: string,
  y = -0.03
) => pave(k, [at(s, r), at(S, r), at(S, R), at(s, R)], y, finish)

/** Back garden fence. It is cheaper than boardFence and seen only from a distance. */
export function plainFence(k: Kit, line: Vec2[], height = 1.75, tint = '#8a7a62', step = 3.2) {
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = length(a, b),
      n = Math.max(1, Math.round(d / step))
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      terrain(k, () =>
        k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yawOf(a, b), () => {
          k.box(0, height / 2, 0, d / n, height, 0.05, 'matte:' + tint)
          k.box(-d / n / 2, height / 2 + 0.05, 0, 0.11, height + 0.15, 0.11, 'matte:#75674f')
        })
      )
    }
  })
}

/** Solar panels on the rear slope of a block with its ridge along X. */
export function solar(k: Kit, { d, top, ridge = 0 }: Block, x: number, n = 4) {
  const rise = (2 * (ridge - top)) / (d[1] - d[0]),
    y = (back: number) => top + back * rise + 0.09
  for (let i = 0; i < n; i++) {
    const l = x + i * 1.03,
      [a, b] = [1, 2.45]
    sheet(
      k,
      [
        [l + 1, y(a), a - d[1]],
        [l, y(a), a - d[1]],
        [l, y(b), b - d[1]],
        [l + 1, y(b), b - d[1]],
      ],
      'glass:#27303d'
    )
  }
}
