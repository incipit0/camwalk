import * as T from 'three'
import type { Reflector } from 'three/examples/jsm/objects/Reflector.js'

// Clip to the part of the water mesh actually in the camera's frustum.
// The river triangulator can produce long slivers which straddle every
// plane and still miss the screen. Each plane can add at most one corner.
export class RiverWindow {
  private frustum = new T.Frustum()
  private source = Array.from({ length: 9 }, () => new T.Vector3())
  private output = Array.from({ length: 9 }, () => new T.Vector3())
  private bounds = new T.Box3()
  private eye?: T.Camera
  private pose = new T.Matrix4()
  private lens = new T.Matrix4()
  readonly crop = new T.Matrix4()
  readonly viewport = new T.Vector4()

  reset() {
    this.eye = undefined
  }

  matches(camera: T.Camera) {
    return (
      camera === this.eye && this.pose.equals(camera.matrixWorld) && this.lens.equals(camera.projectionMatrix)
    )
  }

  private clip(start: number, vertices: T.Vector3[]) {
    let n = 3
    for (let j = 0; j < n; j++) this.source[j].copy(vertices[start + j])
    for (const plane of this.frustum.planes) {
      let count = 0
      let a = this.source[n - 1]
      let da = plane.distanceToPoint(a) + 0.01
      for (let i = 0; i < n; ++i) {
        const b = this.source[i]
        const db = plane.distanceToPoint(b) + 0.01
        if (da < 0 !== db < 0) this.output[count++].lerpVectors(a, b, da / (da - db))
        if (db >= 0) this.output[count++].copy(b)
        a = b
        da = db
      }
      if (!count) return 0
      n = count
      const tmp = this.source
      this.source = this.output
      this.output = tmp
    }
    return n
  }

  visible(projection: T.Matrix4, vertices: T.Vector3[], target: T.WebGLRenderTarget, camera?: T.Camera) {
    const p = camera?.projectionMatrix.elements
    // The screen-to-reflection symmetry below requires a centred lens.
    // Off-axis and very close views still benefit from exact clipping.
    const eye =
      camera instanceof T.PerspectiveCamera &&
      camera.near > 0.01 &&
      p &&
      !p[8] &&
      !p[9] &&
      !p[2] &&
      !p[6] &&
      !p[1] &&
      !p[4]
        ? camera
        : undefined
    this.eye = undefined
    this.frustum.setFromProjectionMatrix(projection)
    this.bounds.makeEmpty()
    for (let start = 0; start < vertices.length; start += 3) {
      const count = this.clip(start, vertices)
      if (!count) continue
      if (!eye) return true
      for (let i = 0; i < count; ++i) this.bounds.expandByPoint(this.source[i].applyMatrix4(projection))
    }
    if (this.bounds.isEmpty()) return false

    // Reflection reverses the horizontal screen coordinate. Ripple noise
    // lies in [-0.5, 0.5], so include .009 and .0295 plus filtering guards.
    const { min, max } = this.bounds
    const { width, height } = target
    const x = Math.max(0, Math.floor((0.5 - 0.5 * max.x - 0.01) * width) - 2)
    const y = Math.max(0, Math.floor((0.5 + 0.5 * min.y - 0.03) * height) - 2)
    const w = Math.min(width, Math.ceil((0.5 - 0.5 * min.x + 0.01) * width) + 2) - x
    const h = Math.min(height, Math.ceil((0.5 + 0.5 * max.y + 0.03) * height) + 2) - y
    if (eye && w > 0 && h > 0 && w * h < 0.8 * width * height) {
      this.viewport.set(x, y, w, h)
      this.crop.makeScale(width / w, height / h, 1)
      this.crop.setPosition((width - 2 * x - w) / w, (height - 2 * y - h) / h, 0)
      this.eye = eye
      this.pose.copy(eye.matrixWorld)
      this.lens.copy(eye.projectionMatrix)
    }
    return true
  }
}

// Keep the original texture coordinates and pixel density. Narrow the
// virtual frustum after Reflector computes its projection onto the Cam,
// before Three builds the nested render list. Leave both depth planes alone.
export function frameReflection(water: Reflector, view: RiverWindow) {
  const reflect = water.onBeforeRender
  const target = water.getRenderTarget()
  const viewport = new T.Vector4()
  const projection = new T.Matrix4()
  water.onBeforeRender = function (...args) {
    const [renderer, scene, camera] = args
    if (!view.matches(camera) || !scene.isScene || renderer.xr.isPresenting || camera instanceof T.ArrayCamera)
      return reflect.apply(this, args)
    const before = scene.onBeforeRender
    viewport.copy(target.viewport)
    target.viewport.copy(view.viewport)
    let cropped = false
    scene.onBeforeRender = function (...pass) {
      before.apply(this, pass)
      if (pass[2] === water.camera) {
        projection.copy(water.camera.projectionMatrix)
        water.camera.projectionMatrix.premultiply(view.crop)
        cropped = true
      }
    }
    try {
      reflect.apply(this, args)
    } finally {
      target.viewport.copy(viewport)
      if (cropped) water.camera.projectionMatrix.copy(projection)
      scene.onBeforeRender = before
    }
  }
}
