import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { WebGLProperties } from 'three/src/renderers/webgl/WebGLProperties.js'
import { WebGLRenderLists } from 'three/src/renderers/webgl/WebGLRenderLists.js'
import { makeRiverMirror } from '../../client/src/three/River'
import { nearRiver } from '../../client/src/three/streetFrustum'

const renderer = (supported?: string) =>
  ({ extensions: { has: (name: string) => name === supported } }) as T.WebGLRenderer

test('The river mirror uses a renderable colour attachment on a direct WebGL canvas', () => {
  for (const supported of [undefined, 'EXT_color_buffer_float', 'EXT_color_buffer_half_float']) {
    const { mirror } = makeRiverMirror(renderer(supported))
    assert.equal(mirror.getRenderTarget().texture.type, supported ? T.HalfFloatType : T.UnsignedByteType)
    mirror.dispose()
    mirror.geometry.dispose()
  }
})

test('Turning away from the Cam releases only the idle reflection and returning enables it again', () => {
  const { mirror, update } = makeRiverMirror(renderer('EXT_color_buffer_float'))
  const scene = new T.Scene()
  scene.add(mirror)
  const camera = new T.PerspectiveCamera(75, 1100 / 650, 0.08, 310)
  camera.position.set(-111, 1.65, 216)
  const renderLists = new WebGLRenderLists(new WebGLProperties())
  const gl = { renderLists, xr: { isPresenting: false } } as T.WebGLRenderer
  function look(yaw: number) {
    camera.rotation.set(-0.12, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    update({ camera, gl, scene })
    return mirror.visible
  }

  // Each pass retains the previous frame's draw items until its next finish.
  const main = renderLists.get(scene, 0)
  const reflection = renderLists.get(scene, 1)
  const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())
  assert.ok(look(Math.PI / 2))
  for (const list of [main, reflection]) {
    list.init()
    list.push(mesh, mesh.geometry, mesh.material, 0, 0, null)
    list.finish()
  }
  const reflected = reflection.opaque[0]
  assert.ok(look(Math.PI / 2))
  assert.equal(reflected.object, mesh)
  assert.ok(!look(-Math.PI / 2))
  assert.equal(main.opaque[0].object, mesh)
  assert.equal(reflection.opaque.length, 0)
  assert.equal(reflected.object, null)
  assert.equal(reflected.geometry, null)
  assert.equal(reflected.material, null)
  assert.ok(look(Math.PI / 2))

  reflection.init()
  reflection.push(mesh, mesh.geometry, mesh.material, 0, 0, null)
  reflection.finish()
  camera.position.set(1334, 1.65, 1076)
  assert.ok(!look(Math.PI / 2))
  assert.equal(reflection.opaque.length, 0)
  assert.equal(main.opaque[0].object, mesh)

  // A single view cannot rule out water in another eye. Orthographic
  // survey tiles always use the distant surface, including at the bank.
  const stereo = new T.ArrayCamera()
  stereo.position.set(-111, 1.65, 216)
  stereo.rotation.y = -Math.PI / 2
  stereo.updateMatrixWorld()
  update({ camera: stereo, gl, scene })
  assert.ok(mirror.visible)
  const atlas = new T.OrthographicCamera()
  atlas.position.copy(stereo.position)
  update({ camera: atlas, gl, scene })
  assert.ok(!mirror.visible)
  mirror.dispose()
  mirror.geometry.dispose()
  mesh.geometry.dispose()
  mesh.material.dispose()
})

test('A zoomed view over water keeps the reflection even when all shore vertices are off screen', () => {
  const { mirror, update } = makeRiverMirror(renderer('EXT_color_buffer_float'))
  const scene = new T.Scene()
  scene.add(mirror)
  const camera = new T.PerspectiveCamera(75, 1100 / 650, 0.08, 310)
  camera.position.set(-132, 1.65, 239)
  camera.rotation.x = -Math.PI / 2
  camera.zoom = 4
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  update({ camera, scene, gl: { xr: { isPresenting: false } } as T.WebGLRenderer })
  const ray = new T.Raycaster()
  ray.setFromCamera(new T.Vector2(0, 0), camera)
  assert.ok(ray.intersectObject(mirror).length)
  const projection = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const frustum = new T.Frustum().setFromProjectionMatrix(projection.multiply(mirror.matrixWorld))
  const vertices = mirror.geometry.getAttribute('position')
  const point = new T.Vector3()
  for (let i = 0; i < vertices.count; i++)
    assert.ok(!frustum.containsPoint(point.fromBufferAttribute(vertices, i)))
  assert.ok(mirror.visible)
  mirror.dispose()
  mirror.geometry.dispose()
})

test('The upper Cam reflects on both sides of the map origin while King’s Parade stays outside', () => {
  const { mirror, update } = makeRiverMirror(renderer('EXT_color_buffer_float'))
  const scene = new T.Scene()
  scene.add(mirror)
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  camera.position.set(-1, 4, -10)
  assert.ok(!nearRiver(camera))
  const gl = { xr: { isPresenting: false } } as T.WebGLRenderer
  const ray = new T.Raycaster()
  for (const x of [-0.01, 0.01]) {
    camera.position.set(x, 3.4, 638)
    camera.lookAt(x, 0, 628)
    camera.updateMatrixWorld()
    update({ camera, gl, scene })
    ray.setFromCamera(new T.Vector2(), camera)
    assert.ok(ray.intersectObject(mirror).length)
    assert.ok(mirror.visible)
  }
  mirror.dispose()
  mirror.geometry.dispose()
})
