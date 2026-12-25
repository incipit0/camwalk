import type Rapier from '@dimforge/rapier3d-compat'
import type { Pose } from '@camwalk/shared'
import { publicApproach } from '../../geo/walkingRoute'
import { isRiverGuard } from '../CitySurface'
import { axisHeight, halfHeight, radius } from '../motor'
import { clearLanding, probeFloor } from '../navigation'
import { walkHeight } from '../walkHeight'

type Position = Pick<Pose, 'x' | 'y' | 'z'>
const upright = { x: 0, y: 0, z: 0, w: 1 }
const directions = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * Math.PI) / 8
  return { x: Math.cos(angle), z: Math.sin(angle) }
})
const distances = [0.8, 1.2, 1.6, 2, 2.4, 2.7]
const segments = 12
export const shoreJumpSeconds = 0.62

export function shoreJumpPosition(from: Position, to: Position, t: number): Position {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t + 2.4 * t * (1 - t),
    z: from.z + (to.z - from.z) * t,
  }
}

export function findPuntShore(
  world: Rapier.World,
  rapier: typeof Rapier,
  from: Position,
  player?: Rapier.RigidBody
): Position | undefined {
  const shape = new rapier.Capsule(halfHeight, radius)
  const filter = rapier.QueryFilterFlags.EXCLUDE_SENSORS
  const obstacle = (collider: Rapier.Collider) => !isRiverGuard(world, collider)
  function clearJump(to: Position) {
    let start = { ...from, y: from.y + axisHeight }
    for (let i = 1; i <= segments; i++) {
      const end = shoreJumpPosition(from, to, i / segments)
      end.y += axisHeight
      const delta = { x: end.x - start.x, y: end.y - start.y, z: end.z - start.z }
      if (
        world.castShape(
          start,
          upright,
          delta,
          shape,
          0.008,
          1,
          true,
          filter,
          undefined,
          undefined,
          player,
          obstacle
        )
      )
        return false
      start = end
    }
    return true
  }

  for (const distance of distances) {
    for (const dir of directions) {
      const x = from.x + dir.x * distance
      const z = from.z + dir.z * distance
      const level = walkHeight(x, z, from.y)
      if (level < 0.05 || level > from.y + 0.65 || level < from.y - 0.4) continue
      const ground = probeFloor(world, rapier, x, z, from.y)
      if (!ground || ground.y < 0.05 || !clearLanding([x, z])) continue
      const [u, v] = publicApproach([x, z])
      if (u !== x || v !== z) continue
      const y = ground.y + 0.02 + radius * (1 / ground.normal.y - 1)
      if (y > from.y + 0.65 || y < from.y - 0.4) continue
      const to = { x, y, z }
      const centre = { x, y: y + axisHeight, z }
      if (world.intersectionWithShape(centre, upright, shape, filter, undefined, undefined, player)) continue
      if (clearJump(to)) return to
    }
  }
}
