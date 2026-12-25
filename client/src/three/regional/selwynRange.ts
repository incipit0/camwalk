import type { Vec2 } from '../../geo'
import { type Point, panel, sheet } from '../blocks/botolphMasonry'
import { wallProfile } from '../foundations'
import type { Kit } from '../kit'

// Masonry and joinery shared by the north side of Selwyn College Old Court.
// Tints were sampled in the walk against dated photographs. The Hall and
// Chapel carry the same strings in their own helpers.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_North_Range_(Geograph_7254892).jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_-_Selwyn_College_-_geograph.org.uk_-_5030895.jpg
export const red = 'brick:#dabaa3',
  // The same brick on large cut faces, which skip the instanced desaturation.
  walling = 'brick:#dac8b8',
  vitrified = 'brick:#85736c',
  dress = 'stone:#e8e2d6',
  weathered = 'stone:#c4bdb0',
  shade = 'stone:#947f68',
  tile = 'slate:#d0a890',
  crest = 'brick:#d98a6c',
  lead = 'metal:#6d7780',
  rain = 'metal:#252725',
  barge = 'matte:#e6e4dc',
  oak = 'matte:#6e4e36'
const frame = '#c9ccca',
  pane = 'glass:#39424a',
  curtains = ['#cfcabd', '#d9d5c9', '#b9b4a8', '#8f5a50']
export const both = [-1, 1]

export type Side = 's' | 'n' | 'e' | 'w'
export type Wall = {
  w: number
  /** Local X of a position along the plan axis. */
  at: (p: number) => number
  /** Foot of the brickwork, below the lowest ground along this side. */
  base: number
}

/** A square plan set at an angle to the map: U runs roughly east, V south.
 * P is U along a north or south wall and V along an end wall. */
export function survey(k: Kit, origin: Vec2, turn: number, level: number) {
  const world = (u: number, v: number): Vec2 => [
    origin[0] + u * Math.cos(turn) - v * Math.sin(turn),
    origin[1] + u * Math.sin(turn) + v * Math.cos(turn),
  ]
  return (side: Side, p0: number, p1: number, depth: number, paint: (o: Wall) => void) => {
    const mid = (p0 + p1) / 2
    const long = side === 's' || side === 'n'
    const ends = [p0, p1].map((p) => (long ? world(p, depth) : world(depth, p)))
    const base = k.scope === 'building' ? -0.12 : wallProfile(ends[0], ends[1], level, -0.12).base
    const yaw = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[side]
    const sign = side === 's' || side === 'w' ? 1 : -1
    k.at(long ? mid : depth, 0, long ? depth : mid, yaw, () =>
      paint({ w: p1 - p0, at: (p) => sign * (p - mid), base })
    )
  }
}

/** Repeatable scatter from a position, so a reloaded district looks the same. */
export function chance(a: number, b = 0) {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export type Hole = { x: number; w: number; sill: number; head: number }

/** One face of brickwork. Above the foot of a gable the sides close in evenly
 * to the apex. Holes are cut right through, so each reveal has real depth. */
export function brickwork(
  k: Kit,
  w: number,
  base: number,
  foot: number,
  apex: number,
  holes: Hole[] = [],
  tint = walling,
  peak = 0
) {
  const splash = base + 0.72
  const rows = [
    ...new Set([
      base,
      foot,
      apex,
      ...(splash < foot ? [splash] : []),
      ...holes.flatMap((o) => [o.sill, o.head]),
    ]),
  ]
    .filter((y) => y >= base && y <= apex)
    .sort((a, b) => a - b)
  const light = (y: number) => 0.7 + 0.3 * Math.min(1, (y - base) / 0.72)
  const side = (s: number, y: number) =>
    y <= foot || apex === foot ? (s * w) / 2 : (s * w) / 2 + (peak - (s * w) / 2) * ((y - foot) / (apex - foot))
  const sorted = [...holes].sort((a, b) => a.x - b.x)
  for (let i = 1; i < rows.length; i++) {
    const low = rows[i - 1],
      high = rows[i]
    if (high - low < 1e-6) continue
    let a = side(-1, low),
      d = side(-1, high)
    const pier = (b: number, c: number) => {
      if (b - a < 1e-6 && c - d < 1e-6) return
      const p: Point[] = [
        [a, low, 0],
        [b, low, 0],
        [c, high, 0],
        [d, high, 0],
      ]
      if (c - d < 1e-6) k.tri(p[0], p[1], p[2], tint)
      else sheet(k, p[0], p[1], p[2], p[3], tint, light(low), light(high))
    }
    for (const o of sorted) {
      if (o.sill >= high - 1e-6 || o.head <= low + 1e-6) continue
      pier(o.x - o.w / 2, o.x - o.w / 2)
      a = d = o.x + o.w / 2
    }
    pier(side(1, low), side(1, high))
  }
}

/** Sides and head of an opening, back to the frame. */
export function reveals(k: Kit, { x, w, sill, head }: Hole, deep: number, tint = walling) {
  for (const s of both) {
    const u = x + (s * w) / 2
    sheet(k, [u, sill, 0], [u, sill, -deep], [u, head, -deep], [u, head, 0], tint, 0.74)
  }
  sheet(
    k,
    [x - w / 2, head, 0],
    [x + w / 2, head, 0],
    [x + w / 2, head, -deep],
    [x - w / 2, head, -deep],
    tint,
    0.6
  )
}

/** Clay tiles on any flat facet, with the courses level and U along the eaves. */
export function tiles(k: Kit, points: Point[], tint = tile) {
  const [a, b, c] = points
  const u: Point = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v: Point = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  let n: Point = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const flip = n[1] < 0
  const size = Math.hypot(...n) * (flip ? -1 : 1)
  n = [n[0] / size, n[1] / size, n[2] / size]
  const run = Math.hypot(n[0], n[2])
  // The level line along the slope, then the line straight up it.
  const e: Point = run > 1e-4 ? [n[2] / run, 0, -n[0] / run] : [1, 0, 0]
  const f: Point = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]]
  const uv = (p: Point): [number, number] => [
    p[0] * e[0] + p[1] * e[1] + p[2] * e[2],
    p[0] * f[0] + p[1] * f[1] + p[2] * f[2],
  ]
  const ring = flip ? points.slice().reverse() : points
  for (let i = 2; i < ring.length; i++) {
    const [p, q, r] = [ring[0], ring[i - 1], ring[i]]
    k.tri(p, q, r, tint, [uv(p), uv(q), uv(r)])
  }
}

/** A tiled slab with a visible edge. Slope runs down towards local +Z. */
export function slab(k: Kit, w: number, run: number, rise: number, tint = tile) {
  k.box(0, -rise / 2, run / 2, w, 0.075, Math.hypot(run, rise), tint, Math.atan2(rise, run))
}

// Light centres across an opening. In the wide lights over the court a
// broad pier divides one light from a close pair.
export type Lights = '1' | '2' | '3' | '4' | '21' | '12'
const wide = 0.5,
  bar = 0.12,
  pier = 0.4
export function lights(kind: Lights) {
  if (kind === '21' || kind === '12') {
    const w = 3 * wide + bar + pier
    const u = [wide / 2, wide * 1.5 + bar, wide * 2.5 + bar + pier].map((x) => x - w / 2)
    return { w, u: kind === '21' ? u : u.map((x) => -x).reverse() }
  }
  const n = Number(kind),
    w = n * wide + (n - 1) * bar
  return { w, u: Array.from({ length: n }, (_, i) => (i + 0.5) * wide + i * bar - w / 2) }
}

/** Stone filling between a shallow arched head and its square frame. */
export function archHead(
  k: Kit,
  x: number,
  spring: number,
  w: number,
  rise: number,
  top: number,
  z: number,
  deep = 0.09,
  soffit = true
) {
  const curve = (t: number): Vec2 => {
    // Two flat arcs with a slight point, as in the photographs.
    const a = Math.abs(t)
    return [x + (t * w) / 2, spring + rise * (1 - 0.18 * a) * Math.sqrt(Math.max(0, 1 - a ** 2.3))]
  }
  const steps = [-1, -0.87, -0.46, 0, 0.46, 0.87, 1]
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = curve(steps[i - 1]),
      [c, d] = curve(steps[i])
    k.tri([a, b, z], [c, d, z], [c, top, z], dress)
    k.tri([a, b, z], [c, top, z], [a, top, z], dress)
    if (soffit) sheet(k, [a, b, z], [a, b, z - deep], [c, d, z - deep], [c, d, z], dress, 0.72, 0.72)
  }
}

export type Sash = {
  x: number
  /** Bottom and top of the glazing. */
  sill: number
  head: number
  kind: Lights
  /** A thin dark drip over the stone head. */
  label?: boolean
  /** Skip the undersides of the arches on elevations with no path beside them. */
  plain?: boolean
}

/** Brick opening for a Blomfield window. The stone laps over its edges. */
export const opening = ({ x, sill, head, kind }: Sash): Hole => ({ x, w: lights(kind).w + 0.18, sill, head })

/** Cream stone surround with long and short blocks, arched lights and thin
 * metal casements. The glass stands 0.17 m back from the brick. */
export function stoneWindow(k: Kit, o: Sash) {
  const { w, u } = lights(o.kind)
  const h = o.head - o.sill,
    y = (o.head + o.sill) / 2,
    back = -0.17
  k.at(o.x, 0, 0, 0, () => {
    panel(k, 0, y, back, w, h, pane, 0.95, 0.72)
    for (const s of both) {
      k.box(s * (w / 2 + 0.085), y, -0.073, 0.17, h, 0.196, dress)
      // Alternate courses run on into the brickwork.
      for (let v = o.sill - 0.02, i = 0; v < o.head + 0.1; v += 0.27, i++)
        if (i % 2 === 0)
          panel(k, s * (w / 2 + 0.225), Math.min(v + 0.135, o.head + 0.09), 0.012, 0.115, 0.25, dress, 0.97)
    }
    k.box(0, o.head + 0.1, -0.073, w + 0.34, 0.2, 0.2, dress)
    k.box(0, o.sill - 0.07, -0.035, w + 0.34, 0.14, 0.275, dress)
    if (o.label) {
      k.box(0, o.head + 0.228, 0.03, w + 0.46, 0.06, 0.14, shade)
      for (const s of both) k.box(s * (w / 2 + 0.2), o.head + 0.15, 0.03, 0.06, 0.11, 0.13, shade)
    }
    const rise = Math.min(0.27, h * 0.24)
    u.forEach((x, i) => {
      archHead(k, x, o.head - rise - 0.03, wide, rise, o.head, -0.055, 0.09, !o.plain)
      if (i) {
        const gap = x - u[i - 1] - wide
        k.box(x - (wide + gap) / 2, y, -0.1, gap, h, 0.13, dress)
      }
      const spring = o.head - rise - 0.05
      panel(k, x, spring, back + 0.022, wide, 0.036, frame, 0.9)
      for (const s of both) panel(k, x + s * (wide / 2 - 0.019), y, back + 0.018, 0.032, h, frame, 0.82, 0.62)
      const r = chance(o.x + x * 3.1, o.sill)
      if (r < 0.72) {
        // Curtains drawn back to one side, or a pair nearly closed.
        const tint = curtains[Math.floor(chance(o.sill, o.x) * 3.2)]
        const c = r < 0.18 ? wide * 0.42 : wide * (0.16 + 0.5 * r * r)
        for (const s of r < 0.4 ? both : [i % 2 ? 1 : -1])
          panel(k, x + s * (wide / 2 - 0.035 - c / 2), y, back + 0.008, c, h, tint, 0.62, 0.4)
      }
    })
  })
}

/** Metal or painted window with small panes, set back into its opening. */
export function panedWindow(
  k: Kit,
  x: number,
  sill: number,
  w: number,
  h: number,
  nx: number,
  ny: number,
  z: number,
  tint: string
) {
  k.at(x, sill, z, 0, () => {
    panel(k, 0, h / 2, 0, w, h, pane, 0.95, 0.75)
    for (const s of both) {
      k.box(s * (w / 2 - 0.022), h / 2, 0.02, 0.045, h, 0.05, tint)
      k.box(0, h / 2 + s * (h / 2 - 0.022), 0.02, w, 0.045, 0.05, tint)
    }
    for (let i = 1; i < nx; i++) panel(k, w * (i / nx - 0.5), h / 2, 0.016, 0.022, h, tint, 0.95)
    for (let j = 1; j < ny; j++) panel(k, 0, (h * j) / ny, 0.017, w, 0.022, tint, 0.95)
  })
}

/** Sloping stone coping on a brick parapet, standing proud of the tiles. */
export function gableCoping(
  k: Kit,
  w: number,
  foot: number,
  apex: number,
  { peak = 0, stand = 0.27, deep = 0.36, finial = false, stones = true } = {}
) {
  for (const s of both) {
    const x = (s * w) / 2,
      run = Math.abs(peak - x),
      rise = apex - foot,
      l = Math.hypot(run, rise),
      a = Math.atan2(rise, run)
    const mx = (x + peak) / 2,
      my = (foot + apex) / 2
    // Brick upstand behind the face, then the dressed cap over it.
    k.box(
      mx - s * Math.sin(a) * stand * 0.5,
      my - Math.cos(a) * stand * 0.5,
      -deep / 2 - 0.004,
      l,
      stand,
      deep - 0.03,
      red,
      0,
      0,
      -s * a
    )
    k.box(
      mx + s * Math.sin(a) * 0.03,
      my + Math.cos(a) * 0.03,
      0.03 - deep / 2,
      l + 0.1,
      0.1,
      deep + 0.12,
      weathered,
      0,
      0,
      -s * a
    )
    // Moulded kneeler, with the plain corbel stone a metre below.
    k.box(x + s * 0.035, foot - 0.045, 0.02 - deep / 2, 0.3, 0.17, deep + 0.15, weathered)
    k.box(x - s * 0.15, foot - 0.88, -0.1, 0.38, 0.36, 0.25, dress)
    k.box(x - s * 0.075, foot - 1.13, -0.1, 0.2, 0.16, 0.25, dress)
    if (stones && w > 3)
      for (const t of [0.12, 0.55]) {
        const u = x + (peak - x) * t,
          v = foot + rise * t
        const out: Point = [u, v - 0.04, 0.009],
          far: Point = [u - s * 0.42, v - 0.04, 0.009],
          up: Point = [u - s * 0.42, v + 0.22, 0.009],
          rake: Point = [u - (s * 0.26 * run) / rise, v + 0.22, 0.009]
        if (s < 0) sheet(k, out, far, up, rake, dress)
        else sheet(k, far, out, rake, up, dress)
      }
  }
  k.box(peak, apex + 0.05, 0.03 - deep / 2, 0.24, 0.16, deep + 0.13, weathered)
  if (finial) {
    k.cyl(peak, apex + 0.24, -0.12, 0.05, 0.1, 0.24, weathered, 6)
    k.ball(peak, apex + 0.42, -0.12, 0.09, 0.12, 0.09, weathered)
  }
}

/** String course around a wall face. */
export function string(k: Kit, w: number, y: number, x = 0, broad = false) {
  if (broad) {
    k.box(x, y + 0.045, 0.06, w, 0.09, 0.24, dress)
    k.box(x, y - 0.06, 0.035, w, 0.12, 0.17, shade)
  } else {
    k.box(x, y, 0.035, w, 0.075, 0.14, shade)
    k.box(x, y + 0.05, 0.02, w, 0.03, 0.1, weathered)
  }
}

export function downpipe(k: Kit, x: number, top: number, foot: number, band?: number) {
  k.rod(x, foot, 0.1, x, top, 0.1, 0.047, rain, 6)
  k.box(x, top - 0.16, 0.11, 0.23, 0.26, 0.2, rain)
  for (let y = foot + 1.2; y < top - 0.6; y += 2.3) k.box(x, y, 0.075, 0.17, 0.07, 0.15, rain)
  if (band) k.box(x, band, 0.1, 0.28, 0.24, 0.28, dress)
}

/** Clustered brick flues, nx across and nz deep. Every flue is a square set
 * over a diagonal one, which gives the ribbed faces and faceted caps. */
export function stack(
  k: Kit,
  x: number,
  z: number,
  base: number,
  top: number,
  nx: number,
  nz: number,
  yaw = 0
) {
  const pitch = 0.6
  const w = nx * pitch,
    d = nz * pitch,
    neck = top - 0.78
  k.at(x, 0, z, yaw, () => {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const u = (i + 0.5 - nx / 2) * pitch,
          v = (j + 0.5 - nz / 2) * pitch
        for (const turn of [0, Math.PI / 4]) {
          k.box(u, (base + neck) / 2, v, 0.5, neck - base, 0.5, red, 0, turn)
          k.box(u, neck + 0.05, v, 0.6, 0.09, 0.6, vitrified, 0, turn)
          k.box(u, neck + 0.33, v, 0.58, 0.17, 0.58, vitrified, 0, turn)
          k.box(u, neck + 0.49, v, 0.71, 0.16, 0.71, vitrified, 0, turn)
        }
        k.box(u, neck + 0.17, v, 0.52, 0.17, 0.52, red)
        k.cyl(u, top + 0.03, v, 0.115, 0.15, 0.34, '#574e4b', 7)
      }
    k.box(0, top - 0.17, 0, w + 0.16, 0.1, d + 0.16, vitrified)
  })
}

/** Dressed lead where a stack comes through the tiles, along both slopes.
 * The ridge runs along X at z, and the stack stands off it by the shift. */
export function flashing(
  k: Kit,
  x: number,
  z: number,
  peak: number,
  tan: number,
  w: number,
  d: number,
  shift = 0
) {
  const a = Math.atan(tan),
    tint = 'matte:#a3a7a7'
  for (const s of both) {
    const face = d / 2 + s * shift,
      reach = face + 0.2
    k.box(
      x,
      peak - (face + 0.12) * tan + 0.05,
      z + s * (face + 0.12),
      w + 0.3,
      0.035,
      0.27 / Math.cos(a),
      tint,
      s * a
    )
    for (const side of both)
      k.box(
        x + side * (w / 2 + 0.07),
        peak - (reach / 2) * tan + 0.05,
        z + (s * reach) / 2,
        0.16,
        0.035,
        reach / Math.cos(a),
        tint,
        s * a
      )
  }
}

const vine = ['#86a066', '#a9bd72', '#75925f', '#98ad66', '#66835a', '#b9c47c']

/** Summer creeper trained around the openings. Leaf sprays lie close to the
 * wall and thin out towards an uneven top edge. */
export function creeper(
  k: Kit,
  w: number,
  top: (x: number) => number,
  openings: Hole[],
  seed: number,
  foot = 0.25
) {
  const step = 0.312
  let n = 0
  for (let j = 0; foot + j * step < 7; j++)
    for (let i = 0; i < w / step; i++) {
      n++
      const r = chance(n, seed),
        q = chance(seed, n * 1.7)
      const x = -w / 2 + (i + 0.5 + (r - 0.5) * 0.8) * step,
        y = foot + (j + q * 0.8) * step
      const high = top(x)
      if (y > high || (y > high - 0.7 && r < 0.45) || chance(Math.round(x * 0.9), Math.round(y * 0.8)) < 0.08)
        continue
      const size = 0.21 + 0.13 * r
      if (
        openings.some(
          (o) =>
            Math.abs(x - o.x) < o.w / 2 + size * 0.72 && y > o.sill - size * 0.75 && y < o.head + size * 0.62
        )
      )
        continue
      // Each card has its stem against the brick and leans out at the tip.
      const turn = (q - 0.5) * 2.5 + (i % 2 ? Math.PI * 0.94 : 0),
        c = Math.cos(turn),
        t = Math.sin(turn),
        lean = 0.07 + 0.15 * chance(n * 3.3, seed)
      const at = (u: number, v: number, z: number): Point => [x + u * c - v * t, y + u * t + v * c, z]
      const a = at(-size, -size, 0.05 + lean * 0.4),
        b = at(size, -size, 0.05 + lean),
        d = at(size, size, 0.05 + lean * 0.7),
        e = at(-size, size, 0.05)
      const tint = 'xuLeaves:' + vine[Math.floor(chance(seed * 1.9, n) * vine.length)]
      k.tri(a, b, d, tint, [
        [0, 0],
        [1, 0],
        [1, 1],
      ])
      k.tri(a, d, e, tint, [
        [0, 0],
        [1, 1],
        [0, 1],
      ])
    }
}

/** Straight-grained panel door under an arched stone head. */
export function doorcase(
  k: Kit,
  x: number,
  floor: number,
  { w = 1.06, head = 2.62, tint = oak, lights = false, lantern = false } = {}
) {
  const top = head,
    h = top - floor,
    rise = 0.4
  k.at(x, 0, 0, 0, () => {
    for (const s of both) {
      k.box(s * (w / 2 + 0.13), floor + h / 2, -0.13, 0.26, h, 0.36, dress)
      k.box(s * (w / 2 + 0.045), floor + h / 2, 0.062, 0.045, h, 0.05, weathered)
      k.box(s * (w / 2 + 0.2), floor + 0.2, 0.07, 0.24, 0.4, 0.16, dress)
    }
    k.box(0, top + 0.13, -0.13, w + 0.52, 0.26, 0.38, dress)
    k.box(0, top + 0.29, 0.03, w + 0.66, 0.07, 0.2, shade)
    for (const s of both) k.box(s * (w / 2 + 0.3), top + 0.16, 0.04, 0.07, 0.24, 0.16, shade)
    archHead(k, 0, top - rise - 0.04, w, rise, top, -0.06, 0.14)
    k.box(0, floor + h / 2, -0.29, w, h, 0.06, tint)
    k.box(0, floor - 0.06, 0.02, w + 0.2, 0.12, 0.62, dress)
    for (const s of both) {
      const u = (s * w) / 4
      if (lights) {
        panel(k, u, floor + 1.55, -0.255, w * 0.34, 0.96, pane, 0.9, 0.62)
        for (let j = 1; j < 5; j++) panel(k, u, floor + 1.07 + j * 0.192, -0.252, w * 0.34, 0.03, tint)
        panel(k, u, floor + 1.55, -0.251, 0.03, 0.96, tint)
        panel(k, u, floor + 0.55, -0.257, w * 0.34, 0.66, tint, 0.8)
      } else
        for (const j of [-1, 0, 1])
          panel(k, u + j * w * 0.12, floor + h * 0.44, -0.257, 0.014, h * 0.86, '#3a291e')
      k.box(s * 0.035, floor + h / 2, -0.25, 0.022, h, 0.02, tint)
    }
    k.box(0.11, floor + 1.02, -0.23, 0.05, 0.05, 0.05, '#b49a5e')
    if (lantern) {
      const y = top + 0.78
      k.rod(0, y + 0.3, 0.02, 0, y + 0.3, 0.32, 0.018, rain, 6)
      k.cyl(0, y + 0.22, 0.32, 0.03, 0.17, 0.13, rain, 6)
      k.cyl(0, y - 0.02, 0.32, 0.13, 0.09, 0.32, 'glass:#8b9391', 6)
      k.cyl(0, y - 0.2, 0.32, 0.1, 0.05, 0.06, rain, 6)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        k.rod(
          0.09 * Math.sin(a),
          y - 0.18,
          0.32 + 0.09 * Math.cos(a),
          0.13 * Math.sin(a),
          y + 0.14,
          0.32 + 0.13 * Math.cos(a),
          0.009,
          rain,
          4
        )
      }
    }
  })
}
