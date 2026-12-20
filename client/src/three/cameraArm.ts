import type Rapier from '@dimforge/rapier3d-compat'
import { terrainHeight } from '@camwalk/shared'
import type { Vector3 } from 'three'

export const cameraRadius = 0.16

// Keep the avatar on the centre line even when a wall shortens the arm.
export function cameraArm(out: Vector3, forward: Vector3) {
  return out.set(0, 0.48, 0).addScaledVector(forward, -3.84)
}

// The open Cam has no floor collider. Looking up from a punt can swing
// the camera below water. Shorten the same swept arm to keep the ball
// above the datum without passing a closer wall or changing the look angle.
export function cameraReach(eyeY: number, armY: number, impact?: number) {
  const reach = impact === undefined ? 1 : Math.max(0, impact - 0.018)
  if (eyeY >= cameraRadius && eyeY + armY * reach < cameraRadius) return (cameraRadius - eyeY) / armY
  return reach
}

// Keep the player's capsule and the invisible jump guards out of the camera query.
export function sweepCamera(
  world: Rapier.World,
  rapier: typeof Rapier,
  eye: Vector3,
  arm: Vector3,
  ball?: Rapier.Ball,
  player?: Rapier.RigidBody
) {
  const flags = rapier.QueryFilterFlags.EXCLUDE_SENSORS
  const hit =
    ball &&
    world.castShape(eye, { x: 0, y: 0, z: 0, w: 1 }, arm, ball, 0, 1, true, flags, undefined, undefined, player)
  const reach = cameraReach(eye.y, arm.y, hit?.time_of_impact)
  // A sweep across several fine heightfield cells can skip the ground.
  // Confirm the lower edge only if the endpoint would enter the survey.
  // The physical ray respects cut banks and the open water below bridges.
  if (
    arm.y < 0 &&
    eye.y + arm.y * reach < terrainHeight(eye.x + arm.x * reach, eye.z + arm.z * reach) + cameraRadius
  ) {
    const ray = new rapier.Ray({ x: eye.x, y: eye.y - cameraRadius, z: eye.z }, arm)
    const floor = world.castRay(ray, reach, true, flags, undefined, undefined, player)
    if (floor) return cameraReach(eye.y, arm.y, floor.timeOfImpact)
  }
  return reach
}
