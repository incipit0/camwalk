import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'

// Shared masonry for the historic courts of Magdalene College: First Court,
// the Hall, the Chapel and Benson Hall. Openings are cut out of the brickwork,
// so the splayed stone reveals, mullions and leaded lights have real depth.
export type Point = [number, number, number]
export const dress = 'portland:#dacdba',
  court = 'stock:#e8cfcb',
  bank = 'stock:#cfb5ab',
  weathered = 'portland:#968b7b',
  // Soot and lichen on the labels over the windows.
  sooty = 'portland:#8c8172',
  lead = 'metal:#8d949a',
  iron = 'enamel:#20231f',
  white = '#ece9df',
  oak = 'matte:#4a3a2c',
  fired = 'brick:#d3c0b8',
  oldTile = 'slate:#d8b09c',
  redTile = 'slate:#f0bca0'
const pane = 'glass:#354153',
  came = '#3b3d3b'
const sides = [-1, 1]

// Foundation of First Court above the Cam. The four sites step up towards
// the north. Keep their eaves and ridges level where the ranges meet.
export const datum = 1.79
export const lower = (site: Feature) => datum - foundationLevel(site)

// Paint one side of a footprint in metres from its left-hand end as seen
// from outdoors. The wall is at z = 0. Rooms lie behind it. Heights count
// from the First Court datum in all four buildings.
export function edge(
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  paint: (w: number, base: number, step: (x: number) => number) => void,
  bottom = -0.12
) {
  const floor = foundationLevel(site),
    shift = lower(site),
    w = length(a, b),
    yaw = yawOf(a, b)
  const inside = k.scope === 'building'
  const base = inside ? bottom : wallProfile(a, b, floor, bottom).base
  // Thresholds meet the ground just outside each door.
  const step = (x: number) => {
    if (inside) return 0.02 - shift
    const u = a[0] + ((b[0] - a[0]) * x) / w + 0.3 * Math.sin(yaw),
      v = a[1] + ((b[1] - a[1]) * x) / w + 0.3 * Math.cos(yaw)
    return walkHeight(u, v) - datum + 0.02
  }
  k.at(a[0], shift, a[1], yaw, () => paint(w, base - shift, step))
}

export const along = (a: Vec2, b: Vec2, d: number): Vec2 => {
  const t = d / length(a, b)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
// A point set back from the wall line by a distance measured square to it.
export function inward(a: Vec2, b: Vec2, q: Vec2, d: number): Vec2 {
  const w = length(a, b)
  return [q[0] + ((b[1] - a[1]) / w) * d, q[1] - ((b[0] - a[0]) / w) * d]
}
export const up = ([x, z]: Vec2, y: number): Point => [x, y, z]

export type Hole = { x: number; w: number; low: number; high: number }

function level(line: Vec2[], x: number) {
  for (let i = 1; i < line.length; i++) {
    const [a, y] = line[i - 1],
      [b, v] = line[i]
    if (x <= b && b > a) return y + ((v - y) * (x - a)) / (b - a)
  }
  return line[line.length - 1][1]
}

// Vertical strips between the jambs keep the courses continuous under a
// level eaves, a gable or the step between them.
export function wall(k: Kit, w: number, base: number, top: Vec2[], tint: string, holes: Hole[] = [], z = 0) {
  const cuts = [0, w, ...top.map((p) => p[0]), ...holes.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2])]
    .filter((x) => x >= 0 && x <= w)
    .sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i]
    if (b - a < 1e-4) continue
    const mid = (a + b) / 2
    let y = base
    for (const o of holes.filter((o) => Math.abs(o.x - mid) < o.w / 2).sort((p, q) => p.low - q.low)) {
      if (o.low > y) sheet(k, [a, y, z], [b, y, z], [b, o.low, z], [a, o.low, z], tint)
      y = o.high
    }
    const l = level(top, a + 1e-4),
      r = level(top, b - 1e-4)
    if (l > y || r > y) sheet(k, [a, y, z], [b, y, z], [b, Math.max(r, y), z], [a, Math.max(l, y), z], tint)
  }
  // A plain leaf behind the face closes the hairlines between strips.
  const low = Math.min(...top.map((p) => p[1]))
  if (w > 1.6) k.box(w / 2, (base + low) / 2, z - 0.62, w - 1.3, low - base - 0.1, 0.04, tint)
}

export function sheet(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string, uv?: Vec2[]) {
  k.tri(a, b, c, tint, uv && [uv[0], uv[1], uv[2]])
  k.tri(a, c, d, tint, uv && [uv[0], uv[2], uv[3]])
}

// Half of an opening head, from the springing to the crown. A crown weight
// of zero gives an ellipse, 0.2 a four-centred and 0.5 a pointed arch.
const arc = (t: number, crown: number) => (1 - crown) * Math.sin(t) + crown * (1 - Math.cos(t))
export function headAt(u: number, crown: number) {
  return arc(Math.acos(Math.min(1, Math.abs(u))), crown)
}

export type Head = { rise: number; crown: number }
// The outline of an opening, grown outwards by a constant reveal.
function outline(w: number, low: number, high: number, grow: number, head?: Head): Vec2[] {
  const r = w / 2 + grow
  if (!head)
    return [
      [-r, low],
      [-r, high + grow],
      [r, high + grow],
      [r, low],
    ]
  const spring = high - head.rise,
    n = w > 1.7 ? 9 : 6
  const points: Vec2[] = [[-r, low]]
  for (let i = 0; i <= 2 * n; i++) {
    const t = (Math.PI * i) / (2 * n)
    const s = i <= n ? t : Math.PI - t
    points.push([-r * Math.cos(t), spring + (head.rise + grow) * arc(s, head.crown)])
  }
  points.push([r, low])
  return points
}

// Sweep a moulding from its outer to its inner edge around an opening.
function sweep(k: Kit, lines: Vec2[][], z: number[], tint: string, radial = false) {
  for (let j = 1; j < lines.length; j++) {
    const p = lines[j - 1],
      q = lines[j]
    const depth = Math.hypot(q[1][0] - p[1][0], z[j] - z[j - 1])
    let run = 0
    for (let i = 1; i < p.length; i++) {
      const step = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
      const a = run,
        b = (run += step)
      // Voussoirs lie across the ring, with their beds pointing inwards.
      const uv: Vec2[] = radial
        ? [
            [0, a],
            [depth, a],
            [depth, b],
            [0, b],
          ]
        : [
            [a, 0],
            [a, depth],
            [b, depth],
            [b, 0],
          ]
      sheet(k, [...p[i - 1], z[j - 1]], [...q[i - 1], z[j]], [...q[i], z[j]], [...p[i], z[j - 1]], tint, uv)
    }
  }
}

export type Light = {
  /** Centre, sill, clear width and height of the glazing. */
  x: number
  sill: number
  w: number
  h: number
  lights: number
  /** Whole opening under one arch. A square head has separate arched lights. */
  arch?: Head
  hood?: 'square' | 'arch' | 'brick'
  jamb?: number
  /** Heights of the transoms above the sill. */
  transoms?: number[]
  /** Stone panel between two storeys of lights, from and to. */
  panel?: [number, number]
  splay?: number
  /** Height of a steep stone sill that sheds water from a deep reveal. */
  fall?: number
  /** Mullions run up into the arch, with two small lights over each main one. */
  tracery?: boolean
  /** The brickwork runs up to the moulding, without long and short stones. */
  bare?: boolean
  plain?: boolean
  tone?: string
  ground?: string
}

const jambOf = (o: Light) => o.jamb ?? 0.2
export function hole(o: Light): Hole {
  const j = jambOf(o)
  return { x: o.x, w: o.w + 2 * j, low: o.sill - Math.max(0.13, o.fall ?? 0), high: o.sill + o.h + j }
}

export function stoneLight(k: Kit, o: Light, brick: string) {
  const { x, w, h, lights, arch } = o
  const j = jambOf(o),
    flat = Math.min(0.09, j * 0.45),
    tone = o.tone ?? dress
  const reveal = -(o.splay ?? 0.17)
  k.at(x, o.sill, 0, 0, () => {
    const outer = outline(w, 0, h, j, arch),
      face = outline(w, 0, h, j - flat, arch),
      inner = outline(w, 0, h, 0, arch)
    sweep(k, [outer, face, inner], [0.014, 0.014, reveal], tone)
    // Square off the brickwork around an arched head.
    if (arch) {
      const r = w / 2 + j,
        top = h + j
      const n = outer.length - 1
      for (let i = 2; i < n; i++) {
        const [a, b] = [outer[i - 1], outer[i]]
        const u = (a[0] + b[0]) / 2 < 0 ? -r : r
        // Keep the coursing in line with the wall around it.
        k.at(-x, -o.sill, 0, 0, () => {
          const at = (p: number, q: number): Point => [p + x, q + o.sill, 0]
          k.tri(at(u, top), at(...a), at(...b), brick)
        })
      }
    }
    // Long and short stones are bonded into the brick on both jambs.
    const spring = h - (arch?.rise ?? 0)
    const courses = Math.max(2, Math.round(spring / 0.54))
    const stone = spring / courses
    for (let i = 0; i < (o.bare ? 0 : courses); i++)
      for (const s of sides)
        k.box(s * (w / 2 + j + 0.05), stone * (i + 0.27), -0.055, 0.11, stone * 0.53, 0.134, tone)
    if (o.fall) {
      const r = w / 2 + j
      sheet(
        k,
        [-r, -o.fall, 0.03],
        [r, -o.fall, 0.03],
        [w / 2, 0.03, reveal],
        [-w / 2, 0.03, reveal],
        'portland:#e6dccd'
      )
      k.box(0, 0.03 - o.fall, -0.03, 2 * r + 0.04, 0.08, 0.15, 'portland:#e6dccd')
    } else {
      k.box(0, -0.066, -0.089, w + 2 * j + 0.03, 0.13, 0.32, tone)
      k.box(0, -0.012, 0.02, w + 0.1, 0.05, 0.13, tone, 0.32)
    }

    const mullion = o.plain ? 0.07 : 0.1
    const clear = (w - (lights - 1) * mullion) / lights
    const roofline = (u: number) => (arch ? h - arch.rise + arch.rise * headAt(u / (w / 2), arch.crown) : h)
    const bar = reveal + 0.075
    k.box(0, h / 2, reveal - 0.045, w, h, 0.03, o.ground ?? pane)
    for (let i = 1; i < lights; i++) {
      const u = -w / 2 + i * (clear + mullion) - mullion / 2
      const top = roofline(u) - 0.01
      k.box(u, top / 2, bar - 0.045, mullion, top, 0.13, tone)
    }
    for (const t of o.transoms ?? []) k.box(0, t, bar - 0.05, w, 0.1, 0.12, tone)
    if (o.panel) {
      const [a, b] = o.panel
      k.box(0, (a + b) / 2, bar - 0.055, w, b - a, 0.09, tone)
    }
    const tiers = o.panel ? [o.panel[0], h] : [h]
    for (let i = 0; i < lights; i++) {
      const u = -w / 2 + clear / 2 + i * (clear + mullion)
      // Tangent to the main arch, or tucked under a square head.
      const lift = o.plain ? 0 : clear * (arch ? 0.62 : 0.4)
      for (const tier of tiers) {
        const cap = (v: number) => (tier === h ? roofline(v) : tier)
        let foot = Infinity
        const n = 5
        for (let q = -n; q <= n; q++)
          foot = Math.min(foot, cap(u + (q / n) * (clear / 2)) - 0.035 - lift * headAt(q / n, 0.28))
        if (o.plain) foot = cap(u)
        else if (o.tracery && arch) {
          // Ogee heads at the springing, with a slim mullion rising from each.
          const spring = h - arch.rise - 0.02,
            rise = clear * 0.85
          const at = (t: number, g: number): Point => [
            u + t * (clear / 2 + 0.01),
            spring + (rise + g) * Math.pow(headAt(t, 0.5), 1.35) + g * 0.3,
            bar,
          ]
          for (let q = -n; q < n; q++)
            sheet(k, at(q / n, 0), at((q + 1) / n, 0), at((q + 1) / n, 0.075), at(q / n, 0.075), tone)
          for (const s of sides)
            k.ball(u + s * clear * 0.3, spring + rise * 0.3, bar - 0.02, 0.05, 0.05, 0.03, tone)
          const crown = roofline(u)
          k.box(u, (spring + rise + crown) / 2, bar - 0.03, 0.055, crown - spring - rise, 0.09, tone)
          foot = crown
        } else
          for (let q = -n; q < n; q++) {
            const a = q / n,
              b = (q + 1) / n
            const p = u + a * (clear / 2 + 0.01),
              v = u + b * (clear / 2 + 0.01)
            sheet(
              k,
              [p, foot + lift * headAt(a, 0.28), bar],
              [v, foot + lift * headAt(b, 0.28), bar],
              [v, cap(v) + 0.02, bar],
              [p, cap(p) + 0.02, bar],
              tone
            )
          }
        const low = tier === h && o.panel ? o.panel[1] : 0
        const rows = Math.max(2, Math.round((foot - low) / 0.215))
        const columns = clear > 0.52 ? 4 : clear > 0.36 ? 3 : 2
        for (let c = 1; c < columns; c++) {
          const v = c / columns - 0.5
          const top = o.tracery ? roofline(u + v * clear) : foot + lift * headAt(v * 2, 0.28)
          k.box(u + v * clear, (low + top) / 2, reveal - 0.022, 0.014, top - low, 0.016, came)
        }
        for (let r = 1; r <= rows; r++)
          k.box(u, low + ((foot - low) * r) / rows, reveal - 0.022, clear, 0.014, 0.018, came)
      }
    }
    if (o.hood === 'square') {
      const r = w / 2 + j + 0.09,
        y = h + j + 0.045
      k.box(0, y, 0.05, 2 * r + 0.1, 0.09, 0.14, sooty)
      k.box(0, y + 0.062, 0.065, 2 * r + 0.16, 0.036, 0.185, sooty)
      for (const s of sides) {
        k.box(s * r, y - 0.17, 0.045, 0.085, 0.27, 0.12, sooty)
        k.box(s * (r + 0.035), y - 0.325, 0.05, 0.16, 0.08, 0.14, sooty)
      }
    } else if (o.hood && arch) {
      const from = (grow: number) => outline(w, h - arch.rise - 0.1, h, grow, arch)
      if (o.hood === 'arch') {
        sweep(k, [from(j + 0.13), from(j + 0.13), from(j + 0.06), from(j - 0.01)], [0, 0.1, 0.115, 0.016], tone)
        const y = h - arch.rise - 0.13
        for (const s of sides) k.box(s * (w / 2 + j + 0.1), y, 0.05, 0.2, 0.09, 0.13, tone)
      } else sweep(k, [from(j + 0.16), from(j)], [0.006, 0.006], 'brick:#c9b1a8', true)
    }
  })
}

/** Cut the openings, lay the brickwork, then fit the stone and leading. */
export function windowWall(
  k: Kit,
  w: number,
  base: number,
  top: Vec2[],
  tint: string,
  set: Light[],
  more: Hole[] = []
) {
  wall(k, w, base, top, tint, [...set.map(hole), ...more])
  for (const o of set) stoneLight(k, o, tint)
}

// A course that stops either side of the doors.
export function course(
  k: Kit,
  w: number,
  y: number,
  h: number,
  out: number,
  tint: string,
  gaps: [number, number][] = []
) {
  let x = 0
  for (const [a, b] of [...gaps, [w, w]]) {
    if (a > x) k.box((x + a) / 2, y, out / 2 - 0.05, a - x, h, out + 0.1, tint)
    x = b
  }
}

export function plinth(
  k: Kit,
  w: number,
  base: number,
  top: number,
  tint: string,
  gaps: [number, number][] = [],
  cap = dress
) {
  course(k, w, (base + top) / 2, top - base, 0.07, tint, gaps)
  course(k, w, top + 0.035, 0.07, 0.095, cap, gaps)
  course(k, w, top + 0.085, 0.05, 0.045, cap, gaps)
}

export function quoins(k: Kit, x: number, side: number, base: number, top: number, out = 0.013) {
  const n = Math.round((top - base) / 0.31),
    h = (top - base) / n
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.27 : 0.46
    k.box(
      x + (side * w) / 2,
      base + h * (i + 0.5),
      out - 0.06,
      w,
      h - 0.012,
      0.12,
      i % 3 ? dress : 'portland:#cfc0ab'
    )
  }
}

export function downpipe(k: Kit, x: number, base: number, top: number, tint = iron) {
  k.cyl(x, (base + top) / 2 - 0.2, 0.09, 0.05, 0.05, top - base - 0.4, tint, 8)
  k.box(x, top - 0.31, 0.105, 0.23, 0.22, 0.2, tint)
  k.box(x, top - 0.18, 0.11, 0.3, 0.06, 0.25, tint)
  k.box(x, top - 0.47, 0.095, 0.15, 0.12, 0.15, tint)
  for (let y = base + 1.6; y < top - 0.8; y += 1.83) k.box(x, y, 0.07, 0.19, 0.07, 0.13, tint)
}

// One slope with the eaves from A to B and a ridge or hip point behind.
// The tiles run square to the eaves, with a short overhang below the wall.
export function pitch(k: Kit, points: Point[], tint: string, lap = 0.14) {
  const [a, b, ...rest] = points
  const w = Math.hypot(b[0] - a[0], b[2] - a[2])
  const dx = (b[0] - a[0]) / w,
    dz = (b[2] - a[2]) / w
  const far = rest[0]
  const s = (far[0] - a[0]) * dx + (far[2] - a[2]) * dz
  const foot: Point = [a[0] + s * dx, a[1], a[2] + s * dz]
  const slope = Math.hypot(far[0] - foot[0], far[1] - foot[1], far[2] - foot[2])
  const drop = (p: Point): Point => [
    p[0] - ((far[0] - foot[0]) / slope) * lap,
    p[1] - ((far[1] - foot[1]) / slope) * lap,
    p[2] - ((far[2] - foot[2]) / slope) * lap,
  ]
  const ring = [drop(a), drop(b), ...rest]
  const uv = ring.map((p): Vec2 => {
    const u = (p[0] - a[0]) * dx + (p[2] - a[2]) * dz
    const f: Point = [a[0] + u * dx, a[1], a[2] + u * dz]
    const v = Math.hypot(p[0] - f[0], p[1] - f[1], p[2] - f[2])
    return [u, p[1] < a[1] ? -v : v]
  })
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], tint, [uv[0], uv[i - 1], uv[i]])
}

export const ridge = (k: Kit, a: Point, b: Point, tint = '#7d5748') => k.rod(...a, ...b, 0.1, tint, 6)

// The small stone cornice and pale gutter of the court ranges.
export function cornice(k: Kit, y: number, from: number, to: number, gutter = '#cfc9ba') {
  const x = (from + to) / 2,
    w = to - from
  k.box(x, y - 0.24, 0, w, 0.09, 0.14, dress)
  k.box(x, y - 0.14, 0.035, w, 0.12, 0.21, dress)
  k.rod(from, y - 0.03, 0.17, to, y - 0.03, 0.17, 0.065, gutter, 8)
}

// A parapet gable stands a little proud of the tiles behind. The rear face
// is only seen from the neighbouring roofs.
export function coping(k: Kit, line: Vec2[], tint = dress, depth = 0.4) {
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i - 1],
      [u, v] = line[i]
    const angle = Math.atan2(v - y, u - x)
    const w = Math.hypot(u - x, v - y)
    k.box((x + u) / 2, (y + v) / 2 + 0.045, 0.06 - depth / 2, w + 0.1, 0.13, depth, tint, 0, 0, angle)
    k.box((x + u) / 2, (y + v) / 2 - 0.045, 0.03 - depth / 2, w, 0.08, depth - 0.1, weathered, 0, 0, angle)
  }
}
export function gableBack(k: Kit, line: Vec2[], low: number, tint: string, z = -0.32) {
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i - 1],
      [u, v] = line[i]
    sheet(k, [u, low, z], [x, low, z], [x, y, z], [u, v, z], tint)
  }
}

// Brick shafts are eight-sided, with the courses carried around the flats.
type Ring = [y: number, radius: number, tint?: string]
export function prism(k: Kit, x: number, z: number, rings: Ring[], tint: string, n = 8, turn = Math.PI / 8) {
  const at = (i: number, r: number, y: number): Point => {
    const a = turn + (2 * Math.PI * i) / n
    return [x + r * Math.sin(a), y, z + r * Math.cos(a)]
  }
  const flat = 2 * rings[0][1] * Math.sin(Math.PI / n)
  for (let j = 1; j < rings.length; j++) {
    const [y, r] = rings[j - 1],
      [v, s, paint] = rings[j]
    for (let i = 0; i < n; i++)
      sheet(k, at(i, r, y), at(i + 1, r, y), at(i + 1, s, v), at(i, s, v), paint ?? tint, [
        [i * flat, y],
        [(i + 1) * flat, y],
        [(i + 1) * flat, v === y ? y + s - r : v],
        [i * flat, v === y ? y + s - r : v],
      ])
  }
  const [y, r, paint] = rings[rings.length - 1]
  for (let i = 1; i < n - 1; i++) k.tri(at(0, r, y), at(i, r, y), at(i + 1, r, y), paint ?? tint)
}

export function shaft(k: Kit, x: number, z: number, base: number, top: number, r: number, tint: string) {
  prism(
    k,
    x,
    z,
    [
      [base, r + 0.07],
      [base + 0.16, r + 0.07],
      [base + 0.24, r],
      [top - 1, r],
      [top - 0.97, r + 0.045],
      [top - 0.89, r + 0.045],
      [top - 0.86, r],
      [top - 0.56, r],
      [top - 0.5, r + 0.05],
      [top - 0.43, r + 0.05],
      [top - 0.39, r + 0.1],
      [top - 0.31, r + 0.1],
      [top - 0.27, r + 0.135],
      [top - 0.09, r + 0.135],
      [top - 0.07, r + 0.155, weathered],
      [top, r + 0.13, weathered],
    ],
    tint
  )
  k.cyl(x, top + 0.004, z, r * 0.55, r * 0.55, 0.012, '#2d2622', 8)
}

// A row of shafts on a brick base that breaks through the eaves.
export function shafted(
  k: Kit,
  x: number,
  z: number,
  {
    foot,
    base,
    top,
    count = 3,
    r = 0.36,
    tint = fired,
    body = tint,
    depth = 0.98,
    front = 0.12,
  }: {
    foot: number
    base: number
    top: number
    count?: number
    r?: number
    tint?: string
    /** Brick of the wide lower part, in line with the wall. */
    body?: string
    depth?: number
    front?: number
  }
) {
  const spacing = r * 1.86,
    w = (count - 1) * spacing + 2 * r + 0.24
  k.at(x, 0, 0, 0, () => {
    block(k, -w / 2, w / 2, front - depth, front, foot, base, body)
    // The sloping stone weathering carries the change to the shafts.
    const half = w / 2 - 0.1
    const y = base + 0.05
    k.box(0, base, front - depth / 2, w + 0.09, 0.1, depth + 0.09, weathered)
    for (const s of sides)
      k.box(s * (half - 0.06), y + 0.09, front - depth / 2, 0.3, 0.06, depth - 0.05, weathered, 0, 0, -s * 0.7)
    k.box(0, y + 0.1, front - 0.1, w - 0.16, 0.06, 0.29, weathered, 0.7)
    k.box(0, y + 0.05, front - depth / 2, w - 0.26, 0.16, depth - 0.26, tint)
    for (let i = 0; i < count; i++) shaft(k, (i - (count - 1) / 2) * spacing, z, base + 0.12, top, r, tint)
  })
}

// Four walls of a pier. The top is covered by its capping.
export function block(
  k: Kit,
  l: number,
  r: number,
  back: number,
  front: number,
  y: number,
  v: number,
  tint: string
) {
  sheet(k, [l, y, front], [r, y, front], [r, v, front], [l, v, front], tint)
  sheet(k, [r, y, back], [l, y, back], [l, v, back], [r, v, back], tint)
  k.at(r, 0, front, Math.PI / 2, () =>
    sheet(k, [0, y, 0], [front - back, y, 0], [front - back, v, 0], [0, v, 0], tint)
  )
  k.at(l, 0, back, -Math.PI / 2, () =>
    sheet(k, [0, y, 0], [front - back, y, 0], [front - back, v, 0], [0, v, 0], tint)
  )
}

// The low flat-roofed dormers of all four ranges. The face stands on the
// tiles and the lead cheeks run back into the slope.
export function flatDormer(
  k: Kit,
  x: number,
  y: number,
  z: number,
  { w = 1.5, h = 0.98, depth = 1.5, lights = 3, paint = white, cheek = 'metal:#6e6a66' } = {}
) {
  k.at(x, y, z, 0, () => {
    k.box(0, h / 2, -depth / 2 - 0.03, w - 0.08, h, depth, cheek)
    k.box(0, h + 0.035, 0.12 - (depth + 0.2) / 2, w + 0.22, 0.07, depth + 0.2, paint)
    k.box(0, h + 0.078, 0.1 - (depth + 0.2) / 2, w + 0.17, 0.02, depth + 0.16, lead)
    k.box(0, h / 2, 0.006, w - 0.1, h - 0.1, 0.03, pane)
    for (const s of sides) k.box(s * (w / 2 - 0.045), h / 2, 0.02, 0.09, h, 0.09, paint)
    for (const s of sides) k.box(0, h / 2 + s * (h / 2 - 0.045), 0.02, w, 0.09, 0.09, paint)
    const clear = (w - 0.18) / lights
    for (let i = 0; i < lights; i++) {
      const u = -w / 2 + 0.09 + clear * (i + 0.5)
      if (i) k.box(u - clear / 2, h / 2, 0.02, 0.06, h - 0.1, 0.07, paint)
      for (const s of sides) k.box(u + s * clear * 0.17, h / 2, 0.026, 0.012, h - 0.17, 0.014, came)
      for (let j = 1; j < 5; j++) k.box(u, h * (0.05 + j * 0.18), 0.026, clear - 0.05, 0.012, 0.014, came)
    }
  })
}

// Panelled leaves under a moulded stone arch. The passages behind are
// covered by the solid map outline, so every gate is drawn closed.
export function stoneDoor(
  k: Kit,
  x: number,
  step: number,
  w: number,
  h: number,
  arch: Head,
  label: 'square' | 'arch' | 'none',
  brick: string,
  { leaves = 1, jamb = 0.27, wood = oak, glazed = false } = {}
) {
  const spring = h - arch.rise
  k.at(x, step, 0, 0, () => {
    const at = (grow: number) => outline(w, 0, h, grow, arch)
    sweep(
      k,
      [at(jamb), at(jamb * 0.62), at(jamb * 0.5), at(jamb * 0.24), at(0)],
      [0.045, 0.045, -0.03, -0.05, -0.26],
      dress
    )
    const r = w / 2 + jamb,
      outer = at(jamb)
    const top = h + jamb
    const fill = label === 'square' ? dress : brick
    const z = label === 'square' ? 0.03 : 0
    k.at(-x, -step, 0, 0, () => {
      const p = (u: number, v: number): Point => [x + u, step + v, z]
      for (let i = 2; i < outer.length - 1; i++) {
        const a = outer[i - 1],
          b = outer[i]
        k.tri(p(a[0] + b[0] < 0 ? -r : r, top), p(...a), p(...b), fill)
      }
    })
    k.box(0, h / 2, -0.29, w, h, 0.06, wood)
    k.box(0, -0.05, -0.02, w + 0.24, 0.12, 0.55, 'portland:#a89f92')
    for (let l = 0; l < leaves; l++) {
      const lw = w / leaves,
        c = -w / 2 + lw * (l + 0.5)
      const panels = Math.max(2, Math.round(lw / 0.3))
      const pw = (lw - 0.07) / panels
      for (let i = 0; i < panels; i++) {
        const u = c - lw / 2 + 0.035 + pw * (i + 0.5)
        const high = Math.min(
          h - 0.1,
          spring + arch.rise * headAt(Math.min(1, (Math.abs(u) + pw / 2) / (w / 2)), arch.crown) - 0.08
        )
        if (high < 0.5) continue
        const rows = Math.max(2, Math.round(high / 0.72))
        for (let j = 0; j < rows; j++) {
          const y = 0.08 + ((high - 0.08) * (j + 0.5)) / rows,
            t = (high - 0.08) / rows - 0.09
          if (glazed && j > rows / 2 - 1) k.box(u, y, -0.25, pw - 0.07, t, 0.02, pane)
          else
            for (const s of [-0.27, 0, 0.27])
              k.box(u + s * pw, y, -0.25, pw * 0.15, t - Math.abs(s) * 0.2, 0.03, '#5b4938')
        }
      }
      if (l) k.box(c - lw / 2, h / 2 - 0.04, -0.24, 0.05, h - 0.1, 0.05, '#372a20')
    }
    k.ball(leaves > 1 ? 0.12 : w / 2 - 0.14, 1.05, -0.215, 0.035, 0.035, 0.03, '#2c2a27')
    if (label === 'square') {
      const y = top + 0.05
      k.box(0, y, 0.07, 2 * r + 0.24, 0.1, 0.17, dress)
      k.box(0, y + 0.065, 0.085, 2 * r + 0.3, 0.035, 0.21, weathered)
      for (const s of sides) {
        k.box(s * (r + 0.075), y - 0.24, 0.06, 0.09, 0.4, 0.14, dress)
        k.box(s * (r + 0.1), y - 0.46, 0.065, 0.18, 0.08, 0.16, weathered)
      }
    } else if (label === 'arch') {
      const from = (grow: number) => outline(w, spring - 0.12, h, grow, arch)
      sweep(
        k,
        [from(jamb + 0.13), from(jamb + 0.13), from(jamb + 0.05), from(jamb - 0.01)],
        [0, 0.12, 0.13, 0.046],
        dress
      )
      for (const s of sides) k.box(s * (r + 0.09), spring - 0.16, 0.06, 0.2, 0.1, 0.15, weathered)
    }
  })
}
export function doorHole(x: number, step: number, w: number, h: number, base: number, jamb = 0.27): Hole {
  return { x, w: w + 2 * jamb, low: base, high: step + h + jamb }
}

// Small-paned white sashes, with the upper sash outside the lower one.
export function boxSash(
  k: Kit,
  x: number,
  sill: number,
  w: number,
  h: number,
  columns: number,
  rows: number,
  z = -0.09
) {
  const height = h / 2
  k.at(x, sill, z, 0, () => {
    for (const s of sides) {
      const y = h / 2 + (s * height) / 2,
        face = s > 0 ? 0.02 : -0.02
      k.box(0, y, face - 0.03, w, height, 0.02, pane)
      for (let i = 1; i < columns; i++)
        k.box(w * (i / columns - 0.5), y, face - 0.012, 0.022, height, 0.028, white)
      for (let j = 1; j < rows; j++)
        k.box(0, y + height * (j / rows - 0.5), face - 0.012, w, 0.022, 0.028, white)
      k.box(s * (w / 2 - 0.035), h / 2, 0.015, 0.09, h + 0.04, 0.1, white)
      k.box(0, h / 2 + s * (h / 2 - 0.03), 0.012, w, 0.08, 0.09, white)
    }
    k.box(0, h / 2, 0.012, w - 0.1, 0.055, 0.075, white)
  })
}

// A flat gauged arch of bricks on end.
export function gauged(k: Kit, x: number, y: number, w: number, h: number, tint: string) {
  const z = 0.008,
    cant = 0.12
  sheet(
    k,
    [x - w / 2, y, z],
    [x + w / 2, y, z],
    [x + w / 2 + cant, y + h, z],
    [x - w / 2 - cant, y + h, z],
    tint,
    [
      [0, 0],
      [0, w],
      [h, w + cant],
      [h, -cant],
    ]
  )
}

// Painted heraldry kept as low relief: a shield, supporters, mantling, scroll.
export function arms(k: Kit, x: number, y: number, z: number, size: number, field: string, charge: string) {
  k.at(x, y, z, 0, () => {
    const s = size
    k.box(0, 0.06 * s, 0.05, 0.3 * s, 0.36 * s, 0.09, field)
    k.box(0, -0.17 * s, 0.048, 0.213 * s, 0.213 * s, 0.085, field, 0, 0, Math.PI / 4)
    k.box(0, 0.07 * s, 0.1, 0.3 * s, 0.07 * s, 0.02, charge)
    k.box(-0.07 * s, 0.0, 0.1, 0.05 * s, 0.34 * s, 0.02, charge)
    for (const t of sides) {
      k.ball(t * 0.27 * s, 0.03 * s, 0.05, 0.09 * s, 0.22 * s, 0.07, '#a9a294')
      k.ball(t * 0.31 * s, 0.24 * s, 0.07, 0.07 * s, 0.075 * s, 0.07, '#b4ad9d')
      k.rod(t * 0.27 * s, -0.12 * s, 0.06, t * 0.42 * s, -0.24 * s, 0.05, 0.028 * s, '#a9a294', 6)
      k.rod(t * 0.33 * s, 0.1 * s, 0.09, t * 0.18 * s, 0.13 * s, 0.1, 0.022 * s, '#b4ad9d', 6)
    }
    k.box(0, 0.31 * s, 0.05, 0.17 * s, 0.11 * s, 0.09, charge)
    k.ball(0, 0.4 * s, 0.05, 0.065 * s, 0.08 * s, 0.06, charge)
    k.box(0, -0.35 * s, 0.05, 0.86 * s, 0.09 * s, 0.05, '#ddd3bd')
  })
}
