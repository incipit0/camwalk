import outline from './boundary.json'

// Playable perimeter in local metres east and south of Cambridge. Clockwise
// in map space. The first vertex is not repeated. See tools/region/README.md.
type Point = [number, number]
export const cityBoundary = outline as Point[]
const eastings = outline.map(([x]) => x)
const southings = outline.map(([, z]) => z)
export const cityBounds = {
  west: Math.min(...eastings),
  east: Math.max(...eastings),
  north: Math.min(...southings),
  south: Math.max(...southings),
}
export const mapEast = cityBounds.east

// Horizontal bands keep collision probes, map labels and incoming multiplayer
// poses independent of the total number of bends in the outer streets. Rays
// go east, so only segments crossing the probe's latitude can affect parity.
const edges = cityBoundary.map(([x, z], i) => {
  const [u, v] = cityBoundary[(i + 1) % cityBoundary.length]
  const dx = u - x,
    dz = v - z
  const length = Math.hypot(dx, dz)
  if (!length) throw new Error('Repeated city boundary vertex ' + i)
  return {
    x,
    z,
    u,
    v,
    dx,
    dz,
    nx: -dz / length,
    nz: dx / length,
    length2: dx * dx + dz * dz,
    left: Math.min(x, u),
    right: Math.max(x, u),
    top: Math.min(z, v),
    bottom: Math.max(z, v),
  }
})
type Edge = (typeof edges)[number]
const bandHeight = 32,
  bandMargin = 4
const band = (z: number) => Math.floor((z - cityBounds.north) / bandHeight)
const bands = Array.from({ length: band(cityBounds.south) + 1 }, (_, i) => {
  const top = cityBounds.north + i * bandHeight
  return edges.filter((e) => e.bottom >= top - bandMargin && e.top <= top + bandHeight + bandMargin)
})
function parameter(edge: Edge, x: number, z: number) {
  const t = ((x - edge.x) * edge.dx + (z - edge.z) * edge.dz) / edge.length2
  return Math.max(0, Math.min(1, t))
}
export function withinCity(x: number, z: number, inset = 0) {
  const { west, east, north, south } = cityBounds
  if (!(inset >= 0 && x >= west + inset && x <= east - inset && z >= north + inset && z <= south - inset))
    return false
  let inside = false
  // Normal probes fit within a single padded band. An overview or a long
  // street label may need clearance across several bands, so use all edges.
  const candidates = inset <= bandMargin ? bands[band(z)] : edges
  for (const edge of candidates) {
    if (edge.z > z !== edge.v > z && x < edge.x + (edge.dx * (z - edge.z)) / edge.dz) inside = !inside
    if (x < edge.left - inset || x > edge.right + inset || z < edge.top - inset || z > edge.bottom + inset)
      continue
    const t = parameter(edge, x, z)
    const d2 = (x - edge.x - t * edge.dx) ** 2 + (z - edge.z - t * edge.dz) ** 2
    if (d2 < 1e-16) return inset === 0
    if (d2 < inset * inset) return false
  }
  return inside
}

// Project an exterior pose to the nearest edge. For pins that need room
// for a capsule, also test adjacent inward offsets and the circular arc
// around the outside of a concave corner.
export function insetCityPoint(x: number, z: number, inset = 0): Point {
  if (withinCity(x, z, inset)) return [x, z]
  let result: Point = [0, 0],
    best = Infinity
  // A remote client can send finite coordinates large enough for a squared
  // distance to overflow. Drop the constant term of |point - query|² and
  // scale the remaining terms only for such outlying requests.
  const scale = Math.max(1, Math.abs(x) / 1e7, Math.abs(z) / 1e7)
  const qx = x / scale,
    qz = z / scale
  function consider(u: number, v: number) {
    const distance = scale === 1 ? (u - x) ** 2 + (v - z) ** 2 : (u * u + v * v) / scale - 2 * (qx * u + qz * v)
    if (distance < best && (!inset || withinCity(u, v, inset))) {
      result = [u, v]
      best = distance
    }
  }
  const r = inset ? inset + 1e-6 : 0
  for (const [i, e] of edges.entries()) {
    const t =
      scale === 1
        ? parameter(e, x, z)
        : Math.max(
            0,
            Math.min(1, (((qx - e.x / scale) * e.dx + (qz - e.z / scale) * e.dz) * scale) / e.length2)
          )
    // Use the exact vertex at t=1. Rounding u to just outside the bounding
    // box is enough to reject an otherwise valid multiplayer position.
    consider((t === 1 ? e.u : e.x + t * e.dx) + e.nx * r, (t === 1 ? e.v : e.z + t * e.dz) + e.nz * r)
    if (!inset) continue
    const prev = edges[(i + edges.length - 1) % edges.length]
    if (prev.dx * e.dz < prev.dz * e.dx) {
      const length = Math.hypot(x - e.x, z - e.z)
      if (length) consider(e.x + (r * (x - e.x)) / length, e.z + (r * (z - e.z)) / length)
    } else {
      const divisor = 1 + prev.nx * e.nx + prev.nz * e.nz
      if (divisor > 0) consider(e.x + (r * (prev.nx + e.nx)) / divisor, e.z + (r * (prev.nz + e.nz)) / divisor)
    }
  }
  return result
}
