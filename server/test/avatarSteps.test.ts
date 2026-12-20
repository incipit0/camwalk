import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BoxGeometry, Object3D, SphereGeometry, Vector3 } from 'three'
import { millStair, millStairPoint, type Pose } from '@camwalk/shared'
import { fitStairFeet, walkBob } from '../../client/src/three/avatarSteps'
import { walkHeight } from '../../client/src/three/walkHeight'
import { anchorSteps } from '../../client/src/three/bridgeProfile'

const { rise, foot, run, side, climbYaw, treads, nosing } = anchorSteps

function stand(t: number): Pose {
  const [x, z] = side(0, t)
  return { x, y: rise - (rise - foot) * t + 0.073, z, yaw: climbYaw, pitch: 0 }
}

function atMill(t: number): Pose {
  const { top, bottom, entrance, turn, apron, count, rise } = millStair
  const [x, z] = millStairPoint(top + t * (bottom - top))
  const yaw = Math.atan2(turn[0] - entrance[0], turn[1] - entrance[1])
  // On this grade the round capsule rests 45 mm above the ramp.
  return { x, y: apron - rise * count * t + 0.045, z, yaw, pitch: 0 }
}

function pair(y: number) {
  return [-0.111, 0.111].map((x) => {
    const part = new Object3D()
    part.position.set(x, y, 0)
    return part
  })
}

test('The display stance leaves landings, other ground, seats and jumps alone', () => {
  const middle = stand(0.5)
  const mill = atMill(0.5)
  const legs = { hip: pair(0.82), knee: pair(0.46) }
  for (const pose of [
    stand(0),
    stand(1),
    atMill(0),
    atMill(1),
    { ...mill, y: mill.y + 0.45 },
    { ...middle, x: -108, z: 268.8 },
    { ...middle, seated: true },
    { ...middle, y: middle.y + 0.45 },
  ]) {
    fitStairFeet(legs, pose, pose.yaw, 0, 0)
    for (const knee of legs.knee) {
      assert.ok(Math.abs(knee.rotation.x) < 1e-12)
      assert.ok(Math.abs(knee.position.y - 0.46) < 1e-12)
    }
  }
})

function shoeParts() {
  // The rounded toe or the heel can reach the next tread before
  // the sole. Include all three pieces from shoe() in Characters.
  return [
    new SphereGeometry(1, 12, 8).scale(0.091, 0.085, 0.156).translate(0, -0.369, -0.05),
    new SphereGeometry(1, 12, 8).scale(0.096, 0.043, 0.162).translate(0, -0.417, -0.055),
    new BoxGeometry(0.148, 0.066, 0.118).translate(0, -0.411, 0.016),
  ]
}

test('Each phase of a level walk keeps at least one rounded boot on the ground', () => {
  const x = 640,
    z = 230
  const p = Object.freeze({ x, y: walkHeight(x, z), z, yaw: 0, pitch: 0 })
  const shoe = shoeParts()
  const v = new Vector3()
  const knee = new Object3D()
  for (const motion of [0, 0.25, 0.5, 0.75, 1]) {
    for (let j = 0; j < 32; j++) {
      const walk = motion * Math.sin((j * Math.PI) / 16)
      const hip = 0.82 + walkBob(p, walk, motion)
      let gap = Infinity
      for (const side of [-1, 1]) {
        const thigh = side * walk * 0.43
        knee.position.y = hip - 0.36 * Math.cos(thigh)
        knee.rotation.x = thigh * 0.56 - 0.12 * motion
        knee.updateMatrix()
        for (const part of shoe) {
          const vertices = part.getAttribute('position')
          for (let i = 0; i < vertices.count; i++)
            gap = Math.min(gap, v.fromBufferAttribute(vertices, i).applyMatrix4(knee.matrix).y)
        }
      }
      assert.ok(Math.abs(gap) < 0.005, `boot clearance ${gap} at motion ${motion} and phase ${j}`)
    }
  }
  for (const part of shoe) part.dispose()
})

test('Stairs, jumps, seats and boats retain their own stride', () => {
  const p = { x: 640, z: 230, y: walkHeight(640, 230), yaw: 0, pitch: 0 }
  for (const pose of [
    stand(0.5),
    atMill(0.5),
    { ...p, y: p.y + 0.09 },
    { ...p, seated: true },
    { ...p, punt: { ...p, id: 0, control: false, speed: 0, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0 } },
  ])
    assert.equal(walkBob(pose, -0.8, 1), 0.8 * 0.029)
})

function checkBoot(
  station: (t: number) => Pose,
  treadAt: (t: number, offset: number) => number,
  halfRise: number
) {
  const shoe = shoeParts()
  const v = new Vector3()
  for (const direction of [1, -1]) {
    const gaps: number[] = []
    for (let i = 0; i <= 60; i++) {
      const t = 0.2 + i / 100
      const p = Object.freeze(station(t))
      const legs = { hip: pair(0.82), knee: pair(0.46) }
      fitStairFeet(legs, p, direction === 1 ? p.yaw : p.yaw + Math.PI, 0, 0)
      const boot = legs.knee[0]
      boot.updateMatrix()
      let gap = Infinity
      for (const part of shoe) {
        const vertices = part.getAttribute('position')
        for (let j = 0; j < vertices.count; j++) {
          v.fromBufferAttribute(vertices, j).applyMatrix4(boot.matrix)
          const top = treadAt(t, direction * v.z)
          gap = Math.min(gap, p.y + v.y - top)
        }
      }
      gaps.push(Math.abs(gap))
    }
    gaps.sort((a, b) => a - b)
    assert.ok(gaps[30] < 0.03)
    assert.ok(gaps[60] < halfRise)
  }
  for (const part of shoe) part.dispose()
}

test('A visitor facing uphill or downhill can rest a boot on the Anchor steps', () => {
  const drop = (rise - foot) / treads
  checkBoot(
    stand,
    (t, offset) => {
      const index = Math.floor((t + (offset - nosing / 2) / run) * treads)
      return rise - (index + 0.5) * drop
    },
    drop / 2
  )
})

test('Boots follow the half-tread offset in both directions at Mill Lane', () => {
  const { apron, count, rise, tread } = millStair
  checkBoot(atMill, (t, offset) => apron - rise * Math.round(t * count + offset / tread), rise / 2)
})
