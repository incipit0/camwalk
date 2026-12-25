import type { Feature, Vec2 } from '../../geo'
import type { StreetElevation } from './groundFloor'
import { type Kit, terrain } from '../kit'
import { cantedBay, fanlight, frontGarden } from './terraceDetails'
import { doorAxis, terracePlots } from './terracePlan'
import { occupies } from '../streetPlan'
import { plainSash, sashWindow, type SashLights } from '../blocks/sashWindow'

// The conservation appraisals describe the district, not individual houses.
// Bay counts, handing, materials and the number of homes on a single long
// outline are estimates. Never split a footprint or add inferred addresses.
// https://greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf
// https://greatercambridgeplanning.org/media/5hpl4d2j/newnham-croft-conservation-area-appraisal.pdf
// https://greatercambridgeplanning.org/media/etxlayzq/de-freville-2020.pdf
const houses = new Set(['house', 'terrace', 'semidetached_house', 'detached'])
const cream = 'stone:#e9dfca',
  trim = '#e5e0cf',
  iron = 'metal:#494440'
const finishes = ['stock:#e9dac0', 'stock:#e3d4bb', 'stock:#d9c8b2', 'stock:#e7d6b8', 'brick:#d7b49d']
const doors = ['#264b4b', '#7b3730', '#2a3748', '#486052', '#ddd5bf', '#4b3935', '#354860']

// Keys are survey vertices by identity, as in the frontage search. Only a
// complete coincident edge counts. Leave alleys and offset returns open.
// A model can be lower or stand clear of its outline, so a wall against one is
// not shared. `beside` collects every wall with a neighbour, modelled or not.
export function sharedBuildingWalls(
  buildings: Feature[],
  modelled?: (id: string) => boolean,
  beside?: WeakSet<Vec2>
) {
  const shared = new WeakSet<Vec2>()
  const theirs = new Set<Vec2>()
  // The regional decoder works in decimetres. Pack each vertex into one
  // integer to avoid formatting several hundred thousand decimal strings.
  const key = ([x, z]: Vec2) => Math.round(x * 10) * 1_000_000 + Math.round(z * 10)
  const edges = new Map<number, Map<number, Vec2>>()
  for (const { id, points } of buildings) {
    const model = modelled?.(id)
    for (const [i, a] of points.entries()) {
      if (model) theirs.add(a)
      const b = points[(i + 1) % points.length]
      const u = key(a),
        v = key(b)
      const first = Math.min(u, v),
        last = Math.max(u, v)
      let ends = edges.get(first)
      if (!ends) {
        ends = new Map()
        edges.set(first, ends)
      }
      const other = ends.get(last)
      if (other && !model && !theirs.has(other)) {
        shared.add(a)
        shared.add(other)
      }
      if (other) for (const wall of [a, other]) if (!theirs.has(wall)) beside?.add(wall)
      // Keep a plain wall where a third outline runs along the same edge.
      if (!other || theirs.has(other)) ends.set(last, a)
    }
  }
  return shared
}

export type Pavement = { p: Vec2; q: Vec2; edge: number; sidewalk?: string }
type Point = [number, number, number]

export function housePlan(b: Feature, front: Vec2, shared: WeakSet<Vec2>, h: number, floors: number) {
  const { points: p, tags: t } = b
  if (
    !houses.has(t.building) ||
    b.holes?.length ||
    p.length < 4 ||
    floors > 3 ||
    h / floors < 2.8 ||
    h / floors > 4.2
  )
    return
  const i = p.indexOf(front)
  if (i < 0 || shared.has(front)) return
  const end = p[(i + 1) % p.length]
  const width = Math.hypot(end[0] - front[0], end[1] - front[1])
  const terrace = t.building === 'terrace'
  if (width < 3.2 || width > (terrace ? 100 : 16)) return
  const attached = shared.has(p[(i + p.length - 1) % p.length]) || shared.has(end)
  const seed = Number.parseInt(b.id.slice(1)) || 0
  // A way tagged "house" stays a single dwelling, even on a wide plot.
  const next = p[(i + 2) % p.length]
  const endWall = p.length === 4 && Math.hypot(next[0] - end[0], next[1] - end[1]) > width * 1.3
  const count = terrace && !endWall && width >= 8.4 ? Math.round(width / 5.2) : 1
  const wall =
    t['building:material'] === 'plaster'
      ? 'plaster:#e9e1d3'
      : t['building:material'] === 'brick'
        ? 'brick:#d8b99f'
        : attached || terrace
          ? finishes[seed % finishes.length]
          : undefined
  const plot = terracePlots.get(b.id)
  return {
    count,
    seed,
    wall,
    attached,
    frontIndex: i,
    floors,
    footprint: b,
    plot: plot?.front === front ? plot : undefined,
  }
}
type Plan = NonNullable<ReturnType<typeof housePlan>>

// A separate hipped cap on every house creates a deep valley over every
// party wall. Carry a single pitch right up to those boundaries instead.
// Require two nearly square returns. Keep the normal footprint roof on
// stepped, skew, courtyard and explicitly non-gabled buildings.
export function gabledRoof(k: Kit, plan: Plan, h: number, rise: number, wall: string, finish: string) {
  const b = plan.footprint,
    p = b.points,
    shape = b.tags['roof:shape']
  if (!rise || p.length !== 4 || (shape ? shape !== 'gabled' : !plan.attached && b.tags.building !== 'terrace'))
    return
  return pitchedCap(k, b, plan.frontIndex, h, rise, wall, finish)
}

// A measured pitch can run across a frontage or back from a gable end.
// The edge index belongs to the source winding, before wall normalisation.
export function pitchedCap(
  k: Kit,
  b: Feature,
  edge: number,
  h: number,
  rise: number,
  wall: string,
  finish: string,
  measured = false
) {
  const p = b.points
  if (!rise || p.length !== 4 || b.holes?.length) return
  const [a, b1, c, d] = [0, 1, 2, 3].map((j) => p[(edge + j) % 4])
  const dx = b1[0] - a[0],
    dz = b1[1] - a[1],
    w = Math.hypot(dx, dz)
  const side = (u: Vec2, v: Vec2) => [
    ((v[0] - u[0]) * dx + (v[1] - u[1]) * dz) / w,
    ((v[0] - u[0]) * dz - (v[1] - u[1]) * dx) / w,
  ]
  if (!w) return
  const [left, u] = side(a, d),
    [right, v] = side(b1, c)
  if (
    Math.max(Math.abs(left), Math.abs(right)) > (measured ? 0.45 : 0.42) ||
    Math.abs(u - v) > (measured ? 0.62 : 0.6) ||
    Math.min(Math.abs(u), Math.abs(v)) < (measured ? 4.15 : 4.5) ||
    Math.max(Math.abs(u), Math.abs(v)) > (measured ? 20.4 : 16)
  )
    return
  const depth = (Math.abs(u) + Math.abs(v)) / 2
  const peak = (x: Vec2, y: Vec2): Point => [(x[0] + y[0]) / 2, h + rise, (x[1] + y[1]) / 2]
  const [fl, fr, br, bl] = u > 0 ? [a, b1, c, d] : [b1, a, d, c]
  const [A, B, C, D] = [fl, fr, br, bl].map(([x, z]): Point => [x, h, z])
  const L = peak(fl, bl),
    R = peak(fr, br)
  // Use distance up the slope for slate courses, including east-west walls.
  const slope = Math.hypot(depth / 2, rise)
  function pitch(a: Point, b: Point, c: Point, d: Point) {
    k.tri(a, b, c, finish, [
      [0, 0],
      [w, 0],
      [w, slope],
    ])
    k.tri(a, c, d, finish, [
      [0, 0],
      [w, slope],
      [0, slope],
    ])
  }
  pitch(A, B, R, L)
  pitch(C, D, L, R)
  const uv: Vec2[] = [
    [0, 0],
    [depth / 2, rise],
    [depth, 0],
  ]
  k.tri(A, L, D, wall, uv)
  k.tri(C, R, B, wall, uv)
  k.rod(...L, ...R, 0.092, 'slate:#a36750', 6)
  return depth / 2
}

// Intersect the outward door axis with the back edge of this exact pavement.
// Reject oblique walls, side roads beyond the end of a span and long gardens.
// The flags tuck under the pavement and any independently mapped ways.
export function pathDepth(pavement: Pavement, x: number, z: number, yaw: number, limit = 4.6) {
  const { p, q, edge, sidewalk } = pavement
  const dx = q[0] - p[0],
    dz = q[1] - p[1],
    length = Math.hypot(dx, dz)
  const nx = Math.sin(yaw),
    nz = Math.cos(yaw)
  const dot = (dx * nz - dz * nx) / length
  if (Math.abs(dot) < 0.98) return
  // Road direction is significant on ways with only one mapped pavement.
  if ((sidewalk === 'left' && dot < 0) || (sidewalk === 'right' && dot > 0)) return
  const d = (((p[1] - z) * dx - (p[0] - x) * dz) / length - Math.sign(dot) * edge) / dot
  const along = ((x + d * nx - p[0]) * dx + (z + d * nz - p[1]) * dz) / length
  if (d > 0.22 && d < limit && along > 0.6 && along < length - 0.6) return d + 0.16
}

export function entrancePath(
  k: Kit,
  pavement: Pavement,
  x: number,
  z: number,
  yaw: number,
  door: number,
  limit?: number
) {
  const d = pathDepth(pavement, x + door * Math.cos(yaw), z - door * Math.sin(yaw), yaw, limit)
  if (!d) return
  const a: Point = [door - 0.554, -0.041, 0],
    b: Point = [door + 0.554, -0.041, 0]
  const c: Point = [b[0], b[1], d],
    e: Point = [a[0], a[1], d]
  // The wall owns the path's horizontal frame. Its floor can be well
  // above or below the street, so follow the ground right to the sill.
  terrain(k, () => {
    k.tri(a, e, c, 'flags:#d1c6b3')
    k.tri(a, c, b, 'flags:#d1c6b3')
  })
}

export function entrance(k: Kit, x: number, paint: string, head: string, arch = false) {
  k.box(x, 1.24, 0.046, 1.16, 2.48, 0.115, '#483e36')
  k.box(x, 1.25, 0.098, 1.05, 2.4, 0.063, trim)
  k.box(x, 1.09, 0.132, 0.91, 2.06, 0.044, paint)
  k.box(x, 2.283, 0.136, 0.91, 0.251, 0.042, 'glass:#87989e')
  for (const s of [-1, 1])
    for (const y of [0.59, 1.62]) {
      k.box(x + s * 0.212, y, 0.152, 0.348, 0.739, 0.024, '#302c29')
      k.box(x + s * 0.212, y, 0.166, 0.29, 0.678, 0.022, paint)
    }
  k.box(x, 1.062, 0.166, 0.295, 0.078, 0.042, 'metal:#b59a62')
  k.box(x + 0.378, 1.203, 0.183, 0.062, 0.103, 0.063, 'metal:#cca764')
  if (arch) fanlight(k, x, head)
  else k.box(x, 2.55, 0.062, 1.37, 0.173, 0.146, head)
  k.box(x, 0.034, 0.108, 1.21, 0.146, 0.254, 'stone:#c1b8a6')
}

export function sash(k: Kit, x: number, y: number, w: number, h: number, head: string, lights?: SashLights) {
  if (lights) {
    k.box(x, y, 0.021, w + 0.16, h + 0.12, 0.065, '#55493e')
    sashWindow(k, x, y, 0.054, w + 0.085, h + 0.071, lights)
  } else plainSash(k, x, y, 0.007, w + 0.085, h + 0.071)
  k.box(x, y - h / 2 - 0.059, 0.072, w + 0.322, 0.116, 0.194, cream)
  k.box(x, y + h / 2 + 0.111, 0.057, w + 0.27, 0.15, 0.126, head)
}

export function paintHouseFront(
  k: Kit,
  plan: Plan,
  { w, h, x, z, yaw, ground }: StreetElevation,
  wall: string,
  rise: number,
  ridge: number | undefined,
  pavement?: Pavement,
  endGable = false
) {
  const { count, seed, floors, plot } = plan
  const unit = w / count,
    storey = h / floors
  const head = seed % 4 === 0 ? 'brick:#c8896c' : cream
  k.box(0, h - 0.392, 0.046, w, 0.099, 0.143, head)
  for (let j = 0; j < count; j++) {
    const centre = (j + 0.5) * unit - w / 2
    const side = (seed + j) % 2 ? 1 : -1
    const cols = Math.max(2, Math.round(unit / 2.65))
    const bay = unit / cols
    const door = centre + doorAxis(unit, side)
    // A single terrace outline can span several metres of relief. Each
    // house meets its own path, with the same eaves and upper windows.
    const step = ground?.threshold(door) ?? 0
    const paint = doors[(seed + 3 * j) % doors.length]
    const lights = plot ? (seed % 5 === 0 ? 1 : seed % 3 === 0 ? 3 : 2) : undefined
    // Bed the stone another 2 cm into the lower edge on a crossfall.
    const drawDoor = () => entrance(k, door, paint, head, !!plot && seed % 3 !== 0)
    if (step) k.at(0, step - 0.02, 0, 0, drawDoor)
    else drawDoor()
    if (plot) frontGarden(k, plot, seed, wall)
    else if (pavement) entrancePath(k, pavement, x, z, yaw, door)
    for (let col = 0; col < cols; col++) {
      const atDoor = col === (side > 0 ? cols - 1 : 0)
      const axis = atDoor ? door : centre + (col + 0.5) * bay - unit / 2
      for (let l = atDoor ? 1 : 0; l < floors; l++) {
        if (!l && plot?.bay !== undefined) {
          cantedBay(k, plot.bay, ground?.threshold(plot.bay) ?? 0, wall, lights)
          continue
        }
        const width = Math.min(bay * 0.61, l ? 1.13 : 1.54)
        const full = Math.min(storey * 0.5, l ? 1.53 : 1.72)
        // Leave room for the lintel, the upper sill and a brick course.
        const centre = (l + 0.51) * storey + (l ? 0 : Math.min(step, storey - full - 0.4))
        const bottom = !l && ground ? ground.sill(axis, width) : l === 1 && atDoor ? step + 2.86 : -Infinity
        const height = Math.min(full, centre + full / 2 - bottom)
        if (height >= 0.4) sash(k, axis, centre + (full - height) / 2, width, height, head, lights)
      }
    }
    if (j && j % 2 === 0) {
      const pipe = centre - unit / 2
      const base = ground?.plinth ?? 0
      k.cyl(pipe, (h + base) / 2 - 0.135, 0.103, 0.054, 0.054, h - 0.27 - base, iron, 7)
    }
    if (rise && (count > 1 || unit > 3.6) && j % 2 === 0) {
      if (endGable && j) continue
      const cx = endGable ? 0 : centre + (j + 1 < count ? unit / 2 : side * (unit / 2 - 0.68))
      const top = h + (ridge ? rise + 0.78 : 2.03),
        depth = endGable ? 1.245 : (ridge ?? 1.245)
      // An angled boundary or a deep notch can leave a stack suspended
      // over the yard. Check the whole cap against the original footprint.
      const cos = Math.cos(yaw),
        sin = Math.sin(yaw)
      const inside = (u: number, v: number) =>
        occupies(x + u * cos - v * sin, z - u * sin - v * cos, plan.footprint)
      if (
        !inside(cx - 0.41, depth - 0.49) ||
        !inside(cx + 0.41, depth - 0.49) ||
        !inside(cx - 0.41, depth + 0.49) ||
        !inside(cx + 0.41, depth + 0.49)
      )
        continue
      k.box(cx, top - 1.025, -depth, 0.69, 2.05, 0.824, wall)
      k.box(cx, top, -depth, 0.815, 0.174, 0.978, 'stone:#c8b8a1')
      for (const s of [-1, 1]) k.cyl(cx + s * 0.148, top + 0.313, -depth, 0.105, 0.132, 0.52, '#915844', 8)
    }
  }
}
