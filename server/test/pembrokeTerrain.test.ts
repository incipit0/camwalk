import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import { collegeGeometry } from '../../client/src/three/Pembroke'
import { courtFloor } from '../../client/src/three/pembrokeGround'
import { collegePoint, collegeYaw, gate, pembrokeLift, urns } from '../../client/src/three/pembrokePlan'

test('Pembroke lodge, court and lawn stay on the survey in visual and collision space', () => {
  const positions: number[] = []
  courtFloor('visual', (a, b, c) => positions.push(...a, ...b, ...c))
  const floor = new T.BufferGeometry()
  floor.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const material = new T.MeshBasicMaterial()
  const [visual, solid] = [floor, collegeGeometry()].map((geometry) => {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(gate[0], 0, gate[1])
    mesh.rotation.y = collegeYaw
    mesh.updateMatrixWorld()
    return mesh
  })
  const ray = new T.Raycaster()
  function check(x: number, z: number, lift: number, urn = false) {
    const [u, v] = collegePoint(x, z)
    const baseline = terrainHeight(u, v)
    const expected = baseline + lift
    ray.set(new T.Vector3(u, baseline + 1.5, v), new T.Vector3(0, -1, 0))
    const contact = ray.intersectObject(solid)[0]?.point.y
    assert.ok(Math.abs(contact - expected) < 0.001, 'Collision height at ' + [x, z])
    if (urn) return
    assert.equal(pembrokeLift(u, v), lift)
    const top = ray.intersectObject(visual)[0]?.point.y
    // Dark flagstones lie 4 mm above the structural slab.
    assert.ok(Math.abs(top - expected) < 0.005, 'Visual height at ' + [x, z])
  }
  try {
    for (let x = -2.8; x < 34; x += 0.25) check(x, 0, x < 3.25 ? 0.04 : 0.041)
    for (let z = 1.25; z <= 34; z += 0.5) {
      check(21, z, z > 2 && z < 31 ? 0.08 : 0.041)
      check(8.6, z, 0.041)
    }
    for (const [x, z] of urns) check(x, z, 0.76, true)
    assert.equal(pembrokeLift(...collegePoint(-4, 0)), 0)
  } finally {
    material.dispose()
    visual.geometry.dispose()
    solid.geometry.dispose()
  }
})
