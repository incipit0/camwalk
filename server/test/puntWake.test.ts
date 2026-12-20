import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { FrontSide, PerspectiveCamera, type BufferGeometry } from 'three'
import { puntWake } from '../../client/src/three/life/puntWake'

function setup(t: TestContext) {
  const camera = new PerspectiveCamera(72, 1.5, 0.08, 310)
  camera.position.y = 4
  camera.lookAt(0, 0, -18)
  camera.updateMatrixWorld()
  const wake = puntWake(1)
  t.after(wake.dispose)
  const boat = { x: 0, z: -18, yaw: 0, speed: 0 }
  const step = (time: number, xr = false) => wake.update(camera, time, [boat], xr)
  return { camera, boat, step, mesh: wake.mesh }
}

function drawn(geometry: BufferGeometry) {
  const { position, color } = geometry.attributes
  const indices = geometry.index!.array.subarray(0, geometry.drawRange.count)
  return Array.from(indices, (i) => ({ x: position.getX(i), z: position.getZ(i), alpha: color.getW(i) }))
}

// The pale lip is the brightest band. Follow its visible vertices along
// the river in these mostly north-south runs, independent of buffer layout.
function crests(geometry: BufferGeometry) {
  const { position, color } = geometry.attributes
  const indices = [...new Set(geometry.index!.array.subarray(0, geometry.drawRange.count))]
  const light = (i: number) => color.getX(i) + color.getY(i) + color.getZ(i)
  const brightest = Math.max(...indices.map(light))
  return indices
    .filter((i) => color.getW(i) > 0 && light(i) === brightest)
    .map((i) => ({ x: position.getX(i), z: position.getZ(i) }))
    .sort((a, b) => a.z - b.z)
}

test('Two boats share a bounded upload while their strips and resets stay separate', (t) => {
  const camera = new PerspectiveCamera(72, 1.5, 0.08, 310)
  const wake = puntWake(2)
  t.after(wake.dispose)
  const { geometry } = wake.mesh
  const boats = [
    { x: -6, z: -20, yaw: 0, speed: -1.2 },
    { x: 6, z: -20, yaw: 0, speed: 1.5 },
  ]
  const indices = geometry.index!
  for (let frame = 0; frame < 40; frame++) {
    for (const b of boats) b.z -= b.speed / 10
    wake.update(camera, frame / 10, boats)
  }
  assert.equal(indices.updateRanges[0].count, geometry.drawRange.count)
  assert.ok(geometry.drawRange.count <= indices.count)
  const all = drawn(geometry)
  assert.ok(all.some((p) => p.x < 0) && all.some((p) => p.x > 0))
  for (let i = 0; i < all.length; i += 3) {
    assert.ok(all[i].x * all[i + 1].x > 0 && all[i].x * all[i + 2].x > 0)
  }
  boats[0].z -= 12
  wake.update(camera, 4, boats)
  assert.ok(wake.mesh.visible && drawn(geometry).every((p) => p.x > 0))
  assert.equal(geometry.index, indices)
})

test('A guide punt travelling east starts its wake at its own trailing corners', (t) => {
  const camera = new PerspectiveCamera(72, 1.5, 0.08, 310)
  const wake = puntWake(1, { beam: 0.68, reach: 3.48 })
  t.after(wake.dispose)
  const boat = { x: 0, z: -12, yaw: -Math.PI / 2, speed: 1.6 }
  for (let i = 0; i <= 8; i++) {
    boat.x += 0.16
    wake.update(camera, i / 10, [boat])
  }
  const end = drawn(wake.mesh.geometry).filter((p) => Math.abs(p.x - boat.x + 3.48) < 0.001 && p.alpha > 0.07)
  for (const side of [-1, 1]) {
    assert.ok(end.some((p) => Math.abs(p.z - boat.z - side * 0.68) < 0.025))
  }
})

test('Backing out leaves ripples at the bow and a reversal never joins them to the stern', (t) => {
  const { boat, step, mesh } = setup(t)
  step(0)
  assert.equal(mesh.visible, false)
  boat.speed = -1.5
  for (let i = 1; i <= 12; i++) {
    boat.z += 0.15
    step(i / 10)
  }
  assert.ok(mesh.visible)
  assert.ok(drawn(mesh.geometry).every((p) => p.z < boat.z - 3.6))
  boat.speed = 1.5
  for (let i = 13; i <= 18; i++) {
    boat.z -= 0.15
    step(i / 10)
  }
  const wake = drawn(mesh.geometry)
  assert.ok(wake.some((p) => p.z < boat.z - 2.5 && p.alpha > 0))
  assert.ok(wake.some((p) => p.z > boat.z + 3.6 && p.alpha > 0))
  for (let i = 0; i < wake.length; i += 3) {
    const triangle = wake.slice(i, i + 3)
    assert.ok(triangle.every((p) => p.z < boat.z) || triangle.every((p) => p.z > boat.z))
  }
})

test('A tight turn keeps older water in place and all wake triangles facing above the river', (t) => {
  const { boat, step, mesh } = setup(t)
  const initialZ = boat.z
  boat.speed = 1.9
  boat.z += (boat.speed * 12) / 30
  for (let i = -12; i < 45; i++) {
    step((i + 12) / 30)
    if (i >= 0) boat.yaw -= 0.74 / 30
    boat.x -= (Math.sin(boat.yaw) * boat.speed) / 30
    boat.z -= (Math.cos(boat.yaw) * boat.speed) / 30
  }
  const wake = drawn(mesh.geometry)
  // Despite a 60-degree turn the original trailing edge stays on the
  // initial east-west line. A rigid V stuck to the hull would have rotated.
  const earlier = wake.filter((p) => Math.abs(p.z - initialZ - 3.66) < 0.01 && p.alpha > 0.03)
  assert.ok(earlier.some((p) => p.x > 1.3))
  assert.ok(earlier.some((p) => p.x < -1.3))
  assert.ok(wake.some((p) => p.z < initialZ && p.alpha > 0.15))
  assert.equal(mesh.material.side, FrontSide)
  assert.equal(mesh.material.depthWrite, false)
  for (let i = 0; i < wake.length; i += 3) {
    const a = wake[i],
      b = wake[i + 1],
      c = wake[i + 2]
    assert.ok((b.z - a.z) * (c.x - a.x) >= (b.x - a.x) * (c.z - a.z))
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.9)
  }
})

test('A short steering correction rounds both crests without pulling them off the hull', (t) => {
  const { boat, step, mesh } = setup(t)
  boat.z = -16
  boat.speed = 1.9
  for (let i = 0; i < 26; i++) {
    // An eleven-degree correction over 0.4 s, like the Silver Street approach.
    if (i >= 19 && i < 23) boat.yaw += 0.05
    const s = Math.sin(boat.yaw),
      c = Math.cos(boat.yaw)
    boat.x -= 0.19 * s
    boat.z -= 0.19 * c
    step(i / 10)
    if (i < 22) continue
    const trail = crests(mesh.geometry)
    for (const side of [-1, 1]) {
      const lip = trail.filter((p) => ((p.x - boat.x) * c - (p.z - boat.z) * s) * side > 0)
      assert.ok(lip.length > 10)
      const x = boat.x + 3.66 * s + side * 0.64 * c
      const z = boat.z + 3.66 * c - side * 0.64 * s
      assert.ok(Math.hypot(lip[0].x - x, lip[0].z - z) < 0.025)
      let previous: number | undefined
      for (let k = 1; k < lip.length; k++) {
        const dx = lip[k].x - lip[k - 1].x
        const dz = lip[k].z - lip[k - 1].z
        const angle = Math.atan2(dx, dz)
        if (previous !== undefined) assert.ok(Math.cos(angle - previous) > Math.cos(Math.PI / 6))
        previous = angle
      }
    }
  }
})

test('Release or a stale remote pose lets a wake spread and fade without refreshing it', (t) => {
  for (const stale of [false, true]) {
    const { boat, step, mesh } = setup(t)
    const { geometry } = mesh
    const index = geometry.index!
    boat.speed = 2
    for (let i = 0; i < 45; i++) {
      boat.z -= 0.2
      step(i / 10)
    }
    if (!stale) boat.speed = 0
    const brightest = () => Math.max(...drawn(geometry).map((p) => p.alpha))
    const initial = brightest()
    assert.ok(initial > 0.2)
    step(5.6)
    assert.ok(mesh.visible && brightest() > 0 && brightest() < initial / 2)
    const version = index.version
    step(6.9)
    assert.equal(mesh.visible, false)
    assert.equal(geometry.drawRange.count, 0)
    assert.equal(geometry.index, index)
    assert.equal(index.version, version)
  }
})

test('A glint belongs to the water it crossed and can only dim after stopping', (t) => {
  function pass(start: number) {
    const { boat, step, mesh } = setup(t)
    boat.speed = 1.85
    for (let frame = 0; frame < 20; frame++) {
      boat.z -= 0.185
      step(start + frame / 10)
    }
    boat.speed = 0
    const initial = drawn(mesh.geometry)
    let previous = initial
    for (let frame = 1; frame <= 20; frame++) {
      step(start + 1.9 + frame / 60)
      const after = drawn(mesh.geometry)
      assert.equal(after.length, initial.length)
      assert.ok(after.every((p, i) => p.alpha <= previous[i].alpha))
      previous = after
    }
    return initial
  }
  const first = pass(0)
  const later = pass(41)
  assert.ok(first.length > 0 && first.length === later.length)
  assert.ok(first.every((p, i) => Math.abs(p.alpha - later[i].alpha) <= 1 / 255))
})

test('A dropped frame on the reversing turn keeps a continuous bow arc until a pose correction', (t) => {
  const { boat, step, mesh } = setup(t)
  boat.speed = -0.8
  step(0)
  boat.z += 0.2
  step(0.25)
  const bowZ = boat.z - 3.66
  const strip = mesh.geometry.drawRange.count
  assert.ok(strip > 0)
  // Rounded displacement and time gap during a slow Mill Lane departure.
  boat.x += 0.12
  boat.z += 0.18
  boat.yaw += 0.21
  step(0.82)
  assert.equal(mesh.geometry.drawRange.count, 2 * strip)
  // The middle section stays within 10 cm of its original position,
  // plus the small independent offsets of the two glints.
  const [a, b] = crests(mesh.geometry)
  const x = (a.x + b.x) / 2
  const z = (a.z + b.z) / 2
  assert.ok(Math.hypot(x, z - bowZ) < 0.122)
  // A sudden quarter turn should leave that arc alone and start a new one.
  boat.yaw += Math.PI / 2
  boat.x += 0.08
  step(0.92)
  assert.equal(mesh.geometry.drawRange.count, 2 * strip)
  boat.x += 0.08
  step(1.02)
  assert.equal(mesh.geometry.drawRange.count, 3 * strip)
})

test('A late steering packet keeps the intermediate bend after a long frame', (t) => {
  const { boat, step, mesh } = setup(t)
  boat.speed = -0.8
  step(0)
  boat.z += 0.22
  boat.yaw += 0.21
  step(0.612)
  const strip = mesh.geometry.drawRange.count
  assert.ok(strip > 0)
  // A 21-degree correction arrived only 68 ms later at Mill Lane.
  boat.z += 0.34
  boat.yaw += 0.37
  step(0.68)
  assert.equal(mesh.geometry.drawRange.count, 2 * strip)
})

test('The passenger sees the bow wash in reverse and the complete stern wake on turning around', (t) => {
  for (const speed of [1.85, -1.85]) {
    const { boat, camera, step, mesh } = setup(t)
    Object.assign(boat, { x: -137, z: 242, speed })
    for (let i = 0; i <= 30; i++) {
      boat.z -= speed / 10
      // A camera close to the forward-facing passenger at Silver Street.
      camera.position.set(boat.x - 0.36, 1.125, boat.z + 1.225)
      camera.rotation.set(0.02, 0, 0, 'YXZ')
      camera.updateMatrixWorld()
      step(i / 10)
    }
    assert.equal(mesh.visible, speed < 0)
    if (speed < 0) continue
    assert.equal(mesh.geometry.index!.version, 0)
    step(3, true)
    const count = mesh.geometry.drawRange.count
    assert.ok(count > 0)
    camera.rotation.set(-0.94, Math.PI, 0, 'YXZ')
    camera.updateMatrixWorld()
    step(3)
    assert.equal(mesh.geometry.drawRange.count, count)
  }
})

test('Offscreen trails use no uploads and teleports, distance and clock resets leave no streak', (t) => {
  const { camera, boat, step, mesh } = setup(t)
  boat.speed = 1
  step(0)
  boat.z -= 0.1
  step(0.1)
  assert.ok(mesh.visible)
  const version = mesh.geometry.index!.version
  camera.lookAt(0, 0, 18)
  camera.updateMatrixWorld()
  boat.z -= 0.1
  step(0.2)
  assert.equal(mesh.visible, false)
  assert.equal(mesh.geometry.index!.version, version)
  camera.position.z = 41.5
  step(0.2, true)
  assert.equal(mesh.visible, false)
  assert.equal(mesh.geometry.index!.version, version)
  camera.position.z = 0
  step(0.2, true)
  assert.ok(mesh.visible)
  camera.lookAt(0, 0, -18)
  camera.updateMatrixWorld()
  boat.z -= 9
  step(0.3)
  assert.equal(mesh.visible, false)
  boat.z -= 0.1
  step(0.4)
  assert.ok(mesh.visible)
  step(0.2)
  assert.equal(mesh.visible, false)
  boat.z -= 0.1
  step(0.3)
  assert.ok(mesh.visible)
  camera.position.z = 100
  step(0.4, true)
  camera.position.z = 0
  step(0.5)
  assert.equal(mesh.visible, false)
  assert.equal(mesh.geometry.drawRange.count, 0)
})
