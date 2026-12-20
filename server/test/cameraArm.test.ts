import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { cameraArm } from '../../client/src/three/cameraArm'

test('centred view keeps the avatar and walking line on the same screen axis, even against a wall', () => {
  for (const aspect of [0.65, 1.78]) {
    for (const yaw of [0, 1.14, Math.PI, -2.6]) {
      for (const pitch of [-0.5, 0, 0.29]) {
        const camera = new PerspectiveCamera(75, aspect, 0.05, 450)
        camera.rotation.set(pitch, yaw, 0, 'YXZ')
        const forward = camera.getWorldDirection(new Vector3())
        for (const wall of [0.5, 1]) {
          cameraArm(camera.position, forward, yaw, aspect, 0).multiplyScalar(wall)
          camera.updateMatrixWorld()
          const chest = new Vector3(0, -0.64, 0)
          const path = new Vector3(-6 * Math.sin(yaw), -1.62, -6 * Math.cos(yaw))
          for (const p of [chest, path]) assert.ok(Math.abs(p.project(camera).x) < 1e-10)
        }
      }
    }
  }
})

test('the right shoulder offset narrows on phones without moving the camera forward', () => {
  const arm = new Vector3(),
    forward = new Vector3(0, 0, -1)
  assert.deepEqual(cameraArm(arm, forward, 0, 1.8, 1).toArray(), [1.07, 0.48, 3.84])
  assert.deepEqual(cameraArm(arm, forward, 0, 0.5, 1).toArray(), [0.535, 0.48, 3.84])
  assert.deepEqual(cameraArm(arm, forward, 0, 0.5, 0).toArray(), [0, 0.48, 3.84])
})
