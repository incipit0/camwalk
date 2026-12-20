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
