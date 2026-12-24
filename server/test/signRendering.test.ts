import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { build, disposeGroup } from '../../client/src/three/kit'
import { Panels } from '../../client/src/three/MarketPhoto'
import { SignBudget, signVisibility } from '../../client/src/three/signFaces'
import { beginTextureDetail } from '../../client/src/three/textureDetail'

function signs(model: T.Group) {
  return model.children.map((child) => {
    assert.ok(child instanceof T.Mesh && child.material instanceof T.MeshStandardMaterial)
    return child as T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>
  })
}

test('A double-sided sign paints its artwork once before the first side is drawn', (t) => {
  const style = { raised: true, height: 0.5, pixelsPerMetre: 300, font: 'Georgia' }
  const model = build((k) => {
    for (const yaw of [0, Math.PI]) k.sign(1, 3, 2, 2, 0.4, 'Mill Road', 'transparent', '#fff', yaw, style)
  })
  const [front, back] = signs(model)
  const { material } = front
  assert.equal(material, back.material)
  const map = material.map!
  assert.equal(map, material.emissiveMap)
  assert.equal(map.image, null)
  assert.equal(map.anisotropy, 12)
  assert.equal(material.alphaTest, 0.42)
  assert.ok(front.receiveShadow && !front.castShadow)
  style.font = 'Arial'

  const fills: string[] = []
  const ctx = {
    font: '',
    fillRect() {},
    measureText: () => ({ actualBoundingBoxAscent: 36, actualBoundingBoxDescent: 4 }),
    fillText: (text: string) => fills.push(text),
  }
  const canvas = { width: 0, height: 0, getContext: () => ctx }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'document')
    disposeGroup(model)
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera()
  for (const side of [back, front, back]) {
    side.material.onBeforeRender({} as T.WebGLRenderer, scene, camera, side.geometry, side, model)
    assert.equal(map.image, canvas)
    assert.equal(map.version, 1)
    assert.deepEqual(fills, ['Mill Road', 'Mill Road']) // Raised shadow and foreground
  }
  assert.deepEqual([canvas.width, canvas.height, ctx.font], [600, 120, '700 60px Georgia'])
})

test('A zoomed view upgrades both faces once and reuses the painted canvas', (t) => {
  t.after(beginTextureDetail())
  const model = build((k) => {
    for (const yaw of [0, Math.PI])
      k.sign(0, 0, 0, 2, 0.4, 'Shop', '#fff', '#222', yaw, { pixelsPerMetre: 300 })
  })
  let draws = 0
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({
      scale() {},
      fillRect() {},
      measureText: () => ({ actualBoundingBoxAscent: 35, actualBoundingBoxDescent: 3 }),
      fillText: () => draws++,
    }),
  }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'document')
    disposeGroup(model)
  })
  const [front, back] = signs(model)
  const map = front.material.map!
  const scene = new T.Scene()
  const renderer = {
    domElement: { height: 650 },
    getRenderTarget: () => null,
    xr: { isPresenting: false },
    info: { render: { frame: 1 } },
  } as T.WebGLRenderer
  const camera = new T.PerspectiveCamera(60)
  const draw = (side: typeof front, zoom: number) => {
    camera.position.z = side === front ? 36 : -36
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    side.geometry.computeBoundingSphere()
    side.material.onBeforeRender(renderer, scene, camera, side.geometry, side, model)
    assert.equal(side.material.map, map)
    assert.equal(map.image, canvas)
  }
  // The Boots emblem and its fascia use the same artwork on two materials.
  const emblem = new T.Mesh(front.geometry, new T.MeshStandardMaterial({ map }))
  emblem.material.onBeforeRender = front.material.onBeforeRender
  t.after(() => emblem.material.dispose())
  draw(front, 1)
  draw(front, 1)
  assert.deepEqual([canvas.width, canvas.height, draws, map.version], [150, 30, 1, 1])
  draw(back, 4)
  assert.equal(map.version, 1, 'The shared preview is still bound in this render')
  renderer.info.render.frame++
  draw(front, 1)
  draw(front, 1)
  draw(emblem, 1)
  assert.equal(emblem.material.onBeforeRender, T.Material.prototype.onBeforeRender)
  assert.deepEqual([canvas.width, canvas.height, draws, map.version], [600, 120, 2, 2])
})

test('A painted atlas sizes the preview for its panels, including cropped and repeated bays', (t) => {
  t.after(beginTextureDetail())
  const sizes: number[] = []
  const context = { scale() {} }
  const createElement = () => ({ getContext: () => context })
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement } })
  t.after(() => Reflect.deleteProperty(globalThis, 'document'))
  let target: T.WebGLRenderTarget | null = null
  const renderer = {
    domElement: { height: 1000 },
    getRenderTarget: () => target,
    xr: { isPresenting: false },
    info: { render: { frame: 1 } },
  } as T.WebGLRenderer
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(60)
  function makeBays(skew = 0) {
    const bays = new Panels(1024, 512)
    for (const x of [-18, 16])
      bays.patch(
        [
          [x, 0],
          [x + 2, 0],
        ],
        0,
        1,
        0,
        0.5,
        [0, 0, 512, 0, 512, 128, skew, 128]
      )
    const { map, onBeforeRender } = bays.paint((_, scale) => sizes.push(scale))
    const face = new T.Mesh(bays.geometry(), new T.MeshStandardMaterial({ map }))
    const model = new T.Group().add(face)
    face.geometry.computeBoundingSphere()
    face.material.onBeforeRender = onBeforeRender
    t.after(() => {
      map.dispose()
      face.material.dispose()
      face.geometry.dispose()
    })
    return (distance: number, zoom: number, scale = 1) => {
      face.scale.setScalar(scale)
      face.updateMatrixWorld()
      camera.position.z = distance
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      renderer.info.render.frame++
      face.material.onBeforeRender(renderer, scene, camera, face.geometry, face, model)
    }
  }
  const render = makeBays()
  render(220, 4)
  render(95, 1)
  // A reflection may draw a quarter of the target at unchanged pixel
  // density. Its narrower projection alone must not upgrade the sheet.
  target = new T.WebGLRenderTarget(1000, 1000)
  target.viewport.set(0, 375, 1000, 250)
  camera.setViewOffset(1000, 1000, 0, 375, 1000, 250)
  render(95, 1)
  assert.deepEqual(sizes, [0.25])
  camera.clearViewOffset()
  target.dispose()
  target = null
  render(95, 4)
  assert.deepEqual(sizes, [0.25, 1])
  makeBays()(220, 4, 2)
  makeBays()(30, 1)
  makeBays(8)(220, 4)
  assert.deepEqual(sizes, [0.25, 1, 1, 1, 1])
  // The repeated bays put the front of their bounding sphere about
  // 18 m ahead of the centre. Keep the preview at 21 m with sufficient
  // resolution. Approach and zoom must both restore the lettering.
  sizes.length = 0
  renderer.domElement.height = 560
  const walk = makeBays()
  walk(39, 1)
  walk(37, 1)
  const zoom = makeBays()
  zoom(39, 1)
  zoom(39, 4)
  assert.deepEqual(sizes, [0.25, 1, 0.25, 1])
})

test('First distant sign paints are bounded across blocks without delaying nearby or zoomed signs', (t) => {
  const budget = new SignBudget()
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 500)
  const street = build((k) => {
    for (let i = 0; i < 18; i++) k.sign(i * 0.3, 1, -100, 2, 0.4, String(i), '#222', '#fff')
  })
  const next = build((k) => {
    k.sign(1, 0, -90, 1, 1, 'far', '#111', '#fff')
    k.sign(1, 0, -4, 1, 1, 'near', '#111', '#fff')
  })
  t.after(() => {
    disposeGroup(street)
    disposeGroup(next)
  })
  const first = signVisibility(street),
    second = signVisibility(next)
  const tick = () => {
    budget.reset(camera)
    first(camera, false, budget)
    second(camera, false, budget)
  }
  tick()
  assert.equal(signs(street).filter((s) => s.visible).length, 8)
  assert.deepEqual(
    signs(next).map((s) => s.visible),
    [false, true]
  )
  for (const sign of signs(street)) if (sign.visible) sign.material.map!.image = { width: 128 }
  tick()
  assert.equal(signs(street).filter((s) => s.visible).length, 16)
  camera.zoom = 4
  camera.updateProjectionMatrix()
  tick()
  assert.ok([...signs(street), ...signs(next)].every((s) => s.visible))
})

test('Sign artwork stays local to each model and releases unseen materials without creating a canvas', () => {
  const tile = () =>
    build((k) => {
      for (const z of [0, 1]) k.sign(0, 2, z, 1, 0.3, 'Cambridge', '#000', '#fff')
      k.sign(0, 2, 2, 1, 0.3, 'Cambridge', '#000', '#fff', 0, { border: false })
      k.sign(0, 2, 3, 1, 0.3, 'Cambridge', '#000', '#aaa')
      k.sign(0, 2, 4, 2, 0.3, 'Cambridge', '#000', '#fff')
    })
  const a = tile()
  const b = tile()
  const materials = new Set(signs(a).map((mesh) => mesh.material))
  assert.equal(materials.size, 4)
  let released = 0
  for (const material of materials) {
    assert.equal(material.map!.image, null)
    material.map!.addEventListener('dispose', () => released++)
  }
  for (const mesh of signs(b)) assert.ok(!materials.has(mesh.material))
  disposeGroup(a)
  disposeGroup(b)
  assert.equal(released, 4)
})

test('Only back faces are skipped through transformed models, reflections and camera switches', (t) => {
  const model = build((k) => {
    k.at(4, 0, -3, Math.PI / 2, () => {
      for (const yaw of [0, Math.PI]) k.sign(0, 2, 0, 2, 0.4, 'A', '#000', '#fff', yaw, { vertical: true })
    })
  })
  t.after(() => disposeGroup(model))
  const update = signVisibility(model)
  const visible = () => model.children.map((mesh) => mesh.visible)
  const parent = new T.Group().add(model)
  parent.position.set(-140, 1, 70)
  parent.rotation.y = 0.42
  parent.scale.set(2, 1, 0.5)
  const camera = new T.PerspectiveCamera()
  const rig = new T.Group().add(camera)
  rig.position.set(6, 1, -9)
  function move(x: number, y: number) {
    const point = model.localToWorld(new T.Vector3(4 + x, y, -3))
    camera.position.copy(rig.worldToLocal(point))
    update(camera, false)
  }
  move(1, 1.62)
  assert.deepEqual(visible(), [true, false])
  move(1, -3.64)
  assert.deepEqual(visible(), [true, false])
  move(-0.005, 0)
  assert.deepEqual(visible(), [true, true])
  move(-1, 0)
  assert.deepEqual(visible(), [false, true])
  model.visible = false
  move(1, 0)
  assert.equal(model.visible, false)
  model.visible = true
  for (const alternate of [new T.OrthographicCamera(), new T.ArrayCamera(), camera]) {
    update(camera, false)
    assert.deepEqual(visible(), [true, false])
    update(alternate, alternate === camera)
    assert.deepEqual(visible(), [true, true])
  }
  parent.rotation.x = 0.2
  move(1, 0)
  assert.deepEqual(visible(), [true, true])
})
