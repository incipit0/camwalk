import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { streetClear } from '../../client/src/three/streetPlan'

test('Peas Hill carries both footways from St Edward’s Passage to the theatre and Wheeler Street', () => {
  // Points on each outer kerb, with outward normals, along both bends.
  for (const [x, z, nx, nz] of [
    [88.95, -58.58, -0.989, 0.145],
    [95.05, -59.76, 0.989, -0.145],
    [91.63, -46.03, -0.965, 0.261],
    [98.43, -48.06, 0.925, -0.381],
    [95.47, -32.26, -0.961, 0.276],
    [103.18, -36.95, 0.912, -0.41],
  ]) {
    const at = (offset: number) => pavementLift(x + nx * offset, z + nz * offset)
    assert.equal(at(-0.5), 0)
    assert.ok(at(-0.075) > 0.045)
    for (const offset of [0.15, 0.9]) assert.ok(at(offset) > 0.035 && at(offset) < 0.044)
  }

  // Theatre threshold, the two returns, the passage and the through lane.
  assert.ok(pavementLift(92.91, -36.9) > 0.03)
  assert.ok(pavementLift(95.62, -23.25) > 0.03)
  assert.ok(pavementLift(105.67, -32.9) > 0.03)
  // Recess between the two returns at the Guildhall.
  for (const [x, z] of [
    [109, -43],
    [106, -38],
    [107, -47],
  ]) {
    const yard = pavementLift(x, z)
    assert.ok(yard > 0.015 && yard < 0.032)
  }
  assert.equal(pavementLift(86.22, -64.75), 0)
  assert.equal(pavementLift(101.84, -27.5), 0)
})

test('Bene’t Street keeps a clear lane and both footways around the hostel corner', () => {
  // Cross sections through the pinch, the turn and the widening past No. 1.
  // Leave at least 3.2 m between stones, then check a walker behind each.
  for (const [x, z, nx, nz, walk] of [
    [98.29, -21.73, 0.852, 0.524, 2.28],
    [97.44, -20.36, 0.852, 0.524, 2.28],
    [96.2, -18.34, 0.675, 0.738, 2.35],
    [94.23, -17.36, 0.446, 0.895, 2.32],
    [85.06, -12.79, 0.446, 0.895, 2.56],
    [77.63, -9.09, 0.446, 0.895, 2.78],
  ]) {
    for (const side of [-1, 1]) {
      assert.equal(pavementLift(x + side * nx * 1.6, z + side * nz * 1.6), 0)
      const u = x + side * nx * walk,
        v = z + side * nz * walk
      assert.ok(streetClear(u, v))
      assert.ok(pavementLift(u, v) > 0.035)
    }
  }
})
