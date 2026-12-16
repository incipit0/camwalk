import type { Vector3 } from 'three'

// Both framings share the same view direction and movement basis. Only the
// lateral position changes. Rapier shortens this whole vector at a wall.
export function cameraArm(
  out: Vector3,
  forward: Vector3,
  yaw: number,
  aspect: number,
  side: number,
  third: number
) {
  const offset = 1.07 * Math.min(1, aspect) * side
  return out
    .set(Math.cos(yaw) * offset, 0.48, -Math.sin(yaw) * offset)
    .addScaledVector(forward, -3.84)
    .multiplyScalar(third)
}
