import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { frameReflection, RiverWindow } from '../../client/src/three/riverWindow'

const triangle = (...positions: number[][]) => positions.map(([x, y]) => new T.Vector3(x, y, 0))

test('A river sliver that straddles both side planes can still miss the corner of the view', () => {
  const view = new RiverWindow()
  const target = new T.WebGLRenderTarget(768, 480)
  const projection = new T.Matrix4()
  const outside = triangle([1.55, 0.7], [0.7, 1.55], [1.55, 1.55])
  const frustum = new T.Frustum().setFromProjectionMatrix(projection)
  for (const plane of frustum.planes) assert.ok(outside.some((v) => plane.distanceToPoint(v) > 0))
  assert.equal(view.visible(projection, outside, target), false)
  assert.equal(view.visible(projection, triangle([1.002, 0], [2, 0], [2, 1]), target), true)
  assert.equal(view.visible(projection, triangle([-5, -5], [5, -5], [0, 5]), target), true)
  target.dispose()
})

test('A partial river reflection keeps the depth, texture coordinates and density of the full pass', () => {
  const water = new Reflector(new T.PlaneGeometry(), { textureWidth: 768, textureHeight: 480 })
  water.rotation.x = -Math.PI / 2
  water.updateMatrixWorld()
  const target = water.getRenderTarget()
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  camera.position.set(0, 2.8, 10)
  camera.updateMatrixWorld()
  const points = triangle([-1, -1], [3, 0], [2, 3])
  const projection = new T.Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(water.matrixWorld)
  const view = new RiverWindow()
  assert.ok(view.visible(projection, points, target, camera))
  assert.ok(view.matches(camera))
  assert.ok(!view.matches(camera.clone()))
  const initial = target.viewport.clone()
  const full = new T.Matrix4()
  let scoped = false
  let invoked = 0
  const original = () => {
    invoked++
    full.copy(water.camera.projectionMatrix)
  }
  scene.onBeforeRender = original
  const gl = {
    xr: { enabled: false, isPresenting: false },
    shadowMap: { autoUpdate: true },
    state: { buffers: { depth: { setMask() {} } } },
    autoClear: true,
    getRenderTarget: () => null,
    setRenderTarget() {},
    render(scene: T.Scene, reflected: T.Camera) {
      scene.onBeforeRender(
        this as unknown as T.WebGLRenderer,
        scene,
        reflected,
        water.geometry,
        water.material as T.Material,
        new T.Group()
      )
      const { x, y, z: w, w: h } = target.viewport
      assert.equal(!target.viewport.equals(initial), scoped)
      for (const point of points) {
        const q = point.clone().applyMatrix4(water.matrixWorld).applyMatrix4(reflected.matrixWorldInverse)
        const a = q.clone().applyMatrix4(full)
        const b = q.applyMatrix4(reflected.projectionMatrix)
        assert.ok(Math.abs(a.z - b.z) < 1e-10)
        const u = ((1 + a.x) * target.width) / 2
        const v = ((1 + a.y) * target.height) / 2
        const real = point.clone().applyMatrix4(projection)
        assert.ok(Math.abs(u - ((1 - real.x) * target.width) / 2) < 1e-8)
        assert.ok(Math.abs(v - ((1 + real.y) * target.height) / 2) < 1e-8)
        assert.ok(Math.abs(x + ((1 + b.x) * w) / 2 - u) < 1e-8)
        assert.ok(Math.abs(y + ((1 + b.y) * h) / 2 - v) < 1e-8)
        assert.ok(Math.min(u - x, x + w - u) >= 0.009 * target.width + 1)
        assert.ok(Math.min(v - y, y + h - v) >= 0.0295 * target.height + 1)
      }
    },
  }
  const draw = (eye: T.Camera) =>
    water.onBeforeRender(
      gl as unknown as T.WebGLRenderer,
      scene,
      eye,
      water.geometry,
      water.material as T.Material,
      new T.Group()
    )
  frameReflection(water, view)
  scoped = true
  draw(camera)
  assert.equal(scene.onBeforeRender, original)
  assert.deepEqual(water.camera.projectionMatrix, full)
  assert.deepEqual(target.viewport, initial)
  scoped = false
  draw(camera.clone())
  gl.xr.isPresenting = true
  draw(camera)
  gl.xr.isPresenting = false
  assert.equal(invoked, 3)
  camera.zoom = 4
  camera.updateProjectionMatrix()
  assert.ok(!view.matches(camera))
  camera.zoom = 1
  camera.updateProjectionMatrix()
  assert.ok(view.matches(camera))
  view.reset()
  assert.ok(!view.matches(camera))
  camera.setViewOffset(1600, 900, 0, 0, 1100, 900)
  const offset = new T.Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(water.matrixWorld)
  assert.ok(view.visible(offset, points, target, camera))
  assert.ok(!view.matches(camera))
  camera.clearViewOffset()
  assert.ok(view.visible(projection, points, target, camera))
  assert.ok(view.matches(camera))
  // Interrupt the nested draw after its projection and viewport changed.
  const render = gl.render
  scoped = true
  gl.render = function (scene, reflected) {
    render.call(this, scene, reflected)
    throw Error('interrupted')
  }
  assert.throws(() => draw(camera), /interrupted/)
  assert.equal(scene.onBeforeRender, original)
  assert.deepEqual(water.camera.projectionMatrix, full)
  assert.deepEqual(target.viewport, initial)
  water.dispose()
  water.geometry.dispose()
})
