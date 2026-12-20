import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Object3D, SphereGeometry, Vector3 } from 'three'
import type { Pose } from '@camwalk/shared'
import { fitStairFeet } from '../../client/src/three/avatarSteps'
import { anchorSteps } from '../../client/src/three/bridgeProfile'

const { rise, foot, run, side, climbYaw, treads, nosing } = anchorSteps

function stand(t: number): Pose {
  const [x, z] = side(0, t)
  return { x, y: rise - (rise - foot) * t + 0.073, z, yaw: climbYaw, pitch: 0 }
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
  const legs = { hip: pair(0.82), knee: pair(0.46) }
  for (const pose of [
    stand(0),
    stand(1),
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

test('A visitor facing uphill or downhill can rest a boot on the Anchor steps', () => {
  const oval = new SphereGeometry(1, 12, 8)
  oval.scale(0.096, 0.043, 0.162).translate(0, -0.417, -0.055)
  const sole = oval.getAttribute('position')
  const v = new Vector3()
  for (const direction of [1, -1]) {
    const gaps: number[] = []
    for (let i = 0; i <= 60; i++) {
      const t = 0.2 + i / 100
      const p = Object.freeze(stand(t))
      const legs = { hip: pair(0.82), knee: pair(0.46) }
      fitStairFeet(legs, p, direction === 1 ? climbYaw : climbYaw + Math.PI, 0, 0)
      const boot = legs.knee[0]
      boot.updateMatrix()
      let gap = Infinity
      for (let j = 0; j < sole.count; j++) {
        v.fromBufferAttribute(sole, j).applyMatrix4(boot.matrix)
        const index = Math.floor((t + (direction * v.z - nosing / 2) / run) * treads)
        const top = rise - ((index + 0.5) * (rise - foot)) / treads
        gap = Math.min(gap, p.y + v.y - top)
      }
      gaps.push(Math.abs(gap))
    }
    gaps.sort((a, b) => a - b)
    assert.ok(gaps[30] < 0.03)
    assert.ok(gaps[60] < (rise - foot) / (2 * treads))
  }
  oval.dispose()
})
