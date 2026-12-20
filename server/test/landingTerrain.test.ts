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
import { city } from '../../client/src/geo'
import { allTrees } from '../../client/src/geo/trees'
import { nearest } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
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

test('The Granta Place road and thresholds keep their height above the upper landing', () => {
  // 2022 surface and bare-earth samples agree within 12 cm here.
  // The two building approaches are near 7.76 and 7.84 m ODN.
  assert.ok(Math.abs(terrainHeight(-87.5, 314.5) - 2.38) < 0.08)
  assert.ok(Math.abs(terrainHeight(-87.28, 323.2) - 2.46) < 0.1)
  assert.ok(terrainHeight(-92.3, 305.8) > 2.1)
})

test('The Granta Place tarmac meets the timber flush along the whole landing', () => {
  const { length, back, height } = southPier
  for (let i = 0; i <= 128; i++) {
    const u = (length * i) / 128
    let previous = height
    for (let j = 0; j <= 34; j++) {
      const y = walkHeight(...southPoint(u, back - 0.05 * j))
      assert.ok(Math.abs(y - previous) <= 0.05 * 0.09)
      previous = y
    }
  }
})

test('The upper river bank clears the planks and leaves the approach open beside the trees', () => {
  // The deck boards are 56 mm thick. The closest point of the rising
  // bank is at the landward edge, between the bevels of the bow steps.
  const { length, back, height } = southPier
  for (let i = 0; i <= 256; i++) {
    const ground = terrainHeight(...southPoint((length * i) / 256, back))
    assert.ok(ground < height - 0.056)
  }
  // Both first segments carry a two-way walk from the cycleway
  // past every berth. Check the whole run, including the shared bend.
  for (const id of ['w1364617547', 'w1364617546']) {
    const [a, b] = city.roads.find((r) => r.id === id)!.points
    for (const {
      point: [x, z],
      id: tree,
    } of allTrees)
      assert.ok(nearest(x, z, a, b) > 0.9 ** 2, tree + ' beside ' + id)
  }
})
