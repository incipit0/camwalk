import { MathUtils, type PerspectiveCamera, type OrthographicCamera } from 'three'

// A typical wheel tick is 100 pixels or 3 lines. Three ticks double the
// focal length. Keep fractional trackpad deltas so reversing feels symmetric.
export function wheelZoom(current: number, event: Pick<WheelEvent, 'deltaMode' | 'deltaY'>) {
  const unit = event.deltaMode === 1 ? 100 / 3 : event.deltaMode === 2 ? 300 : 1
  const next = current * 2 ** ((-event.deltaY * unit) / 300)
  return next < 1.000001 ? 1 : Math.min(4, next)
}

// A lens adjustment leaves the reticle's ray and the third-person camera
// collision sweep untouched. The avatar naturally moves out toward the edge.
export function focusLens(camera: PerspectiveCamera | OrthographicCamera, target: number, dt: number) {
  if (camera.zoom === target) return
  const value = MathUtils.damp(camera.zoom, target, 21, dt)
  camera.zoom = Math.abs(value - target) < 0.001 ? target : value
  camera.updateProjectionMatrix()
}
