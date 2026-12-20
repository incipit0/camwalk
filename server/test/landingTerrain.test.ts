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
  millPavement,
  millPavingLevel,
  millStair,
  millStairPoint,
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

test('Mill Lane joins the ticket queue and hire walk at the same freeboard', () => {
  const { u, halfWidth, height, ramp } = millGate
  assert.equal(landingHeight(...millApproach), height)
  assert.ok(Math.abs(terrainHeight(...millApproach) - 0.16) < 0.04)
  // Keep the entire floating office and return clear of the setts.
  for (const z of [273.82, 276.89, 279.95]) assert.ok(terrainHeight(-105.11, z) + 0.075 < 0.226)
  for (const x of [u - halfWidth, u, u + halfWidth])
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const position = millPoint(x, ramp * t)
      assert.equal(landingHeight(...position), height)
      assert.ok(terrainHeight(...position) < height)
    }
  assert.equal(landingHeight(...millPoint(u + halfWidth + 0.05, ramp / 2)), undefined)
  for (const p of [[-109.65, 274], [-109.65, 279.4], millStair.turn] as const) {
    assert.equal(landingHeight(p[0], p[1]), height)
    assert.ok(terrainHeight(p[0], p[1]) + 0.075 < height)
  }
})

test('The Mill Lane stair falls from a dry upper pavement to the level landing', () => {
  const { half, top, bottom, apron, count } = millStair
  for (const side of [-half, 0, half]) {
    for (let i = 0; i <= count * 4; i++) {
      const t = i / (count * 4)
      const p = millStairPoint(top + (bottom - top) * t, side)
      const y = landingHeight(...p)!
      assert.ok(Math.abs(y - (apron * (1 - t) + millGate.height * t)) < 1e-6)
      assert.ok(terrainHeight(...p) < y)
    }
  }
  assert.ok(Math.abs(terrainHeight(-102.63, 277.44) - 1.52) < 0.08)
  for (const [a, b, c] of millPavement) {
    const x = (a[0] + b[0] + c[0]) / 3,
      z = (a[1] + b[1] + c[1]) / 3
    assert.ok((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0)
    assert.equal(landingHeight(x, z), millPavingLevel(z))
    assert.ok(terrainHeight(x, z) < millPavingLevel(z))
  }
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
