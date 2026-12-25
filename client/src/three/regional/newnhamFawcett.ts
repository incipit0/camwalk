import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { course, plan, wall, type Wall } from './newnhamGarrod'

// The surviving south range of the Fawcett Building, 1938, by Scott,
// Shepherd & Breakwell. The map splits it between w121541626 and the first
// edges of the Garrod Building. Both models draw their part from here.
// Bays, windows and the gable are scaled from two photographs of the
// court front, before and after the works finished in 2018.
// https://commons.wikimedia.org/wiki/File:Newnham_College,_Cambridge_002.jpg
// https://www.archdaily.com/912335/dorothy-garrod-building-walters-and-cohen-architects
// https://www.british-history.ac.uk/vch/cambs/vol3/pp493-495
export const grey = 'stock:#bac7d4',
  red = 'brick:#dcb7a6'
const moulding = 'brick:#a87563',
  tile = 'slate:#c79683',
  ridge = 'slate:#d08a70',
  lead = 'metal:#8d9497',
  pipe = 'metal:#76808a',
  white = '#f3f1ea',
  glass = 'glass:#354153',
  shade = 'glass:#2e3643',
  stone = 'portland:#e8e4da',
  flat = 'stone:#8f8f8a'
export const eaves = 7.3,
  deck = 10.3,
  run = 1.4
const sides = [-1, 1]
const mapped = plan([0, 0], 0)

// Shared points on the court front. The centre bay hides the small step
// in the survey on either side of the porch.
export const court = {
  west: [-620.8, 432] as Vec2,
  join: [-607.3, 432.9] as Vec2,
  gable: [
    [-605.2, 432.95],
    [-598, 433.562],
  ] as [Vec2, Vec2],
  east: [-570.7, 434.63] as Vec2,
}

type Point = [number, number, number]

/** A level roof over a convex ring in map metres, facing up. */
export function level(k: Kit, ring: Vec2[], y: number, tint = flat) {
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return s + z * u - x * v
  }, 0)
  const points = (area > 0 ? ring : ring.slice().reverse()).map(([x, z]): Point => [x, y, z])
  for (let i = 2; i < points.length; i++) k.tri(points[0], points[i - 1], points[i], tint)
}

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string, uv?: [number, number][]) {
  k.tri(a, b, c, tint, uv && [uv[0], uv[1], uv[2]])
  k.tri(a, c, d, tint, uv && [uv[0], uv[2], uv[3]])
}

// Two opening leaves below a transom, each two panes wide.
function casement(k: Kit, x: number, w: number, y0: number, y1: number, z: number) {
  const h = y1 - y0,
    split = y0 + h * 0.56
  k.box(x, (y0 + y1) / 2, z - 0.03, w, h, 0.06, white)
  for (const s of sides) {
    const u = x + (s * w) / 4,
      g = w / 2 - 0.13
    k.box(u, (y0 + split) / 2 + 0.01, z + 0.004, g, split - y0 - 0.13, 0.016, shade)
    k.box(u, (split + y1) / 2 - 0.005, z + 0.004, g, y1 - split - 0.12, 0.016, glass)
    k.box(u, (y0 + y1) / 2, z + 0.013, 0.026, h - 0.08, 0.016, white)
  }
  for (const v of [y0 + (split - y0) * 0.36, y0 + (split - y0) * 0.68, (split + y1) / 2])
    k.box(x, v, z + 0.014, w - 0.1, 0.024, 0.014, white)
}

function frenchDoor(k: Kit, x: number, w: number, y0: number, y1: number, z: number) {
  const split = y1 - 0.56
  k.box(x, (y0 + y1) / 2, z - 0.03, w, y1 - y0, 0.06, white)
  for (const s of sides) {
    const u = x + (s * w) / 4,
      g = w / 2 - 0.2
    k.box(u, (y0 + split) / 2 + 0.05, z + 0.005, g, split - y0 - 0.32, 0.018, shade)
    k.box(u, (split + y1) / 2, z + 0.005, g, y1 - split - 0.15, 0.018, glass)
    k.box(x + s * 0.06, y0 + 1.05, z + 0.03, 0.022, 0.17, 0.04, '#a7a8a5')
  }
}

// White timber dormer in the mansard. The court side has segmental heads.
function dormer(k: Kit, x: number, round: boolean) {
  const w = 1.5,
    h = 1.62,
    rise = round ? 0.19 : 0.03,
    y = eaves + 0.05,
    back = ((h + rise + 0.12) / (deck - eaves)) * run
  k.box(x, y + h / 2, -back / 2 - 0.02, w - 0.08, h, back, lead)
  k.box(x, y + h / 2, 0.0, w, h, 0.09, white)
  casement(k, x, w - 0.22, y + 0.09, y + h - 0.07, 0.052)
  const n = round ? 6 : 1
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 - 1,
      b = ((i + 1) / n) * 2 - 1
    const top = (t: number) => y + h + rise * (1 - t * t)
    const xa = x + (a * w) / 2,
      xb = x + (b * w) / 2,
      ya = round ? top(a) : y + h,
      yb = round ? top(b) : y + h
    if (round) {
      quad(k, [xa, y + h, 0.045], [xb, y + h, 0.045], [xb, yb, 0.045], [xa, ya, 0.045], white)
      quad(k, [xb, y + h, -back], [xa, y + h, -back], [xa, ya, -back], [xb, yb, -back], lead)
    }
    k.box(
      (xa + xb) / 2,
      (ya + yb) / 2 + 0.025,
      0.03 - back / 2,
      Math.hypot(xb - xa, yb - ya) + 0.05,
      0.06,
      back + 0.18,
      lead,
      0,
      0,
      Math.atan2(yb - ya, xb - xa)
    )
    k.box(
      (xa + xb) / 2,
      (ya + yb) / 2 - 0.01,
      0.07,
      Math.hypot(xb - xa, yb - ya) + 0.04,
      0.07,
      0.09,
      white,
      0,
      0,
      Math.atan2(yb - ya, xb - xa)
    )
  }
}

// One storey of tiles between the eaves and the flat. The pattern counts
// from `from`, so that two walls can share it across their joint.
function mansard(k: Kit, x0: number, x1: number, over = 0.03, lift = 0, from = 0) {
  const t = lift / (deck - eaves),
    slope = Math.hypot(deck - eaves, run + 0.1) * (1 - t),
    z = 0.1 - (run + 0.1) * t
  quad(
    k,
    [x0, eaves + lift, z],
    [x1, eaves + lift, z],
    [x1 + over, deck, -run],
    [x0 - over, deck, -run],
    tile,
    [
      [x0 - from, 0],
      [x1 - from, 0],
      [x1 - from, slope],
      [x0 - from, slope],
    ]
  )
  if (!lift) k.box((x0 + x1) / 2, eaves - 0.05, 0.05, x1 - x0, 0.1, 0.16, '#6a574d')
  k.box((x0 + x1) / 2, deck + 0.03, -run - 0.03, x1 - x0 + 2 * over, 0.13, 0.2, ridge)
}

function downpipe(k: Kit, x: number, foot: number, top: number) {
  k.cyl(x, (foot + top) / 2, 0.1, 0.05, 0.05, top - foot, pipe, 8)
  k.box(x, top + 0.09, 0.12, 0.27, 0.22, 0.21, pipe)
  for (const y of [foot + 1.4, foot + 3.7]) k.box(x, y, 0.08, 0.17, 0.06, 0.13, pipe)
}

const redBay = 2.05,
  light = 1.32

// Red window bays between grey piers. Centres run from the left end.
function range(
  k: Kit,
  { w, base, foot }: Wall,
  centres: number[],
  options: { doors?: boolean; string?: boolean; pipes?: number[]; ends?: [number, number] }
) {
  let left = -w / 2 + (options.ends?.[0] ?? 0)
  const right = w / 2 - (options.ends?.[1] ?? 0)
  for (const c of centres) {
    const l = c - redBay / 2,
      r = c + redBay / 2,
      a = c - light / 2,
      b = c + light / 2,
      ground = options.doors ? [foot + 0.02, 2.75] : [0.7, 2.68],
      first = [3.94, 5.87]
    course(k, left, l, base, eaves, grey)
    course(k, l, a, base, eaves, red)
    course(k, b, r, base, eaves, red)
    course(k, a, b, base, ground[0], red)
    course(k, a, b, ground[1], first[0], red)
    course(k, a, b, first[1], 6.42, red)
    course(k, a, b, 6.42, eaves, grey)
    if (options.doors) frenchDoor(k, c, light, ground[0], ground[1], -0.07)
    else casement(k, c, light, ground[0], ground[1], -0.07)
    casement(k, c, light, first[0], first[1], -0.07)
    for (const [low, high] of [ground, first]) {
      k.box(c, high + 0.055, -0.05, 0.11, light + 0.04, 0.108, moulding, 0, 0, Math.PI / 2)
      if (low > 0.5) k.box(c, low - 0.03, 0.0, light + 0.05, 0.06, 0.1, '#6d5a50')
    }
    dormer(k, c, true)
    left = r
  }
  course(k, left, right, base, eaves, grey)
  if (options.string) k.box((right - w / 2) / 2, 6.28, 0.03, w / 2 + right, 0.15, 0.1, moulding)
  for (const x of options.pipes ?? []) downpipe(k, x, foot, 5.9)
}

export function stack(k: Kit, [x, z]: Vec2, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 11.1, 0, 0.82, 1.9, 1.34, grey)
    k.box(0, 12.0, 0, 0.94, 0.14, 1.46, grey)
    k.box(0, 12.08, 0, 0.6, 0.06, 1.1, '#3a3a39')
  })
}

// Shaped gable, stone oriel and porch in the middle of the range.
// The figures in the carved frieze cannot be made out, so it is a plain
// zigzag here. Depths are estimates and the porch stays inside its outline.
function centre(k: Kit, { w, base, foot }: Wall) {
  // The side windows stand clear of the oriel, as in the 2014 view.
  const openings = 1.12,
    aside = 2.2
  let left = -w / 2 + 0.004
  const stacks = [
    { x: -aside, w: openings, cuts: [0.62, 2.68, 4.05, 6.05] },
    { x: 0, w: 1.7, cuts: [foot + 0.08, 2.62] },
    { x: aside, w: openings, cuts: [0.62, 2.68, 4.05, 6.05] },
  ]
  for (const { x, w: v, cuts } of stacks) {
    course(k, left, x - v / 2, base, eaves, grey)
    let y = base
    for (let i = 0; i < cuts.length; i += 2) {
      course(k, x - v / 2, x + v / 2, y, cuts[i], grey)
      y = cuts[i + 1]
      if (x) {
        casement(k, x, v, cuts[i], cuts[i + 1], -0.05)
        k.box(x, cuts[i] - 0.04, 0.02, v + 0.1, 0.08, 0.14, stone)
      }
    }
    course(k, x - v / 2, x + v / 2, y, eaves, grey)
    left = x + v / 2
  }
  course(k, left, w / 2 - 0.004, base, eaves, grey)

  // Gable profile from the eaves to the shoulders, as half widths.
  const profile: [number, number][] = [
    [3.24, eaves - 0.02],
    [3.06, 7.72],
    [2.76, 8.24],
    [2.44, 8.7],
    [2.2, 9.18],
    [2.06, 9.68],
    [1.99, 10.18],
    [1.97, 10.5],
  ]
  const back = -0.42
  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, v] = profile[i]
    quad(k, [-a, y, 0], [a, y, 0], [b, v, 0], [-b, v, 0], grey)
    quad(k, [a, y, back], [-a, y, back], [-b, v, back], [b, v, back], grey)
    const length = Math.hypot(b - a, v - y) + 0.05
    for (const s of sides)
      k.box(
        (s * (a + b)) / 2,
        (y + v) / 2,
        back / 2 + 0.02,
        0.085,
        length,
        0.54,
        lead,
        0,
        0,
        s * Math.atan2(a - b, v - y)
      )
  }
  for (const s of sides) {
    k.box(s * 3.4, eaves + 0.16, -0.18, 0.4, 0.38, 0.35, grey)
    k.box(s * 3.42, eaves + 0.38, -0.16, 0.44, 0.1, 0.48, moulding)
    k.box(s * 1.82, 10.53, back / 2, 0.42, 0.09, 0.56, moulding)
  }
  k.box(0, 10.98, back / 2, 3.28, 0.98, 0.42, grey)
  k.box(0, 11.44, back / 2, 3.6, 0.13, 0.58, moulding)
  const apex = 12.2,
    foot2 = 11.5
  k.tri([-1.68, foot2, 0.02], [1.68, foot2, 0.02], [0, apex - 0.05, 0.02], grey)
  k.tri([1.68, foot2, back - 0.02], [-1.68, foot2, back - 0.02], [0, apex - 0.05, back - 0.02], grey)
  const rake = Math.atan2(apex - foot2, 1.8)
  for (const s of sides)
    k.box(
      s * 0.9,
      (apex + foot2) / 2 + 0.03,
      back / 2,
      Math.hypot(1.8, apex - foot2) + 0.05,
      0.12,
      0.64,
      moulding,
      0,
      0,
      -s * rake
    )

  // Top window in a stone surround below the frieze.
  k.box(0, 8.86, 0.0, 2.02, 2.5, 0.12, stone)
  casement(k, 0, 1.62, 7.72, 9.36, 0.075)
  k.box(0, 9.76, 0.07, 1.82, 0.46, 0.03, 'portland:#d3c5ab')
  for (let i = 0; i < 6; i++) {
    const x = -0.75 + i * 0.3
    k.rod(x - 0.13, 9.64 + (i % 2) * 0.2, 0.085, x + 0.13, 9.64 + ((i + 1) % 2) * 0.2, 0.085, 0.022, stone, 5)
    k.ball(x + 0.0, 9.88, 0.09, 0.045, 0.045, 0.025, stone)
  }

  // Oriel, three lights wide with one on each return.
  const half = 1.26,
    out = 1.3
  const block = (y0: number, y1: number, more = 0) =>
    k.box(0, (y0 + y1) / 2, (out + more) / 2 - 0.05, 2 * (half + more), y1 - y0, out + more + 0.1, stone)
  block(2.95, 4.1)
  block(6.05, 7.62)
  block(7.62, 7.72, 0.06)
  k.box(0, 5.08, out / 2 - 0.12, 2 * half - 0.28, 1.98, out - 0.1, '#33383d')
  const post = (x: number, z: number, d: number) => k.box(x, 5.075, z, 0.17, 1.96, d, stone)
  for (const x of [-half + 0.085, -0.4, 0.4, half - 0.085]) post(x, out - 0.1, 0.2)
  for (const s of sides) post(s * (half - 0.085), 0.09, 0.22)
  for (const x of [-0.79, 0, 0.79]) casement(k, x, 0.65, 4.1, 6.05, out - 0.1)
  for (const s of sides)
    k.at(s * half, 0, out / 2 - 0.02, (s * Math.PI) / 2, () => casement(k, 0, 0.94, 4.1, 6.05, -0.08))

  // Porch on square piers with a round column inside each one.
  k.box(0, 2.79, 0.7, 2.84, 0.33, 1.5, stone)
  k.box(0, 2.93, 0.72, 2.96, 0.07, 1.62, stone)
  const low = foot - 0.2
  for (const s of sides) {
    k.box(s * 1.25, (low + 2.63) / 2, 1.27, 0.3, 2.63 - low, 0.3, stone)
    k.box(s * 1.25, (low + 2.63) / 2, 0.1, 0.28, 2.63 - low, 0.22, stone)
    k.cyl(s * 0.86, (low + 2.63) / 2, 1.27, 0.12, 0.14, 2.63 - low, stone, 14)
    k.box(s * 0.86, 2.57, 1.27, 0.32, 0.12, 0.32, stone)
  }
  k.box(0, foot - 0.03, 0.72, 2.5, 0.2, 1.5, 'stone:#cfc4ae')
  k.box(0, foot + 1.35, -0.2, 1.72, 2.6, 0.08, white)
  for (const s of sides)
    for (let i = 0; i < 4; i++)
      k.box(s * 0.42, foot + 0.42 + i * 0.6, -0.158, 0.46, 0.42, 0.02, i % 2 ? glass : shade)
  k.box(0, foot + 1.35, -0.15, 0.03, 2.4, 0.03, '#c9c6bd')
}

// Three of the four bays west of the gable. The fourth is in the other model.
export function fawcettWest(k: Kit, site: Feature) {
  const { west, join } = court
  // The two models rest on slightly different levels. Take the other one, so
  // that eaves, courses and tiles meet without a step.
  const other = k.scope === 'district' && region.buildings.find((b) => b.id === 'w628604790')
  const step = other ? foundationLevel(other) - foundationLevel(site) : 0
  k.at(0, step, 0, 0, () =>
    wall(k, site, mapped, west, join, eaves, (face) => {
      const r = face.w / 2
      range(k, face, [r - 11.9, r - 7.6, r - 3.3], {
        string: true,
        pipes: [r - 9.75, r - 1.6],
        ends: [0.004, 0],
      })
      mansard(k, -r, r, 0, 0, r)
    })
  )
}

export function fawcettEast(k: Kit, site: Feature) {
  const { join, gable, east } = court
  wall(k, site, mapped, join, gable[0], eaves, (face) => {
    range(k, face, [face.w / 2 - 1.09], { string: true })
    mansard(k, -face.w / 2, face.w / 2, 0.03, 0, -face.w / 2)
  })
  wall(k, site, mapped, gable[0], gable[1], eaves, (face) => centre(k, face))
  wall(k, site, mapped, gable[1], east, eaves, (face) => {
    const l = -face.w / 2
    range(
      k,
      face,
      Array.from({ length: 6 }, (_, i) => l + 1.5 + 4.3 * i),
      { doors: true, pipes: [l + 3.65, l + 12.25, l + 20.85], ends: [0, 0.004] }
    )
    mansard(k, l, face.w / 2, 0)
  })
  // Close the roof behind the gable, between the two slopes.
  const [a, b] = gable
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => mansard(k, -3.66, 3.66, 0.07, 0.28))
}

export { mansard, dormer, mapped }
