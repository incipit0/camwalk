import assert from 'node:assert/strict'
import { test } from 'node:test'
import { marketStalls } from '@camwalk/shared'
import * as T from 'three'
import { build, disposeGroup } from '../../client/src/three/kit'
import { marketBoard } from '../../client/src/three/MarketBoards'
import { marketBunting } from '../../client/src/three/MarketBunting'
import { marketGlow } from '../../client/src/three/MarketLights'
import { counters } from '../../client/src/three/Stalls'

test('Market garlands clear the aisles and each night halo lines up with a bulb', () => {
  const rig = build((k) => marketBunting(counters, k))
  try {
    const bounds = new T.Box3().setFromObject(rig)
    assert.ok(bounds.min.y > 2.2 && bounds.max.y < 4.2)
    const glass = (rig.children as T.Mesh[]).find((part) => part.material instanceof T.MeshBasicMaterial)!
    const vertices = glass.geometry.attributes.position
    const centres = marketBunting(counters)
    assert.ok(centres.length > 0)
    const glow = marketGlow()
    const patches = centres.length + 4 * marketStalls.length
    assert.equal(glow.positions.length, patches * 12)
    assert.equal(glow.faces.length, patches * 6)
    assert.ok(glow.faces.every((i) => i < patches * 4))
    for (const data of [glow.positions, glow.corner, glow.profile]) assert.ok(data.every(Number.isFinite))
    // Test against the transformed glass vertices, including the reverse
    // and diagonal runs. A sign error in the heading offsets entire rows.
    const point = new T.Vector3()
    for (const [i, centre] of centres.entries()) {
      const halo = new T.Vector3().fromArray(glow.positions, i * 12)
      assert.ok(halo.distanceTo(new T.Vector3(...centre)) < 0.001)
      assert.ok(halo.y > 3.1)
      let j = 0
      while (j < vertices.count && point.fromBufferAttribute(vertices, j).distanceTo(halo) > 0.07) j++
      assert.ok(j < vertices.count, 'Missing bulb at ' + centre.join(', '))
    }
  } finally {
    disposeGroup(rig)
  }
})

test('Chalk menus fit the counter fronts without a texture or mesh for each label', () => {
  for (const stall of marketStalls) {
    const board = build((k) => marketBoard(k, stall))
    try {
      const bounds = new T.Box3().setFromObject(board)
      assert.ok(bounds.min.x >= -1.22 && bounds.max.x <= 1.22, stall.name)
      assert.ok(bounds.min.y > 0.32 && bounds.max.y < 0.82, stall.name)
      assert.ok(bounds.max.z < -0.14, stall.name)
      assert.ok(board.children.length <= 2)
      assert.ok(board.children.every((mesh) => !mesh.userData.sign))
    } finally {
      disposeGroup(board)
    }
  }
})
