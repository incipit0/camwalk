import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { build, disposeGroup, Kit } from '../../client/src/three/kit'
import { beginTextureDetail } from '../../client/src/three/textureDetail'

function drawState(mesh: T.InstancedMesh, camera: T.Camera, height = 720, xr = false, sun?: T.Camera) {
  const renderer = { domElement: { height }, xr: { isPresenting: xr } } as T.WebGLRenderer
  const scene = new T.Scene()
  const { geometry, material, parent, count } = mesh
  assert.ok(material instanceof T.Material && parent instanceof T.Group)
  camera.updateMatrixWorld()
  sun?.updateMatrixWorld()
  mesh.updateWorldMatrix(true, false)
  const full = { ...geometry.drawRange }
  if (sun) mesh.onBeforeShadow(renderer, scene, camera, sun, geometry, material, parent)
  else mesh.onBeforeRender(renderer, scene, camera, geometry, material, parent)
  const result = { range: { ...geometry.drawRange }, count: mesh.count }
  if (sun) mesh.onAfterShadow(renderer, scene, camera, sun, geometry, material, parent)
  else mesh.onAfterRender(renderer, scene, camera, geometry, material, parent)
  assert.deepEqual(geometry.drawRange, full)
  assert.equal(mesh.count, count)
  return result
}

function draw(mesh: T.InstancedMesh, camera: T.Camera, height = 720, xr = false) {
  return drawState(mesh, camera, height, xr).range
}

// Compare winding and all three attributes of every generated triangle
// against Three's own geometry, independent of the order of the faces.
function triangles(
  g: T.BufferGeometry,
  start: number,
  count: number,
  attributes = ['position', 'normal', 'uv']
) {
  const result: string[] = []
  for (let i = start; i < start + count; i += 3) {
    const values: number[] = []
    for (let j = i; j < i + 3; j++) {
      const index = g.index?.getX(j) ?? j
      for (const key of attributes) {
        const { array, itemSize } = g.attributes[key]
        values.push(...array.slice(index * itemSize, (index + 1) * itemSize))
      }
    }
    result.push(values.join(','))
  }
  return result.sort()
}

test('Distant tapered fittings reuse one index buffer and match closed cylinders with half the sides', (t) => {
  t.after(beginTextureDetail())
  for (const sides of [6, 8, 10, 12]) {
    const model = build((k) => {
      for (const x of [-140, 140])
        for (let i = 0; i < 1024; i++) k.cyl(x, 2, i / 100, 0.01, 0.02, 2, 'metal:#fff', sides, 0.8)
    })
    assert.equal(model.children.length, 2)
    const [a, b] = model.children
    assert.ok(a instanceof T.InstancedMesh && b instanceof T.InstancedMesh)
    const { geometry } = a
    assert.equal(geometry, b.geometry)
    assert.equal(geometry.index?.count, sides * 18)
    const full = new T.CylinderGeometry(0.5, 1, 1, sides)
    const reduced = new T.CylinderGeometry(0.5, 1, 1, sides / 2)
    const camera = new T.PerspectiveCamera(75, 16 / 9)
    camera.position.x = a.boundingSphere!.center.x
    assert.deepEqual(draw(b, camera), { start: sides * 12, count: sides * 6 })
    assert.deepEqual(draw(a, camera), { start: 0, count: sides * 12 })
    assert.deepEqual(triangles(geometry, 0, sides * 12), triangles(full, 0, sides * 12))
    assert.deepEqual(triangles(geometry, sides * 12, sides * 6), triangles(reduced, 0, sides * 6))
    assert.ok(a.castShadow && b.castShadow)
    let released = 0
    geometry.addEventListener('dispose', () => released++)
    disposeGroup(model)
    assert.equal(released, 1)
    full.dispose()
    reduced.dispose()
  }
})

test('The largest ball, world transform and drawing resolution bound the entire batch', (t) => {
  t.after(beginTextureDetail())
  const group = build((k) => {
    for (let i = 0; i < 50; i++) k.ball(0, 2, i / 100, 0.01, i === 49 ? 0.2 : 0.01, 0.01, '#fff')
  })
  const batch = group.children[0]
  assert.ok(batch instanceof T.InstancedMesh)
  const camera = new T.PerspectiveCamera(75, 16 / 9)
  const full = { start: 0, count: 240 }
  const reduced = { start: 240, count: 60 }
  camera.position.z = 210
  assert.deepEqual(draw(batch, camera), reduced)
  assert.deepEqual(draw(batch, camera, 1440), full)
  group.position.z = 100
  assert.deepEqual(draw(batch, camera), full)
  group.position.z = 0
  group.scale.setScalar(2)
  assert.deepEqual(draw(batch, camera), full)
  const original = new T.IcosahedronGeometry(1, 1)
  const low = new T.IcosahedronGeometry(1, 0)
  assert.deepEqual(triangles(batch.geometry, 0, 240), triangles(original, 0, 240))
  assert.deepEqual(triangles(batch.geometry, 240, 60, ['position']), triangles(low, 0, 60, ['position']))
  original.dispose()
  low.dispose()
  disposeGroup(group)
})

test('A walking reversal has hysteresis and zoom, stereo, mirror and overhead views keep full detail', (t) => {
  t.after(beginTextureDetail())
  const model = build((k) => {
    for (let i = 0; i < 100; i++) k.rod(0, 0, 0, 2, i / 100, 1, 0.01, 'metal:#fff')
  })
  const batch = model.children[0]
  assert.ok(batch instanceof T.InstancedMesh)
  const camera = new T.PerspectiveCamera(75, 16 / 9)
  const bounds = batch.boundingSphere!
  const full = { start: 0, count: 96 }
  const reduced = { start: 96, count: 48 }
  for (const [distance, expected] of [
    [71, reduced],
    [65, reduced],
    [61, full],
    [65, full],
    [100, reduced],
  ] as const) {
    camera.position.copy(bounds.center)
    camera.position.z += bounds.radius + distance
    assert.deepEqual(draw(batch, camera), expected)
  }
  camera.zoom = 4
  camera.updateProjectionMatrix()
  assert.deepEqual(draw(batch, camera), full)
  camera.zoom = 1
  camera.updateProjectionMatrix()
  assert.deepEqual(draw(batch, camera, 720, true), full)
  camera.projectionMatrix.elements[6] = 0.2
  assert.deepEqual(draw(batch, camera), full)
  assert.deepEqual(draw(batch, new T.OrthographicCamera()), full)
  disposeGroup(model)
})

test('Tools, exports, transparent panes, sparse and unsupported shapes keep their original geometry', (t) => {
  const populate = (k: Kit) => {
    railings(k)
    for (let i = 0; i < 100; i++) k.cyl(0, 1, i, 0.02, 0.02, 1, 'metal:#fff', 8)
  }
  const offline = build(populate)
  t.after(beginTextureDetail())
  const kit = new Kit('building')
  populate(kit)
  const skipped = build((k) => {
    railings(k, 'plateGlass:#fff')
    for (let i = 0; i < 100; i++) {
      k.cyl(0, 1, i, 0.02, 0.02, 1, 'plateGlass:#fff', 8)
      k.cyl(0, 1, i, 0, 0.02, 1, '#fff', 8)
      k.cyl(0, 1, i, 0.02, 0.02, 1, '#fff', 7)
      if (i < 8) k.ball(0, 1, i, 0.01, 0.01, 0.01, '#fff')
    }
  })
  for (const model of [offline, kit.finish(), skipped]) {
    for (const batch of model.children) {
      assert.ok(batch instanceof T.InstancedMesh)
      assert.equal(batch.geometry.drawRange.count, Infinity)
      assert.equal(batch.onBeforeRender, T.Object3D.prototype.onBeforeRender)
    }
    disposeGroup(model)
  }
})

// Three sightlines through the same unsorted set, with a short final group.
function railings(k: Kit, finish = 'metal:#fff') {
  for (let i = 0; i < 171; i++) {
    const x = i < 32 ? 0 : i < 64 ? 24 : i < 96 ? 8 : i < 128 ? 16 : 30
    k.box(x, (i % 8) / 10, -10, 0.1, 0.1, 0.1, finish)
  }
}

test('The street, zoom and sun keep independent ranges without moving an instance', (t) => {
  t.after(beginTextureDetail())
  const group = build(railings)
  t.after(() => disposeGroup(group))
  assert.equal(group.children.length, 1)
  const [batch] = group.children
  assert.ok(batch instanceof T.InstancedMesh)
  const initial = batch.instanceMatrix.array.slice()
  const camera = new T.PerspectiveCamera(90, 1, 0.1, 100)
  const sun = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  assert.equal(drawState(batch, camera).count, 96) // include the invisible middle group
  camera.zoom = 4
  camera.updateProjectionMatrix()
  assert.equal(drawState(batch, camera).count, 32)
  sun.position.x = 16
  assert.equal(drawState(batch, camera, 720, false, sun).count, 128)
  sun.position.x = 30
  assert.equal(drawState(batch, camera, 720, false, sun).count, 171)
  assert.equal(drawState(batch, camera).count, 32)
  group.position.x = -30
  assert.equal(drawState(batch, camera).count, 171)
  camera.rotation.y = Math.PI
  assert.equal(drawState(batch, camera).count, 0)
  assert.deepEqual(batch.instanceMatrix.array, initial)
  assert.equal(batch.instanceMatrix.version, 0)
})

test('Bounds include rotated rails and stay conservative on special passes and after edits', (t) => {
  t.after(beginTextureDetail())
  const group = build((k) => {
    railings(k)
    // Its centre is offscreen. A quarter turn puts the near end at x=9.
    k.box(12, 0, -10, 0.1, 0.1, 6, 'metal:#fff', 0, Math.PI / 2)
  })
  t.after(() => disposeGroup(group))
  const [batch] = group.children
  assert.ok(batch instanceof T.InstancedMesh)
  const camera = new T.PerspectiveCamera(90, 1, 0.1, 100)
  assert.equal(drawState(batch, camera).count, 172)
  camera.position.x = -2
  assert.equal(drawState(batch, camera).count, 96)
  for (const other of [new T.ArrayCamera(), new T.OrthographicCamera()])
    assert.equal(drawState(batch, other).count, 172)
  assert.equal(drawState(batch, camera, 720, true).count, 172)
  camera.projectionMatrix.elements[6] = 0.1
  assert.equal(drawState(batch, camera).count, 172)
  camera.updateProjectionMatrix()
  batch.count = 113
  assert.equal(drawState(batch, camera).count, 113)
  batch.count = 172
  batch.setMatrixAt(171, new T.Matrix4().makeTranslation(0, 0, -10))
  batch.instanceMatrix.needsUpdate = true
  assert.equal(drawState(batch, camera).count, 172)
  assert.equal(drawState(batch, camera, 720, false, new T.OrthographicCamera()).count, 172)
})
