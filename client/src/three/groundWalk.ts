import type Rapier from '@dimforge/rapier3d-compat'
import type { Ray } from 'three'
import type { Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { distance, walkingRoute } from '../geo/walkingRoute'
import { probeFloor } from './navigation'
import { walkHeight } from './walkHeight'
import { axisHeight, halfHeight, radius } from './motor'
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
  const hit = world.castRayAndGetNormal(cast, range, true, fixed)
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
  const centre = ([x, z]: Vec2) => ({ x, y: walkHeight(x, z, y) + axisHeight + 0.14, z })
  if (world.intersectionWithShape(centre(to), upright, shape, fixed)) return
  function clear(a: Vec2, b: Vec2) {
    const origin = centre(a)
    const delta = { x: b[0] - a[0], y: centre(b).y - origin.y, z: b[1] - a[1] }
    if (world.castShape(origin, upright, delta, shape, 0, 1, true, fixed)) return false
    // The physics surface also runs below the river and through enclosed yards.
    const steps = Math.ceil(distance(a, b) / 0.4)
    for (let i = 1; i < steps; i++)
      if (!streetClear(a[0] + (delta.x * i) / steps, a[1] + (delta.z * i) / steps, radius)) return false
    return true
  }

  // On open pavement, even a step within one map cell should go to the
  // exact click. Route around obstacles without snapping through walls.
  if (clear(from, to)) return { target, path: [from, to] }
  // A bollard or the market fountain can split the map grid even when
  // there is space for a pedestrian to pass on either side.
  const gap = distance(from, to)
  for (let offset = 0.8; offset <= Math.min(gap, 4); offset += 0.8) {
    for (const side of [-1, 1]) {
      const scale = (side * offset) / gap
      const via: Vec2 = [(start.x + x) / 2 - (z - start.z) * scale, (start.z + z) / 2 + (x - start.x) * scale]
      if (streetClear(...via, radius) && clear(from, via) && clear(via, to))
        return { target, path: [from, via, to] }
    }
  }
  const path = walkingRoute(from, to, start.y, y)
  if (!path.length) return
  if (path.length > 2 && clear(from, path[2])) path.splice(1, 1)
  const last = path.at(-1)!
  if (distance(last, to) > 2 || !clear(last, to)) return
  if (path.length > 2 && clear(path.at(-2)!, to)) path.pop()
  path.push(to)
  return { target, path }
}
