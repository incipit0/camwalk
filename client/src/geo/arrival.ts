import type { Pose } from '@camwalk/shared'
import { sameLevel } from '../three/motor'
import { walkHeight } from '../three/walkHeight'
import type { Vec2 } from './index'

// A teleport can go straight from a towpath to the street above.
// Ignore the much smaller vertical movement during a stride or jump.
export function sameMapPose(a: Pose, b: Pose) {
  return a.x === b.x && a.z === b.z && a.yaw === b.yaw && a.punt?.id === b.punt?.id && sameLevel(a.y, b.y)
}

// The nearest pavement may be well outside the pin's building. Ignore
// sub-cell errors but distinguish this from actually reaching the pin.
export function pinGap(end: Vec2, pin: Vec2) {
  const gap = Math.hypot(end[0] - pin[0], end[1] - pin[1])
  // Include the two-metre search ring after Rapier rounds the
  // coordinates to float32. Match the landing's millimetre precision.
  return gap > 2.001 ? Math.round(gap) : 0
}

// A short map distance can hide a substantial climb to the pin.
export function onPinLevel(feet: number, pin: Vec2) {
  return sameLevel(feet, walkHeight(...pin))
}

export function arrivalMessage({ x, y, z }: Pick<Pose, 'x' | 'y' | 'z'>, pin: Vec2, label: string) {
  // A safe stop can be directly above the pin. Use the same level
  // check as the map and report the full distance in that case.
  const gap = onPinLevel(y, pin)
    ? pinGap([x, z], pin)
    : Math.round(Math.hypot(x - pin[0], y - walkHeight(...pin), z - pin[1]))
  if (gap) return 'Stopped ' + gap + ' m from the pin on safe ground.'
  return label === 'Dropped pin' ? 'Arrived at your pin' : 'Arrived at ' + label
}
