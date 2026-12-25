import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Shared pieces for Sidgwick Hall, the libraries behind it and the
// Katharine Stephen Room. Each building works in one straight frame laid
// along its longest front, X to the right and +Z out of that front.
export const red = 'brick:#e6bda6',
  rubbed = 'brick:#d99b7e',
  carved = 'brick:#bf8168',
  tile = 'slate:#d0a591',
  lead = 'metal:#a8afb0',
  // Level lead would mirror the whole sky, so the flats use a dull paint.
  leadFlat = '#747c7e',
  white = '#f3f1ea',
  pane = 'glass:#354153',
  iron = 'enamel:#1f2424'
export const sides = [-1, 1]
export type Point = [number, number, number]

// The outline in the straight frame, and the lowest footing of any wall.
export function inFrame(
  k: Kit,
  site: Feature,
  i: number,
  j: number,
  paint: (ring: Vec2[], base: number) => void
) {
  const p = site.points,
    o = p[i],
    yaw = yawOf(o, p[j])
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const ring = p.map(([x, z]): Vec2 => {
    const u = x - o[0],
      v = z - o[1]
    return [u * c - v * s, u * s + v * c]
  })
  let base = -0.12
  if (k.scope !== 'building') {
    const level = foundationLevel(site)
    base = Math.min(...p.map((a, n) => wallFooting(a, p[(n + 1) % p.length], level, base)))
  }
  k.at(o[0], 0, o[1], yaw, () => paint(ring, base))
}

// One face from a to b, left to right as seen from outside.
export function side(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}
export function wall(
  k: Kit,
  a: Vec2,
  b: Vec2,
  low: number,
  high: number,
  finish: string,
  paint?: (w: number) => void,
  depth = 0.3
) {
  side(k, a, b, (w) => {
    k.box(0, (low + high) / 2, -depth / 2, w, high - low, depth, finish)
    paint?.(w)
  })
}

// The shared shader takes some of the colour out of a brick scan on boxes
// but not on loose triangles. Correct the tint of a cut panel by the same
// amount, using the mean of each scan, so it matches the wall beside it.
const scans: Record<string, number[]> = { brick: [0.897, 1.055, 1.32], stock: [0.939, 1.016, 1.164] }
const muted = new Map<string, string>()
export function cut(finish: string) {
  const [name, hex] = finish.split(':')
  const scan = scans[name]
  if (!scan) return finish
  let tint = muted.get(finish)
  if (!tint) {
    const byte = (v: number, i: number) =>
      Math.round(Math.min(255, parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) * v ** (1 / 2.2)))
        .toString(16)
        .padStart(2, '0')
    tint = name + ':#' + scan.map(byte).join('')
    muted.set(finish, tint)
  }
  return tint
}

// A flat convex panel at any angle. Courses run level and the scan climbs
// the slope. Roofs always face up, upright panels keep the given winding.
export function plane(k: Kit, points: Point[], finish: string) {
  const [a, b] = points,
    c = points[points.length - 1]
  const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
  const size = Math.hypot(...n)
  n = n.map((v) => v / size)
  let ring = points
  if (n[1] < -1e-6) {
    ring = points.slice().reverse()
    n = n.map((v) => -v)
  }
  const run = Math.hypot(n[0], n[2])
  const u = run < 1e-4 ? [1, 0, 0] : [n[2] / run, 0, -n[0] / run]
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]
  const uv = ring.map((r): [number, number] => [
    r[0] * u[0] + r[1] * u[1] + r[2] * u[2],
    r[0] * v[0] + r[1] * v[1] + r[2] * v[2],
  ])
  const tint = cut(finish)
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], tint, [uv[0], uv[i - 1], uv[i]])
}

export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps: number
): Vec2[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]
  })
}

// Short boxes along a line in the plane of the wall, for mouldings and copings.
export function ribbon(k: Kit, line: Vec2[], z: number, thick: number, depth: number, finish: string) {
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i - 1],
      [u, v] = line[i]
    const run = Math.hypot(u - x, v - y)
    if (run < 0.01) continue
    k.box((x + u) / 2, (y + v) / 2, z, run + thick * 0.4, thick, depth, finish, 0, 0, Math.atan2(v - y, u - x))
  }
}

// A symmetrical gable cut to its outline. The profile lists half widths
// from the foot to the crown and may step at one level.
export function shapedWall(k: Kit, profile: Vec2[], front: number, back: number, brick: string) {
  const finish = cut(brick)
  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, v] = profile[i]
    if (v - y > 1e-4) {
      k.tri([-a, y, front], [a, y, front], [b, v, front], finish)
      if (b > 0.001) k.tri([-a, y, front], [b, v, front], [-b, v, front], finish)
      k.tri([a, y, back], [-a, y, back], [-b, v, back], finish)
      if (b > 0.001) k.tri([a, y, back], [-b, v, back], [b, v, back], finish)
    }
    for (const s of sides) {
      const edge: Point[] = [
        [s * a, y, front],
        [s * a, y, back],
        [s * b, v, back],
        [s * b, v, front],
      ]
      plane(k, s > 0 ? edge : edge.reverse(), brick)
    }
  }
}

type Light = { frame?: number; mid?: boolean; rail?: number; cill?: boolean; z?: number }
// White timber window with small panes, set almost flush with the brick.
// `mid` adds the wide middle post of a pair of casements. `rail` is the
// height of the meeting rail as a share of the glass.
export function panes(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  { frame = 0.095, mid = false, rail, cill = true, z = 0 }: Light = {}
) {
  const y = low + h / 2,
    iw = w - 2 * frame,
    ih = h - 2 * frame
  k.box(x, y, z + 0.02, iw + 0.02, ih + 0.02, 0.03, pane)
  for (const s of sides) {
    k.box(x + (s * (w - frame)) / 2, y, z + 0.04, frame, h, 0.12, white)
    k.box(x, y + (s * (h - frame)) / 2, z + 0.038, iw, frame, 0.112, white)
  }
  for (let i = 1; i < cols; i++) {
    const post = mid && i * 2 === cols
    k.box(x + iw * (i / cols - 0.5), y, z + 0.044, post ? 0.1 : 0.03, ih, post ? 0.076 : 0.034, white)
  }
  for (let j = 1; j < rows; j++) k.box(x, y + ih * (j / rows - 0.5), z + 0.043, iw, 0.03, 0.03, white)
  if (rail !== undefined) k.box(x, y + ih * (rail - 0.5), z + 0.048, iw, 0.056, 0.058, white)
  if (cill) k.box(x, low - 0.035, z + 0.07, w + 0.1, 0.07, 0.17, white)
}

// Half-round fanlight with a hub, over panes(). `split` is the number of
// glazed segments.
export function fanlight(k: Kit, x: number, spring: number, w: number, split: number, frame = 0.095, z = 0) {
  const r = w / 2,
    inner = r - frame * 0.9
  const rim = arc(x, spring, inner, inner, 0, Math.PI, 12)
  for (let i = 1; i < rim.length; i++)
    k.tri([x, spring, z + 0.03], [...rim[i - 1], z + 0.03], [...rim[i], z + 0.03], pane)
  ribbon(k, arc(x, spring, r - frame / 2, r - frame / 2, 0, Math.PI, 12), z + 0.04, frame, 0.12, white)
  const hub = arc(x, spring, r * 0.36, r * 0.36, 0, Math.PI, 6)
  for (let i = 1; i < hub.length; i++)
    k.tri([x, spring, z + 0.056], [...hub[i - 1], z + 0.056], [...hub[i], z + 0.056], white)
  for (let i = 1; i < split; i++) {
    const t = (Math.PI * i) / split,
      m = (r * 0.36 + inner) / 2
    k.box(
      x + m * Math.cos(t),
      spring + m * Math.sin(t),
      z + 0.045,
      inner - r * 0.36,
      0.042,
      0.034,
      white,
      0,
      0,
      t
    )
  }
  k.box(x, spring, z + 0.048, w - frame, 0.085, 0.09, white)
}

// Round-headed centre light over both storeys of the garden gables.
export function archedWindow(
  k: Kit,
  x: number,
  low: number,
  spring: number,
  w: number,
  cols: number,
  rows: number
) {
  panes(k, x, low, w, spring - low + 0.04, cols, rows, { mid: true })
  fanlight(k, x, spring, w, 6)
}

// Panelled stack with an oversailing cap. x and z give its centre.
export function stack(k: Kit, x: number, z: number, low: number, top: number, w = 1.12, d = 0.92) {
  const cap = top - 1.02
  k.box(x, (low + cap) / 2, z, w - 0.1, cap - low, d - 0.1, red)
  // Corner strips leave a sunk panel on every face.
  const from = Math.max(low, cap - 1.95)
  for (const s of sides)
    for (const t of sides)
      k.box(x + s * (w / 2 - 0.1), (from + cap) / 2, z + t * (d / 2 - 0.1), 0.2, cap - from, 0.2, rubbed)
  k.box(x, cap - 0.11, z, w + 0.004, 0.22, d + 0.004, rubbed)
  k.box(x, from + 0.07, z, w + 0.03, 0.14, d + 0.03, rubbed)
  k.box(x, cap + 0.06, z, w + 0.13, 0.12, d + 0.13, rubbed)
  k.box(x, cap + 0.18, z, w + 0.27, 0.13, d + 0.27, carved)
  k.box(x, cap + 0.29, z, w + 0.1, 0.1, d + 0.1, rubbed)
  k.box(x, cap + 0.63, z, w - 0.09, 0.6, d - 0.09, 'brick:#c4a898')
  k.box(x, cap + 0.955, z, w - 0.02, 0.07, d - 0.02, carved)
  for (const s of sides) k.cyl(x + s * w * 0.21, cap + 1.07, z, 0.1, 0.12, 0.2, 'brick:#d8b08d', 8)
}

// White timber rail on the lead flat. Runs along X, or along Z when turned.
export function balustrade(k: Kit, a: Vec2, b: Vec2, y: number, turned = true) {
  side(k, a, b, (w) => {
    k.box(0, y + 0.86, 0, w, 0.07, 0.11, white)
    k.box(0, y + 0.13, 0, w, 0.06, 0.09, white)
    const bays = Math.max(1, Math.round(w / 2.1))
    for (let i = 0; i <= bays; i++) {
      const x = w * (i / bays - 0.5)
      k.box(x, y + 0.48, 0, 0.14, 0.96, 0.14, white)
      k.cyl(x, y + 1, 0, 0.055, 0.1, 0.09, white, 8)
      if (i === bays) break
      const n = Math.max(1, Math.round(w / bays / 0.19))
      for (let j = 1; j < n; j++) {
        const u = x + (w * j) / (bays * n)
        if (!turned) {
          k.box(u, y + 0.5, 0, 0.05, 0.7, 0.05, white)
          continue
        }
        // A turned baluster, wide in the lower half.
        k.cyl(u, y + 0.345, 0, 0.042, 0.024, 0.37, white, 5)
        k.cyl(u, y + 0.68, 0, 0.018, 0.042, 0.3, white, 5)
      }
    }
  })
}

// Round-headed dormer. The front stands at z and the lead cheeks run back
// into the roof, x is its centre.
export function roundDormer(
  k: Kit,
  x: number,
  z: number,
  low: number,
  spring: number,
  w: number,
  depth: number
) {
  k.at(x, 0, z, 0, () => {
    const rise = 0.57,
      r = w / 2 + 0.1
    k.box(0, (low + spring) / 2, -depth / 2 - 0.05, w - 0.06, spring - low, depth, lead)
    k.box(0, (low + spring) / 2, -0.03, w, spring - low, 0.08, white)
    panes(k, 0, low + 0.02, w - 0.1, spring - low - 0.1, 4, 4, { mid: true, rail: 0.5, z: 0.01 })
    k.box(0, spring + 0.005, 0.02, w + 0.24, 0.1, 0.3, white)
    k.box(0, spring + 0.065, 0.03, w + 0.32, 0.05, 0.36, white)
    const line = arc(0, spring + 0.08, r, rise, 0, Math.PI, 10)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [u, v] = line[i]
      k.tri([0, spring + 0.08, 0.02], [a, b, 0.02], [u, v, 0.02], white)
      plane(
        k,
        [
          [a, b, 0.14],
          [a, b, -depth],
          [u, v, -depth],
          [u, v, 0.14],
        ],
        lead
      )
    }
    ribbon(k, arc(0, spring + 0.08, r - 0.05, rise - 0.05, 0, Math.PI, 10), 0.07, 0.1, 0.16, white)
  })
}

// Terracotta ball and spike on the crown of a gable.
export function finial(k: Kit, x: number, y: number, z: number, h: number) {
  const tint = 'brick:#cc7c66'
  k.cyl(x, y + h * 0.07, z, 0.1, 0.17, h * 0.16, tint, 8)
  k.ball(x, y + h * 0.33, z, h * 0.17, h * 0.2, h * 0.17, tint)
  k.cyl(x, y + h * 0.52, z, 0.055, h * 0.12, h * 0.12, tint, 8)
  k.cyl(x, y + h * 0.78, z, 0.012, 0.05, h * 0.44, tint, 6)
}

// Carved scroll beside the upper stage of a gable, seen from the front.
export function volute(k: Kit, x: number, y: number, z: number, r: number) {
  k.cyl(x, y, z, r, r, 0.3, carved, 14, Math.PI / 2)
  k.cyl(x, y, z + 0.155, r * 0.72, r * 0.72, 0.03, rubbed, 12, Math.PI / 2)
  k.cyl(x, y, z + 0.17, r * 0.42, r * 0.42, 0.04, carved, 10, Math.PI / 2)
}
