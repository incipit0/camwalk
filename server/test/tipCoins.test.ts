import assert from 'node:assert/strict'
import { test } from 'node:test'
import { InstancedMesh, Matrix4, Vector3 } from 'three'
import { saxCase, saxCorner, saxYaw } from '@camwalk/shared'
import { walkHeight } from '../../client/src/three/walkHeight'
import { coinFlight, tipCoins, tipRelease } from '../../client/src/three/life/tipCoins'

const floor = walkHeight(saxCorner.x, saxCorner.z)

test('Player tips wait for the arm swing and give a single landing cue, even after a frame skip', () => {
  const tips = tipCoins()
  try {
    const y = walkHeight(saxCase.x, saxCase.z - 2)
    tips.fromPlayer({ ...saxCase, z: saxCase.z - 2, y, yaw: Math.PI, pitch: 0 }, 0, false)
    tips.update(tipRelease - 0.01)
    assert.ok(!tips.group.visible)
    assert.equal(tips.update(tipRelease + 0.01), false)
    assert.ok(tips.group.visible)
    const [mesh] = tips.group.children
    assert.ok(mesh instanceof InstancedMesh)
    const matrix = new Matrix4()
    tips.update(tipRelease + coinFlight * 0.38)
    mesh.getMatrixAt(0, matrix)
    assert.ok(matrix.elements[13] > y + 1.7, 'throw should rise above eye height')
    assert.equal(tips.update(tipRelease + coinFlight + 0.08), true)
    const flash = mesh.instanceColor!.getX(0)
    assert.equal(tips.update(tipRelease + coinFlight + 0.6), false)
    assert.ok(mesh.instanceColor!.getX(0) < flash)
    tips.toss(saxCase.x, y + 1, saxCase.z - 2, 2)
    assert.equal(tips.update(10), false)
  } finally {
    tips.dispose()
  }
})

test('Tips bounce inside the case and stay without a timer or continuous uploads', () => {
  const tips = tipCoins()
  try {
    const [mesh] = tips.group.children
    assert.ok(mesh instanceof InstancedMesh)
    const matrix = new Matrix4()
    const height = (age: number) => {
      tips.update(age)
      mesh.getMatrixAt(0, matrix)
      return matrix.elements[13]
    }
    assert.ok(!tips.group.visible)
    const release = walkHeight(saxCase.x + 0.6, saxCase.z - 1) + 1.25
    tips.toss(saxCase.x + 0.6, release, saxCase.z - 1, 0)
    assert.ok(Math.abs(height(0) - release) < 1e-5)
    assert.ok(height(0.18) > release)
    const landing = height(coinFlight)
    assert.ok(Math.abs(landing - floor - 0.07) < 1e-5)
    assert.ok(height(coinFlight + 0.08) > landing)
    assert.equal(height(1.5), landing)
    const version = mesh.instanceMatrix.version
    assert.equal(height(600), landing)
    assert.equal(mesh.count, 1)
    assert.equal(mesh.instanceMatrix.version, version)
  } finally {
    tips.dispose()
  }
})

test('The eleventh tip replaces only the oldest coin, including when players and NPCs alternate', () => {
  const tips = tipCoins()
  try {
    const [mesh] = tips.group.children
    assert.ok(mesh instanceof InstancedMesh)
    const matrix = new Matrix4()
    const up = new Vector3(0, 1, 0)
    const recent: Vector3[] = []
    for (let i = 0; i < 100; i++) {
      if (i % 2) tips.fromPlayer({ ...saxCase, y: floor, yaw: 0, pitch: 0 }, 2 * i, false)
      else tips.toss(saxCase.x - 1, floor + 1, saxCase.z, 2 * i)
      tips.update(2 * i + 1.8)
      assert.equal(mesh.count, Math.min(i + 1, 10))
      const resting = Array.from({ length: mesh.count }, (_, j) => {
        mesh.getMatrixAt(j, matrix)
        return new Vector3().setFromMatrixPosition(matrix)
      })
      if (recent.length === 10) {
        const oldest = recent.shift()!
        assert.ok(!resting.some((p) => p.equals(oldest)))
      }
      for (const coin of recent) assert.ok(resting.some((p) => p.equals(coin)))
      const added = resting.find((p) => recent.every((other) => p.distanceTo(other) > 0.06))
      assert.ok(added)
      const local = added
        .clone()
        .sub(new Vector3(saxCase.x, floor, saxCase.z))
        .applyAxisAngle(up, -saxYaw)
      assert.ok(Math.abs(local.x) < 0.43 && Math.abs(local.z) < 0.11)
      assert.ok(Math.abs(local.y - 0.07) < 1e-5)
      recent.push(added)
    }
  } finally {
    tips.dispose()
  }
})
