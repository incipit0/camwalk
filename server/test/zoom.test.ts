import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { cameraArm } from '../../client/src/three/cameraArm'
import { standingEyeHeight } from '../../client/src/three/motor'
import { cameraGesture, focusLens, wheelZoom } from '../../client/src/three/zoom'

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

function finger(pointerId: number, clientX: number, clientY = 50) {
  return { pointerType: 'touch', pointerId, clientX, clientY }
}

test('Spreading and pinching use the initial distance and zoom without turning the camera', () => {
  let zoom = 1
  const gesture = cameraGesture(
    () => assert.fail('rotated during pinch'),
    (value) => (zoom = value)
  )
  gesture.start(finger(1, 150), zoom)
  gesture.start(finger(2, 200), zoom)
  gesture.move(finger(1, 100))
  assert.equal(zoom, 2)
  gesture.move(finger(2, 360))
  assert.equal(zoom, 4)
  gesture.move(finger(2, 200))
  assert.equal(zoom, 2)
  gesture.end(2)
  gesture.start(finger(3, 100, 150), zoom)
  gesture.move(finger(3, 100, 125))
  assert.equal(zoom, 1.5)
  gesture.move(finger(3, 100, 55))
  assert.equal(zoom, 1)
})

test('Lifting either finger resumes looking without a jump and reset forgets every pointer', () => {
  for (const survivor of [1, 2]) {
    const pans: number[][] = []
    const gesture = cameraGesture(
      (x, y) => pans.push([x, y]),
      () => {}
    )
    gesture.start(finger(1, 100), 1)
    gesture.move(finger(1, 107))
    gesture.start(finger(2, 200), 1)
    gesture.move(finger(1, 90, 60))
    gesture.move(finger(2, 210, 60))
    gesture.start(finger(3, 250), 1)
    gesture.move(finger(3, 260))
    gesture.end(3)
    gesture.end(3 - survivor)
    gesture.move(finger(survivor, survivor === 1 ? 93 : 213, 58))
    gesture.reset()
    gesture.move(finger(survivor, 120))
    assert.deepEqual(pans, [
      [7, 0],
      [3, -2],
    ])
  }
})

test('Optical zoom preserves centred aim in portrait and landscape and restores 75 degrees', () => {
  for (const aspect of [9 / 16, 16 / 9]) {
    const camera = new PerspectiveCamera(75, aspect, 0.08, 310)
    camera.rotation.set(0.15, 1.2, 0, 'YXZ')
    const eye = new Vector3(0, standingEyeHeight, 0)
    eye.add(cameraArm(new Vector3(), camera.getWorldDirection(new Vector3())))
    camera.position.copy(eye)
    camera.updateMatrixWorld()
    const direction = camera.quaternion.clone()
    const aim = new Vector3(0, 0, 0.9).unproject(camera)
    const offAxis = new Vector3(0.15, 0, 0.9).unproject(camera)
    focusLens(camera, 4, 1 / 60)
    assert.ok(camera.zoom > 1 && camera.zoom < 4)
    for (let frame = 0; frame < 45; frame++) focusLens(camera, 4, 1 / 60)
    assert.equal(camera.zoom, 4)
    assert.ok(camera.position.equals(eye) && camera.quaternion.equals(direction))
    assert.ok(Math.abs(new Vector3(0, standingEyeHeight, 0).project(camera).x) < 1e-10)
    assert.ok(Math.abs(aim.clone().project(camera).x) < 1e-10)
    assert.ok(Math.abs(aim.clone().project(camera).y) < 1e-10)
    assert.ok(Math.abs(offAxis.clone().project(camera).x - 0.6) < 1e-10)
    for (let frame = 0; frame < 30; frame++) focusLens(camera, 1, 1 / 30)
    assert.equal(camera.zoom, 1)
    assert.ok(Math.abs(camera.getEffectiveFOV() - 75) < 1e-10)
  }
})
