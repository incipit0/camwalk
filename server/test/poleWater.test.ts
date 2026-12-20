import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Scene, Vector3, type Group, type Object3D, type WebGLRenderer } from 'three'
import { listenToPolePlants, reportPolePlant } from '../../client/src/three/life/poleCue'
import { poleStroke } from '../../client/src/three/life/poleStroke'
import { poleWater } from '../../client/src/three/life/poleWater'
import { till } from '../../client/src/three/life/puntDeck'
import { renderStreet } from '../../client/src/three/renderStreet'
import { beginTextureDetail } from '../../client/src/three/textureDetail'

test('Only nearby live boats prepare ripples before the first stroke', (t) => {
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const hull = { x: 0, z: -12, yaw: 0 }
  const survey = poleWater(1, scene)
  survey.update(camera, 1, [hull])
  t.after(survey.dispose)
  t.after(beginTextureDetail())
  const live = poleWater(1, scene)
  t.after(live.dispose)
  const cancelled = poleWater(1, scene)
  cancelled.update(camera, 1, [hull])
  cancelled.dispose()
  const compiled: Object3D[] = []
  const renderer = {
    compile(batch: Group) {
      compiled.push(...batch.children)
      return new Set()
    },
    render() {},
  }
  const draw = () => renderStreet(renderer as unknown as WebGLRenderer, scene, camera)
  live.update(camera, 1, [{ ...hull, z: -110 }])
  draw()
  assert.equal(compiled.length, 0)
  live.update(camera, 2, [hull])
  draw()
  live.update(camera, 3, [hull])
  draw()
  assert.equal(live.mesh.visible, false)
  assert.equal(compiled.length, 1)
  assert.equal(compiled[0], live.mesh)
})

function crew() {
  const pole = {
    id: 0,
    x: -6,
    z: -9,
    yaw: 0.72,
    control: true,
    speed: 1.9,
    phase: 0,
    stroke: 0,
    steer: -0.32,
    drive: 1,
    low: 0,
  }
  const hull = { ...pole, driver: 'Robin', localDriver: false, pole }
  const camera = new PerspectiveCamera(70, 1.6, 0.08, 310)
  const plants = poleWater(1)
  const events: number[][] = []
  const off = listenToPolePlants((...event) => events.push(event))
  const frame = (time: number, phase: number, xr = true) => {
    pole.phase = phase
    pole.stroke = phase * 3.8
    plants.update(camera, time, [hull], xr)
  }
  function dispose() {
    off()
    plants.dispose()
  }
  return { camera, hull, pole, frame, plants, events, dispose }
}

test('A stroke disturbs the Cam at the visible shaft in both local views and on the passenger client', () => {
  const up = new Vector3(0, 1, 0)
  const rig = poleStroke()
  for (const drive of [-1, 1])
    for (const view of ['driver', 'shoulder', 'obstructed', 'passenger']) {
      const { camera, hull, pole, frame, plants, events, dispose } = crew()
      try {
        pole.drive = drive
        hull.localDriver = view !== 'passenger'
        const foot = new Vector3(till.x, till.height, till.z)
          .applyAxisAngle(up, hull.yaw)
          .add(new Vector3(hull.x, 0, hull.z))
        if (view !== 'shoulder') camera.position.copy(foot).y += 1.62
        if (view === 'obstructed') camera.position.z += 0.8
        const { geometry } = plants.mesh
        const rings = geometry.getAttribute('ring')
        let wet = false
        for (let i = 0; i <= 42; i++) {
          frame(i / 20, i / 42)
          rig.sample(pole.phase, pole.stroke, pole.drive, pole.steer, pole.low)
          wet = rig.heel.y + foot.y <= -0.011
          if (wet) {
            // Intersect the actual rig segment independently of the water effect.
            const point = rig.heel
              .clone()
              .lerp(rig.tip, (-0.011 - foot.y - rig.heel.y) / (rig.tip.y - rig.heel.y))
            if (view === 'driver') point.z -= 0.39
            point.applyAxisAngle(up, hull.yaw).add(foot)
            assert.ok(geometry.instanceCount >= 1)
            assert.ok(Math.hypot(rings.getX(0) - point.x, rings.getY(0) - point.z) < 0.00001)
            if (geometry.instanceCount > 1 && !events.length) assert.fail('pulse before a plant')
          } else assert.equal(geometry.instanceCount, 0)
        }
        assert.equal(events.length, 1)
        const [time, x, z, strength] = events[0]
        assert.ok(time > 1.5 && time < 2 && strength > 0.5 && strength <= 1)
        assert.equal(geometry.instanceCount, 2, 'the pole collar and expanding ripple are both drawn')
        const r = rings.getZ(1)
        hull.x += 0.5
        hull.yaw += 0.1
        frame(2.36, 0.11)
        assert.equal(geometry.instanceCount, 2, 'the ripple stays visible as the hull moves')
        assert.ok(rings.getZ(1) > r)
        assert.ok(Math.hypot(rings.getX(1) - x, rings.getY(1) - z) < 0.00001)
        assert.ok(Math.hypot(rings.getX(0) - x, rings.getY(0) - z) > 0.2)
        assert.equal(events.length, 1)
        pole.control = false
        frame(2.45, 0)
        assert.equal(geometry.instanceCount, 1)
        frame(4, 0)
        assert.ok(!plants.mesh.visible)
      } finally {
        dispose()
      }
    }
})

test('A remote collar settles as steering eases to zero and returns on movement', (t) => {
  const { hull, pole, frame, plants, events, dispose } = crew()
  t.after(dispose)
  pole.drive = pole.speed = hull.speed = 0
  pole.steer = -0.001
  frame(0, 0)
  assert.ok(plants.mesh.visible)
  pole.steer = -0.0009
  frame(0.1, 0)
  assert.ok(!plants.mesh.visible)
  pole.speed = hull.speed = 0.02
  frame(0.2, 0)
  assert.ok(plants.mesh.visible)
  assert.equal(events.length, 0)
})

test('An old subscription cannot remove a replacement using the same callback', () => {
  const times: number[] = []
  const report = (time: number) => times.push(time)
  const old = listenToPolePlants(report)
  const current = listenToPolePlants(report)
  old()
  reportPolePlant(1, 0, 0, 1)
  current()
  reportPolePlant(2, 0, 0, 1)
  assert.deepEqual(times, [1])
})

test('Camera culling does not mute a nearby plant or replay it after a handover or a pause', () => {
  const { camera, hull, pole, frame, plants, events, dispose } = crew()
  try {
    camera.rotateY(Math.PI)
    camera.updateMatrixWorld()
    frame(0, 0.83, false)
    frame(0.2, 0.92, false)
    assert.equal(events.length, 1)
    assert.equal(plants.mesh.visible, false)
    frame(0.2, 0.92)
    assert.equal(plants.mesh.visible, true)
    pole.control = false
    frame(0.6, 0)
    assert.equal(plants.mesh.visible, true)
    frame(0.4, 0)
    assert.equal(plants.mesh.visible, false, 'rewinding a released punt clears old ripples')
    pole.control = true
    frame(1, 0.83)
    hull.driver = 'Jay'
    frame(1.18, 0.92)
    frame(2, 0.83)
    frame(10, 0.92)
    frame(11, 0.83)
    frame(3, 0.92)
    frame(4, 0.83)
    pole.control = false
    frame(4.02, 0.83)
    pole.control = true
    frame(4.2, 0.92)
    frame(5, 0.83)
    camera.position.z = 150
    frame(5.2, 0.92)
    assert.equal(plants.mesh.visible, false)
    assert.equal(events.length, 1)
  } finally {
    dispose()
  }
})
