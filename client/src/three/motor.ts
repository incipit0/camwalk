import type { World, Collider, RigidBody } from '@dimforge/rapier3d-compat'
import type { Pose } from '@camwalk/shared'

// The network pose is at the soles. Keep the small separation needed by
// Rapier inside the capsule transform, independent of the camera.
export const radius = 0.32,
  halfHeight = 0.53,
  clearance = 0.015
export const axisHeight = radius + halfHeight + clearance
export const standingEyeHeight = 1.62
export const gravity = -20
export function pedestrian(world: World) {
  const k = world.createCharacterController(clearance)
  k.setSlideEnabled(true)
  k.enableAutostep(0.29, 0.19, false)
  k.enableSnapToGround(0.21)
  k.setMaxSlopeClimbAngle((42 * Math.PI) / 180)
  k.setMinSlopeSlideAngle((48 * Math.PI) / 180)
  k.setApplyImpulsesToDynamicBodies(true)
  k.setCharacterMass(68)
  let velocity = 0,
    grounded = false
  return {
    reset() {
      velocity = 0
      grounded = false
    },
    place(body: RigidBody, p: Pose) {
      velocity = 0
      grounded = false
      const centre = { x: p.x, y: p.y + axisHeight, z: p.z }
      body.setEnabled(true)
      body.setTranslation(centre, true)
      body.setNextKinematicTranslation(centre)
    },
    dispose() {
      world.removeCharacterController(k)
    },
    move(body: RigidBody, capsule: Collider, p: Pose, x: number, z: number, jump: boolean) {
      const dt = world.timestep
      if (jump && grounded) velocity = 5.8
      velocity = Math.max(-30, velocity + gravity * dt)
      k.computeColliderMovement(capsule, { x: x * dt, y: velocity * dt, z: z * dt })
      const step = k.computedMovement(),
        base = body.translation()
      grounded = k.computedGrounded()
      if ((grounded && velocity < 0) || (velocity > 0 && step.y < velocity * dt - 0.002)) velocity = 0
      p.x = base.x + step.x
      p.z = base.z + step.z
      p.y = base.y + step.y - axisHeight
      // Follow actual travel, including wall slides. Ignore idle contact jitter
      // and keep the last heading when blocked or looking around at rest.
      if ((x || z) && Math.hypot(step.x, step.z) > 0.02 * dt) p.bodyYaw = Math.atan2(-step.x, -step.z)
      body.setNextKinematicTranslation({ x: p.x, y: p.y + axisHeight, z: p.z })
      return grounded
    },
  }
}
