import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Object3D, Vector3 } from 'three'
import { rizzImpactMs } from '@camwalk/shared'
import { rizzGesture } from '../../client/src/three/rizzGesture'

function part(x: number, y: number) {
  const p = new Object3D()
  p.position.set(x, y, 0)
  return p
}

const impact = rizzImpactMs / 1000

function cast(
  age: number,
  { animate = rizzGesture(), start = 0, moving = false, reduced = false, bob = 0 } = {}
) {
  const torso = part(0, bob)
  const face = part(0, 1.59 + bob)
  const upper = [-1, 1].map((side) => part(side * 0.253, 1.284 + bob))
  const lower = [-1, 1].map((side) => part(side * 0.253, 0.998 + bob))
  const grip = new Vector3(0.253, 0.723 + bob, 0)
  animate({ torso, upper, lower }, face, start + age, start, moving, reduced, grip)
  const hands = lower.map((p) => new Vector3(0, -0.275, 0).applyQuaternion(p.quaternion).add(p.position))
  return { torso, face, upper, lower, hands, grip }
}

test('Rizz opens both arms above the shoulders, drives down on impact and recovers', () => {
  const raised = cast(impact * 0.57)
  const strike = cast(impact)
  for (let i = 0; i < 2; i++) {
    assert.ok(raised.hands[i].y > raised.face.position.y)
    assert.ok(Math.abs(raised.hands[i].x) > 0.5)
    assert.ok(strike.hands[i].y < 0.82)
    assert.ok(strike.hands[i].z < -0.55)
  }
  assert.ok(strike.face.position.z < -0.45)
  assert.ok(cast(impact, { reduced: true }).face.position.z > -0.2)
  assert.deepEqual(cast(impact + 0.3).hands, cast(0).hands)
})

test('Casting keeps the waist on the stride and a prop in the palm', () => {
  for (let step = 0; step <= 45; step++) {
    const bob = 0.03 * Math.sin(step)
    const { torso, upper, lower, grip, hands } = cast(step / 50, { bob })
    const hip = new Vector3(0, 0.82, 0).applyQuaternion(torso.quaternion).add(torso.position)
    assert.ok(hip.distanceTo(new Vector3(0, 0.82 + bob, 0)) < 1e-6)
    assert.ok(grip.distanceTo(hands[1]) < 1e-6)
    for (let i = 0; i < 2; i++)
      assert.ok(Math.abs(upper[i].position.distanceTo(lower[i].position) - 0.286) < 1e-6)
  }
})

test('A queued cast rises directly from impact or from partway through recovery', () => {
  for (const gap of [0, 0.135]) {
    const animate = rizzGesture()
    const start = impact + gap
    const before = cast(start, { animate })
    const after = cast(0, { animate, start })
    assert.ok(before.hands[0].z < -0.25)
    assert.ok(before.face.position.distanceTo(after.face.position) < 1e-6)
    assert.ok(before.hands[0].distanceTo(after.hands[0]) < 1e-6)
    const raised = cast(impact * 0.57, { animate, start })
    assert.ok(raised.hands[0].y > raised.face.position.y)
    assert.ok(cast(impact, { animate, start }).hands[0].z < -0.55)
  }
})

test('Walking releases the arms early without snapping back when the player stops', () => {
  const animate = rizzGesture()
  const hit = cast(impact, { animate, moving: true })
  const fade = cast(impact + 0.04, { animate })
  assert.ok(hit.hands[0].z < fade.hands[0].z && fade.hands[0].z < 0)
  assert.deepEqual(cast(impact + 0.09, { animate }).hands, cast(0).hands)
  assert.ok(cast(impact + 0.09).hands[0].z < -0.25)
})
