import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, InstancedMesh, Mesh } from 'three'
import { saxPlayer } from '../../client/src/three/life/saxPlayer'

test('The saxophonist stays planted and changes fingering without rebuilding meshes', () => {
  const player = saxPlayer()
  try {
    const meshes: Mesh[] = []
    player.group.traverse((part) => {
      if (part instanceof Mesh) meshes.push(part)
    })
    assert.ok(meshes.length <= 6)
    const fingers = meshes.find((m) => m instanceof InstancedMesh)
    assert.ok(fingers instanceof InstancedMesh)
    const [stand, body] = player.group.children
    player.update(0.8, 0.8, 60)
    player.group.updateMatrixWorld()
    const feet = stand.matrixWorld.clone()
    const left = body.rotation.z
    const keys = fingers.instanceMatrix.array.slice()
    const version = fingers.instanceMatrix.version
    player.update(1.6, 0.8, 72)
    // Same fingering one octave higher. No instance upload on held keys.
    assert.equal(fingers.instanceMatrix.version, version)
    player.update(2.4, 0.8, 65)
    player.group.updateMatrixWorld()
    assert.ok(left * body.rotation.z < 0)
    assert.ok(stand.matrixWorld.equals(feet))
    assert.notDeepEqual(fingers.instanceMatrix.array, keys)
    const box = new Box3().setFromObject(player.group, true)
    assert.ok(Math.abs(box.min.y) < 1e-5 && box.max.y < 2)
    assert.ok(box.min.z < -1 && box.max.z < 0.35)
  } finally {
    player.dispose()
  }
})
