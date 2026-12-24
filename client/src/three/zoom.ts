import { MathUtils, type Camera, type PerspectiveCamera, type OrthographicCamera } from 'three'

function limitZoom(value: number) {
  return value < 1.000001 ? 1 : Math.min(4, value)
}

// A typical wheel tick is 100 pixels or 3 lines. Three ticks double the
// focal length. Keep fractional trackpad deltas so reversing feels symmetric.
export function wheelZoom(current: number, event: Pick<WheelEvent, 'deltaMode' | 'deltaY'>) {
  const unit = event.deltaMode === 1 ? 100 / 3 : event.deltaMode === 2 ? 300 : 1
  return limitZoom(current * 2 ** ((-event.deltaY * unit) / 300))
}

type Contact = Pick<PointerEvent, 'pointerId' | 'pointerType' | 'clientX' | 'clientY'>

function span(a: Contact, b: Contact) {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}

// Only pointers that start on the scene participate. A thumb on the movement
// stick can stay down throughout a drag or a pinch.
export function cameraGesture(
  look: (dx: number, dy: number, touch: boolean) => void,
  zoom: (value: number) => void
) {
  let primary: Contact | undefined
  let secondary: Contact | undefined
  let startSpan = 0
  let startZoom = 1
  return {
    start(e: Contact, currentZoom: number) {
      if (!primary) primary = e
      else if (
        !secondary &&
        primary.pointerType === 'touch' &&
        e.pointerType === 'touch' &&
        primary.pointerId !== e.pointerId
      ) {
        secondary = e
        startSpan = span(primary, e)
        startZoom = currentZoom
      }
    },
    move(e: Contact) {
      if (!primary) return
      if (e.pointerId === primary.pointerId) {
        if (!secondary)
          look(e.clientX - primary.clientX, e.clientY - primary.clientY, e.pointerType === 'touch')
        primary = e
      } else if (e.pointerId === secondary?.pointerId) secondary = e
      else return
      if (secondary) {
        const distance = span(primary, secondary)
        if (startSpan < 1) startSpan = distance
        else zoom(limitZoom((startZoom * distance) / startSpan))
      }
    },
    end(id: number) {
      // Resume looking from the surviving finger's most recent position.
      if (primary?.pointerId === id) {
        primary = secondary
        secondary = undefined
      } else if (secondary?.pointerId === id) secondary = undefined
    },
    reset() {
      primary = secondary = undefined
    },
  }
}

// Decide texture detail for the intended view. Windows at the
// edge can otherwise start full downloads during a single wheel tick.
const zoomScale = new WeakMap<Camera, number>()
export function detailScale(camera: Camera) {
  return zoomScale.get(camera) ?? 1
}

// A lens adjustment leaves the reticle's ray and the third-person camera
// collision sweep untouched. The avatar naturally moves out toward the edge.
export function focusLens(camera: PerspectiveCamera | OrthographicCamera, target: number, dt: number) {
  if (camera.zoom === target) {
    zoomScale.delete(camera)
    return
  }
  const value = MathUtils.damp(camera.zoom, target, 21, dt)
  camera.zoom = Math.abs(value - target) < 0.001 ? target : value
  zoomScale.set(camera, target / camera.zoom)
  camera.updateProjectionMatrix()
}
