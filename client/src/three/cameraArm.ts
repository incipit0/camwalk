import type { Vector3 } from 'three'

// Keep the avatar on the centre line even when a wall shortens the arm.
export function cameraArm(out: Vector3, forward: Vector3) {
  return out.set(0, 0.48, 0).addScaledVector(forward, -3.84)
}
