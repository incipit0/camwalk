import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'

// Construction shared by the riverside buildings of Magdalene College.
// Work in a frame fixed to one long front: X runs along it from left to
// right as seen from outside, +Z faces outdoors, Y is above the foundation.
export type Point = [number, number, number]

export const dress = 'portland:#e4d6bb',
  weathered = 'portland:#aa9f8a',
  white = '#ece9df',
  lead = 'metal:#73787a',
  iron = 'enamel:#20231f'
const came = '#5d625f'
const sides = [-1, 1]

export function frame(a: Vec2, b: Vec2) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    yaw = yawOf(a, b)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return {
    x,
    z,
    yaw,
    local: ([u, v]: Vec2): Vec2 => [(u - x) * c - (v - z) * s, (u - x) * s + (v - z) * c],
    world: ([u, v]: Vec2): Vec2 => [x + u * c + v * s, z - u * s + v * c],
  }
}
export type Frame = ReturnType<typeof frame>

/** Foot of a wall between two local points. It runs down into the slope. */
export function footing(k: Kit, site: Feature, f: Frame, a: Vec2, b: Vec2) {
  return k.scope === 'building' ? -0.12 : wallProfile(f.world(a), f.world(b), foundationLevel(site), -0.12).base
}

/** Paint one elevation. Its ends are given left to right from outside. */
export function wall(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

// Every triangle is counter-clockwise in the plane of the drawing.
function triangles(outline: Vec2[], holes: Vec2[][] = []) {
  const flat = [outline, ...holes].flat()
  const [contour, ...voids] = [outline, ...holes].map((ring) => ring.map((p) => new Vector2(...p)))
  return ShapeUtils.triangulateShape(contour, voids).map(([i, j, l]) => {
    const [[x, y], [u, v], [s, t]] = [flat[i], flat[j], flat[l]]
    return (u - x) * (t - y) > (s - x) * (v - y) ? [i, j, l] : [i, l, j]
  })
}

/** A flat wall of any outline with its openings cut out, facing +Z. */
export function plate(k: Kit, outline: Vec2[], holes: Vec2[][], tint: string, z = 0) {
  const flat = [outline, ...holes].flat()
  for (const [i, j, l] of triangles(outline, holes))
    k.tri([...flat[i], z], [...flat[j], z], [...flat[l], z], tint)
}

export const rect = (l: number, bottom: number, r: number, top: number): Vec2[] => [
  [l, bottom],
  [r, bottom],
  [r, top],
  [l, top],
]

/** One plane of a roof. Courses run level and are measured up the slope. */
export function pitch(k: Kit, ring: Point[], tint: string) {
  let nx = 0,
    ny = 0,
    nz = 0
  ring.forEach(([x, y, z], i) => {
    const [u, v, w] = ring[(i + 1) % ring.length]
    nx += (y - v) * (z + w)
    ny += (z - w) * (x + u)
    nz += (x - u) * (y + v)
  })
  const points = ny < 0 ? ring.slice().reverse() : ring
  const size = Math.hypot(nx, ny, nz) * (ny < 0 ? -1 : 1)
  const [a, b, c] = [nx / size, ny / size, nz / size]
  const flat = Math.hypot(a, c)
  // Along the eaves, then up the slope.
  const u: Point = flat > 0.02 ? [c / flat, 0, -a / flat] : [1, 0, 0]
  const v: Point = [b * u[2] - c * u[1], c * u[0] - a * u[2], a * u[1] - b * u[0]]
  const dot = (p: Point, q: Point) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
  const uv = points.map((p): Vec2 => [dot(p, u), dot(p, v)])
  for (const [i, j, l] of triangles(uv)) k.tri(points[i], points[j], points[l], tint, [uv[i], uv[j], uv[l]])
}

export type Lights = {
  /** Centre and sill of the clear opening between its stone jambs. */
  x: number
  sill: number
  w: number
  h: number
  /** Lights across, with the height of a transom as a fraction. */
  n: number
  transom?: number
  /** White timber casements, or plain leaded quarries set in the stone. */
  glazing: 'casement' | 'lead'
  /** Rise of the four-centred heads. */
  arch?: number
  head?: 'plain' | 'cornice' | 'label'
  /** Set the glass back by this much. */
  depth?: number
  jamb?: number
  /** Glass finish, for windows with a blind behind them. */
  pane?: string
}

export const cut = ({ x, sill, w, h }: Lights) => rect(x - w / 2, sill, x + w / 2, sill + h)

// One light between its mullions. The bars are proud of the glass and
// stay crisp at the longest zoom.
function light(
  k: Kit,
  x: number,
  bottom: number,
  w: number,
  h: number,
  z: number,
  glazing: Lights['glazing'],
  pane = glazing === 'lead' ? 'glass:#303b49' : 'glass:#3b4757'
) {
  const y = bottom + h / 2
  if (glazing === 'lead') {
    const columns = Math.max(2, Math.round(w / 0.15)),
      rows = Math.max(2, Math.round(h / 0.2))
    k.box(x, y, z, w, h, 0.02, pane)
    for (let i = 1; i < columns; i++) k.box(x + w * (i / columns - 0.5), y, z + 0.013, 0.012, h, 0.012, came)
    for (let i = 1; i < rows; i++) k.box(x, bottom + (h * i) / rows, z + 0.014, w, 0.012, 0.012, came)
    return
  }
  const stile = 0.046
  k.box(x, y, z, w, h, 0.02, pane)
  for (const s of sides) {
    k.box(x + s * (w / 2 - stile / 2), y, z + 0.028, stile, h, 0.05, white)
    k.box(x, y + s * (h / 2 - stile / 2), z + 0.027, w, stile, 0.048, white)
  }
  const rows = Math.max(2, Math.round(h / 0.34))
  k.box(x, y, z + 0.019, 0.022, h, 0.022, white)
  for (let i = 1; i < rows; i++) k.box(x, bottom + (h * i) / rows, z + 0.02, w, 0.022, 0.022, white)
}

export function lights(k: Kit, o: Lights, stone = dress) {
  const { x, sill, w, h, n, transom, glazing, arch = 0, head = 'plain', depth = 0.13, jamb = 0.13 } = o
  const top = sill + h,
    y = sill + h / 2,
    z = -depth
  const back = z - 0.03,
    thick = (front: number) => front - back,
    mid = (front: number) => (front + back) / 2
  for (const s of sides) k.box(x + s * (w / 2 + jamb / 2), y, mid(0.036), jamb, h, thick(0.036), stone)
  k.box(x, top + jamb / 2, mid(0.038), w + jamb * 2, jamb, thick(0.038), stone)
  k.box(x, sill - 0.055, mid(0.075), w + jamb * 2 + 0.09, 0.11, thick(0.075), stone)
  const bar = 0.1,
    each = (w - (n - 1) * bar) / n
  for (let i = 0; i < n; i++) {
    const u = x - w / 2 + each / 2 + i * (each + bar)
    if (i) k.box(u - (each + bar) / 2, y, mid(-0.012), bar, h, thick(-0.012), stone)
    if (transom) {
      const cut = h * transom
      light(k, u, sill, each, cut - bar / 2, z, glazing, o.pane)
      light(k, u, sill + cut + bar / 2, each, h - cut - bar / 2, z, glazing, o.pane)
    } else light(k, u, sill, each, h, z, glazing, o.pane)
    if (arch)
      for (const s of sides) {
        // Fill the corner over a four-centred head, a little behind the mullion.
        const edge = Array.from({ length: 4 }, (_, j): Vec2 => {
          const t = j / 3
          return [
            u + (s * each * (1 - t)) / 2,
            top - arch * (1 - Math.sqrt(1 - (1 - t) ** 2) * 0.86 - 0.14 * t),
          ]
        })
        for (let j = 1; j < 4; j++)
          k.tri([u + (s * each) / 2, top, -0.045], [...edge[j - 1], -0.045], [...edge[j], -0.045], stone)
      }
  }
  if (transom) k.box(x, sill + h * transom, mid(-0.008), w, bar, thick(-0.008), stone)
  if (head === 'cornice') {
    k.box(x, top + jamb + 0.075, 0.03, w + jamb * 2, 0.15, 0.09, stone)
    k.box(x, top + jamb + 0.185, 0.085, w + jamb * 2 + 0.16, 0.08, 0.2, stone)
    k.box(x, top + jamb + 0.262, 0.12, w + jamb * 2 + 0.28, 0.075, 0.27, weathered)
  } else if (head === 'label') {
    const half = w / 2 + jamb + 0.05
    k.box(x, top + jamb + 0.045, 0.06, half * 2 + 0.14, 0.09, 0.15, weathered)
    for (const s of sides) k.box(x + s * (half + 0.025), top + jamb - 0.1, 0.045, 0.09, 0.2, 0.11, stone)
  }
}

/** Long and short quoins at one end of a wall. */
export function quoins(
  k: Kit,
  x: number,
  inward: 1 | -1,
  bottom: number,
  top: number,
  stone = dress,
  out = 0.03
) {
  const course = 0.33
  for (let i = 0, y = bottom; y < top - 0.1; i++, y += course) {
    const h = Math.min(course, top - y) - 0.018,
      w = i % 2 ? 0.34 : 0.56
    k.box(x + inward * (w / 2 - out), y + h / 2, out / 2 - 0.04, w, h, out + 0.08, stone)
  }
}

/** Stone along the rake of a gable, from its foot to its head. */
export function coping(
  k: Kit,
  [x, y]: Vec2,
  [u, v]: Vec2,
  stone: string,
  depth = 0.46,
  height = 0.15,
  front = 0.07
) {
  const run = Math.hypot(u - x, v - y)
  k.box((x + u) / 2, (y + v) / 2, front - depth / 2, run, height, depth, stone, 0, 0, Math.atan2(v - y, u - x))
}

export type Slope = {
  /** Height of the main roof at the wall face and its rise per metre. */
  eaves: number
  rise: number
}
export type Dormer = {
  x: number
  w: number
  /** Distance of its face behind the wall below. */
  back: number
  shoulder: number
  apex: number
}

/** Back and cheeks of a gabled dormer on a slope which falls towards +Z. */
export function dormerRoof(
  k: Kit,
  { x, w, back, shoulder, apex }: Dormer,
  { eaves, rise }: Slope,
  cheek: string,
  tile: string,
  over = 0.1
) {
  const at = (y: number) => -(y - eaves) / rise
  const steep = (apex - shoulder) / (w / 2)
  const low = shoulder - over * steep
  for (const s of sides) {
    const side = x + (s * w) / 2
    const foot = eaves + rise * back
    if (shoulder > foot)
      k.at(side, 0, 0, (s * Math.PI) / 2, () =>
        // Local X now runs into or out of the slope.
        k.tri([s * back, foot - 0.05, 0], [s * back, shoulder, 0], [-s * at(shoulder), shoulder, 0], cheek)
      )
    const edge = side + s * over
    pitch(
      k,
      [
        [x, apex, 0.03 - back],
        [edge, low, 0.03 - back],
        [edge, low, at(low) - 0.03],
        [x, apex, at(apex) - 0.03],
      ],
      tile
    )
  }
  k.rod(x, apex, -back, x, apex, at(apex), 0.075, tile, 6)
}

/** A plain stack with an oversailing head. Brick stacks add sunk panels. */
export function stack(
  k: Kit,
  x: number,
  z: number,
  base: number,
  top: number,
  w: number,
  d: number,
  tint: string,
  {
    cap = tint,
    crown = weathered,
    panels = 0,
    pots = 0,
  }: { cap?: string; crown?: string; panels?: number; pots?: number } = {}
) {
  const head = top - 0.52
  k.box(x, (base + head) / 2, z, w, head - base, d, tint)
  for (const [y, h, out] of [
    [0.05, 0.1, 0.05],
    [0.155, 0.11, 0.1],
    [0.28, 0.14, 0.16],
  ])
    k.box(x, head + y, z, w + out * 2, h, d + out * 2, cap)
  k.box(x, head + 0.435, z, w + 0.24, 0.17, d + 0.24, crown)
  for (let i = 0; i < pots; i++) {
    const u = x + ((i + 0.5) / pots - 0.5) * w
    k.cyl(u, top + 0.09, z, 0.12, 0.14, 0.24, '#96543c', 8)
  }
  if (!panels) return
  // Raised margins leave the panels sunk between them on all four faces.
  const low = head - Math.min(2.7, (head - base) * 0.72)
  for (const [length, depth, turn] of [
    [w, d, 0],
    [d, w, Math.PI / 2],
  ])
    for (const s of sides)
      k.at(x, 0, z, turn + (s < 0 ? Math.PI : 0), () => {
        const n = Math.max(1, Math.round((panels * length) / w)),
          face = depth / 2 + 0.04
        for (let i = 0; i <= n; i++) {
          const end = i === 0 || i === n
          const u = (i / n - 0.5) * (length - 0.24)
          k.box(u, (low + head) / 2, face, end ? 0.24 : 0.17, head - low, 0.084, tint)
        }
        k.box(0, head - 0.14, face, length, 0.28, 0.084, tint)
        k.box(0, low - 0.09, face, length, 0.18, 0.084, tint)
        k.box(0, low - 0.21, face - 0.012, length, 0.07, 0.05, crown)
      })
}

/** Cast pipe with a hopper under the eaves. */
export function downpipe(k: Kit, x: number, bottom: number, top: number, tint = iron, z = 0.09) {
  k.cyl(x, (bottom + top) / 2, z, 0.048, 0.048, top - bottom, tint, 8)
  k.box(x, top - 0.1, z + 0.02, 0.24, 0.26, 0.2, tint)
  for (let y = bottom + 0.9; y < top - 0.5; y += 1.9) k.box(x, y, z - 0.012, 0.15, 0.08, 0.13, tint)
}

/** Move every side of a plan outwards by its own distance. */
export function offset(ring: Vec2[], out: (edge: number) => number): Vec2[] {
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return s + x * v - z * u
  }, 0)
  const lines = ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    const w = Math.hypot(u - x, v - z),
      d = (out(i) * Math.sign(area)) / w
    return { x: x + (v - z) * d, z: z - (u - x) * d, u: (u - x) / w, v: (v - z) / w }
  })
  return lines.map((b, i) => {
    const a = lines[(i + ring.length - 1) % ring.length]
    const det = a.u * b.v - a.v * b.u
    if (Math.abs(det) < 0.02) return [b.x, b.z]
    const t = ((b.x - a.x) * b.v - (b.z - a.z) * b.u) / det
    return [a.x + a.u * t, a.z + a.v * t]
  })
}

/** A thin flat or falling roof with a soffit and a deep metal edge. */
export function slab(
  k: Kit,
  ring: Vec2[],
  height: (p: Vec2) => number,
  thick: number,
  tint: string,
  soffit = tint,
  open: (edge: number) => boolean = () => false
) {
  pitch(
    k,
    ring.map((p): Point => [p[0], height(p), p[1]]),
    tint
  )
  pitch(
    k,
    ring.map((p): Point => [p[0], height(p) - thick, p[1]]),
    soffit
  )
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return s + x * v - z * u
  }, 0)
  ring.forEach((p, i) => {
    if (open(i)) return
    const q = ring[(i + 1) % ring.length]
    const [a, b] = area < 0 ? [p, q] : [q, p]
    wall(k, a, b, (w) =>
      plate(
        k,
        [
          [-w / 2, height(a) - thick],
          [w / 2, height(b) - thick],
          [w / 2, height(b)],
          [-w / 2, height(a)],
        ],
        [],
        tint
      )
    )
  })
}
