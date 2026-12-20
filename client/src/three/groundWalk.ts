import type Rapier from '@dimforge/rapier3d-compat'
import type { Ray } from 'three'
import type { Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { distance, walkingRoute } from '../geo/walkingRoute'
import { probeFloor } from './navigation'
import { walkHeight } from './walkHeight'
import { axisHeight, halfHeight, radius, sameLevel } from './motor'
import { streetClear } from './streetPlan'
import type { WalkPoint } from './WalkMarker'

export type GroundWalk = { target: WalkPoint; path: Vec2[] }

// Use the first solid hit, never the ground behind a wall or under a roof.
export function groundWalk(
  world: Rapier.World,
  rapier: typeof Rapier,
  ray: Ray,
  start: Pick<Pose, 'x' | 'y' | 'z'>,
  range: number
): GroundWalk | undefined {
  const fixed = rapier.QueryFilterFlags.ONLY_FIXED
  const cast = new rapier.Ray(ray.origin, ray.direction)
  // Stair guards constrain the controller but do not hide visible ground.
  const hit = world.castRayAndGetNormal(cast, range, true, fixed | rapier.QueryFilterFlags.EXCLUDE_SENSORS)
  if (!hit || hit.normal.y < 0.75) return
  const { x, y, z } = cast.pointAt(hit.timeOfImpact)
  const floor = probeFloor(world, rapier, x, z, y)
  if (!floor || Math.abs(y - floor.y) > 0.02 || !streetClear(x, z, radius + 0.04)) return

  const from: Vec2 = [start.x, start.z]
  const to: Vec2 = [x, z]
  const target = { x, y, z, normal: hit.normal }
  // Sweep above kerbs but below the walker's head. The character controller
  // still handles the actual steps, slopes, and moving obstacles.
  const shape = new rapier.Capsule(halfHeight - 0.12, radius + 0.01)
  const upright = { x: 0, y: 0, z: 0, w: 1 }
  const centre = ([x, z]: Vec2, feet: number) => ({ x, y: feet + axisHeight + 0.14, z })
  if (world.intersectionWithShape(centre(to, y), upright, shape, fixed)) return

  // Trace each shortcut from a known floor. The towpath and the bridge
  // above it can share both map coordinates. A horizontal test alone
  // would let a walker on one of them finish a trip to the other.
  function reach(a: Vec2, b: Vec2, feet: number) {
    const level = walkHeight(...a, feet)
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    let ground = level
    const steps = Math.max(1, Math.ceil(distance(a, b) / 0.4))
    for (let i = 1; i <= steps; i++) {
      const u = a[0] + (dx * i) / steps,
        v = a[1] + (dz * i) / steps
      if (i < steps && !streetClear(u, v, radius)) return
      const next = walkHeight(u, v, ground)
      // A pair of steps can fit in one sample. Larger drops need a route.
      if (Math.abs(next - ground) > 0.5) return
      ground = next
    }
    const delta = { x: dx, y: ground - level, z: dz }
    if (!world.castShape(centre(a, level), upright, delta, shape, 0, 1, true, fixed)) return ground
  }

  // Keep small steps on open pavement exact, even within one map cell.
  const direct = reach(from, to, start.y)
  if (direct !== undefined && sameLevel(direct, y)) return { target, path: [from, to] }
  // A bollard or the market fountain can split the map grid even when
  // there is space for a pedestrian to pass on either side.
  const gap = distance(from, to)
  for (let offset = 0.8; offset <= Math.min(gap, 4); offset += 0.8) {
    for (const side of [-1, 1]) {
      const scale = (side * offset) / gap
      const via: Vec2 = [(start.x + x) / 2 - (z - start.z) * scale, (start.z + z) / 2 + (x - start.x) * scale]
      if (!streetClear(...via, radius)) continue
      const first = reach(from, via, start.y)
      if (first === undefined) continue
      const last = reach(to, via, y)
      if (last !== undefined && sameLevel(first, last)) return { target, path: [from, via, to] }
    }
  }
  const path = walkingRoute(from, to, start.y, y)
  if (!path.length) return
  // Keep the turns at stairs and landings. Join the snapped endpoint
  // to the exact click from the known level on the target side.
  const last = path.at(-1)!
  if (distance(last, to) > 2 || reach(to, last, y) === undefined) return
  if (distance(last, to) > 0.001) path.push(to)
  else path[path.length - 1] = to
  return { target, path }
}
