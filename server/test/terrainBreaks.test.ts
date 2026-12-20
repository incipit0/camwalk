import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainGrids, terrainHeight } from '@camwalk/shared'
import { terrainBreaks } from '../../client/src/three/terrainDrape'

test('Ground paths split once per facet crossing, in both directions and across survey resolutions', () => {
  for (const [ax, az, bx, bz] of [
    [0, 0, 0, 0],
    [0, 0, 32, 0],
    [-64, 32, -64, -32],
    [-16, -16, 32, 32],
    [-32, 16, 16, -32],
    [-132.67, 236.28, -149.8, 231.1],
    ...terrainGrids.slice(1).map(({ x, z }) => [x - 35, z - 27, x + 31, z + 55]),
    [-108, 268.8, -102.21, 274.77],
    [-1227.8, -340.6, -1550.1, -446.6],
  ]) {
    const a = { x: ax, z: az }
    const b = { x: bx, z: bz }
    const y = (t: number) => terrainHeight(ax + (bx - ax) * t, az + (bz - az) * t)
    const cuts = [0]
    terrainBreaks(a, b, (t) => cuts.push(t))
    cuts.push(1)
    let next = cuts.length - 2
    terrainBreaks(b, a, (t) => assert.ok(Math.abs(cuts[next--] + t - 1) < 1e-8))
    assert.equal(next, 0)
    for (let i = 1; i < cuts.length; i++) {
      const lo = cuts[i - 1],
        hi = cuts[i]
      assert.ok(hi > lo)
      for (const t of [0.25, 0.5, 0.75]) {
        const expected = y(lo) * (1 - t) + y(hi) * t
        assert.ok(Math.abs(y(lo + (hi - lo) * t) - expected) < 1e-6)
      }
    }
  }
})
