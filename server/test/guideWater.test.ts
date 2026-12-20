import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { puntFleet } from '../../client/src/three/life/Punting'
import { listenToPolePlants } from '../../client/src/three/life/poleCue'

// Intersect the drawn cylinder, including the guide's port-side stance and
// the hull's pitch and roll. This is independent of the animation sampler.
function contact(rods: InstancedMesh) {
  const matrix = new Matrix4()
  const axis = new Vector3()
  for (let i = 0; i < rods.count; i++) {
    rods.getMatrixAt(i, matrix)
    axis.setFromMatrixColumn(matrix, 1)
    if (axis.length() < 4) continue
    const centre = new Vector3().setFromMatrixPosition(matrix)
    const along = (-0.011 - centre.y) / axis.y
    return Math.abs(along) <= 0.5 ? centre.addScaledVector(axis, along) : undefined
  }
  assert.fail('Missing guide pole')
}

// The floor is the only timber spanning the full length and width.
function hullMatrix(timber: InstancedMesh) {
  const matrix = new Matrix4()
  const size = new Vector3()
  for (let i = 0; i < timber.count; i++) {
    timber.getMatrixAt(i, matrix)
    size.setFromMatrixScale(matrix)
    if (size.x > 6.9 && size.z > 1.3) return matrix
  }
  assert.fail('Missing guide hull')
}

function millPond(t: TestContext) {
  const fleet = puntFleet()
  t.after(fleet.dispose)
  const events: number[][] = []
  t.after(listenToPolePlants((...event) => events.push(event)))
  const camera = new PerspectiveCamera(65, 1.6, 0.08, 300)
  camera.position.set(-153, 14, 294)
  camera.lookAt(-153, 0, 293)
  camera.updateMatrixWorld()
  function batch(type: string) {
    const mesh = fleet.group.children.find((m) => m instanceof InstancedMesh && m.geometry.type === type)
    assert.ok(mesh instanceof InstancedMesh)
    return mesh
  }
  const timber = batch('BoxGeometry')
  const rods = batch('CylinderGeometry')
  const rings = fleet.plants.mesh.geometry
  return { fleet, camera, timber, rods, rings, events }
}

test('The Mill Pond guide plants at the visible shaft and leaves a wake astern through the turn', (t) => {
  const { fleet, camera, timber, rods, rings, events } = millPond(t)
  const ring = rings.getAttribute('ring')
  function ringAt(x: number, z: number) {
    for (let i = 0; i < rings.instanceCount; i++)
      if (Math.hypot(x - ring.getX(i), z - ring.getY(i)) < 0.00005) return true
    return false
  }
  const strip = fleet.wake.mesh.geometry
  const { position, color } = strip.attributes
  let wet = false
  let entries = 0
  // The guide rounds the south-west corner, changing heading by over 120°.
  for (let frame = 0; frame <= 145; frame++) {
    const time = 29 + frame / 10
    fleet.update(camera, time, false, false)
    assert.ok(fleet.group.visible)
    const hit = contact(rods)
    if (hit) {
      assert.ok(fleet.plants.mesh.visible && rings.instanceCount > 0)
      assert.ok(ringAt(hit.x, hit.z))
      if (frame && !wet) {
        assert.equal(events.length, entries + 1, 'one sound per re-entry')
        const [at, x, z, strength] = events[entries++]
        assert.equal(at, time)
        assert.ok(strength > 0 && strength <= 1)
        assert.ok(Math.hypot(hit.x - x, hit.z - z) < 0.00005)
      }
      // The collar travels with the guide while the expanding ring stays
      // on the water at the plant, including during the tightest turn.
      const last = events.at(-1)
      if (last && time - last[0] < 1) {
        assert.equal(rings.instanceCount, 2)
        assert.ok(ringAt(last[1], last[2]))
      }
    } else assert.equal(rings.instanceCount, 0)
    wet = !!hit
    assert.equal(events.length, entries)
    if (!frame) continue

    // The hull points along local +X. Both stern corners must touch
    // drawn, non-transparent water, even when the hull turns broadside.
    assert.ok(fleet.wake.mesh.visible)
    const hull = hullMatrix(timber)
    const indices = strip.index!.array.subarray(0, strip.drawRange.count)
    for (const side of [-1, 1]) {
      const corner = new Vector3(-0.5, 0, side * 0.5).applyMatrix4(hull)
      assert.ok(
        indices.some(
          (i) =>
            color.getW(i) > 0 && Math.hypot(position.getX(i) - corner.x, position.getZ(i) - corner.z) < 0.06
        )
      )
    }
  }
  assert.equal(entries, 3)
})

test('Brief night changes clear the wake and never replay an unseen guide stroke', (t) => {
  const { fleet, camera, rings, rods, events } = millPond(t)
  const frame = (time: number, night = false) => fleet.update(camera, time, false, night)
  frame(32)
  frame(32.2)
  assert.ok(fleet.wake.mesh.visible && rings.instanceCount === 2)
  assert.equal(events.length, 1)
  frame(32.25, true)
  assert.ok(!fleet.group.visible && !fleet.plants.mesh.visible && !fleet.wake.mesh.visible)
  frame(32.3)
  assert.ok(!fleet.wake.mesh.visible)
  assert.equal(rings.instanceCount, 1, 'only the collar returns')

  frame(36.9)
  frame(37)
  assert.ok(!contact(rods) && fleet.wake.mesh.visible)
  frame(37.05, true)
  frame(37.2)
  assert.ok(contact(rods) && !fleet.wake.mesh.visible)
  assert.equal(rings.instanceCount, 1)
  assert.equal(events.length, 1)
})

test('Yielding to a stranded hire punt can reposition a dry guide pole without a splash', (t) => {
  const { fleet, camera, timber, rods, rings, events } = millPond(t)
  fleet.update(camera, 36.8, false, false)
  assert.ok(!contact(rods))
  const before = new Vector3().setFromMatrixPosition(hullMatrix(timber))
  fleet.update(camera, 36.9, false, false, false, [{ x: -150, z: 295, yaw: 0, speed: 0 }])
  assert.ok(before.distanceTo(new Vector3().setFromMatrixPosition(hullMatrix(timber))) > 4)
  assert.ok(contact(rods))
  assert.equal(events.length, 0)
  assert.equal(rings.instanceCount, 0)
})
