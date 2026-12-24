import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Kit } from '../../client/src/three/kit'
import { plainSash, sashWindow } from '../../client/src/three/blocks/sashWindow'

test('Upper and lower sashes slide on separate planes and meet inside the reveal', () => {
  for (const lights of [1, 2, 3] as const)
    for (const [w, h] of [
      [0.73, 1.516],
      [1.13, 1.51],
      [1.43, 1.64],
      [0.91, 0.4],
    ]) {
      const k = new Kit()
      const panes: number[] = []
      let vertical = 0,
        rail = 0,
        count = 0
      k.box = (x, y, z, width, height, depth, finish) => {
        count++
        assert.ok(width > 0 && height > 0 && depth > 0)
        assert.ok(Math.abs(x - 3) + width / 2 <= w / 2 + 1e-6)
        assert.ok(Math.abs(y - 5) + height / 2 <= h / 2 + 1e-6)
        assert.ok(z + depth / 2 <= 0.1181)
        if (finish.startsWith('glass:')) panes[Number(y > 5)] = z + depth / 2
        else {
          assert.equal(finish, '#efe9d6')
          if (width < 0.03 && height < h / 2) vertical++
          if (y === 5 && width > w * 0.5) rail = z + depth / 2
        }
      }
      sashWindow(k, 3, 5, 0.05, w, h, lights, '#efe9d6')
      assert.equal(vertical, (lights - 1) * 2)
      assert.equal(panes.length, 2)
      assert.ok(panes[1] > panes[0] + 0.02 && rail > panes[1])
      assert.ok(count <= 13)
    }
})

test('A plain sash fits a three-box allowance with no photograph', () => {
  const k = new Kit()
  const finishes: string[] = []
  k.box = (_x, _y, _z, w, h, d, finish) => {
    assert.ok(Math.min(w, h, d) > 0)
    finishes.push(finish.split(':')[0])
  }
  plainSash(k, 0, 0, 0, 0.51, 0.4)
  assert.equal(finishes.length, 3)
  assert.equal(finishes.filter((f) => f === 'glass').length, 1)
  assert.ok(finishes.every((f) => f === 'glass' || f.startsWith('#')))
})
