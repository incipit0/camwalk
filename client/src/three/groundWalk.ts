import type Rapier from '@dimforge/rapier3d-compat'
import type { Ray } from 'three'
import { blinkRange, type Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { distance, walkingRoute } from '../geo/walkingRoute'
import { clearLanding, probeFloor } from './navigation'
import { walkHeight } from './walkHeight'
import { axisHeight, halfHeight, radius, sameLevel } from './motor'
import { streetClear } from './streetPlan'
import type { WalkPoint } from './WalkMarker'

export type GroundWalk = { target: WalkPoint; path: Vec2[] }
type Position = Pick<Pose, 'x' | 'y' | 'z'>
const upright = { x: 0, y: 0, z: 0, w: 1 }

// Use the first solid hit, never the ground behind a wall or under a roof.
export function groundAim(
  world: Rapier.World,
  rapier: typeof Rapier,
  ray: Ray,
  range: number
): WalkPoint | undefined {
  const fixed = rapier.QueryFilterFlags.ONLY_FIXED
  const cast = new rapier.Ray(ray.origin, ray.direction)
  // Stair guards constrain the controller but do not hide visible ground.
  const hit = world.castRayAndGetNormal(cast, range, true, fixed | rapier.QueryFilterFlags.EXCLUDE_SENSORS)
  if (!hit || hit.normal.y < 0.75) return
  const { x, y, z } = cast.pointAt(hit.timeOfImpact)
  const floor = probeFloor(world, rapier, x, z, y)
  if (!floor || Math.abs(y - floor.y) > 0.02 || !streetClear(x, z, radius + 0.04, false, y)) return

  return { x, y, z, normal: hit.normal }
}

// When a wall hides the cursor's target, project onto the plane at the
// walker's feet. castTarget still has to find real support at the far end.
export function blinkAim(world: Rapier.World, rapier: typeof Rapier, ray: Ray, range: number, feet: number) {
  const ground = groundAim(world, rapier, ray, range)
  if (ground) return ground
  if (ray.direction.y >= 0) return
  const t = (feet - ray.origin.y) / ray.direction.y
  if (t > 0 && t <= range)
    return { x: ray.origin.x + t * ray.direction.x, z: ray.origin.z + t * ray.direction.z }
}

function groundTrace(world: Rapier.World, rapier: typeof Rapier, cast?: { player?: Rapier.RigidBody }) {
  // Sweep above kerbs but below the walker's head. The character controller
  // handles moving obstacles on a walk. Rizz needs to check them now.
  const fixed = rapier.QueryFilterFlags.ONLY_FIXED
  const shape = new rapier.Capsule(halfHeight - 0.12, radius + 0.01)
  const centre = ([x, z]: Vec2, feet: number) => ({ x, y: feet + axisHeight + 0.14, z })
  const blocked = (to: Vec2, y: number) => world.intersectionWithShape(centre(to, y), upright, shape, fixed)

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
      const next = walkHeight(u, v, ground)
      if (i < steps && !streetClear(u, v, radius, false, next)) return
      // A pair of steps can fit in one sample. Larger drops need a route.
      if (Math.abs(next - ground) > 0.5) return
      // No controller steps between departure and arrival to catch a gap
      // in the loaded floor, or a hidden stretch of water under a bridge.
      if (cast && i < steps && !probeFloor(world, rapier, u, v, next)) return
      ground = next
    }
    const delta = { x: dx, y: ground - level, z: dz }
    const hit = world.castShape(
      centre(a, level),
      upright,
      delta,
      shape,
      0,
      1,
      true,
      cast ? undefined : fixed,
      undefined,
      undefined,
      cast?.player
    )
    if (!hit) return ground
  }
  return { reach, blocked }
}

// Rizz needs a clear path to an exact distance. Blink only needs a
// valid landing, even if there is no walking route to it.
export function castTarget(
  kind: 'blink' | 'rizz',
  world: Rapier.World,
  rapier: typeof Rapier,
  start: Position,
  direction: Vec2,
  range: number,
  player?: Rapier.RigidBody
): Position | undefined {
  const length = Math.hypot(...direction)
  if (!length || !Number.isFinite(length) || !Number.isFinite(range) || range < 0.5) return
  const from: Vec2 = [start.x, start.z]
  if (!sameLevel(start.y, walkHeight(...from, start.y))) return
  const trace = kind === 'rizz' ? groundTrace(world, rapier, { player }) : undefined
  const body = new rapier.Capsule(halfHeight, radius + 0.01)
  function attempt(metres: number) {
    const x = start.x + direction[0] * (metres / length)
    const z = start.z + direction[1] * (metres / length)
    const to: Vec2 = [x, z]
    const feet = walkHeight(x, z, start.y)
    if (trace ? !streetClear(x, z, radius + 0.04, false, feet) : !clearLanding(to, undefined, feet)) return
    const level = trace ? trace.reach(from, to, start.y) : feet
    if (level === undefined) return
    const floor = probeFloor(world, rapier, x, z, level)
    if (!floor || !sameLevel(floor.y, level)) return
    // The whole standing capsule must fit, including the uphill side.
    const y = floor.y + 0.02 + body.radius * (1 / floor.normal.y - 1)
    if (kind === 'blink' && Math.abs(y - start.y) > metres + 1) return
    const centre = { x, y: y + axisHeight, z }
    if (world.intersectionWithShape(centre, upright, body, undefined, undefined, undefined, player)) return
    return { x, y, z }
  }
  if (kind === 'rizz') return attempt(range)
  // There can be several separated patches of valid ground. Work back
  // from the target so a nearer obstacle cannot hide a farther landing.
  for (let d = Math.min(range, blinkRange); ; d = Math.max(0.5, d - 0.1)) {
    const landing = attempt(d)
    if (landing || d === 0.5) return landing
  }
}

export function groundWalk(
  world: Rapier.World,
  rapier: typeof Rapier,
  ray: Ray,
  start: Position,
  range: number
): GroundWalk | undefined {
  const target = groundAim(world, rapier, ray, range)
  if (!target) return
  const { x, y, z } = target
  const from: Vec2 = [start.x, start.z]
  const to: Vec2 = [x, z]
  const { reach, blocked } = groundTrace(world, rapier)
  if (blocked(to, y)) return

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
      if (!streetClear(...via, radius, false, walkHeight(...via, start.y))) continue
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
