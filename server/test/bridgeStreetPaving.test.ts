import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pavementLift } from '../../client/src/three/pavementHeight'

test('Bridge Street leaves room for both footways past the shopfronts', () => {
  // Across the bend by Whewell’s Court and the straight opposite Lilac Rose.
  for (const [x, z, nx, nz] of [
    [117.78, -425.36, 0.805, -0.593],
    [109.3, -437.38, 0.821, -0.57],
    [98.6, -452.78, 0.821, -0.57],
    [89.48, -465.92, 0.821, -0.57],
  ]) {
    const at = (offset: number) => pavementLift(x + nx * offset, z + nz * offset)
    for (const sign of [-1, 1]) {
      assert.equal(at(sign * 1.42), 0)
      assert.ok(at(sign * 1.62) > 0.045)
      const flag = at(sign * 1.94)
      assert.ok(flag > 0.03 && flag < 0.042)
    }
  }

  // Both sett edges at All Saints’ Passage used to cross the road.
  assert.equal(pavementLift(114.03, -429.46), 0)
  assert.equal(pavementLift(116.07, -427.01), 0)
  assert.ok(pavementLift(113.67, -427.2) > 0.025)
  // Jesus Lane, the Round Church and the turn into St John’s Street.
  assert.equal(pavementLift(127.47, -417.85), 0)
  assert.equal(pavementLift(78.3, -482.66), 0)
  assert.ok(pavementLift(67.73, -488.2) < 0.015)
})
