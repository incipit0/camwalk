import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { casement } from '../regional/margaretShell'
import { bench, climber, quad, white } from '../regional/wychfieldParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Wychfield House, about 1884 to 1885. Plan from OpenStreetMap. Ridges, eaves,
// the flat top of the east block and the stacks: Environment Agency 1 m lidar,
// December 2019. The survey lies about a metre east of the map here, and the
// roofs follow the map. All of the garden front follows the view of 21 April 2005:
// https://www.cambridge2000.com/cambridge2000/html/2005/P4214895e.html
// The north side was not seen. Its windows and porch are estimated.
//
// House frame: X runs east from the middle of the veranda and `d` runs north
// from its front edge, both in metres.
const brick = 'brick:#bfa694',
  rubbed = 'brick:#c8a48f',
  hung = 'slate:#d09a80',
  tile = 'slate:#ab8a73',
  ridgeTile = '#965743',
  dark = 'matte:#3a322c',
  iron = 'metal:#33312f',
  lead = 'metal:#8b9296'

type Style = 'brick' | 'hung' | 'plain'
type End = number | { clip: number } | null

/** Run a wall from left to right as seen from outdoors. */
function face(k: Kit, a: Vec2, b: Vec2, paint: (w: number, at: (u: number) => number) => void) {
  const [p, q]: Vec2[] = [
    [a[0], -a[1]],
    [b[0], -b[1]],
  ]
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  // `at` turns metres along the house, X or d, into metres along the wall.
  const along = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : 1,
    turn = b[along] > a[along] ? 1 : -1
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
    paint(w, (u) => turn * (u - (a[along] + b[along]) / 2))
  )
}

const jetty = 3.02
/** Brick below and hung tiles above, which kick out over the wall below. */
function skin(k: Kit, w: number, base: number, top: number, style: Style) {
  if (style !== 'hung') return quad(k, -w / 2, w / 2, base, top, 0, brick)
  if (base < jetty) quad(k, -w / 2, w / 2, base, jetty, 0, brick)
  const from = Math.max(base, jetty)
  quad(k, -w / 2 - 0.05, w / 2 + 0.05, from + 0.28, top, 0.05, hung)
  sheet(
    k,
    [
      [-w / 2 - 0.16, from, 0.17],
      [w / 2 + 0.16, from, 0.17],
      [w / 2 + 0.05, from + 0.28, 0.05],
      [-w / 2 - 0.05, from + 0.28, 0.05],
    ],
    hung
  )
  if (base < jetty) k.box(0, from - 0.03, 0.08, w + 0.32, 0.05, 0.18, dark)
}

/**
 * Tiled roof about a ridge along X or `d`. `near` and `far` are the half widths
 * to the front or west and to the back or east. Each end takes the run of a hip,
 * zero for a gable, a negative run for a valley against another roof, the height
 * of a clipped hip, or null where it meets a wall.
 */
function roof(
  k: Kit,
  r: {
    along: 'x' | 'd'
    from: number
    to: number
    ridge: [at: number, height: number]
    west: number
    east: number
    pitch: number
    ends: [End, End]
    over?: number
    wall?: string
  }
) {
  const { from, to, ridge, pitch, ends, over = 0.38, wall = hung } = r,
    half = (to - from) / 2,
    mid = (from + to) / 2,
    top = ridge[1]
  // Local X follows the ridge, first end first. Local +Z is the front or the east.
  const [cx, cz, yaw, sides] =
    r.along === 'x' ? [mid, -ridge[0], 0, [r.west, r.east]] : [ridge[0], -mid, Math.PI / 2, [r.east, r.west]]
  k.at(cx, 0, cz, yaw, () => {
    const out = ends.map((e) =>
        e === null ? 0 : typeof e === 'number' ? (e ? (over * e) / sides[0] : 0.12) : 0.12
      ),
      peak = ends.map((e) =>
        e === null ? 0 : typeof e === 'number' ? (e ? -e : 0.12) : (e.clip - top) / pitch
      )
    const x = (end: number, reach: number) => (end ? half + reach : -half - reach)
    sides.forEach((w, i) => {
      const s = i ? -1 : 1,
        z = s * (w + over),
        low = top - pitch * (w + over)
      const corner = (end: number): P3[] => {
        const e = ends[end],
          foot: P3 = [x(end, out[end]), low, z],
          tip: P3 = [x(end, peak[end]), top, 0]
        if (e === null || typeof e === 'number') return [foot, tip]
        return [foot, [x(end, 0.12), e.clip, (s * (top - e.clip)) / pitch], tip]
      }
      const [l, m] = s > 0 ? [corner(0), corner(1)] : [corner(1), corner(0)]
      sheet(k, [l[0], ...m, ...l.slice(1).reverse()], tile)
      // Dark boards close the eaves from below, with a black gutter in front.
      const [a, b] = [l[0], m[0]],
        back = s * (w - 0.04)
      sheet(
        k,
        [
          [a[0], low - 0.03, back],
          [b[0], low - 0.03, back],
          [b[0], low - 0.03, z],
          [a[0], low - 0.03, z],
        ],
        dark
      )
      k.box((a[0] + b[0]) / 2, low - 0.02, z + s * 0.05, Math.abs(b[0] - a[0]), 0.09, 0.1, iron)
    })
    ends.forEach((e, end) => {
      if (e === null || (typeof e === 'number' && e < 0)) return
      const s = end ? 1 : -1
      const [zf, zb] = sides.map((w) => w + over),
        lows = sides.map((w) => top - pitch * (w + over))
      const tip: P3 = [x(end, peak[end]), top, 0]
      if (typeof e === 'number' && e) {
        const edge = x(end, out[end])
        const ring: P3[] = [[edge, lows[0], zf], [edge, lows[1], -zb], tip]
        sheet(k, end ? ring : [ring[1], ring[0], ring[2]], tile)
        k.box(edge + s * 0.05, lows[0] - 0.02, (zf - zb) / 2, 0.1, 0.09, zf + zb + 0.2, iron)
        const eave: P3[] = [
          [edge, lows[0] - 0.03, zf],
          [edge, lows[0] - 0.03, -zb],
          [s * (half - 0.04), lows[0] - 0.03, -zb + over],
          [s * (half - 0.04), lows[0] - 0.03, zf - over],
        ]
        sheet(k, end ? eave.reverse() : eave, dark)
        for (const [z, y] of [
          [zf, lows[0]],
          [-zb, lows[1]],
        ])
          k.rod(edge, y + 0.02, z, tip[0], top + 0.02, 0, 0.08, tile, 5)
        return
      }
      // Gable wall in the frame of the end, with a short hip above it if clipped.
      const clip = typeof e === 'number' ? top : e.clip,
        reach = (top - clip) / pitch,
        eaves = sides.map((w) => top - pitch * w),
        foot = Math.min(...eaves)
      k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
        const ring: P3[] = [
          [-sides[0], foot, 0.05],
          [sides[1], foot, 0.05],
          [sides[1], eaves[1], 0.05],
          [reach, clip, 0.05],
          [-reach, clip, 0.05],
          [-sides[0], eaves[0], 0.05],
        ]
        sheet(k, end ? ring : ring.map(([u, y, z]): P3 => [-u, y, z]).reverse(), wall)
      })
      if (!reach) return
      const edge = x(end, 0.3),
        low = clip - 0.18 * pitch * 0.6
      const ring: P3[] = [[edge, low, reach + 0.2], [edge, low, -reach - 0.2], tip]
      sheet(k, end ? ring : [ring[1], ring[0], ring[2]], tile)
      k.box(edge - s * 0.12, low - 0.04, 0, 0.26, 0.06, 2 * reach + 0.4, dark)
      for (const z of [-1, 1]) k.rod(edge, low + 0.02, z * (reach + 0.2), tip[0], top + 0.02, 0, 0.08, tile, 5)
    })
    k.rod(x(0, peak[0]), top + 0.04, 0, x(1, peak[1]), top + 0.04, 0, 0.11, ridgeTile, 6)
  })
}

/** Lean-to roof over a rectangle, high along one side. */
function lean(k: Kit, [x, X]: Vec2, [d, D]: Vec2, y: [number, number, number, number], under = dark) {
  // Heights at front left, front right, back right and back left
  const ring: P3[] = [
    [x, y[0], -d],
    [X, y[1], -d],
    [X, y[2], -D],
    [x, y[3], -D],
  ]
  sheet(k, ring, tile)
  sheet(k, ring.map(([a, b, c]): P3 => [a, b - 0.09, c]).reverse(), under)
}

/** Ribbed brick stack with arched panels, a corbelled head and a cluster of pots. */
function stack(
  k: Kit,
  x: number,
  d: number,
  w: number,
  deep: number,
  from: number,
  top: number,
  pots: [number, number]
) {
  k.at(x, 0, -d, 0, () => {
    k.box(0, (from + top) / 2, 0, w, top - from, deep, rubbed)
    const arch = top - 0.75
    for (const [size, side, n] of [
      [w, deep, Math.max(1, Math.round(w / 0.55))],
      [deep, w, Math.max(1, Math.round(deep / 0.55))],
    ] as const)
      for (const turn of [0, Math.PI])
        k.at(0, 0, 0, turn + (size === w && side === deep ? 0 : Math.PI / 2), () => {
          for (let i = 0; i <= n; i++) {
            const u = (i / n - 0.5) * (size - 0.02)
            k.box(u, (from + arch) / 2, side / 2 + 0.03, 0.13, arch - from, 0.1, rubbed)
          }
          // Small brick arches join the ribs.
          for (let i = 0; i < n; i++)
            for (const s of [-1, 0, 1]) {
              const u = ((i + 0.5) / n - 0.5) * (size - 0.02) + s * (size / n) * 0.3
              k.box(
                u,
                arch + (s ? 0 : 0.12),
                side / 2 + 0.03,
                (size / n) * 0.42,
                0.13,
                0.1,
                rubbed,
                0,
                0,
                -s * 0.7
              )
            }
        })
    k.box(0, top - 0.36, 0, w + 0.18, 0.12, deep + 0.18, rubbed)
    k.box(0, top - 0.22, 0, w + 0.3, 0.16, deep + 0.3, rubbed)
    k.box(0, top - 0.06, 0, w + 0.4, 0.16, deep + 0.4, 'brick:#a89384')
    for (let i = 0; i < pots[0]; i++)
      for (let j = 0; j < pots[1]; j++)
        k.cyl(
          (i - (pots[0] - 1) / 2) * 0.42,
          top + 0.24,
          (j - (pots[1] - 1) / 2) * 0.4,
          0.12,
          0.14,
          0.5,
          i % 2 ? '#a9573f' : '#b5654a',
          8
        )
  })
}

/** Turned white post with a square base and a bracketed head. */
function post(k: Kit, x: number, d: number, from: number, to: number) {
  k.box(x, from + 0.25, -d, 0.15, 0.5, 0.15, white)
  k.cyl(x, (from + to) / 2 + 0.1, -d, 0.055, 0.07, to - from - 0.7, white, 8)
  k.box(x, to - 0.17, -d, 0.16, 0.34, 0.16, white)
  for (const s of [-1, 1]) k.box(x + s * 0.17, to - 0.14, -d, 0.3, 0.06, 0.08, white, 0, 0, s * 0.75)
}

/** Full-height garden doors, or a tall window. */
function tall(k: Kit, x: number, w: number, lights: number, h = 2.2) {
  casement(k, x, 0.12, w, h, lights, 3, white)
}

const base = -0.55
function walls(k: Kit) {
  const wall = (
    a: Vec2,
    b: Vec2,
    top: number,
    style: Style,
    paint?: (at: (u: number) => number) => void,
    from = base
  ) =>
    face(k, a, b, (w, at) => {
      skin(k, w, k.scope === 'building' ? Math.max(-0.12, from) : from, top, style)
      paint?.(at)
    })
  const win = (at: number, y: number, w: number, h: number, lights = 2, rows = 3, z = 0.05) =>
    k.at(0, 0, z, 0, () => casement(k, at, y, w, h, lights, rows, white))

  // West wing. The corner veranda stands before its south wall.
  wall([-13.25, -4.2], [-6.08, -4.2], 5, 'hung', (at) => {
    tall(k, at(-11.4), 1.5, 2)
    tall(k, at(-8.2), 1.5, 2)
    k.at(0, 3.05, 0.05, 0, () => tall(k, at(-10), 1.7, 2, 1.75))
  })
  wall([-6.08, -4.2], [-6.08, 2.1], 4.95, 'hung')
  wall([-13.25, 7.2], [-13.25, -4.2], 4.95, 'hung', (at) => {
    win(at(-1.6), 3.33, 1.1, 1.05)
    win(at(-1.6), 0.95, 1.5, 1.5, 3, 3, 0)
  })
  wall([-17.85, 12.7], [-17.85, 7.2], 5.2, 'hung', (at) => {
    win(at(9.95), 3.7, 1.2, 1.2)
    win(at(9.95), 1, 1.2, 1.3, 2, 3, 0)
  })
  wall([-17.85, 7.2], [-13.25, 7.2], 5.2, 'hung', (at) => win(at(-15.6), 3.7, 1.1, 1.1), 3.1)
  wall([-17.85, 1.4], [-13.25, 1.4], 2.6, 'brick', (at) => win(at(-15.5), 1.05, 1.2, 1, 2, 2, 0))
  wall([-17.85, 7.2], [-17.85, 1.4], 2.75, 'brick', (at) => {
    // Second door
    k.box(at(3), 1.08, 0.03, 1.05, 2.2, 0.06, white)
    k.box(at(3), 1.05, 0.06, 0.86, 2.04, 0.04, 'matte:#3c5045')
  })
  wall([-5.88, 12.7], [-17.85, 12.7], 5.1, 'hung', (at) => {
    for (const x of [-16.2, -12.6, -8]) win(at(x), 3.36, 1.1, 1.05)
    for (const x of [-15.4, -11, -7.6]) win(at(x), 1, 1.1, 1.3, 2, 3, 0)
  })

  // Middle range, behind its veranda
  wall([-6.08, 2.1], [1.9, 2.1], 4.65, 'hung', (at) => {
    tall(k, at(-5.45), 0.62, 1)
    tall(k, at(-4), 1.1, 2)
    tall(k, at(-1.55), 1.1, 2)
    casement(k, at(0.35), 1.15, 0.55, 1, 1, 2, white)
    win(at(-5.65), 4, 0.6, 0.55, 2, 1)
    win(at(0.1), 3.95, 0.6, 0.6, 1, 2)
  })
  wall([-5.88, 11.4], [-5.88, 12.7], 5.1, 'brick')
  wall([-1.9, 11.4], [-5.88, 11.4], 4, 'brick', (at) => win(at(-3.9), 1.1, 1, 1, 2, 2, 0))
  wall([-1.9, 10.2], [-1.9, 11.4], 4.4, 'brick')
  wall([1.8, 10.2], [-1.9, 10.2], 4.9, 'hung', (at) => {
    win(at(0), 3.6, 1.1, 1.1)
    win(at(-0.4), 1.05, 1.1, 1.2, 2, 3, 0)
  })

  // Cross wing
  wall([1.87, 1.5], [8.24, 1.5], 4.6, 'hung', (at) => {
    win(at(4.1), 4.05, 1.15, 1.15)
    win(at(5.95), 4.05, 1.15, 1.15)
  })
  wall([8.24, 1.5], [8.24, 6.15], 5.45, 'hung', (at) => tall(k, at(3.4), 0.7, 1))
  wall([1.8, 14.8], [1.8, 10.2], 4.65, 'hung', (at) => win(at(12.5), 1.05, 1.1, 1.2, 2, 3, 0))
  wall([8, 14.8], [1.8, 14.8], 4.6, 'hung', (at) => {
    win(at(5.4), 3.9, 1.4, 1.2, 3)
    porch(k, at(5.4))
  })

  // East block
  wall([8.24, 6.15], [16.76, 6.15], 5.75, 'plain', (at) => {
    for (const x of [10.15, 13.75]) {
      win(at(x), 3.75, 2, 1.65, 3, 4, 0)
      k.box(at(x), 4.95, 0.05, 1.96, 0.1, 0.07, white)
    }
    k.box(at(11.95), 2.62, 0.01, 4.5, 0.14, 0.06, 'stone:#d8cdb6')
    casement(k, at(11.95), 0.05, 4.3, 2.48, 6, 3, white)
    for (const x of [-1.42, 0, 1.42]) k.box(at(11.95) + x, 1.28, 0.05, 0.13, 2.46, 0.08, white)
    for (const [x, y] of [
      [9, 2.95],
      [16.3, 2.95],
    ])
      k.box(at(x), y, 0.08, 0.13, 0.13, 0.16, '#e9e6da')
    k.box(at(8.95), 2.85, 0.07, 0.09, 5.9, 0.09, iron)
  })
  wall([16.76, 6.15], [16.76, 10.16], 5.75, 'plain')
  wall([16.76, 10.16], [16.76, 17.7], 5.75, 'plain', (at) => win(at(13), 4.15, 1.1, 1.15, 2, 3, 0), 2.5)
  wall([8, 17.7], [8, 14.8], 5.75, 'plain')
  wall([9.7, 17.7], [8, 17.7], 5.75, 'plain')
  wall([16.76, 17.7], [16.1, 17.7], 5.75, 'plain')
  wall([16.1, 19.5], [9.7, 19.5], 4.5, 'plain', (at) => {
    for (const x of [11.4, 14.4]) {
      win(at(x), 3.25, 1.1, 1.05, 2, 3, 0)
      win(at(x), 0.95, 1.3, 1.45, 2, 3, 0)
    }
  })
  wall([16.1, 17.7], [16.1, 19.5], 4.5, 'plain')
  wall([9.7, 19.5], [9.7, 17.7], 4.5, 'plain')
  wall([18.18, 15.36], [18.18, 17.7], 3.2, 'plain')
  wall([18.18, 17.7], [16.76, 17.7], 3.2, 'plain')
  wall([16.76, 10.16], [21.7, 10.16], 2.6, 'plain', (at) => {
    for (const x of [17.6, 20]) win(at(x), 1.35, 0.62, 0.72, 2, 1, 0)
  })
  wall([21.7, 10.16], [21.7, 15.36], 2.6, 'plain')
  wall([21.7, 15.36], [16.76, 15.36], 2.6, 'plain')
}

/** Small gabled porch over the north door. */
function porch(k: Kit, x: number) {
  const deep = 1.1
  k.at(x, 0, 0, 0, () => {
    for (const s of [-1, 1]) k.box(s * 0.95, 1.05, deep / 2, 0.24, 2.9, deep, brick)
    k.box(0, 1.1, 0.06, 1.1, 2.24, 0.08, white)
    k.box(0, 1.06, 0.1, 0.92, 2.06, 0.05, 'matte:#3c5045')
    for (const s of [-1, 1]) {
      const ring: P3[] = [
        [s * 1.3, 2.35, 0],
        [s * 1.3, 2.35, deep + 0.2],
        [0, 3.45, deep + 0.2],
        [0, 3.45, 0],
      ]
      sheet(k, s < 0 ? ring : [ring[1], ring[0], ring[3], ring[2]], tile)
    }
    sheet(
      k,
      [
        [-1.05, 2.45, deep],
        [1.05, 2.45, deep],
        [0, 3.35, deep],
      ],
      brick
    )
    k.rod(0, 3.47, 0, 0, 3.47, deep + 0.22, 0.09, ridgeTile, 6)
  })
}

function roofs(k: Kit) {
  // West wing, its cross range and the middle range
  roof(k, {
    along: 'd',
    from: -4.2,
    to: 12.7,
    ridge: [-9.67, 8.5],
    west: 3.58,
    east: 3.58,
    pitch: 1,
    ends: [3.4, 3.4],
  })
  roof(k, {
    along: 'x',
    from: -17.85,
    to: -13.25,
    ridge: [9.95, 8],
    west: 2.75,
    east: 2.75,
    pitch: 1.02,
    ends: [0, -3.1],
  })
  roof(k, {
    along: 'x',
    from: -6.08,
    to: 1.87,
    ridge: [6.3, 8.5],
    west: 4.2,
    east: 3.9,
    pitch: 0.92,
    ends: [-3.6, -3.55],
  })
  roof(k, {
    along: 'd',
    from: 1.5,
    to: 14.8,
    ridge: [5.42, 8.65],
    west: 3.55,
    east: 2.82,
    pitch: 1.14,
    ends: [{ clip: 6.6 }, { clip: 6.6 }],
  })
  // Lean-tos on the north and west
  lean(k, [-6.1, -1.7], [10.2, 11.75], [5, 5, 3.75, 3.75])
  lean(k, [-18.15, -13.25], [1.1, 7.2], [2.55, 2.75, 3.25, 3.05])
  lean(k, [9.5, 16.3], [17.7, 19.85], [5.75, 5.75, 4.25, 4.25])
  lean(k, [16.76, 18.45], [15.36, 17.9], [4.2, 3.05, 3.05, 4.2])
  roof(k, {
    along: 'x',
    from: 16.76,
    to: 21.7,
    ridge: [12.76, 4.1],
    west: 2.6,
    east: 2.6,
    pitch: 0.58,
    ends: [null, 2.6],
    over: 0.3,
  })

  // East block: tiled slopes round a flat lead top. The flat runs west to the ridge of the cross wing.
  const [low, high, over, run] = [5.72, 8.6, 0.4, 2.4],
    drop = low - (over * (high - low)) / run
  const [w, e, f, n] = [8, 16.76, 6.15, 17.7]
  const slopes: P3[][] = [
    [
      [8.24, drop, over - f],
      [e + over, drop, over - f],
      [e - run, high, -f - run],
      [5.6, high, -f - run],
    ],
    [
      [e + over, drop, over - f],
      [e + over, drop, -n - over],
      [e - run, high, run - n],
      [e - run, high, -f - run],
    ],
    [
      [e + over, drop, -n - over],
      [w - over, drop, -n - over],
      [w + run, high, run - n],
      [e - run, high, run - n],
    ],
    [
      [w - over, drop, -n - over],
      [w - over, drop, -13.6],
      [w + run, high, -13.6],
      [w + run, high, run - n],
    ],
  ]
  for (const ring of slopes) sheet(k, ring, tile)
  const flat = (ring: P3[]) => sheet(k, ring, lead)
  flat([
    [5.42, high, -f - run],
    [e - run, high, -f - run],
    [e - run, high, -13.6],
    [5.42, high, -13.6],
  ])
  flat([
    [w + run, high, -13.6],
    [e - run, high, -13.6],
    [e - run, high, run - n],
    [w + run, high, run - n],
  ])
  sheet(
    k,
    [
      [w + run, high, -13.6],
      [5.42, high, -13.6],
      [w, low, -13.6],
    ],
    hung
  )
  k.rod(5.6, high + 0.05, -f - run, e - run, high + 0.05, -f - run, 0.11, ridgeTile, 6)
  k.rod(e - run, high + 0.05, -f - run, e - run, high + 0.05, run - n, 0.11, ridgeTile, 6)
  k.rod(e - run, high + 0.03, -f - run, e + over, drop + 0.03, over - f, 0.08, tile, 5)
  k.rod(e - run, high + 0.03, run - n, e + over, drop + 0.03, -n - over, 0.08, tile, 5)
  k.box((8.24 + e + over) / 2, drop - 0.03, over - f + 0.04, e + over - 8.24, 0.09, 0.1, iron)
  k.box((8.24 + e + over) / 2, drop - 0.03, over / 2 - f, e + over - 8.24, 0.03, over, dark)
  k.box(e + over + 0.04, drop - 0.03, -(f + n) / 2, 0.1, 0.09, n - f + 2 * over, iron)
  k.box(e + over / 2, drop - 0.03, -(f + n) / 2, over, 0.03, n - f + 2 * over, dark)

  stack(k, -7.7, 5.2, 1.55, 1.05, 6.6, 10.9, [3, 2])
  stack(k, -9.1, 9.7, 1.05, 0.95, 7.8, 10.5, [2, 2])
  stack(k, 5.9, 6.7, 1.6, 1.05, 7.7, 10.9, [3, 2])
  stack(k, 12.6, 11.6, 1.2, 0.7, 8.6, 9.4, [2, 1])
  k.box(-9.67, 8.75, 0.72, 0.42, 0.5, 0.42, rubbed)
  k.box(-9.67, 9.03, 0.72, 0.56, 0.12, 0.56, rubbed)
  k.cyl(-9.67, 9.55, 0.72, 0.09, 0.14, 0.95, ridgeTile, 8)
}

function dormers(k: Kit) {
  // Two casements of the middle range break the eaves, each under a tiled tongue.
  for (const x of [-4, -1.9]) {
    k.at(x, 0, -2.1, 0, () => {
      k.box(0, 4.55, 0.02, 1.2, 1.75, 0.16, white)
      k.at(0, 0, 0.1, 0, () => casement(k, 0, 3.75, 1.1, 1.55, 2, 4, white))
      for (const s of [-1, 1])
        k.at(s * 0.6, 0, 0, (s * Math.PI) / 2, () =>
          sheet(
            k,
            s > 0
              ? [
                  [0, 4.6, 0],
                  [0.95, 5.5, 0],
                  [0, 5.45, 0],
                ]
              : [
                  [0, 4.6, 0],
                  [0, 5.45, 0],
                  [-0.95, 5.5, 0],
                ],
            hung
          )
        )
      sheet(
        k,
        [
          [-0.75, 5.32, 0.3],
          [0.75, 5.32, 0.3],
          [0.75, 6.35, -1.85],
          [-0.75, 6.35, -1.85],
        ],
        tile
      )
      k.box(0, 5.27, 0.15, 1.5, 0.07, 0.32, dark)
    })
  }
  // White oriel, with cream lozenges under its lights, and the small flat dormer above it
  k.at(1.4, 0, -1.5, 0, () => {
    k.box(0, 4.15, 0.33, 1.85, 2.2, 0.66, white)
    k.at(0, 0, 0.66, 0, () => {
      casement(k, 0, 4.2, 1.8, 0.95, 4, 3, white)
      for (let i = 0; i < 4; i++) k.cyl((i - 1.5) * 0.44, 3.68, 0.01, 0.2, 0.2, 0.03, '#cfc79f', 6, Math.PI / 2)
      k.box(0, 5.28, -0.3, 2, 0.1, 0.8, white)
      k.box(0, 5.35, -0.3, 2.04, 0.04, 0.84, lead)
      k.box(0, 3.02, -0.3, 1.95, 0.1, 0.74, white)
    })
  })
  k.at(0.45, 0, -2.35, 0, () => {
    k.box(0, 5.85, -0.6, 0.85, 0.95, 1.2, white)
    casement(k, 0, 5.5, 0.72, 0.75, 2, 2, white)
    k.box(0, 6.35, -0.55, 1.1, 0.09, 1.5, white)
    k.box(0, 6.41, -0.55, 1.14, 0.03, 1.54, lead)
  })
  // Wide dormer of the east block, with lead cheeks and apron
  k.at(11.9, 0, -7, 0, () => {
    k.box(0, 7.45, -0.9, 3.5, 1.9, 1.8, lead)
    k.box(0, 7.65, 0.02, 3.5, 1.45, 0.05, white)
    k.at(0, 0, 0.04, 0, () => casement(k, 0, 7.05, 3.36, 1.2, 5, 3, white))
    k.box(0, 8.45, -0.8, 3.75, 0.13, 2.2, white)
    k.box(0, 8.53, -0.8, 3.8, 0.03, 2.25, lead)
  })
}

function verandas(k: Kit) {
  // Along the middle range, and over the bay window of the cross wing
  const [low, high] = [2.42, 3.62]
  lean(k, [-6.08, 1.9], [-0.3, 2.1], [low, low, high, high], 'matte:#6e6257')
  lean(k, [1.9, 6.25], [-0.3, 1.5], [low, low, low + 0.9, low + 0.9], 'matte:#6e6257')
  k.at(6.25, 0, 0, Math.PI / 2, () =>
    sheet(
      k,
      [
        [-0.3, low - 0.09, 0],
        [1.5, low - 0.09, 0],
        [1.5, low + 0.9, 0],
      ],
      'matte:#6e6257'
    )
  )
  k.box(0.05, low - 0.06, 0.34, 12.4, 0.12, 0.08, iron)
  k.box(0, low - 0.14, 0, 12.1, 0.16, 0.12, white)
  for (const x of [-5.95, -3.9, -2.2, -0.2, 1.75]) post(k, x, 0, -0.1, low - 0.2)

  // Bay window: brick panels between white timbers, then tall sashes
  k.at(3.85, 0, 0, 0, () => {
    k.box(0, 0.05, -0.72, 4.05, 1.2, 1.4, rubbed)
    k.at(0, 0, 0, 0, () => {
      casement(k, 0, 0.72, 4.1, 1.62, 5, 2, white)
      for (let i = 0; i <= 5; i++) k.box((i / 5 - 0.5) * 3.98, 0.28, 0.02, 0.12, 0.8, 0.06, white)
      k.box(0, 0.68, 0.03, 4.16, 0.12, 0.14, white)
    })
    for (const s of [-1, 1])
      k.at(s * 2.04, 0, -0.75, (s * Math.PI) / 2, () => {
        casement(k, 0, 0.72, 1.36, 1.62, 2, 2, white)
        k.box(0, 0.68, 0.03, 1.4, 0.12, 0.12, white)
      })
  })

  // Corner veranda of two floors before the west wing: a deck, white posts up to
  // two tiled canopies, and creeper over the balcony
  const front = -7.75,
    deck = 2.95,
    eave = 4.85
  const posts: Vec2[] = [
    [-13.1, -5.1],
    [-10.9, front],
    [-8.5, front],
    [-6.2, front],
  ]
  for (const [x, d] of posts) {
    k.cyl(x, 1.4, -d, 0.065, 0.075, 3.1, white, 8)
    k.cyl(x, (deck + eave) / 2, -d, 0.055, 0.065, eave - deck, white, 8)
    k.box(x, 0.1, -d, 0.2, 0.4, 0.2, white)
  }
  const floor: P3[] = [
    [-13.25, deck, 5.2],
    [-10.95, deck, 7.9],
    [-6.08, deck, 7.9],
    [-6.08, deck, 4.2],
    [-13.25, deck, 4.2],
  ]
  sheet(k, floor, 'matte:#8b8478')
  sheet(k, floor.map(([x, y, z]): P3 => [x, y - 0.2, z]).reverse(), white)
  const rim: Vec2[] = [[-13.2, -4.2], ...posts, [-6.12, -4.2]]
  rim.slice(1).forEach((b, i) =>
    face(k, rim[i], b, (w) => {
      k.box(0, deck - 0.1, 0.02, w + 0.08, 0.22, 0.1, white)
      k.box(0, eave + 0.02, 0, w + 0.1, 0.14, 0.1, white)
      k.box(0, deck + 0.95, 0, w, 0.07, 0.07, white)
      if (i === 0 || i === 4) return
      // Fretwork arch below the deck
      for (const s of [-1, 1]) {
        k.box(s * (w / 2 - 0.22), deck - 0.55, 0, 0.07, 0.85, 0.05, white, 0, 0, s * 0.65)
        k.box(s * (w / 2 - 0.55), deck - 0.3, 0, 0.5, 0.06, 0.05, white, 0, 0, s * 0.3)
      }
      for (let j = 0; j < 4; j++) k.box(0, deck + 0.5 - j * 0.16 + 0.24, 0, w - 0.1, 0.03, 0.03, white)
    })
  )
  const canopy = (ring: Vec2[], ridge: [Vec2, Vec2]) => {
    // Hipped against the wall, with the lower edge along `ring`
    const [a, b] = ridge.map(([x, d]): P3 => [x, eave + 1.15, -d])
    const p = ring.map(([x, d]): P3 => [x, eave + 0.08, -d])
    sheet(k, [p[0], p[1], a], tile)
    sheet(k, [p[1], p[2], b, a], tile)
    sheet(k, [p[2], p[3], b], tile)
    if (p[4]) sheet(k, [p[3], p[4], b], tile)
    k.rod(...a, ...b, 0.08, tile, 5)
    sheet(k, p.map(([x, y, z]): P3 => [x, y - 0.04, z]).reverse(), 'matte:#7d7163')
  }
  canopy(
    [
      [-13.5, -4.2],
      [-13.5, -5.2],
      [-11.05, -8.1],
      [-10.1, -8.1],
      [-10.1, -4.2],
    ],
    [
      [-12.1, -4.25],
      [-11.2, -5.6],
    ]
  )
  canopy(
    [
      [-9.1, -4.2],
      [-9.1, -8.1],
      [-5.9, -8.1],
      [-5.9, -4.2],
    ],
    [
      [-7.9, -5.6],
      [-7.1, -5.6],
    ]
  )
  // Lead gutter between the canopies
  sheet(
    k,
    [
      [-10.1, eave + 0.05, 8.05],
      [-9.1, eave + 0.05, 8.05],
      [-9.1, eave + 0.05, 4.2],
      [-10.1, eave + 0.05, 4.2],
    ],
    lead
  )
  const leaves = { thick: 0.16, leaves: 13, size: 0.62 }
  face(k, [-10.9, front], [-6.05, front], (w) =>
    climber(k, [-w / 2, w / 2], [1.7, 4.6], { seed: 3, ...leaves })
  )
  face(k, [-13.1, -5.1], [-10.9, front], (w) =>
    climber(k, [-w / 2 + 0.2, w / 2], [2.4, 4.5], { seed: 5, ...leaves })
  )
  face(k, [-6.05, front], [-6.05, -4], (w) => climber(k, [-w / 2, w / 2], [1.2, 4.7], { seed: 8, ...leaves }))
  // Its stems climb three of the posts.
  for (const [i, [x, d]] of posts.slice(1).entries())
    for (const turn of [0, Math.PI])
      k.at(x, 0, -d, turn, () =>
        climber(k, [-0.14, 0.14], [-0.1, 3], { ...leaves, seed: 20 + i, thick: 0.115, size: 0.4, rooted: true })
      )
  k.at(-10, 0, 5.4, 0, () => bench(k, 1.7))
  for (const [x, d] of [
    [-12.4, -7.2],
    [-9.4, -8.2],
  ])
    k.cyl(x, 0.1, -d, 0.24, 0.17, 0.42, '#b9684a', 10)
  // Shrubs trained on the east block
  face(k, [14.9, 6.1], [16.5, 6.1], (w) =>
    climber(k, [-w / 2, w / 2], [-0.1, 3.4], { seed: 11, ...leaves, thick: 0.2, rooted: true })
  )
}

const model: BuildingDetail = {
  id: 'w4938392',
  name: 'Wychfield House, Trinity Hall',
  view: [-866, -1311, -873.5, -1336.7, 3.8],
  wall: brick,
  eaves: 5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 26) return false
    const [a, b] = [site.points[3], site.points[4]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      walls(k)
      roofs(k)
      dormers(k)
      verandas(k)
      // Downpipes of the garden front
      for (const [x, d, top] of [
        [-5.98, 1.95, 4.6],
        [-3, 2.02, 4.5],
        [8.12, 1.42, 5],
      ])
        k.box(x, top / 2 - 0.1, -d + 0.05, 0.08, top + 0.2, 0.08, iron)
    })
    return true
  },
}
export default model
