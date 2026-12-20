import assert from 'node:assert/strict'
import { test } from 'node:test'
import { puntHalfBeam, puntSeat } from '@camwalk/shared'
import { Line3, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import { bridgeSection, camHeadroom } from '../../client/src/three/bridgeProfile'
import { passengerEyeHeight } from '../../client/src/three/Characters'
import { poleLength, polePath, poleStroke, poleViewReach } from '../../client/src/three/life/poleStroke'
import { till } from '../../client/src/three/life/puntDeck'
import { updatePunt } from '../../client/src/three/life/selfHire'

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
    const recovery = drive < 0 ? 0.76 : 0.84
    rig.sample(recovery, recovery * 3.9, drive)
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
          assert.ok(rig.limbs[0].hand.distanceTo(rig.limbs[1].hand) > 0.2)
          if (low === 1) assert.ok(rig.tip.y < 1.1 && rig.head.y < 1.1)
          for (const [j, arm] of rig.limbs.entries()) {
            const { ankle, knee, hip, shoulder, elbow, hand } = arm
            assert.ok(ankle.equals(feet[j]))
            assert.ok(Math.abs(ankle.distanceTo(knee) - 0.31) < 1e-6)
            assert.ok(Math.abs(knee.distanceTo(hip) - 0.36) < 1e-6)
            assert.ok(Math.abs(shoulder.distanceTo(elbow) - 0.286) < 1e-6)
            assert.ok(Math.abs(elbow.distanceTo(hand) - 0.275) < 1e-6)
            assert.ok(shaft.closestPointToPoint(hand, true, closest).distanceTo(hand) < 1e-6)
            assert.ok(shaft.closestPointToPoint(elbow, true, closest).distanceTo(elbow) > 0.11)
          }
        }
})

test('At 10 fps the pole still clears the surface and plants once at the visible shaft', () => {
  const path = polePath()
  const rig = poleStroke()
  const shaft = new Line3(rig.heel, rig.tip)
  const water = -0.011 - till.height
  const point = new Vector3(),
    closest = new Vector3()
  for (const drive of [-1, 1])
    for (const steer of [-1, 0, 1]) {
      const changes: boolean[] = []
      let wet = true,
        clear = 0
      for (let i = 0; i <= 21; i++) {
        const phase = i / 21
        path.sample(phase, 4 * phase, drive, steer)
        rig.sample(phase, 4 * phase, drive, steer)
        const contact = path.contact(point, -water)
        if (contact !== wet) changes.push(contact)
        wet = contact
        assert.equal(wet, rig.heel.y <= water)
        if (!wet) {
          clear++
          continue
        }
        assert.ok(Math.abs(point.y - water) < 1e-6)
        assert.ok(shaft.closestPointToPoint(point, true, closest).distanceTo(point) < 1e-6)
        assert.ok(point.x + till.x > puntHalfBeam + 0.032)
      }
      assert.deepEqual(changes, [false, true])
      assert.ok(clear >= 2)
    }
})

test('Backing into the Mill Lane turn settles the pole before driving forward', () => {
  const rig = poleStroke()
  for (const steer of [-1, 1]) {
    rig.sample(0.86, 2.4, -1, steer)
    const heel = rig.heel.clone()
    rig.sample(0.008, 0.022, 1, steer)
    assert.ok(heel.distanceTo(rig.heel) < 0.15)
  }
})

test('Tucking in either direction clears the aft passenger and rail in both views', () => {
  const path = polePath()
  const shaft = new Line3(path.heel, path.tip)
  const seat = puntSeat(1)
  const head = new Vector3(seat.x - till.x, 0.115 + passengerEyeHeight - 0.03 - till.height, 0)
  const closest = new Vector3()
  for (const drive of [-1, 1])
    for (const steer of [-1, 0, 1])
      for (let step = 0; step <= 20; step++)
        for (let i = 0; i <= 50; i++) {
          const low = step / 20,
            phase = i / 50
          path.sample(phase, 4 * phase, drive, steer, low)
          if (low === 1) assert.equal(path.contact(closest), false)
          if (path.heel.y <= 0) {
            const rail = shaft.at(-path.heel.y / (path.tip.y - path.heel.y), closest)
            assert.ok(rail.x + till.x > puntHalfBeam + 0.032)
          }
          for (const reach of [0, poleViewReach(low)]) {
            head.z = seat.z - till.z + reach
            assert.ok(shaft.closestPointToPoint(head, true, closest).distanceTo(head) > 0.32)
          }
        }
})

test('The controller tucks the entire pole beneath Silver Street and Mathematical Bridge in both views', () => {
  const path = polePath()
  const shaft = new Line3(path.heel, path.tip)
  const sample = new Vector3()
  for (const id of ['w13488289', 'w148215555']) {
    const { point, angle, w } = bridgeSection(city.bridges.find((b) => b.id === id)!)
    for (const drive of [-1, 1]) {
      // Aim the pole side towards the lower part of the arch. Start outside
      // the controller's warning distance, including the trailing camera.
      const [x, z] = point(0.5 + 0.1 * drive, w + (drive > 0 ? 2 : 13))
      const yaw = drive > 0 ? angle : angle + Math.PI
      const boat = {
        id: 0,
        x,
        z,
        yaw,
        speed: 4 * drive,
        control: true,
        drive,
        steer: 0,
        phase: 0,
        stroke: 0,
        low: 0,
      }
      const p = { x, z, y: till.height, yaw, pitch: -0.21, punt: boat }
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      const gap = [Infinity, Infinity]
      for (let frame = 0; frame < 300; frame++) {
        updatePunt(p, 0, 0, drive, 0, 1 / 60)
        path.sample(boat.phase, boat.stroke, boat.drive, boat.steer, boat.low)
        for (const [view, reach] of [0, poleViewReach(boat.low)].entries())
          for (let i = 0; i <= 41; i++) {
            shaft.at(i / 41, sample)
            const X = p.x + c * sample.x + s * (sample.z - reach)
            const Z = p.z - s * sample.x + c * (sample.z - reach)
            gap[view] = Math.min(gap[view], camHeadroom(X, Z, 0.032) - p.y - sample.y - 0.032)
          }
      }
      for (const clearance of gap)
        assert.ok(
          Number.isFinite(clearance) && clearance > 0,
          `${id}, drive ${drive}, clearance ${clearance} m`
        )
    }
  }
})
