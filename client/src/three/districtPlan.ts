import type { Camera } from 'three'
import type { DetailPack } from './blocks/detailPacks'
import type { District, DistrictStream } from './districtStream'

type Point = { x: number; z: number }
type Tile = District & { near: (x: number, z: number, radius: number) => boolean }
type Route = { waypoints: () => Iterable<readonly [number, number]> }
export const cameraRoutes = new WeakMap<Camera, { current?: Route }>()

// A second hop replaces the previous one, including when following the same
// friend. Only the main camera's completed draw can release its transition.
const cameraArrivals = new WeakMap<Camera, { drawn: () => void; until: number; waitingForView?: boolean }>()

export function onArrivalFrame(camera: Camera, drawn?: () => void) {
  if (drawn) cameraArrivals.set(camera, { drawn, until: performance.now() + 150 })
  else cameraArrivals.delete(camera)
}

// Keep the previous frame on screen while the destination's first buildings
// and conditional geometry (e.g. the landing stage) commit. Further upgrades
// stream normally. A delayed React commit must never lock the camera.
export function holdingArrival(camera: Camera, nearShader = false) {
  const arrival = cameraArrivals.get(camera)
  return !!arrival && (nearShader || !!arrival.waitingForView) && performance.now() < arrival.until
}

export function presentArrival(camera: Camera) {
  const arrival = cameraArrivals.get(camera)
  if (!arrival || holdingArrival(camera)) return
  cameraArrivals.delete(camera)
  arrival.drawn()
}

const interval = 45

// On the distant approach most views of these four frontages are blocked.
// Spread their canvases out after the street and its photographs arrive.
// Recheck distance every frame so an approach or a zoom ends the wait.
export function sidneyDisplayDelay(distance: number, delta: number, zoom: number, stereo: boolean) {
  if (distance <= 60 || zoom > 1 || stereo) return 0
  if (distance > 185) return 2
  return delta > 1 / 30 ? 0.25 : 0
}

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

// Use the original mounting radii for both live and upcoming streets.
const photos = {
  sidneyCollege: [172, -353, 230],
  northSidney: [186, -316, 247],
  southernSidney: [233, -205, 245],
  benet: [50, 10, 285],
  trinity: [25, -342, 255],
  queens: [-145, 203, 235],
  oldCavendish: [83, 59, 240],
  millLane: [-103, 275, 255],
}
type Photo = keyof typeof photos
const names = Object.keys(photos) as Photo[]
const none: readonly Photo[] = []

function margin(name: Photo, p: Point) {
  const [x, z, radius] = photos[name]
  return Math.hypot(p.x - x, p.z - z) - radius
}

// A single crossing can start dozens of photo loads. Admit one new layer
// per forecast sample, nearest mounting boundary first. Without a route,
// require two predictions of the same crossing within the final 12 metres
// and only stage layers already inside the camera's actual radius.
function approach(current: Plan, here: Point, next: Point, guided: boolean) {
  if (
    !guided &&
    (!current.crossing || offset(current.crossing, next.x, next.z) > 12 || offset(here, next.x, next.z) > 12)
  )
    return none
  const keep = current.early.filter((name) => margin(name, next) < 0)
  let first: Photo | undefined
  for (const name of names) {
    if (keep.includes(name) || margin(name, current.centre) < 0 || margin(name, next) >= 0) continue
    if (!guided && (keep.length >= 2 || margin(name, here) >= 0)) continue
    if (!first || margin(name, here) < margin(first, here)) first = name
  }
  if (first) return [...keep, first]
  if (!keep.length) return none
  return keep.length === current.early.length ? current.early : keep
}

type Plan = {
  centre: Point
  crossing?: Point
  early: readonly Photo[]
  wanted: Set<District>
  ahead: Set<District>
  retained: Set<District>
  packs: DetailPack[]
}

export function showPhoto(view: Plan, name: Photo) {
  return margin(name, view.centre) < 0 || view.early.includes(name)
}

// Start the nearest missing frontages one at a time during the lift.
// Limit the overlap with the current street, even with a slow download.
export type ArrivalPhotos = { target: Point; names: readonly Photo[]; next: number }
export function stagePhoto(
  view: Plan,
  target: Point | undefined,
  now: number,
  previous?: ArrivalPhotos
): ArrivalPhotos | undefined {
  if (!target) return
  if (previous?.target === target && now < previous.next) return previous
  const active = previous?.target === target ? previous.names : none
  let pick: Photo | undefined
  let limit = 160
  for (const name of names) {
    if (showPhoto(view, name) || active.includes(name)) continue
    const [x, z] = photos[name],
      distance = Math.hypot(x - target.x, z - target.z)
    if (distance < limit) {
      pick = name
      limit = distance
    }
  }
  const list = pick ? [...active, pick] : active
  return { target, names: list, next: pick && list.length < 3 ? now + 110 : Infinity }
}

export class DistrictPlan {
  current: Plan
  private last: Point
  private route?: Route

  constructor(
    private core: (District & Point & { radius?: number })[],
    private regional: Tile[],
    at = { x: 8, z: -13 }
  ) {
    this.last = at
    this.current = this.select(at)
  }

  checkArrival(camera: Camera, committed: Point, stream?: Pick<DistrictStream, 'hasArrivalCoverage'>) {
    const arrival = cameraArrivals.get(camera)
    if (arrival)
      arrival.waitingForView = committed !== this.current.centre || stream?.hasArrivalCoverage() === false
  }

  update(x: number, z: number, route?: Route, live = true) {
    const { centre, ahead, early } = this.current
    const rerouted = route !== this.route
    this.route = route
    const moved = offset(centre, x, z)
    if (moved > interval) {
      this.last = { x, z }
      return (this.current = this.select(this.last, undefined, live))
    }
    const step = Math.hypot(x - this.last.x, z - this.last.z)
    if (!live) return
    // Two photo districts can enter on the same turn. Once the first is
    // in range on foot, sample again after another 4 m of sustained travel
    // so the second can start before the turn, without loading both at once.
    const follow = !route && early.length === 1 && moved >= interval - 6 && step >= 4
    if (step < 12 && !follow) {
      if (rerouted && (ahead.size || early.length)) return (this.current = this.select(centre))
      return
    }
    // A short teleport can land inside this same selection.
    const next = moved >= interval - 30 && step < 30 ? crossing(centre, this.last, x, z, route) : undefined
    this.last = { x, z }
    if (next || ahead.size || early.length) return (this.current = this.select(centre, next))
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
      const radius = block.radius ?? 285
      if (d < radius) wanted.add(block)
      else {
        if (next && Math.hypot(block.x - next.x, block.z - next.z) < radius) ahead.add(block)
        // Keep the previous visit even if a predicted return is cancelled.
        if (d < radius + 60 && recent(block)) retained.add(block)
      }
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
    const early = next ? approach(this.current, this.last, next, !!this.route) : none
    return {
      centre,
      crossing: this.route ? undefined : next,
      early,
      wanted,
      ahead,
      retained,
      packs: same ? previous.packs : [...packs],
    }
  }
}
