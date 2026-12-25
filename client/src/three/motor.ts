import type { World, Collider, RigidBody } from '@dimforge/rapier3d-compat'
import {
  insetCityPoint,
  millStair,
  millStairHeight,
  terrainHeight,
  withinCity,
  type Pose,
} from '@camwalk/shared'
import { regionalDeckHeight } from './regional/bridgeDecks'
import { anchorSteps } from './bridgeProfile'
import { nearGround } from './nearGround'
import { pavementLift } from './pavementHeight'

// The network pose is at the soles. Keep the small separation needed by
// Rapier inside the capsule transform, independent of the camera.
export const radius = 0.32,
  halfHeight = 0.53,
  clearance = 0.015
export const axisHeight = radius + halfHeight + clearance
export const standingEyeHeight = 1.62
export const gravity = -20

// Allow steps, uneven paving and a jump. Two walkable levels sharing
// the same map coordinates must be separated by at least one capsule.
export function sameLevel(a: number, b: number) {
  return Math.abs(a - b) < 2 * axisHeight
}

const maxStep = 0.29
const jumpSpeed = 5.8
const jumpBoostStart = 0.1
const jumpBoostEnd = 0.28
const jumpBoostAcceleration = 16
const climbAngle = (42 * Math.PI) / 180
const climbNormal = Math.cos(climbAngle)
const pavementHeight = 0.08
const kerbThreshold = 2 * clearance
// The capsule touches a steep stair ramp uphill of its centre. Allow
// that small vertical offset when continuing an existing descent.
// At 12.8 m/s one tick on the Mill stair drops 11.4 cm, plus clearance.
const contactTolerance = 0.13
const slopeHeight = (x: number, z: number) =>
  regionalDeckHeight(x, z) ??
  anchorSteps.heightAt(x, z) ??
  millStairHeight(x, z, millStair.approach) ??
  terrainHeight(x, z)
export function pedestrian(world: World) {
  const k = world.createCharacterController(clearance)
  k.setSlideEnabled(true)
  k.enableAutostep(maxStep, 0.19, false)
  k.enableSnapToGround(0.21)
  k.setMaxSlopeClimbAngle(climbAngle)
  k.setMinSlopeSlideAngle((48 * Math.PI) / 180)
  k.setApplyImpulsesToDynamicBodies(true)
  k.setCharacterMass(68)
  let velocity = 0,
    grounded = false,
    descending = false
  let jumpHoldTime: number | undefined
  const footing = { x: 0, y: 0, z: 0 }
  let latest: Pick<Pose, 'x' | 'y' | 'z'> | undefined
  function reset() {
    velocity = 0
    grounded = false
    descending = false
    jumpHoldTime = undefined
    latest = undefined
  }
  function place(body: RigidBody, p: Pose) {
    reset()
    nearGround(world, p.x, p.z)
    const centre = { x: p.x, y: p.y + axisHeight, z: p.z }
    body.setEnabled(true)
    body.setTranslation(centre, true)
    body.setNextKinematicTranslation(centre)
  }
  // A seam between wall triangles can register as ground in midair. For
  // elevated jumps, check the nearest surface just below the lower sphere's
  // centre, favouring the floor when the capsule is also touching a wall.
  function supported(p: Pose, capsule: Collider) {
    const foot = { x: p.x, y: p.y + radius, z: p.z }
    const hit = world.projectPoint(foot, false, undefined, undefined, capsule)
    if (!hit || hit.collider.isSensor() || hit.point.y > p.y + maxStep) return false
    // Rapier can briefly lose contact on a downhill stride. Allow a
    // centimetre of extra separation only when confirming that step.
    const reach = radius + clearance + (grounded ? 0 : 0.01)
    return Math.hypot(foot.x - hit.point.x, foot.y - hit.point.y, foot.z - hit.point.z) <= reach
  }
  return {
    reset,
    place,
    dispose() {
      world.removeCharacterController(k)
    },
    move(
      body: RigidBody,
      capsule: Collider,
      p: Pose,
      x: number,
      z: number,
      jump: boolean | 'variable',
      held = true
    ) {
      const dt = world.timestep
      nearGround(world, p.x, p.z)
      if (
        jump &&
        (grounded || descending) &&
        ((grounded && Math.abs(p.y - terrainHeight(p.x, p.z)) < pavementHeight) || supported(p, capsule))
      ) {
        velocity = jumpSpeed
        jumpHoldTime = jump === 'variable' ? 0 : undefined
      }
      // The first part of the jump uses the normal arc. Holding the controller
      // button past a tap reduces gravity for a short part of the ascent.
      let boostTime = 0
      if (jumpHoldTime !== undefined) {
        if (held && velocity > 0 && jumpHoldTime < jumpBoostEnd) {
          const next = jumpHoldTime + dt
          boostTime = Math.max(0, Math.min(next, jumpBoostEnd) - Math.max(jumpHoldTime, jumpBoostStart))
          jumpHoldTime = next
        } else jumpHoldTime = undefined
      }
      velocity = Math.max(-30, velocity + gravity * dt + jumpBoostAcceleration * boostTime)
      const dx = x * dt,
        dz = z * dt
      let dy = velocity * dt
      // A sprint off a kerb onto a downhill street can outrun gravity
      // just like a descent onto a stair. Ask Rapier for the drop within
      // this step only while in contact with the same surface.
      let leavingKerb = false
      const following = grounded || descending
      descending = false
      if (following && velocity < 0 && (dx || dz)) {
        const floor = slopeHeight(p.x, p.z)
        if (Math.abs(p.y - floor) < contactTolerance) {
          const next = slopeHeight(p.x + dx, p.z + dz)
          // One sprint step can cross a narrow kerb. Check the next
          // slab only when starting above the road.
          const fall = p.y - next
          leavingKerb =
            grounded &&
            p.y - floor > kerbThreshold &&
            fall > kerbThreshold &&
            fall - pavementLift(p.x + dx, p.z + dz) > kerbThreshold
          // Carry contact across the level apron too. Stepping onto the
          // last row of setts can leave the capsule airborne for a tick.
          if (next <= floor && fall < maxStep) {
            descending = true
            dy += next - (grounded ? floor : p.y)
          }
        }
      }
      k.computeColliderMovement(capsule, { x: dx, y: dy, z: dz })
      const step = k.computedMovement(),
        base = body.translation()
      let contact = k.computedGrounded()
      // A diagonal stride can catch an internal edge and lift the foot.
      // Conversely a snap to the road can miss a kerb under the side of
      // the foot. Sweep from the higher end of the stride in both cases.
      const drop = leavingKerb && step.y > -pavementHeight
      if (velocity < 0 && (step.y > clearance || drop) && (x || z)) {
        const rise = Math.max(0, step.y)
        const end = { x: base.x + step.x, y: base.y + rise, z: base.z + step.z }
        const rotation = capsule.rotation()
        const down = world.castShape(
          end,
          rotation,
          { x: 0, y: -1, z: 0 },
          capsule.shape,
          clearance,
          rise + (drop ? pavementHeight : clearance),
          true,
          undefined,
          undefined,
          capsule
        )
        if (down && down.normal1.y >= climbNormal && !down.collider.isSensor()) {
          const landing = rise - down.time_of_impact
          // At a shallow crossing the capsule can already touch the lip.
          // A sweep can then find the road below it. Accept the correction
          // only if the whole capsule still fits beside the kerb.
          end.y = base.y + landing
          if (
            landing !== step.y &&
            !world.intersectionWithShape(end, rotation, capsule.shape, undefined, undefined, capsule)
          ) {
            step.y = landing
            contact = true
          }
        }
      }
      // On a slope, repeated tiny gravity corrections can move an idle
      // walker several centimetres downhill. Keep querying each step so
      // a jump, moving prop or loss of support still takes effect.
      if (!x && !z && grounded && contact && velocity < 0 && Math.hypot(step.x, step.y, step.z) < 0.00025)
        step.x = step.y = step.z = 0
      p.x = base.x + step.x
      p.z = base.z + step.z
      p.y = base.y + step.y - axisHeight
      // The surveyed city and its landing decks lie above the river.
      // A walker below the water has missed a bank or a mesh join. Never
      // reuse a position from before a warp, teleport or boarding.
      if (p.y < -0.5 && latest && !p.punt && !p.seated && !contact) {
        Object.assign(p, footing)
        place(body, p)
        return false
      }
      // Near the perimeter, a high contact at a rail joint is not a
      // landing. Measure this clearance above the terrain at the joint.
      grounded =
        contact && (p.y < terrainHeight(p.x, p.z) + pavementHeight || withinCity(p.x, p.z, radius + 0.15))
      if ((grounded && velocity < 0) || (velocity > 0 && step.y < velocity * dt - 0.002)) velocity = 0
      // Guard against a missed contact without changing ordinary wall slides.
      if (!withinCity(p.x, p.z, radius)) {
        const [x, z] = insetCityPoint(p.x, p.z, radius + clearance)
        step.x = x - base.x
        step.z = z - base.z
        p.x = x
        p.z = z
      }
      if (grounded && velocity === 0 && !p.punt && !p.seated && p.y >= 0) {
        // The last capsule contact can overhang a ledge by its full
        // radius. Keep the preceding supported sample on solid ground.
        if (!latest) {
          latest = { x: p.x, y: p.y, z: p.z }
          Object.assign(footing, latest)
        } else if ((p.x - latest.x) ** 2 + (p.z - latest.z) ** 2 > (radius + clearance * 2) ** 2) {
          Object.assign(footing, latest)
          latest.x = p.x
          latest.y = p.y
          latest.z = p.z
        }
      }
      // Follow actual travel, including wall slides. Ignore idle contact jitter
      // and keep the last heading when blocked or looking around at rest.
      if ((x || z) && Math.hypot(step.x, step.z) > 0.02 * dt) p.bodyYaw = Math.atan2(-step.x, -step.z)
      body.setNextKinematicTranslation({ x: p.x, y: p.y + axisHeight, z: p.z })
      return grounded
    },
  }
}
