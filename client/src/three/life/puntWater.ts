import {
  dock,
  dockPoint,
  hireBerths,
  hullGap,
  puntHalfBeam as beam,
  puntHalfLength as length,
  millGate,
  millLanding,
  millPoint,
  millQueue,
} from '@camwalk/shared'
import { city, type Vec2 } from '../../geo'
import { camHeadroom } from '../bridgeProfile'
import { southLanding } from '../southLanding'
import { waterBoundary } from '../waterBoundary'

export { camHeadroom as puntClearance, hullGap }

const radius = Math.hypot(beam, length)

type Hull = { x: number; z: number; yaw: number }
type Edge = { a: Vec2; b: Vec2; kind: 'upper' | 'lower' | 'jetty' }
const row = (z: number) => Math.floor(z / 16)
// The separate reach above the weir follows the guided punts to the
// bend south of Coe Fen. Keep the Mill Pond cut at the survey boundary.
const upperLimit = 475
const pondLimit = city.bounds[1][1] - radius

function indexBanks() {
  // A single row covers the whole hull, including tips in adjacent rows.
  const rows = new Map<number, Edge[]>()
  function add(edge: Edge) {
    const { a, b } = edge
    const start = row(Math.min(a[1], b[1]) - radius)
    const end = row(Math.min(Math.max(a[1], b[1]) + radius, edge.kind === 'upper' ? upperLimit : pondLimit))
    for (let i = start; i <= end; i++) {
      if (!rows.has(i)) rows.set(i, [])
      rows.get(i)!.push(edge)
    }
  }
  const reaches = city.water.filter(({ id }) => id === 'w169783540' || id === 'w148187173' || id === 'r1943297')
  for (const { a, b, id } of waterBoundary(reaches))
    add({ a, b, kind: id === 'w169783540' ? 'upper' : 'lower' })
  // Follow the actual bevels between the angled punts above the weir.
  // The jetty obstructs hulls without changing the river polygon.
  southLanding(
    () => {},
    (a, b) => add({ a, b, kind: 'jetty' })
  )
  // Follow the exposed edge of the Mill Lane queue and its diagonal
  // return to the hire pontoon, even when the nearest boat has left.
  const [corner, south, kiosk] = millQueue
  add({ a: millPoint(0, 0), b: corner, kind: 'jetty' })
  add({ a: corner, b: south, kind: 'jetty' })
  add({ a: south, b: kiosk, kind: 'jetty' })
  return rows
}
const banks = indexBanks()

// Separating axes of a bank segment and a rectangle, in hull coordinates.
// Testing just the corners would let sharp bends cut through a gunwale.
function cutsHull(u: number, v: number, p: number, q: number) {
  if (Math.min(u, p) > beam || Math.max(u, p) < -beam) return false
  if (Math.min(v, q) > length || Math.max(v, q) < -length) return false
  return Math.abs(u * q - p * v) <= beam * Math.abs(q - v) + length * Math.abs(p - u)
}

function obstacle(x: number, z: number, yaw: number, u: number, v: number) {
  return { x, z, c: Math.cos(yaw), s: Math.sin(yaw), u, v }
}
const half = millLanding.length / 2
const fixtures = [
  obstacle(...millPoint(half, millGate.edge / 2), millLanding.yaw, half, -millGate.edge / 2),
  obstacle(-107.02, 276.89, 0, 1.95, 3.07), // Mill Lane kiosk
  obstacle(dock.x, dock.z, dock.yaw, dock.corner, dock.edge),
  obstacle(
    ...dockPoint((dock.corner + dock.right) / 2, (dock.apron + dock.edge) / 2),
    dock.yaw,
    (dock.right - dock.corner) / 2,
    (dock.edge - dock.apron) / 2
  ),
]
const firstMooring = Math.min(...fixtures.map(({ z, u, v }) => z - Math.hypot(u, v))) - radius

export function canFloat(
  x: number,
  z: number,
  yaw: number,
  id = 0,
  hulls: readonly Hull[] = hireBerths,
  from?: Hull
) {
  if (!Number.isFinite(x + z + yaw) || z < city.bounds[0][1] + radius || z > upperLimit - radius) return false
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  let inside = false
  for (const { a, b, kind } of banks.get(row(z)) ?? []) {
    if (kind === 'lower' && z > pondLimit) continue
    const ax = a[0] - x,
      az = a[1] - z,
      bx = b[0] - x,
      bz = b[1] - z
    if (kind !== 'jetty' && az > 0 !== bz > 0 && ax + (az * (bx - ax)) / (az - bz) > 0) inside = !inside
    if (Math.min(ax, bx) > radius || Math.max(ax, bx) < -radius) continue
    if (cutsHull(ax * c - az * s, ax * s + az * c, bx * c - bz * s, bx * s + bz * c)) return false
  }
  if (!inside) return false
  if (z >= firstMooring) {
    for (const f of fixtures) {
      if (hullGap(x - f.x, z - f.z, c, s, f.c, f.s, f.u, f.v) <= 0) return false
    }
  }
  // The current hull's slot stays empty until it actually comes back.
  // Reject distant boats before computing any additional rotations.
  for (let i = 0; i < hulls.length; i++) {
    if (i === id) continue
    const h = hulls[i],
      dx = x - h.x,
      dz = z - h.z
    if (dx * dx + dz * dz > 4 * radius * radius) continue
    const hc = Math.cos(h.yaw),
      hs = Math.sin(h.yaw)
    const gap = hullGap(dx, dz, c, s, hc, hs)
    if (gap > 0) continue
    // A late packet can put two moving hulls slightly inside each other.
    // Allow only strokes or turns reducing that overlap, never a mooring snap.
    if (!from) return false
    const before = hullGap(from.x - h.x, from.z - h.z, Math.cos(from.yaw), Math.sin(from.yaw), hc, hs)
    if (gap <= before + 1e-9) return false
  }

  // Check both gunwales at sub-metre intervals under arches. Include the
  // standing punter all the way to the stern, even when travelling astern.
  if (camHeadroom(x, z, radius) < Infinity) {
    for (let i = -4; i <= 4; i++) {
      const X = x + (i * length * s) / 4,
        Z = z + (i * length * c) / 4
      if (camHeadroom(X + beam * c, Z - beam * s) < 2.3) return false
      if (camHeadroom(X - beam * c, Z + beam * s) < 2.3) return false
    }
  }
  return true
}
