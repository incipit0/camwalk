import { terrainGrids, terrainHeight } from '@camwalk/shared'

export type GroundPoint = [number, number, number] & { uv?: [number, number]; index?: number; tile?: number }
type Vec = GroundPoint
type Emit = (a: Vec, b: Vec, c: Vec) => void
const eps = 1e-7

function lifted(p: Vec): Vec {
  const v: Vec = [p[0], p[1] + terrainHeight(p[0], p[2]), p[2]]
  if (p.uv) v.uv = p.uv
  return v
}

function cut(low: number, high: number, step: number) {
  const line = Math.round((low + high) / (2 * step)) * step
  return low + eps < line && line + eps < high ? line : NaN
}

/** Finest grid spacing touched by this rectangle of the nested survey. */
export function gridStep(x0: number, x1: number, z0: number, z1: number) {
  let step = terrainGrids[0].step
  for (let i = 1; i < terrainGrids.length; i++) {
    const g = terrainGrids[i]
    if (x1 <= g.x || x0 >= g.east || z1 <= g.z || z0 >= g.south) break
    step = g.step
  }
  return step
}

type Point = { x: number; z: number }

function firstCrossing(a: number, delta: number, step: number) {
  if (!delta) return Infinity
  const line = delta > 0 ? Math.floor(a / step) + 1 : Math.ceil(a / step) - 1
  return (line * step - a) / delta
}

/** Visit interior fractions along a segment where the terrain plane can
 * change. Merge crossings of grid columns, rows and NW–SE diagonals in
 * travel order, visiting shared corners just once without a sort buffer. */
export function terrainBreaks(a: Point, b: Point, visit: (t: number) => void) {
  const step = gridStep(Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z))
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dd = dx - dz
  const tolerance = eps / Math.max(1, Math.abs(dx), Math.abs(dz))
  let x = firstCrossing(a.x, dx, step)
  let z = firstCrossing(a.z, dz, step)
  let d = firstCrossing(a.x - a.z, dd, step)
  for (;;) {
    const t = Math.min(x, z, d)
    if (!(t < 1 - tolerance)) return
    if (t > tolerance) visit(t)
    if (x <= t + tolerance) x += step / Math.abs(dx)
    if (z <= t + tolerance) z += step / Math.abs(dz)
    if (d <= t + tolerance) d += step / Math.abs(dd)
  }
}

function fan(points: Vec[], emit: Emit) {
  for (let i = 2; i < points.length; i++) emit(points[0], points[i - 1], points[i])
}

// Clip convex pieces along the grid, then along the NW–SE diagonal. All
// resolutions are nested on integral multiples of the coarsest spacing.
// That keeps a road marking on its road even if its vertices are different,
// and avoids visiting the bounding rectangle of a long, thin triangle.
export function clipTerrainPolygon(points: Vec[], emit: Emit) {
  let x0 = Infinity,
    x1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity
  let d0 = Infinity,
    d1 = -Infinity
  for (let i = 0; i < points.length; ++i) {
    const x = points[i][0],
      z = points[i][2]
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    z0 = Math.min(z0, z)
    z1 = Math.max(z1, z)
    d0 = Math.min(d0, x - z)
    d1 = Math.max(d1, x - z)
  }
  const step = gridStep(x0, x1, z0, z1)
  const xCut = cut(x0, x1, step),
    zCut = cut(z0, z1, step)
  const axis =
    !Number.isNaN(xCut) && (Number.isNaN(zCut) || x1 - x0 > z1 - z0) ? 0 : !Number.isNaN(zCut) ? 2 : 1
  const line = axis === 0 ? xCut : axis === 2 ? zCut : cut(d0, d1, step)
  if (Number.isNaN(line)) return fan(points, emit)
  const lower: Vec[] = [],
    upper: Vec[] = []
  let a = points[points.length - 1]
  let da = (axis === 1 ? a[0] - a[2] : a[axis]) - line
  for (let i = 0; i < points.length; i++) {
    const b = points[i]
    const db = (axis === 1 ? b[0] - b[2] : b[axis]) - line
    if ((da < -eps && db > eps) || (da > eps && db < -eps)) {
      const t = da / (da - db)
      const cross: Vec = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
      if (a.uv && b.uv) cross.uv = [a.uv[0] + (b.uv[0] - a.uv[0]) * t, a.uv[1] + (b.uv[1] - a.uv[1]) * t]
      lower.push(cross)
      upper.push(cross)
    }
    if (db <= eps) lower.push(b)
    if (db >= -eps) upper.push(b)
    a = b
    da = db
  }
  // Once both axes fit in one cell, the diagonal is the final cut.
  if (axis === 1) {
    fan(lower, emit)
    fan(upper, emit)
    return
  }
  if (lower.length >= 3) clipTerrainPolygon(lower, emit)
  if (upper.length >= 3) clipTerrainPolygon(upper, emit)
}

/** Retain relative heights and share each new cut vertex between adjacent polygons. */
export function clipTerrainTriangle(a: Vec, b: Vec, c: Vec, emit: Emit) {
  clipTerrainPolygon([a, b, c], emit)
}

/** Project a terrain-relative face in world coordinates to absolute terrain triangles. */
export function drapeTriangle(a: Vec, b: Vec, c: Vec, emit: Emit) {
  clipTerrainTriangle(a, b, c, (a, b, c) => emit(lifted(a), lifted(b), lifted(c)))
}
