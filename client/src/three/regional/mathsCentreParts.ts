import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'

// Shared parts of the Centre for Mathematical Sciences by Edward Cullinan
// Architects, 2000 to 2003. Every building of the centre has the same courses
// of buff brick, cast stone and grey metal at the same height, so all levels
// here are metres above the Cam, as in the height survey of December 2019.
// Rhythm and finishes: photographs on cullinanstudio.com/project-cms (2003 and
// later) and cms.cam.ac.uk/history (2001 and 2002), CMS_Central_Core_01.jpg and
// Betty_Gordon_Moore_Lib_Cambridge.jpg on Wikimedia Commons.
export const brick = 'stock:#f6e5ca',
  stone = 'portland:#e8d5a8',
  zinc = 'metal:#9ba3a8',
  seam = 'metal:#7d868b',
  edge = 'metal:#c3c8ca',
  steel = 'metal:#6b7276',
  panel = 'matte:#92979a',
  timber = 'matte:#d3b999',
  concrete = 'portland:#cfcabd',
  glass = 'glass:#48606a',
  dark = 'glass:#2f3a40',
  clear = 'glass:#a5c6cc',
  disc = 'matte:#8e969a'

export function quad(k: Kit, l: number, r: number, y: number, Y: number, z: number, finish: string) {
  if (r - l < 0.01 || Y - y < 0.01) return
  k.tri([l, y, z], [r, y, z], [r, Y, z], finish)
  k.tri([l, y, z], [r, Y, z], [l, Y, z], finish)
}

/** Lowest ground under a line across the current frame. */
export function foot(k: Kit, l: number, r: number, z = 0) {
  const n = Math.max(1, Math.ceil((r - l) / 3))
  return Math.min(...Array.from({ length: n + 1 }, (_, i) => k.ground(l + ((r - l) * i) / n, z)))
}

// One storey from the top down. The next one below repeats it.
const storey = 3.37
type Course = [kind: 'panel' | 'small' | 'tall', low: number, high: number]
const courses: Course[] = [
  ['panel', 8.84, 9.5],
  ['small', 8, 8.63],
  ['tall', 6.32, 7.79],
]
const bands = [9.6, 8.735, 7.895]
export const brickTop = 9.7

/**
 * The courses of windows and panels between brick piers, down to the ground.
 * `open` are the windows from left to right. Between them the wall is brick.
 */
export function coursed(k: Kit, l: number, r: number, open: Vec2[], low: number, storeys = 2) {
  const deep = 0.24
  let x = l
  for (const [a, b] of [...open, [r, r] as Vec2]) {
    if (a - x > 0.02)
      k.box((x + a) / 2, (low - 0.3 + brickTop) / 2, -0.15, a - x, brickTop - low + 0.3, 0.3, brick)
    x = b
  }
  for (let s = 0; s < storeys; s++) {
    const drop = s * storey
    if (9.5 - drop < low) break
    for (const y of bands)
      if (y - drop > low - 0.1) k.box((l + r) / 2, y - drop, -0.02, r - l, 0.19, 0.2, stone)
    for (const [a, b] of open) {
      for (const [kind, y, Y] of courses)
        if (Y - drop > low)
          quad(k, a, b, y - drop, Y - drop, -deep, kind === 'panel' ? panel : kind === 'tall' ? glass : dark)
      const n = Math.max(1, Math.round((b - a) / 1.05))
      for (let i = 1; i < n; i++) k.box(a + ((b - a) * i) / n, 7.48 - drop, 0.03 - deep, 0.07, 2.4, 0.08, steel)
      // Opened vents stand out over the small lights
      k.box((a + b) / 2, 8.35 - drop, 0.03 - deep, b - a, 0.06, 0.08, steel)
    }
  }
  const last = 6.225 - (storeys - 1) * storey
  if (last > low) k.box((l + r) / 2, last, -0.02, r - l, 0.19, 0.2, stone)
  for (const [a, b] of open) quad(k, a, b, low - 0.3, last, -deep, panel)
}

/** Band of glass in grey frames with a wide metal post at each of the given places. */
export function ribbon(k: Kit, l: number, r: number, y: number, Y: number, posts: number[], pitch = 1.35) {
  quad(k, l, r, y, Y, -0.06, glass)
  const n = Math.max(1, Math.round((r - l) / pitch))
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, (y + Y) / 2, -0.02, 0.08, Y - y, 0.1, steel)
  for (const x of posts) k.box(x, (y + Y) / 2, -0.01, 0.46, Y - y, 0.12, panel)
  for (const v of [y, Y]) k.box((l + r) / 2, v, -0.01, r - l, 0.09, 0.14, steel)
}

/**
 * Square zinc roof with a notch in each corner, over timber boards on steel
 * brackets. The slopes rise from `low` at the eaves to `high` where the next
 * floor stands on them.
 */
function tier(
  k: Kit,
  t: { out: number; notch: number; within: number; low: number; high: number; over: number }
) {
  const { out, notch, within, low, high, over } = t
  const a = out - notch,
    fall = (high - low) / (out - within),
    y = (z: number) => low + (out - z) * fall,
    inner = a - over
  for (let s = 0; s < 4; s++)
    k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      const plane = (b: number, drop: number): P3[] => [
        [-a, low - drop, out],
        [a, low - drop, out],
        [a, y(a) - drop, a],
        [b, y(b) - drop, b],
        [-b, y(b) - drop, b],
        [-a, y(a) - drop, a],
      ]
      sheet(k, plane(within, 0), zinc)
      sheet(k, plane(inner, 0.15).reverse(), timber)
      k.box(0, low - 0.08, out, 2 * a + 0.04, 0.17, 0.06, edge)
      for (const m of [1, -1]) {
        const side: P3[] = [
          [m * a, low - 0.16, out],
          [m * a, y(a) - 0.16, a],
          [m * a, y(a), a],
          [m * a, low, out],
        ]
        sheet(k, m > 0 ? side : side.reverse(), edge)
      }
      const n = Math.round((2 * a) / 1.15)
      for (let i = 1; i < n; i++) {
        const x = -a + (2 * a * i) / n,
          end = Math.max(Math.abs(x), within)
        sheet(
          k,
          [
            [x - 0.03, low + 0.025, out],
            [x + 0.03, low + 0.025, out],
            [x + 0.03, y(end) + 0.025, end],
            [x - 0.03, y(end) + 0.025, end],
          ],
          seam
        )
        if (Math.abs(x) < inner)
          k.box(x, y(out - over / 2) - 0.27, out - over / 2, 0.06, 0.15, over, steel, Math.atan(fall))
      }
    })
}

/** Glass lantern with two rings of zinc and the flues of the ventilation. */
export function lantern(k: Kit, y: number) {
  k.cyl(0, y + 0.06, 0, 1.85, 2, 0.24, disc, 16)
  k.cyl(0, y + 1.1, 0, 1.12, 1.72, 1.9, clear, 16)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      [s, c] = [Math.sin(a), Math.cos(a)]
    k.rod(1.75 * s, y + 0.15, 1.75 * c, 1.14 * s, y + 2.06, 1.14 * c, 0.035, steel, 4)
  }
  // The same taper as the disc above, so both share one shape
  k.cyl(0, y + 2.1, 0, 1.5, 1.395, 0.14, disc, 16)
  k.cyl(0, y + 2.38, 0, 1.12, 1.12, 0.44, steel, 16)
  k.cyl(0, y + 2.68, 0, 2, 1.86, 0.16, disc, 16)
  for (const s of [-0.28, 0.28]) k.cyl(s, y + 3.1, 0, 0.21, 0.21, 0.75, edge, 10)
}

type Plan = { at: Vec2; yaw: number; out: number; hall?: [l: number, r: number, z: number] }
/**
 * Middle, turn and half width of a pavilion from its outline. Three sides are
 * long. The fourth faces the court and has a lower hall in front of it.
 */
export function plan({ points }: Feature): Plan {
  const long = points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return d > 15
      ? [
          {
            n: [(a[1] - b[1]) / d, (b[0] - a[0]) / d] as Vec2,
            m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Vec2,
          },
        ]
      : []
  })
  const dot = (p: Vec2, q: Vec2) => p[0] * q[0] + p[1] * q[1]
  const back = long.find((e) => !long.some((o) => dot(e.n, o.n) < -0.9))!,
    [p, q] = long.filter((e) => e !== back)
  const out = Math.abs(dot(p.n, p.m) - dot(p.n, q.m)) / 2,
    // Rotation turns +Z towards the court
    yaw = Math.atan2(-back.n[0], -back.n[1]),
    // Measured from the back wall, because the sides are not quite square
    [x, z] = back.m,
    mid = dot(p.n, [p.m[0] - x, p.m[1] - z]) - out
  const at: Vec2 = [x + p.n[0] * mid - back.n[0] * out, z + p.n[1] * mid - back.n[1] * out]
  const local = points
    .map(([x, z]): Vec2 => {
      const dx = x - at[0],
        dz = z - at[1]
      return [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)]
    })
    .filter(([, z]) => z > out + 0.35)
  const xs = local.map(([x]) => x)
  return {
    at,
    yaw,
    out,
    hall:
      local.length > 1 ? [Math.min(...xs), Math.max(...xs), Math.max(...local.map(([, z]) => z))] : undefined,
  }
}

const over = 1.3,
  notch = 2.9
/** One of the square pavilions. `court` gives it the glazed hall and terrace of the two beside the lawn. */
export function pavilion(k: Kit, site: Feature, court = false) {
  const { at, yaw, out, hall } = plan(site)
  k.at(at[0], -foundationLevel(site), at[1], yaw, () => {
    const face = out - over,
      half = out - notch - over,
      bay = 2.75
    for (let s = 0; s < 4; s++)
      k.at(0, 0, 0, (s * Math.PI) / 2, () => {
        const front = !s && hall
        // Main wall. The corner windows run on round the return.
        k.at(0, 0, face, 0, () => {
          const low = foot(k, -half, half, 0.4) - 0.1
          const inner = half - 2.05 - 0.95,
            n = Math.round((2 * inner + 0.95) / bay),
            step = (2 * inner + 0.95) / n
          const open: Vec2[] = [[-half, -half + 2.05]]
          for (let i = 0; i < n; i++) open.push([-inner + i * step, -inner + (i + 1) * step - 0.95])
          open.push([half - 2.05, half])
          coursed(k, -half, half, open, low)
          const posts = open.slice(1).map(([a]) => a - 0.475)
          ribbon(k, -half, half, 9.8, 11.3, posts)
          quad(k, -half, half, 11.3, 12, -0.06, panel)
        })
        for (const m of [-1, 1])
          k.at(m * half, 0, half + notch / 2, (m * Math.PI) / 2, () => {
            const low = foot(k, -notch / 2, notch / 2, 0.4) - 0.1,
              open: Vec2 = m > 0 ? [-notch / 2, 0.1 - notch / 2 + 1] : [notch / 2 - 1.1, notch / 2]
            coursed(k, -notch / 2, notch / 2, [open], low)
            ribbon(k, -notch / 2, notch / 2, 9.8, 11.3, [])
            // Up to the slope of the lower roof
            const top = (x: number) => 11.8 + ((over + notch / 2 + m * x) * 0.6) / (out - 7.1)
            sheet(
              k,
              [
                [-notch / 2, 11.3, -0.06],
                [notch / 2, 11.3, -0.06],
                [notch / 2, top(notch / 2), -0.06],
                [-notch / 2, top(-notch / 2), -0.06],
              ],
              panel
            )
          })
        if (front) glazedHall(k, hall, face, court)
        // Second floor, set back on the lower roof
        const up = 7.15,
          cut = 2.1,
          long = up - cut
        k.at(0, 0, up, 0, () => {
          quad(k, -long, long, 12.2, 13.3, 0, panel)
          ribbon(k, -long, long, 13.3, 14.75, [])
          // Ends just under the upper roof
          quad(k, -long, long, 14.75, 15.4, -0.04, steel)
          k.box(0, 13.9, 0, 0.95, 2, 0.14, steel)
          // Lower lights open outwards
          for (const m of [-1, 1]) k.box((m * (long + 0.55)) / 2, 13, 0.14, long - 0.7, 0.62, 0.05, panel, -0.3)
        })
        for (const m of [-1, 1])
          k.at(m * long, 0, long + cut / 2, (m * Math.PI) / 2, () => {
            quad(k, -cut / 2, cut / 2, 12.2, 13.3, 0, panel)
            ribbon(k, -cut / 2, cut / 2, 13.3, 14.75, [], 1)
            quad(k, -cut / 2, cut / 2, 14.75, 15.4, -0.04, steel)
          })
        // The lower roof fills the notches of this floor
        sheet(
          k,
          [
            [long, 12.44, long],
            [long, 12.44, up],
            [up, 12.44, up],
            [up, 12.44, long],
          ],
          zinc
        )
        // Plant room under the lantern
        k.at(0, 0, 2.55, 0, () => {
          quad(k, -2.55, 2.55, 16.1, 18.5, 0, panel)
          k.box(0, 17.75, 0.02, 4.7, 0.75, 0.06, steel)
          for (const x of [-1.55, 0, 1.55]) k.box(x, 17.3, 0.03, 0.1, 2, 0.08, edge)
        })
      })
    tier(k, { out, notch, within: 7.1, low: 11.85, high: 12.45, over })
    tier(k, { out: 8.45, notch: 2.1, within: 2.5, low: 15.2, high: 16.25, over: 1.3 })
    tier(k, { out: 3.4, notch: 0.5, within: 1.6, low: 18.4, high: 18.7, over: 0.8 })
    lantern(k, 18.65)
  })
}

/** Flat-roofed glass hall between a pavilion and the court or the middle building. */
function glazedHall(k: Kit, [l, r, z]: [number, number, number], from: number, court: boolean) {
  const top = 9.35,
    set = court ? 0.9 : 0.25,
    front = z - set
  k.box((l + r) / 2, top - 0.18, (from + z) / 2, r - l, 0.36, z - from, court ? edge : zinc)
  k.box((l + r) / 2, top - 0.39, (from + z) / 2 - 0.1, r - l - 0.4, 0.06, z - from - 0.2, timber)
  const wall = (x: number, at: number, w: number, yaw: number, door = false) =>
    k.at(x, 0, at, yaw, () => {
      const low = foot(k, -w / 2, w / 2, 0.3)
      quad(k, -w / 2, w / 2, low - 0.4, top - 0.4, 0, court ? clear : glass)
      const n = Math.max(1, Math.round(w / 1.45))
      for (let i = 0; i <= n; i++)
        k.box(
          ((i / n - 0.5) * w * (w - 0.08)) / w,
          (low + top) / 2 - 0.3,
          0.04,
          0.08,
          top - low - 0.3,
          0.12,
          steel
        )
      k.box(0, low + 2.45, 0.05, w, 0.12, 0.14, steel)
      if (!door) return
      const y = k.ground(0, 0.4)
      for (const s of [-1, 1]) {
        quad(k, s * 0.5 - 0.46, s * 0.5 + 0.46, y + 0.05, y + 2.35, 0.03, dark)
        k.box(s * 0.12, y + 1.1, 0.1, 0.04, 0.9, 0.05, edge)
      }
      k.box(0, y + 0.02, 0.3, 2.4, 0.06, 0.7, stone)
    })
  wall((l + r) / 2, front, r - l - 2 * set, 0, court)
  for (const m of [-1, 1]) {
    const x = m > 0 ? r - set : l + set
    if (front - from > 0.4) wall(x, (from + front) / 2, front - from, (m * Math.PI) / 2)
  }
  if (!court) return
  // Terrace with planters over the hall
  rail(
    k,
    [
      [l + 0.12, from + 0.2],
      [l + 0.12, z - 0.12],
      [r - 0.12, z - 0.12],
      [r - 0.12, from + 0.2],
    ],
    () => top
  )
  for (const x of [l + 1.4, r - 1.4]) {
    k.box(x, top + 0.3, z - 0.7, 1.7, 0.6, 0.6, timber)
    k.box(x, top + 0.78, z - 0.7, 1.6, 0.45, 0.55, 'foliage:#5f7f45')
  }
}

/** Steel handrail on posts in the current frame, over a floor at the given height. */
export function rail(k: Kit, line: Vec2[], floor: (x: number, z: number) => number, high = 1.1) {
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(d / 1.9)),
      at = (i: number): P3 => {
        const x = a[0] + ((b[0] - a[0]) * i) / n,
          z = a[1] + ((b[1] - a[1]) * i) / n
        return [x, floor(x, z), z]
      }
    for (let i = 0; i <= n; i++) {
      const [x, y, z] = at(i)
      if (i || !j) k.box(x, y + high / 2, z, 0.05, high, 0.05, steel)
      if (!i) continue
      const [X, Y, Z] = at(i - 1)
      for (const v of [0.42, 0.76, high]) k.rod(X, Y + v, Z, x, y + v, z, v === high ? 0.028 : 0.014, steel, 5)
    }
  })
}

/** Curved wall about the local origin, seen from outside. Angles run from +Z towards +X. */
export function arc(
  k: Kit,
  r: number,
  from: number,
  to: number,
  low: number | ((a: number) => number),
  high: number | ((a: number) => number),
  finish: string,
  step = 0.13
) {
  const n = Math.max(1, Math.round((to - from) / step)),
    f = (v: typeof low, a: number) => (typeof v === 'number' ? v : v(a))
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j) => from + ((to - from) * j) / n)
    const p = (t: number, y: number): P3 => [r * Math.sin(t), y, r * Math.cos(t)]
    const [y, Y, Z, z] = [f(low, a), f(low, b), f(high, b), f(high, a)]
    k.tri(p(a, y), p(b, Y), p(b, Z), finish, [
      [r * a, y],
      [r * b, Y],
      [r * b, Z],
    ])
    k.tri(p(a, y), p(b, Z), p(a, z), finish, [
      [r * a, y],
      [r * b, Z],
      [r * a, z],
    ])
  }
}

/** Band which stands out from a curved wall, with its top and underside. */
export function hoop(
  k: Kit,
  r: number,
  R: number,
  from: number,
  to: number,
  low: number,
  high: number,
  finish: string,
  step = 0.13
) {
  arc(k, R, from, to, low, high, finish, step)
  annulus(k, r, R, from, to, high, high, finish, step)
  annulus(k, r, R, from, to, low, low, finish, step, true)
}

/** Sloping ring from height `y` at radius `r` to `Y` at radius `R`. */
export function annulus(
  k: Kit,
  r: number,
  R: number,
  from: number,
  to: number,
  y: number,
  Y: number,
  finish: string,
  step = 0.13,
  under = false
) {
  const n = Math.max(1, Math.round((to - from) / step))
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j) => from + ((to - from) * j) / n)
    const p = (t: number, q: number, h: number): P3 => [q * Math.sin(t), h, q * Math.cos(t)]
    const ring = [p(a, R, Y), p(b, R, Y), p(b, r, y), p(a, r, y)]
    sheet(k, under ? ring.reverse() : ring, finish)
  }
}

export const ground = terrainHeight
