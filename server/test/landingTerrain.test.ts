import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  anchorPorch,
  dock,
  dockPoint,
  hireBerths,
  landingHeight,
  millGate,
  millPoint,
  southPier,
  southPoint,
  southTreads,
  terrainHeight,
} from '@camwalk/shared'
import { anchorSteps } from '../../client/src/three/bridgeProfile'
import { millApproach } from '../../client/src/three/life/millBerth'

test('Each boarding edge stays above the bank and level with the moored bow', () => {
  for (const berth of hireBerths) {
    const x = berth.x - 4.11 * Math.sin(berth.yaw)
    const z = berth.z - 4.11 * Math.cos(berth.yaw)
    assert.equal(landingHeight(x, z), berth.height)
    assert.ok(terrainHeight(x, z) < berth.height - 0.03)
    assert.equal(landingHeight(berth.x, berth.z), undefined)
  }
})

test('Mill Lane gangway joins the surveyed approach to the floating pontoon', () => {
  const { u, halfWidth, height, bank, ramp } = millGate
  assert.ok(Math.abs(terrainHeight(...millApproach) - bank) < 0.04)
  // Along the kiosk's eastern edge, reserve 75 mm for the sett pavement
  // beneath the 226 mm floating deck.
  for (const z of [273.82, 276.89, 279.95]) assert.ok(terrainHeight(-105.11, z) + 0.075 < 0.226)
  for (const x of [u - halfWidth, u, u + halfWidth])
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const position = millPoint(x, ramp * t)
      const y = landingHeight(...position)!
      assert.ok(Math.abs(y - (height + t * (bank - height))) < 1e-7)
      assert.ok(terrainHeight(...position) < y)
    }
  assert.equal(landingHeight(...millPoint(u + halfWidth + 0.05, ramp / 2)), undefined)
})

test('The Anchor stair ends on the lower terrace beside the street-level doorway', () => {
  assert.equal(landingHeight(-129.35, 230.16 + 0.24), anchorPorch.height)
  assert.ok(Math.abs(anchorPorch.height - anchorSteps.rise) < 0.12)
  for (const side of [-1, 0, 1]) {
    const p = anchorSteps.side(side, 1)
    const y = landingHeight(...p)!
    assert.ok(Math.abs(y - anchorSteps.foot) < 0.02)
    assert.ok(terrainHeight(...p) < y)
  }
  assert.equal(landingHeight(...dockPoint(1, -dock.edge)), dock.height)
})

test('Granta Place follows the angled treads and leaves the gaps between them clear', () => {
  const { edge, height } = southPier
  for (const { tip, corner, depth } of southTreads) {
    assert.equal(landingHeight(...southPoint(tip, edge + depth)), height)
    assert.equal(landingHeight(...southPoint(corner, edge + depth)), height)
    assert.equal(landingHeight(...southPoint(corner + 0.04, edge + depth)), undefined)
  }
  assert.ok(terrainHeight(...southPoint(12, -16)) > height + 1)
})
