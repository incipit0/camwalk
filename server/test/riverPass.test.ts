import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { registerMirror, renderLandscape } from '../../client/src/three/riverWindow'

test('Street and river share a light state, matrix update and sun map', () => {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera()
  camera.position.y = 2
  const water = new Reflector(new T.PlaneGeometry())
  water.rotation.x = -Math.PI / 2
  scene.add(water)
  const original = water.onBeforeRender
  const street = new T.WebGLRenderTarget(320, 240)
  const group = new T.Group()
  let target = street
  const views: T.Camera[] = []
  const passes: string[] = []
  let depth = 0
  let interrupt = false
  const observe = (gl: T.WebGLRenderer, world: T.Scene, eye: T.Camera) => views.push(eye)
  scene.onBeforeRender = observe
  // Match the ordering of WebGLRenderer's public hooks around list creation.
  // Reflector itself handles its camera, visibility and render target changes.
  const driver = {
    xr: { enabled: true, isPresenting: false },
    shadowMap: { enabled: true, autoUpdate: true, needsUpdate: false },
    state: { buffers: { depth: { setMask() {} } } },
    getRenderTarget: () => target,
    setRenderTarget: (next: T.WebGLRenderTarget) => (target = next),
    render(world: T.Scene, eye: T.Camera) {
      if (world.matrixWorldAutoUpdate) {
        passes.push('update')
        world.updateMatrixWorld()
      }
      eye.updateMatrixWorld()
      Reflect.apply(world.onBeforeRender, world, [gl, world, eye, target])
      const kind = eye === water.camera ? 'water' : 'street'
      assert.equal(target, kind === 'water' ? water.getRenderTarget() : street)
      if (interrupt && kind === 'water') throw Error('interrupted')
      if (this.shadowMap.autoUpdate || this.shadowMap.needsUpdate) {
        passes.push('sun')
        this.shadowMap.needsUpdate = false
      }
      passes.push(kind + depth++)
      if (water.visible)
        water.onBeforeRender(gl, world, eye, water.geometry, water.material as T.Material, group)
      depth--
    },
  }
  const gl = driver as unknown as T.WebGLRenderer
  const unregister = registerMirror(scene, water)
  function draw(...expected: string[]) {
    passes.length = views.length = 0
    renderLandscape(gl, scene, camera)
    assert.deepEqual(passes, expected)
    assert.equal(views[0], camera)
    assert.equal(views.length, expected.includes('water0') || expected.includes('water1') ? 2 : 1)
    if (views.length > 1) assert.equal(views[1], water.camera)
    assert.equal(scene.onBeforeRender, observe)
    assert.equal(water.onBeforeRender, original)
  }
  draw('update', 'sun', 'water0', 'street0')
  assert.equal(water.camera.position.y, -2)
  assert.equal(driver.shadowMap.autoUpdate, true)
  driver.shadowMap.autoUpdate = false
  draw('update', 'water0', 'street0')
  driver.shadowMap.needsUpdate = true
  draw('update', 'sun', 'water0', 'street0')
  assert.equal(driver.shadowMap.autoUpdate, false)
  driver.shadowMap.autoUpdate = true
  water.visible = false
  draw('update', 'sun', 'street0')
  water.visible = true
  driver.xr.isPresenting = true
  draw('update', 'sun', 'street0', 'update', 'water1')
  driver.xr.isPresenting = false
  camera.layers.enable(2)
  draw('update', 'sun', 'street0', 'update', 'water1')
  camera.layers.disable(2)
  interrupt = true
  assert.throws(() => draw(), /interrupted/)
  assert.equal(scene.matrixWorldAutoUpdate, true)
  assert.equal(driver.xr.enabled, true)
  assert.equal(driver.shadowMap.autoUpdate, true)
  assert.equal(target, street)
  assert.equal(water.visible, true)
  assert.equal(water.onBeforeRender, original)
  assert.equal(scene.onBeforeRender, observe)
  interrupt = false
  draw('update', 'sun', 'water0', 'street0')
  unregister()
  draw('update', 'sun', 'street0', 'update', 'water1')
  water.geometry.dispose()
  water.dispose()
  street.dispose()
})
