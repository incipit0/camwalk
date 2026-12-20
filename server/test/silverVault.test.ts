import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { silverVaultGeometry } from '../../client/src/three/SilverVault'
import { bridgeSection, camHeadroom, deckSteps } from '../../client/src/three/bridgeProfile'
import { puntFleet } from '../../client/src/three/life/Punting'
import { hireFleet, type Hull } from '../../client/src/three/life/hireFleet'
import { silverVisitors } from '../../client/src/three/life/silverVisitors'
import { bridges } from '../../client/src/three/streetPlan'

test('The underside of Silver Street matches punt headroom from both mouths through the crown', () => {
  const { point, w } = bridgeSection(bridges.find((f) => f.id === 'w13488289')!)
  const vault = new T.Mesh(silverVaultGeometry(), new T.MeshBasicMaterial())
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  for (let i = 0; i < deckSteps; i++) {
    // Sample inside each facet as well as its midpoint. An arc through
    // the same control points can still be too high for a punter's pole.
    for (const fraction of [0.16, 0.5, 0.84]) {
      for (const v of [-w, -w / 2, 0, w / 2, w]) {
        const [x, z] = point((i + fraction) / deckSteps, v)
        ray.ray.origin.set(x, -0.2, z)
        const hit = ray.intersectObject(vault)[0]
        assert.ok(hit, 'Missing arch or reversed normal at ' + [x, z])
        assert.ok(Math.abs(Math.max(0, hit.point.y) - camHeadroom(x, z)) < 0.00003)
      }
    }
  }
  vault.geometry.dispose()
  vault.material.dispose()
})

test('Silver Street visitors raise the camera for a driven punt approaching from Mill Pond', (t) => {
  const { mesh, update, dispose } = silverVisitors()
  t.after(dispose)
  const fleet = hireFleet('viewer')
  const berth = fleet.hulls[0]
  const approach = { x: -134.8, z: 249.5, yaw: 0.45, speed: 2 }
  const crew = { driver: 'punter', riders: ['punter'] }
  const vertices = mesh.geometry.getAttribute('position')
  const vertex = new T.Vector3()
  function pose(boats?: readonly Hull[]) {
    // Freeze the idle head turns to isolate the reaction to the boat.
    update(0, boats)
    assert.ok(mesh.count > 0 && mesh.count <= mesh.instanceMatrix.count)
    return Array.from({ length: mesh.count }, (_, i) => {
      const frame = new T.Matrix4()
      mesh.getMatrixAt(i, frame)
      for (let j = 0; j < vertices.count; j++) {
        vertex.fromBufferAttribute(vertices, j).applyMatrix4(frame)
        assert.ok(mesh.boundingSphere?.containsPoint(vertex))
      }
      return frame
    })
  }
  const rest = pose()
  assert.deepEqual(pose([approach]), rest)
  assert.deepEqual(pose([{ ...berth, ...crew }]), rest)
  fleet.sync([{ ...berth, ...approach, ...crew }])
  const raised = pose(fleet.hulls)
  assert.deepEqual(pose([{ ...approach, localDriver: true }]), raised)
  // The camera body is wider than it is tall or deep, unlike either arm.
  assert.ok(
    raised.some((frame, i) => {
      const { x, y, z } = new T.Vector3().setFromMatrixScale(frame)
      return x > Math.max(y, z) && frame.elements[13] - rest[i].elements[13] > 0.2
    })
  )
  const { point } = bridgeSection(bridges.find((f) => f.id === 'w13488289')!)
  const [x, z] = point(0.5, 0)
  assert.deepEqual(pose([{ ...approach, ...crew, x, z }]), rest)
})

test('Looking down from the punt keeps Silver Street visitors available to the river reflection', (t) => {
  const fleet = puntFleet()
  t.after(fleet.dispose)
  // Passenger approaching from Mill Pond, looking below the parapet.
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  camera.position.set(-135.503, 1.125, 249.54)
  camera.rotation.set(-0.57, 0.265, 0, 'YXZ')
  camera.updateMatrixWorld()
  const frame = (rain = false, night = false) => fleet.update(camera, 83, rain, night)
  frame()
  const pair = fleet.root.children.find((child) => child instanceof T.InstancedMesh)
  assert.ok(pair instanceof T.InstancedMesh && pair.boundingSphere)
  const view = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  )
  const reflected = pair.boundingSphere.clone()
  reflected.center.y = 2 * -0.011 - reflected.center.y
  assert.ok(!view.intersectsSphere(pair.boundingSphere) && view.intersectsSphere(reflected))
  assert.ok(pair.visible && pair.count > 0)
  for (const [rain, night] of [
    [true, false],
    [false, true],
  ]) {
    frame(rain, night)
    assert.ok(!pair.visible)
    frame()
    assert.ok(pair.visible)
  }
  // The opposite quay still has a clear sightline to the parapet.
  camera.position.set(-159.2, 1.62, 292)
  camera.lookAt(pair.boundingSphere.center)
  camera.updateMatrixWorld()
  frame()
  assert.ok(pair.visible)
  camera.position.z += 80
  camera.updateMatrixWorld()
  frame()
  assert.ok(!pair.visible)
})
