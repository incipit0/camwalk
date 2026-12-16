import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { focusLens, wheelZoom } from '../../client/src/three/zoom'

test('Wheel zoom handles pixel, line and page scrolling and keeps fractional trackpad deltas', () => {
  for (const [deltaMode, deltaY] of [
    [0, -300],
    [1, -9],
    [2, -1],
  ]) {
    const zoom = wheelZoom(1, { deltaMode, deltaY })
    assert.equal(zoom, 2)
    assert.equal(wheelZoom(zoom, { deltaMode, deltaY: -deltaY }), 1)
  }
  assert.equal(wheelZoom(2, { deltaMode: 0, deltaY: -1200 }), 4)
  assert.equal(wheelZoom(2, { deltaMode: 0, deltaY: 1200 }), 1)
  const small = wheelZoom(1, { deltaMode: 0, deltaY: -0.5 })
  assert.ok(small > 1 && small < 1.01)
  assert.equal(wheelZoom(small, { deltaMode: 0, deltaY: 0.5 }), 1)
})

test('Optical zoom magnifies around the same reticle in both camera positions and restores 75 degrees', () => {
  for (const eye of [new Vector3(0, 1.62, 0), new Vector3(1.07, 2.1, 3.84)]) {
    const camera = new PerspectiveCamera(75, 16 / 9, 0.08, 310)
    camera.position.copy(eye)
    camera.rotation.set(0.15, 1.2, 0, 'YXZ')
    camera.updateMatrixWorld()
    const direction = camera.quaternion.clone()
    const aim = new Vector3(0, 0, 0.9).unproject(camera)
    const offAxis = new Vector3(0.15, 0, 0.9).unproject(camera)
    focusLens(camera, 4, 1 / 60)
    assert.ok(camera.zoom > 1 && camera.zoom < 4)
    for (let frame = 0; frame < 45; frame++) focusLens(camera, 4, 1 / 60)
    assert.equal(camera.zoom, 4)
    assert.ok(camera.position.equals(eye) && camera.quaternion.equals(direction))
    assert.ok(Math.abs(aim.clone().project(camera).x) < 1e-10)
    assert.ok(Math.abs(aim.clone().project(camera).y) < 1e-10)
    assert.ok(Math.abs(offAxis.clone().project(camera).x - 0.6) < 1e-10)
    for (let frame = 0; frame < 30; frame++) focusLens(camera, 1, 1 / 30)
    assert.equal(camera.zoom, 1)
    assert.ok(Math.abs(camera.getEffectiveFOV() - 75) < 1e-10)
  }
})
