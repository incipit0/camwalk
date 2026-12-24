import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import models from '../../geo/regionalBlockViews.json'
import { gwydir } from './gwydir'

// This lightweight plan is shared by the visible fronts and the fixed
// walking surface. Keep rendering code out of the navigation import.
type Row = { edge: number; ids: string[]; levels?: Vec2; wall?: string }
export type TerraceStudy = {
  way: string
  fenceOffset: number
  rows: Row[]
  bays: string[]
}
export type Boundary = { x: number; z: number; width: number; yaw: number; height: number }
export type TerracePlot = {
  front: Vec2
  row: Row
  door: number
  gate: number
  bay?: number
  walls: Boundary[]
}

export function doorAxis(width: number, side: number) {
  const pitch = width / Math.max(2, Math.round(width / 2.65))
  return side * (width / 2 - Math.max(0.95, Math.min(pitch * 0.53, 1.17)))
}

// Clockwise front, in the same local wall frame as the glazing.
export const bayOutline: Vec2[] = [
  [-1.16, 0],
  [-0.715, 0.74],
  [0.715, 0.74],
  [1.16, 0],
]

export const terracePlots = new Map<string, TerracePlot>()
export const gardenEdges: (Feature & { height: number })[] = []
const studies = [gwydir]
const studiesById = new Map<string, { study: TerraceStudy; row: Row }>()
for (const study of studies)
  for (const row of study.rows) for (const id of row.ids) studiesById.set(id, { study, row })
// An independent model takes responsibility for its own street furniture.
for (const { id } of models) studiesById.delete(id)
const streets = new Map<string, Vec2[]>()
for (const study of studies) {
  const street = region.roads.find((r) => r.id === study.way)
  if (street) streets.set(study.way, street.points)
}

function plot(b: Feature, row: Row, study: TerraceStudy, road: Vec2[]) {
  const { id, points } = b
  if (b.tags.building !== 'house' || row.edge >= points.length) return
  const front = points[row.edge],
    next = points[(row.edge + 1) % points.length]
  const reversed =
    points.reduce(
      (s, [x, z], i) => s + x * points[(i + 1) % points.length][1] - z * points[(i + 1) % points.length][0],
      0
    ) > 0
  const [a, c] = reversed ? [next, front] : [front, next]
  const w = Math.hypot(c[0] - a[0], c[1] - a[1])
  if (w < 3.8 || w > 12) return
  const dx = (c[0] - a[0]) / w,
    dz = (c[1] - a[1]) / w
  const at = (x: number, z: number): Vec2 => [
    a[0] + dx * (x + w / 2) - dz * z,
    a[1] + dz * (x + w / 2) + dx * z,
  ]
  // Intersect the outward normal with the garden side of the footpath.
  // Project onto each finite span so the two ends can lie on different
  // segments of the same street. Reject a crossing or an oblique site.
  function reach(x: number) {
    const [px, pz] = at(x, 0)
    let best = Infinity
    for (let i = 1; i < road.length; i++) {
      const [ax, az] = road[i - 1],
        [bx, bz] = road[i]
      const length = Math.hypot(bx - ax, bz - az)
      if (!length) continue
      const u = (bx - ax) / length,
        v = (bz - az) / length
      const dot = u * dx + v * dz
      if (Math.abs(dot) < 0.975) continue
      const d = ((az - pz) * u - (ax - px) * v - Math.sign(dot) * study.fenceOffset) / dot
      const s = (px - ax - d * dz) * u + (pz - az + d * dx) * v
      if (d > 0.5 && d < 4.5 && s >= -0.24 && s <= length + 0.24) best = Math.min(best, d)
    }
    return best
  }
  const seed = Number.parseInt(b.id.slice(1))
  const side = seed % 2 ? 1 : -1,
    door = doorAxis(w, side)
  const left = reach(0.04 - w / 2),
    right = reach(w / 2 - 0.04)
  if (!Number.isFinite(left + right) || Math.abs(left - right) > 0.7) return
  const depth = (x: number) => left + (right - left) * (x / (w - 0.08) + 0.5)
  const gate = depth(door)
  const walls: Boundary[] = []
  const guard = (label: string, local: Vec2[], height: number) => {
    gardenEdges.push({ id: id + '-' + label, points: local.map(([x, z]) => at(x, z)), height, tags: {} })
  }
  function wall(l: number, r: number) {
    if (r - l < 0.28) return
    const z0 = depth(l),
      z1 = depth(r)
    const height = seed % 4 === 0 ? 0.91 : 0.69
    walls.push({
      x: (l + r) / 2,
      z: (z0 + z1) / 2,
      width: Math.hypot(r - l, z1 - z0),
      yaw: Math.atan2(z0 - z1, r - l),
      height,
    })
    guard(
      'garden-' + walls.length,
      [
        [l, z0 + 0.115],
        [l, z0 - 0.115],
        [r, z1 - 0.115],
        [r, z1 + 0.115],
      ],
      height
    )
  }
  wall(0.04 - w / 2, door - 0.675)
  wall(door + 0.675, w / 2 - 0.04)
  const bay =
    study.bays.includes(id) && w >= 4.85 && w < 6.55 && Math.min(left, right) > 1.38
      ? -side * Math.min(w / 4, w / 2 - 1.45)
      : undefined
  if (bay !== undefined)
    guard(
      'bay',
      bayOutline.map(([x, z]): Vec2 => [x + bay, z]),
      2.88
    )
  terracePlots.set(id, { row, front, door, gate, walls, bay })
}
for (const b of region.buildings) {
  const site = studiesById.get(b.id)
  if (!site) continue
  const road = streets.get(site.study.way)
  if (road) plot(b, site.row, site.study, road)
}
