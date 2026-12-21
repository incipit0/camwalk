import { poseDistance, teleportDistance, type Pose } from '@camwalk/shared'
import { visitorTeleports, lightRiseMs, lightFallMs } from './visitorTeleports'

type Spot = Pick<Pose, 'x' | 'y' | 'z'>
type Facing = Spot & { yaw?: number }

export function travelEffect(reducedMotion = () => false, onLift?: () => () => void) {
  const visitors = visitorTeleports(reducedMotion)
  let cancelLift: (() => void) | undefined
  let spot: (Spot & { progress: number }) | undefined
  let start: number | undefined
  let destination: { x: number; z: number; yaw: number } | undefined
  function visible(from: Spot, to: Spot) {
    return poseDistance(from, to) >= teleportDistance && !reducedMotion()
  }
  function clear() {
    cancelLift?.()
    cancelLift = undefined
    spot = undefined
    start = undefined
    destination = undefined
  }
  return {
    visitors,
    clear,
    get active() {
      return !!spot
    },
    get rising() {
      return !!destination
    },
    get destination() {
      return destination
    },
    rise(from: Facing, to: Facing, now: number) {
      if (destination || !visible(from, to)) return false
      spot = { x: from.x, y: from.y, z: from.z, progress: 0 }
      destination = { x: to.x, z: to.z, yaw: to.yaw ?? from.yaw ?? 0 }
      start = now
      cancelLift = onLift?.()
      return true
    },
    waiting(now: number) {
      if (!destination || start === undefined) return false
      // Allow a draw at the top before the next physics step changes place.
      // A suspended or unavailable renderer must not block the move.
      return spot?.progress !== 1 && now - start < lightRiseMs + 100
    },
    land(from: Spot, to: Spot) {
      // The move packet finishes the lift. Only an interrupted trip sends a cancellation.
      cancelLift = undefined
      clear()
      if (!visible(from, to)) return false
      // The player's pose is mutable. Leave the light on the paving if they move.
      spot = { x: to.x, y: to.y, z: to.z, progress: 1 }
      return true
    },
    // Run the same column in reverse, starting on the first actual draw at
    // the destination. Streaming time never eats into the descent.
    sample(now: number) {
      if (!spot) return
      start ??= now
      const elapsed = now - start
      if (destination) spot.progress = Math.min(1, elapsed / lightRiseMs)
      else {
        if (elapsed >= lightFallMs) return clear()
        spot.progress = 1 - elapsed / lightFallMs
      }
      return spot
    },
  }
}
