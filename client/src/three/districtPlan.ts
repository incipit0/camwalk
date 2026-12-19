import type { Camera } from 'three'
import type { DetailPack } from './blocks/detailPacks'
import type { District } from './districtStream'

type Point = { x: number; z: number }
type Tile = District & { near: (x: number, z: number, radius: number) => boolean }
type Route = { waypoints: () => Iterable<readonly [number, number]> }
export const cameraRoutes = new WeakMap<Camera, { current?: Route }>()

const interval = 45

function offset(a: Point, x: number, z: number) {
  return Math.max(Math.abs(a.x - x), Math.abs(a.z - z))
}

// Keep the exact current neighbourhood in every direction. Anticipate
// only the next crossing, never an entire distant route or teleport.
function crossing(at: Point, previous: Point, x: number, z: number, route?: Route) {
  let left = 30
  const k = left / Math.hypot(x - previous.x, z - previous.z)
  const path = route?.waypoints() ?? [[x + k * (x - previous.x), z + k * (z - previous.z)]]
  for (const [a, b] of path) {
    const dx = a - x
    const dz = b - z
    const distance = Math.hypot(dx, dz)
    if (offset(at, a, b) > interval) {
      const fraction = Math.min(
        dx ? (at.x + Math.sign(dx) * interval - x) / dx : Infinity,
        dz ? (at.z + Math.sign(dz) * interval - z) / dz : Infinity
      )
      if (distance * fraction <= left) return { x: x + dx * fraction, z: z + dz * fraction }
      return
    }
    left -= distance
    if (left <= 0) return
    x = a
    z = b
  }
}

type Plan = {
  centre: Point
  wanted: Set<District>
  ahead: Set<District>
  retained: Set<District>
  packs: DetailPack[]
}

export class DistrictPlan {
  current: Plan
  private last: Point
  private route?: Route

  constructor(
    private core: (District & Point)[],
    private regional: Tile[],
    at = { x: 8, z: -13 }
  ) {
    this.last = at
    this.current = this.select(at)
  }

  update(x: number, z: number, route?: Route, live = true) {
    const { centre, ahead } = this.current
    const rerouted = route !== this.route
    this.route = route
    const moved = offset(centre, x, z)
    if (moved > interval) {
      this.last = { x, z }
      return (this.current = this.select(this.last, undefined, live))
    }
    const step = Math.hypot(x - this.last.x, z - this.last.z)
    if (!live) return
    if (step < 12) {
      if (rerouted && ahead.size) return (this.current = this.select(centre))
      return
    }
    // A short teleport can land inside this same selection.
    const next = moved >= interval - 30 && step < 30 ? crossing(centre, this.last, x, z, route) : undefined
    this.last = { x, z }
    if (next || ahead.size) return (this.current = this.select(centre, next))
  }

  private select(centre: Point, next?: Point, live = true): Plan {
    const previous = live ? this.current : undefined
    const { x, z } = centre
    const wanted = new Set<District>()
    const ahead = new Set<District>()
    const retained = new Set<District>()
    const packs = new Set<DetailPack>()
    const recent = (d: District) => previous?.wanted.has(d) || previous?.retained.has(d)
    for (const block of this.core) {
      const d = Math.hypot(block.x - centre.x, block.z - centre.z)
      if (d < 285) wanted.add(block)
      else if (next && Math.hypot(block.x - next.x, block.z - next.z) < 285) ahead.add(block)
      // Keep the previous visit even if a predicted return is cancelled.
      if (d >= 285 && d < 345 && recent(block)) retained.add(block)
    }
    for (const tile of this.regional) {
      if (tile.near(x, z, 344)) wanted.add(tile)
      else if (next && tile.near(next.x, next.z, 344)) ahead.add(tile)
      if (!wanted.has(tile) && recent(tile) && tile.near(x, z, 404)) retained.add(tile)
      // Cover every current tile, with a longer lead in the
      // direction of travel. Keep an existing request across short turns.
      if (!tile.detail) continue
      const near = tile.near(x, z, live ? 376 : 416) || ahead.has(tile)
      for (const pack of tile.detail.packs)
        if (near || (previous?.packs.includes(pack) && tile.near(x, z, 416))) packs.add(pack)
    }
    const same = previous?.packs.length === packs.size && previous.packs.every((pack) => packs.has(pack))
    return { centre, wanted, ahead, retained, packs: same ? previous.packs : [...packs] }
  }
}
