import type Rapier from '@dimforge/rapier3d-compat'
import { insetCityPoint, type Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import {
  arrivalViews,
  mapDirectory,
  destinations,
  distance,
  inCity,
  snapDestination,
  walkingRoute,
  publicApproach,
} from '../geo/walkingRoute'
import { cafe, marketFurniture, fountain } from './CitySurface'
import { camDeckHeight } from './bridgeProfile'
import { axisHeight, halfHeight, radius } from './motor'
import { streetClear } from './streetPlan'
import { streetObstacles } from './fixtures'
import { streetViews } from '../geo/previews'
import type { GroundWalk } from './groundWalk'

export type Leader = { id: string; pose: Pose; mirror: boolean; warp: boolean; slot: number }
export type Travel = {
  id: number
  kind: 'walk' | 'teleport'
  point: Vec2
  label: string
  ground?: GroundWalk
  leader?: Leader
  meetSlot?: number
}

const down = { x: 0, y: -1, z: 0 },
  upright = { x: 0, y: 0, z: 0, w: 1 }

// Keep the circular 1 cm tolerance, but skip the distance calculation for
// directory entries that cannot share this approach.
function sameApproach(a: Vec2, b: Vec2) {
  return Math.abs(a[0] - b[0]) <= 0.01 && distance(a, b) < 0.01
}
function facing(point: Vec2) {
  if (sameApproach(point, destinations.parade)) return 0.16
  if (sameApproach(point, destinations.market))
    return Math.atan2(point[0] - fountain[0], point[1] - fountain[1])
  if (distance(point, destinations.dock) < 0.3) return Math.atan2(point[0] + 107.8, point[1] - 274.2)
}

// A map coordinate has no altitude. Check the mapped solids first (a
// hollow trimesh building may look clear from inside), then find the
// true surface height and test the whole player against live physics.
export function safeLanding(world: Rapier.World, rapier: typeof Rapier, player: Rapier.RigidBody, point: Vec2) {
  if (!inCity(point)) return
  const approach = publicApproach(insetCityPoint(...point, 0.4))
  const site =
    arrivalViews.find((v) => sameApproach(v.pos, approach)) ??
    (facing(approach) === undefined ? streetViews.find((v) => sameApproach(v.pos, approach)) : undefined)
  const shape = new rapier.Capsule(halfHeight, radius + 0.012)
  function probe(pos: Vec2, obstacles: typeof streetObstacles) {
    const [x, z] = pos
    if (!streetClear(x, z, radius + 0.04)) return
    // The fountain and café have thin rings of triangles around their rims.
    if (marketFurniture.some((f) => distance(pos, f.pos) < f.r + radius + 0.08)) return
    if (obstacles.some((f) => distance(pos, f.pos) < f.r + radius + 0.04)) return
    if (distance(pos, fountain) < 2.43 || cafe.some((table) => distance(pos, table) < 0.9)) return
    // Start above the local deck. A ray from street level can land on
    // the ground plane beneath a bridge instead of its walkway.
    const deck = camDeckHeight(x, z)
    const origin = (deck ?? 0) + 2
    const ground = world.castRayAndGetNormal(
      new rapier.Ray({ x, y: origin, z }, down),
      origin + 0.1,
      true,
      rapier.QueryFilterFlags.ONLY_FIXED
    )
    if (!ground || ground.normal.y < 0.75) return
    const y = origin - ground.timeOfImpact
    // Reject props and any street plane reached through a missed deck.
    if (Math.abs(y - (deck ?? 0)) > 0.25) return
    const centre = { x, y: y + axisHeight + 0.02, z }
    if (
      world.intersectionWithShape(
        centre,
        upright,
        shape,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        player
      )
    )
      return
    return {
      x,
      y: y + 0.02,
      z,
      snapped: distance(point, pos) > 0.001,
      // A bicycle or visitor can force a nearby landing. Re-aim from
      // where the capsule actually landed, keeping the same subject.
      yaw: site
        ? Math.atan2(x - site.view[0], z - site.view[1])
        : (facing(approach) ??
          (distance(pos, approach) > 2 && mapDirectory.some((w) => sameApproach(w.pos, approach))
            ? Math.atan2(x - approach[0], z - approach[1])
            : undefined)),
      pitch:
        site && distance(site.pos, pos) > 0.001
          ? Math.atan2(Math.tan(site.pitch) * distance(site.pos, site.view), distance(pos, site.view))
          : site?.pitch,
    }
  }
  // Preserve unrounded pins on open ground. A bicycle may be blocking
  // the nearest map cell, so also sample a small area around each option.
  function nearby(p: Vec2) {
    const rings = 6,
      spacing = 0.4
    // All 169 probes share this conservative box. Recompute it around the
    // snapped point if the first search fails. Each probe still checks the
    // exact fixture radii and live Rapier colliders.
    const reach = Math.ceil(rings * spacing + radius + 0.04)
    const obstacles = streetObstacles.filter(
      (f) => Math.abs(p[0] - f.pos[0]) <= reach + f.r && Math.abs(p[1] - f.pos[1]) <= reach + f.r
    )
    const exact = probe(p, obstacles)
    if (exact) return exact
    for (let i = 1; i <= rings; i++) {
      const r = i * spacing
      for (let j = 0; j < 8 * i; j++) {
        const a = (j * Math.PI) / (4 * i)
        const landing = probe([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)], obstacles)
        if (landing) return landing
      }
    }
  }
  const exact = nearby(approach)
  if (exact) return exact
  const snapped = snapDestination(approach)
  if (snapped) return nearby(snapped)
}

// Advance along the same path drawn by the map. Steering only supplies a
// desired velocity. Every step still goes through the ordinary controller.
export function followRoute(start: Pose, point: Vec2, path = walkingRoute([start.x, start.z], point)) {
  let index = 1,
    best = Infinity,
    stalled = 0
  return {
    // Streaming can inspect upcoming bends without steering or advancing the walker.
    *waypoints() {
      for (let i = index; i < path.length; i++) yield path[i] as readonly [number, number]
    },
    step(p: Pick<Pose, 'x' | 'z'>, speed: number, dt: number) {
      if (!path.length) return 'unreachable' as const
      while (index < path.length) {
        const [x, z] = path[index]
        const dx = x - p.x,
          dz = z - p.z,
          d = Math.hypot(dx, dz)
        if (d < 0.15) {
          index++
          best = Infinity
          stalled = 0
          continue
        }
        if (d < best - 0.035) {
          best = d
          stalled = 0
        } else if ((stalled += dt) > 1.6) return 'blocked' as const
        const scale = Math.min(speed / d, 1 / dt)
        return { x: dx * scale, z: dz * scale }
      }
      return 'arrived' as const
    },
  }
}
