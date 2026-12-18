import type { World, Collider, RigidBody } from '@dimforge/rapier3d-compat'
import { insetCityPoint, withinCity, type Pose } from '@camwalk/shared'

// The network pose is at the soles. Keep the small separation needed by
// Rapier inside the capsule transform, independent of the camera.
export const radius = 0.32,
  halfHeight = 0.53,
  clearance = 0.015
export const axisHeight = radius + halfHeight + clearance
export const standingEyeHeight = 1.62
export const gravity = -20
const maxStep = 0.29
const pavementHeight = 0.08
export function pedestrian(world: World) {
  const k = world.createCharacterController(clearance)
  k.setSlideEnabled(true)
  k.enableAutostep(maxStep, 0.19, false)
  k.enableSnapToGround(0.21)
  k.setMaxSlopeClimbAngle((42 * Math.PI) / 180)
  k.setMinSlopeSlideAngle((48 * Math.PI) / 180)
  k.setApplyImpulsesToDynamicBodies(true)
  k.setCharacterMass(68)
  let velocity = 0,
    grounded = false
  // A seam between wall triangles can register as ground in midair. For
  // elevated jumps, check the nearest surface just below the lower sphere's
  // centre, favouring the floor when the capsule is also touching a wall.
  function supported(p: Pose, capsule: Collider) {
    const foot = { x: p.x, y: p.y + radius, z: p.z }
    const hit = world.projectPoint(foot, false, undefined, undefined, capsule)
    if (!hit || hit.collider.isSensor() || hit.point.y > p.y + maxStep) return false
    return Math.hypot(foot.x - hit.point.x, foot.y - hit.point.y, foot.z - hit.point.z) <= radius + clearance
  }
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
      if (jump && grounded && (p.y < pavementHeight || supported(p, capsule))) velocity = 5.8
      velocity = Math.max(-30, velocity + gravity * dt)
      k.computeColliderMovement(capsule, { x: x * dt, y: velocity * dt, z: z * dt })
      const step = k.computedMovement(),
        base = body.translation()
      p.x = base.x + step.x
      p.z = base.z + step.z
      p.y = base.y + step.y - axisHeight
      // The outer pavements are level. A high contact at a rail joint
      // is not a landing, even when Rapier reports it as grounded.
      grounded = k.computedGrounded() && (p.y < pavementHeight || withinCity(p.x, p.z, radius + 0.15))
      if ((grounded && velocity < 0) || (velocity > 0 && step.y < velocity * dt - 0.002)) velocity = 0
      // Guard against a missed contact without changing ordinary wall slides.
      if (!withinCity(p.x, p.z, radius)) {
        const [x, z] = insetCityPoint(p.x, p.z, radius + clearance)
        step.x = x - base.x
        step.z = z - base.z
        p.x = x
        p.z = z
      }
      // Follow actual travel, including wall slides. Ignore idle contact jitter
      // and keep the last heading when blocked or looking around at rest.
      if ((x || z) && Math.hypot(step.x, step.z) > 0.02 * dt) p.bodyYaw = Math.atan2(-step.x, -step.z)
      body.setNextKinematicTranslation({ x: p.x, y: p.y + axisHeight, z: p.z })
      return grounded
    },
  }
}
