import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { TreeInstances } from '../../client/src/three/vegetation/treeInstances'

test('A tree cell copies colour and transforms before the next tree reuses the buffers', () => {
  const leaves = new TreeInstances()
  const detail = new TreeInstances()
  const geometry = new T.PlaneGeometry()
  const material = new T.MeshLambertMaterial()
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  // Grow through several reallocations. Include a near-only section.
  for (let i = 0; i < 424; i++) {
    const batch = i < 303 ? leaves : detail
    batch.add(matrix.makeTranslation(i, i / 3, -i), tint.setRGB(i / 100, 0.6, 0.8))
  }
  const first = leaves.mesh(geometry, material, detail)
  const far = leaves.count
  leaves.clear()
  detail.clear()
  leaves.add(matrix.makeScale(2, 3, 4), tint.setRGB(1, 0, 1))
  const second = leaves.mesh(geometry, material, detail)
  assert.equal(second.count, 1)
  assert.equal(second.instanceMatrix.array.length, 16)
  assert.equal(second.instanceColor?.array.length, 3)
  assert.equal(first.count, 424)
  assert.equal(far, 303)
  for (let i = 0; i < first.count; i++) {
    first.getMatrixAt(i, matrix)
    first.getColorAt(i, tint)
    assert.deepEqual(matrix.elements, new T.Matrix4().makeTranslation(i, Math.fround(i / 3), -i).elements)
    assert.deepEqual(tint.toArray(), [Math.fround(i / 100), Math.fround(0.6), Math.fround(0.8)])
  }
  second.getMatrixAt(0, matrix)
  second.getColorAt(0, tint)
  assert.deepEqual(matrix.elements, new T.Matrix4().makeScale(2, 3, 4).elements)
  assert.deepEqual(tint.toArray(), [1, 0, 1])
  first.dispose()
  second.dispose()
  material.dispose()
  geometry.dispose()
})
