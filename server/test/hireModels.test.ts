import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Color, InstancedMesh, Matrix4, Mesh, PerspectiveCamera } from 'three'
import { hireBerths } from '@camwalk/shared'
import { hireModels } from '../../client/src/three/life/HirePunt'

test('One coloured hire hull per berth follows its live position and trails a reversible wake', () => {
  const fleet = hireModels()
  const camera = new PerspectiveCamera(70, 1.6, 0.08, 310)
  const hulls = hireBerths.map((_, i) => ({ x: 0, z: -10 - i * 3, yaw: 0, speed: 0 }))
  try {
    fleet.update(camera, 0, hulls)
    const [near, far, accents, wakes] = fleet.group.children
    assert.ok(near instanceof InstancedMesh && far instanceof InstancedMesh)
    assert.ok(accents instanceof InstancedMesh && wakes instanceof Mesh)
    assert.ok(near.count > 0 && far.count > 0)
    assert.equal(near.count + far.count, hulls.length)
    assert.equal(accents.count, hulls.length)
    assert.equal(wakes.geometry.drawRange.count, 0)
    const tint = new Color()
    const frame = new Matrix4()
    for (const [id, hull] of hulls.entries()) {
      accents.getMatrixAt(id, frame)
      assert.equal(frame.elements[14], hull.z)
      accents.getColorAt(id, tint)
      assert.equal(tint.getHexString(), new Color(hireBerths[id].color).getHexString())
    }
    // Drive the first boat out of sight. No duplicate appears at its berth.
    hulls[0].x = 200
    hulls[1].speed = 1.2
    hulls[2].speed = -1.2
    fleet.update(camera, 1, hulls)
    assert.equal(near.count + far.count, hulls.length - 1)
    assert.equal(accents.count, hulls.length - 1)
    accents.getColorAt(0, tint)
    assert.equal(tint.getHexString(), new Color(hireBerths[1].color).getHexString())
    assert.equal(wakes.geometry.drawRange.count, 0)
    hulls[1].z -= 0.12
    hulls[2].z += 0.12
    fleet.update(camera, 1.1, hulls)
    const { attributes, index, drawRange } = wakes.geometry
    const z = Array.from(index.array.slice(0, drawRange.count), (i: number) => attributes.position.getZ(i))
    assert.ok(wakes.visible && z.length)
    assert.ok(z.some((v) => v > hulls[1].z + 3.5))
    assert.ok(z.some((v) => v < hulls[2].z - 3.5))
    assert.ok(z.every((v) => v > hulls[1].z || v < hulls[2].z))
    camera.rotateY(Math.PI)
    camera.updateMatrixWorld()
    fleet.update(camera, 2, hulls)
    assert.ok(!fleet.group.visible)
  } finally {
    fleet.dispose()
  }
})
