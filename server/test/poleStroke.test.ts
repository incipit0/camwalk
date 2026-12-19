import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Line3, Vector3 } from 'three'
import { poleLength, poleStroke } from '../../client/src/three/life/poleStroke'

test('The planted shoe stays put on the bed in either direction, then lifts and returns', () => {
  const rig = poleStroke()
  rig.sample(0, 0, 0)
  const start = rig.heel.clone()
  const ready = rig.tip.clone()
  for (const drive of [-1, 1]) {
    for (const phase of [0, 0.24, 0.53]) {
      const travel = phase * 3.9
      rig.sample(phase, travel, drive)
      assert.equal(rig.heel.y, start.y)
      assert.ok(Math.abs(rig.heel.z - travel * drive - start.z) < 1e-6)
    }
    rig.sample(0.87, 3.4, drive)
    assert.ok(rig.heel.y > -0.3)
    rig.sample(1, 3.9, drive)
    assert.ok(rig.heel.distanceTo(start) < 1e-6)
    assert.ok(rig.tip.distanceTo(ready) < 1e-6)
  }
  for (const steer of [-1, 1]) {
    rig.sample(0, 0, 0, steer)
    assert.ok((rig.heel.x - start.x) * steer > 0)
    assert.ok(rig.heel.z > start.z)
  }
})

test('Hands grip the shaft and feet stay planted through steering, recovery and crouching', () => {
  const rig = poleStroke()
  const feet = rig.limbs.map(({ ankle }) => ankle.clone())
  const shaft = new Line3(rig.heel, rig.tip)
  const closest = new Vector3()
  for (const drive of [-1, 1])
    for (const steer of [-1, 0, 1])
      for (const low of [0, 0.25, 0.5, 0.75, 1])
        for (let i = 0; i <= 50; i++) {
          const phase = i / 50
          rig.sample(phase, phase * 4, drive, steer, low)
          assert.ok(Math.abs(shaft.distance() - poleLength) < 1e-6)
          assert.ok(shaft.closestPointToPoint(rig.head, true, closest).distanceTo(rig.head) > 0.27)
          if (low === 1) assert.ok(rig.tip.y < 1.1 && rig.head.y < 1.1)
          for (const [j, arm] of rig.limbs.entries()) {
            const { ankle, knee, hip, shoulder, elbow, hand } = arm
            assert.ok(ankle.equals(feet[j]))
            assert.ok(Math.abs(ankle.distanceTo(knee) - 0.31) < 1e-6)
            assert.ok(Math.abs(knee.distanceTo(hip) - 0.36) < 1e-6)
            assert.ok(Math.abs(shoulder.distanceTo(elbow) - 0.286) < 1e-6)
            assert.ok(Math.abs(elbow.distanceTo(hand) - 0.275) < 1e-6)
            assert.ok(shaft.closestPointToPoint(hand, true, closest).distanceTo(hand) < 1e-6)
          }
        }
})
