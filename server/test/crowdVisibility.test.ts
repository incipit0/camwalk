import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { DrySurface } from '../../client/src/three/drySurface'
import { crowd } from '../../client/src/three/People'
import { flockMotion } from '../../client/src/three/RiverBirds'
import { mirrorLevel, StreetFrustum } from '../../client/src/three/streetFrustum'
import { walkHeight } from '../../client/src/three/walkHeight'

function frustum(camera: T.Camera) {
  camera.updateMatrixWorld()
  return new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  )
}

test('Frozen survey walkers follow the painted ground as it streams or changes scenes', (t) => {
  const people = crowd()
  t.after(people.dispose)
  const sample = () => {
    people.update(0)
    return (people.group.children[0] as T.InstancedMesh).instanceMatrix.array.slice()
  }
  const street = new T.Scene(),
    other = new T.Scene(),
    base = new T.Group()
  new DrySurface().finish(base, true)
  street.add(base)
  // Both scenes have a layer, but only the first has a terrain base.
  const flags = new DrySurface()
  flags.tri([0, 0, 0], [1, 0, 0], [0, 0, 1], 'flags')
  flags.finish(other, false)
  const detached = sample()
  street.add(people.group)
  const supported = sample()
  assert.notDeepEqual(supported, detached)
  other.add(people.group)
  assert.deepEqual(sample(), detached)
  street.add(people.group)
  assert.deepEqual(sample(), supported)
  street.remove(base)
  assert.deepEqual(sample(), detached)
  street.add(base)
  assert.deepEqual(sample(), supported)
})

test('Walking, turning and returning keep visible poses, colours and off-screen shadow casters', () => {
  const all = crowd()
  const live = crowd()
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  const sun = new T.OrthographicCamera(-36, 36, 36, -36, 0.5, 142)
  const expected = new T.Matrix4()
  const actual = new T.Matrix4()
  const colour = new T.Color()
  const reference = new T.Color()
  const bounds = new T.Box3()
  let shadowOnly = 0
  let skipped = 0
  for (const [x, z, yaw, time] of [
    [8, -13, 0, 0],
    [8, -13, Math.PI, 2.9],
    [1334, 1076, 0, 33],
    [-2089.5, -1588.5, 0, 38], // Eddington, outside both central and station crowds
    [224, -222, Math.PI / 2, 65.4],
    [8, -13, 0, 84.3],
  ]) {
    const floor = walkHeight(x, z)
    camera.position.set(x, floor + 1.65, z)
    camera.rotation.y = yaw
    sun.position.set(x + 6, floor + 36, z + 48)
    sun.lookAt(x, floor + 3, z)
    const view = frustum(camera)
    const shadow = frustum(sun)
    all.update(time)
    live.update(time, camera)
    assert.equal(live.group.visible, x !== -2089.5)
    all.group.children.forEach((source, id) => {
      const batch = live.group.children[id]
      assert.ok(source instanceof T.InstancedMesh && batch instanceof T.InstancedMesh)
      const count = live.group.visible ? batch.count : 0
      if (count) assert.deepEqual(batch.instanceMatrix.updateRanges, [{ start: 0, count: 16 * count }])
      source.geometry.computeBoundingBox()
      let matched = 0
      for (let i = 0; i < source.count; i++) {
        source.getMatrixAt(i, expected)
        bounds.copy(source.geometry.boundingBox!).applyMatrix4(expected)
        const seen = view.intersectsBox(bounds)
        const casts = shadow.intersectsBox(bounds)
        if (casts && !seen) shadowOnly++
        if (matched < count) batch.getMatrixAt(matched, actual)
        if (matched < count && expected.equals(actual)) {
          source.getColorAt(i, reference)
          batch.getColorAt(matched++, colour)
          assert.ok(reference.equals(colour))
        } else {
          assert.ok(!seen && !casts)
          skipped++
        }
      }
      assert.equal(matched, count)
    })
  }
  assert.ok(shadowOnly && skipped)
  all.dispose()
  live.dispose()
})

test('An elevated actor can be visible only in the Cam reflection', () => {
  const actor = new T.Sphere(new T.Vector3(-230, 4.5, 23), 1)
  const camera = new T.PerspectiveCamera(32, 1, 0.08, 100)
  const view = new StreetFrustum()
  camera.position.set(-235, 1.65, 23)
  camera.lookAt(actor.center.x, 2 * mirrorLevel - actor.center.y, actor.center.z)
  assert.ok(!frustum(camera).intersectsSphere(actor))
  view.update(camera)
  assert.ok(view.intersectsSphere(actor))
  assert.equal(actor.center.y, 4.5)
  camera.position.x += 500
  actor.center.x += 500
  camera.updateMatrixWorld()
  view.update(camera)
  assert.ok(!view.intersectsSphere(actor))
})

test('The Cam mirror can see beyond the main camera depth range and survey poses upload once', () => {
  const people = crowd()
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 20)
  camera.position.set(-230, 1.7, 13)
  camera.rotation.y = -Math.PI / 2
  camera.updateMatrixWorld()
  people.update(31, camera)
  assert.ok(people.group.visible)
  // Facing the same crowds from outside the river corridor should not
  // upload anything hundreds of metres beyond the far plane.
  camera.position.x = -1100
  camera.updateMatrixWorld()
  people.update(32, camera)
  assert.equal(people.group.visible, false)
  people.update(0)
  const mesh = people.group.children[0] as T.InstancedMesh
  const version = mesh.instanceMatrix.version
  assert.equal(mesh.count, mesh.instanceMatrix.count)
  people.update(0)
  assert.equal(mesh.instanceMatrix.version, version)
  people.dispose()
})

test('Culling two duck flocks preserves the third flock’s tangent, wake and time', () => {
  const update = flockMotion()
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 12)
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  camera.position.set(-240, 1.65, 13)
  camera.rotation.y = Math.PI / 2
  camera.updateMatrixWorld()
  update(mesh, 4, camera)
  assert.ok(!mesh.visible)
  camera.rotation.y *= -1
  camera.updateMatrixWorld()
  update(mesh, 23, camera, true)
  assert.equal(mesh.count, 12)
  const last = mesh.instanceMatrix.array.slice(8 * 16)
  update(mesh, 23, camera)
  assert.equal(mesh.count, 4)
  assert.deepEqual(mesh.instanceMatrix.array.slice(0, 4 * 16), last)
  mesh.geometry.dispose()
  mesh.material.dispose()
  mesh.dispose()
})
