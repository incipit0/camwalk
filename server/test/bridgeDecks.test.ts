import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  bridgeSection,
  camDeckHeight,
  camHeadroom,
  deckSteps,
  raised,
  riverDatum,
  terrainHeight,
} from '@camwalk/shared'
import * as T from 'three'
import { riverside } from '../../client/src/three/Bridges'
import { build, disposeGroup, terrain } from '../../client/src/three/kit'
import { bridges, roadWidth } from '../../client/src/three/streetPlan'

test('Shared bridge baselines follow the mapped spans and meet the ground at both ends', () => {
  for (const bridge of bridges.filter(raised)) {
    const silver = bridge.id === 'w13488289'
    const { point, height, approach, w } = bridgeSection(bridge)
    if (!silver) assert.equal(2 * w, roadWidth(bridge))
    for (const t of [0, 1]) {
      const end = t ? bridge.points.at(-1)! : bridge.points[0]
      const [x, z] = point(t, silver ? 0.54 : 0)
      assert.ok(Math.hypot(x - end[0], z - end[1]) < 0.01, bridge.id)
      // Silver Street carries on across the landing on a retaining wall.
      const tie = t + ((t ? 1 : -1) * approach) / deckSteps
      for (const offset of [-w, 0, w]) {
        const p = point(tie, offset)
        assert.ok(Math.abs(height(tie) - terrainHeight(...p)) < 0.085, bridge.id)
        assert.ok(Math.abs(height(tie) - camDeckHeight(...p)!) < 1e-6, bridge.id)
      }
    }
  }
})

test('The road crowns retain the Environment Agency surface levels above a common river datum', () => {
  // Approximate peak last returns along each crossing, in metres ODN.
  for (const [id, peak] of Object.entries({
    w12727892: 9.87,
    w13488289: 8.43,
    w25757308: 8.96,
    w143623493: 9.62,
    w148215555: 8.72,
    w166155996: 8.16,
  })) {
    const { top } = bridgeSection({ id })
    assert.ok(Math.abs(Math.max(...top) + riverDatum - peak) < 0.12, id)
  }
  const silver = bridgeSection({ id: 'w13488289' })
  assert.ok(Math.max(...silver.top) - Math.min(...silver.top) < 0.4)
})

test('Stone trim stays above the navigable opening on both faces of the Backs bridges', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const model = build((k) => terrain(k, () => riverside(k)))
  t.after(() => disposeGroup(model))
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  for (const f of bridges.filter(raised)) {
    // Silver Vault and the timber truss have separate underside tests.
    if (f.id === 'w13488289' || f.id === 'w148215555') continue
    const { point, w } = bridgeSection(f)
    for (let i = 0; i < deckSteps; i++) {
      for (const v of [-w + 0.055, 0, w - 0.055]) {
        const [x, z] = point((i + 0.5) / deckSteps, v)
        const clearance = camHeadroom(x, z)
        if (clearance < 2.3) continue
        ray.ray.origin.set(x, 0, z)
        const hit = ray.intersectObject(model)[0]
        assert.ok(hit && hit.point.y >= clearance - 0.00003, f.id + ' at ' + [x, z])
      }
    }
  }
})
