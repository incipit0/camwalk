import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BoxGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Vector3,
} from 'three'
import { hireBerths, puntHalfBeam, puntHalfLength } from '@camwalk/shared'
import { duck, flockMotion } from '../../client/src/three/RiverBirds'
import { river } from '../../client/src/three/streetFrustum'
import { occupies } from '../../client/src/three/streetPlan'

const mesh = () => new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 12)
function dispose(m: ReturnType<typeof mesh>) {
  m.geometry.dispose()
  m.material.dispose()
  m.dispose()
}

test('The mallard has a continuous neck from every side and stays within 928 triangles', (t) => {
  const bird = new Mesh(duck(), new MeshBasicMaterial())
  t.after(() => {
    bird.geometry.dispose()
    bird.material.dispose()
  })
  assert.equal(bird.geometry.groups.length, 0)
  assert.ok(bird.geometry.index && bird.geometry.index.count <= 928 * 3)
  bird.geometry.computeBoundingBox()
  const { min, max } = bird.geometry.boundingBox!
  assert.ok(min.x >= -0.623 && max.x <= 0.623 && min.z >= -1.031 && max.z <= 0.631)
  assert.ok(min.y >= -0.105 && max.y <= 0.695)
  // Cast through the breast, collar and cheeks. The old floating head
  // left a pinched silhouette when viewed from the passenger seat.
  const ray = new Raycaster()
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const inward = new Vector3(Math.sin(angle), 0, Math.cos(angle))
    for (let y = 0.25; y <= 0.5; y += 0.01) {
      ray.set(new Vector3(0, y, 0.222).sub(inward), inward)
      const hit = ray.intersectObject(bird)[0]
      assert.ok(hit && hit.distance < 0.9)
    }
  }
})

test('Families clear passing hire punts in either direction without jumping ashore', (t) => {
  const birds = mesh()
  t.after(() => dispose(birds))
  const camera = new PerspectiveCamera()
  // The Mill Pond and Queens' lines come from the two-player trip.
  const reaches = [
    [-135, 249, 0.3, 0.69],
    [-150.3, 220, 0.6, -1.05],
    [-230, 13, 0.05, 0],
  ]
  for (const [i, [x, z, yaw, lane]] of reaches.entries()) {
    const water = river.find((f) => occupies(x, z, f))!
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (const [speed, ...lanes] of [
      [2.1, lane],
      [-1.4, lane],
      [1.9, 0.4, -4],
    ]) {
      const update = flockMotion()
      const hulls = lanes.map((across) => ({ x, z, yaw, speed, across }))
      const prior = new Float32Array(8)
      for (let frame = 0; frame <= 500; frame++) {
        const at = frame / 20
        const along = (12.5 - at) * speed
        for (const h of hulls) {
          h.x = x + h.across * c + along * s
          h.z = z - h.across * s + along * c
        }
        camera.position.set(hulls[0].x, 1.3, hulls[0].z)
        update(birds, at, camera, true, hulls)
        assert.equal(birds.count, 12)
        for (let j = 0; j < 4; j++) {
          const k = (4 * i + j) * 16
          const X = birds.instanceMatrix.array[k + 12],
            Z = birds.instanceMatrix.array[k + 14]
          for (const h of hulls) {
            const u = (X - h.x) * c - (Z - h.z) * s,
              v = (X - h.x) * s + (Z - h.z) * c
            assert.ok(Math.abs(u) > puntHalfBeam + 0.43 || Math.abs(v) > puntHalfLength + 0.43)
          }
          assert.ok(occupies(X, Z, water))
          for (let k = 0; k < j; k++) assert.ok(Math.hypot(X - prior[2 * k], Z - prior[2 * k + 1]) > 0.3)
          if (frame) assert.ok(Math.hypot(X - prior[2 * j], Z - prior[2 * j + 1]) < 2.1 / 20)
          prior[2 * j] = X
          prior[2 * j + 1] = Z
        }
      }
    }
  }
})

for (const lanes of [
  [-5.55, -3.85, 1.6],
  [-5.55, -3.85, -0.75, 1.25],
  [-5.55, -3.85, -2.15, -0.45, 1.25],
])
  test(`A flock clears ${lanes.length} waiting punts at Queens’ regardless of fleet order`, (t) => {
    const birds = mesh()
    t.after(() => dispose(birds))
    const camera = new PerspectiveCamera()
    camera.position.set(-150.3, 1.125, 220)
    const water = river.find((f) => occupies(-150.3, 220, f))!
    const yaw = 0.6,
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const fleet = lanes.map((u) => ({ x: -150.3 + u * c, z: 220 - u * s, yaw, speed: 0 }))
    // Lead with each hull, scanning the others in both directions.
    const runs = fleet.flatMap((_, i) => {
      const hulls = [...fleet.slice(i), ...fleet.slice(0, i)]
      return [
        { update: flockMotion(), hulls },
        { update: flockMotion(), hulls: [...hulls].reverse() },
      ]
    })
    const prior = new Float32Array(8)
    for (let frame = 0; frame <= 350; frame++) {
      for (const [i, { update, hulls }] of runs.entries()) {
        update(birds, frame / 10, camera, true, hulls)
        for (let j = 0; j < 4; j++) {
          const k = (4 + j) * 16
          const x = birds.instanceMatrix.array[k + 12],
            z = birds.instanceMatrix.array[k + 14]
          if (i) {
            assert.equal(x, prior[2 * j])
            assert.equal(z, prior[2 * j + 1])
            continue
          }
          const across = (x + 150.3) * c - (z - 220) * s
          for (const u of lanes) assert.ok(Math.abs(across - u) > puntHalfBeam + 0.43)
          assert.ok(occupies(x, z, water))
          if (frame) assert.ok(Math.hypot(x - prior[2 * j], z - prior[2 * j + 1]) < 0.12)
          for (let m = 0; m < j; m++) assert.ok(Math.hypot(x - prior[2 * m], z - prior[2 * m + 1]) > 0.3)
          prior[2 * j] = x
          prior[2 * j + 1] = z
        }
      }
    }
  })

test('A frozen camera can resample a live turn without rewinding the flock or the next frame', (t) => {
  const live = mesh(),
    paused = mesh()
  t.after(() => {
    dispose(live)
    dispose(paused)
  })
  const camera = new PerspectiveCamera()
  camera.position.set(-145, 2, 233)
  const a = flockMotion(),
    b = flockMotion()
  const yaw = 0.6,
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const hull = { x: 0, z: 0, yaw, speed: 2.4 }
  for (let i = 0; i <= 301; i++) {
    const at = i / 60,
      along = 23 - hull.speed * at
    hull.x = -150.3 - 1.05 * c + along * s
    hull.z = 220 + 1.05 * s + along * c
    a(live, at, camera, true, [hull])
    b(paused, at, camera, true, [hull])
    if (i === 300) {
      b(paused, at, camera, true, [{ ...hull }])
      assert.deepEqual(paused.instanceMatrix.array, live.instanceMatrix.array)
      b(paused, at, camera, true, [])
      assert.notDeepEqual(paused.instanceMatrix.array, live.instanceMatrix.array)
      b(paused, at, camera, true, [hull])
      assert.deepEqual(paused.instanceMatrix.array, live.instanceMatrix.array)
    }
  }
  assert.deepEqual(paused.instanceMatrix.array, live.instanceMatrix.array)
})

test('Moored boats leave the survey unchanged and a camera turn cannot reset a swimming flock', (t) => {
  const visible = mesh(),
    hidden = mesh()
  t.after(() => {
    dispose(visible)
    dispose(hidden)
  })
  const a = flockMotion(),
    b = flockMotion()
  const camera = new PerspectiveCamera(70, 1.6, 0.08, 310)
  camera.position.set(-150, 1.5, 196)
  camera.updateMatrixWorld()
  const boats = hireBerths.map((p) => ({ ...p, speed: 0 }))
  a(visible, 0, camera, true)
  b(hidden, 0, camera, true, boats)
  assert.deepEqual(visible.instanceMatrix.array, hidden.instanceMatrix.array)
  // A boat can enter the network snapshot after a long look away.
  a(visible, 1, camera, true, boats)
  b(hidden, 1, camera, false, boats)
  const h = boats[0]
  h.yaw = 0.6
  h.speed = 1.8
  for (let frame = 1; frame <= 80; frame++) {
    const at = 1 + frame / 10
    h.x = -151 + (16 - at * h.speed) * Math.sin(h.yaw)
    h.z = 220.5 + (16 - at * h.speed) * Math.cos(h.yaw)
    a(visible, at, camera, true, boats)
    b(hidden, at, camera, false, boats)
    assert.ok(hidden.count < visible.count)
    if (frame === 1) {
      b(hidden, at, camera, true, boats)
      assert.deepEqual(visible.instanceMatrix.array, hidden.instanceMatrix.array)
    }
  }
  a(visible, 9.1, camera, true, boats)
  b(hidden, 9.1, camera, true, boats)
  assert.deepEqual(visible.instanceMatrix.array, hidden.instanceMatrix.array)
})

test('A fixed-clock onboard survey can revisit the arch in any capture order', (t) => {
  const birds = mesh()
  t.after(() => dispose(birds))
  const camera = new PerspectiveCamera()
  camera.position.set(-138, 1.125, 241)
  const update = flockMotion()
  const h = { ...hireBerths[0], speed: 0 }
  const arch = { x: -138.61, z: 240.07, yaw: 0.598, speed: 1.95 }
  const timber = { x: -161.87, z: 205.5, yaw: 0.647, speed: 1.95 }
  function capture(pose: typeof arch) {
    Object.assign(h, pose)
    update(birds, 15.75, camera, true, [h])
    return birds.instanceMatrix.array.slice()
  }
  const first = capture(arch)
  assert.deepEqual(capture(arch), first)
  assert.notDeepEqual(capture(timber), first)
  capture({ ...hireBerths[0], speed: 0 })
  assert.deepEqual(capture(arch), first)
})
