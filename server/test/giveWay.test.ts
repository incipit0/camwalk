import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cafe, chairs, fountain } from '../../client/src/three/CitySurface'
import { giveWay } from '../../client/src/three/life/giveWay'
import { marketCast, marketMotion } from '../../client/src/three/life/marketCrowd'
import { pedestrians } from '../../client/src/three/life/pedestrians'
import { streetClear } from '../../client/src/three/streetPlan'

const day = { night: false, rain: false }
const rest = { x: 0, z: 0, stride: 0, lean: 0 }

test('Walkers anticipate oncoming players, hold their side and ease back after passing', () => {
  const pose = Object.freeze({ x: 95, z: -146, yaw: 0, walk: 1 })
  for (const hz of [20, 60]) {
    const step = giveWay(pedestrians.length, false)
    const out = step(0, pose)
    assert.deepEqual(step(0.1, pose, [{ x: pose.x, z: pose.z + 1.3 }]), rest)
    const behind = { x: pose.x, z: pose.z + 0.7 }
    const player = { x: pose.x + 0.13, z: pose.z - 1.1 }
    for (let i = 1; i <= hz; i++) {
      const before = out.x
      assert.equal(step(0.1 + i / hz, pose, [behind, player]), out)
      assert.ok(out.x < before && out.x >= -0.55 && out.z === 0)
      assert.ok((before - out.x) * hz <= 1.20001)
      if (i === 1) assert.ok(out.stride > 0.5 && out.lean > 0)
      player.x = pose.x + (i % 2 ? -0.03 : 0.03)
    }
    assert.ok(out.x < -0.51 && out.stride < 0.02)
    for (let i = 1; i <= 1.25 * hz; i++) step(1.1 + i / hz, pose)
    assert.deepEqual(out, rest)
    step(2.45, pose, [player])
    assert.notEqual(out.x, 0)
    assert.deepEqual(step(10, pose, [player]), rest)
    step(10.1, pose, [player])
    assert.deepEqual(step(0, pose, [player]), rest)
  }
})

test('Market Bakery customers make room while waiting, except when tight against the stall', () => {
  for (const slot of [3, 4]) {
    const pose = Object.freeze(marketMotion({ role: 'customer', stall: 33, slot })(1, day)!)
    assert.equal(pose.walk, 0)
    const step = giveWay(77, true)
    const out = step(0, pose)
    for (let i = 1; i <= 20; i++) step(i / 20, pose, [pose])
    const shift = Math.hypot(out.x, out.z)
    if (slot === 3) assert.ok(shift > 0.36 && shift <= 0.4)
    else assert.deepEqual(out, rest)
  }
})

test('Yielding to either side keeps a full market cycle clear of stalls, seats and the fountain', () => {
  for (const [id, actor] of marketCast.entries()) {
    if (actor.role !== 'customer' && actor.role !== 'visitor') continue
    const at = marketMotion(actor)
    for (const side of [-0.12, 0.12]) {
      const step = giveWay(pedestrians.length + id, actor.role === 'customer')
      for (let i = 0; i <= 430; i++) {
        const t = i / 10
        const p = at(t, day)!
        const player = { x: p.x + side * Math.cos(p.yaw), z: p.z - side * Math.sin(p.yaw) }
        const out = step(t, p, p.serve || p.eat ? undefined : [player])
        const x = p.x + out.x,
          z = p.z + out.z
        assert.ok(streetClear(x, z, 0.3))
        assert.ok(Math.hypot(x - fountain[0], z - fountain[1]) >= 2.62)
        for (const [a, b] of cafe) assert.ok(Math.hypot(x - a, z - b) >= 0.83)
        for (const chair of chairs) assert.ok(Math.hypot(x - chair.x, z - chair.z) >= 0.59)
      }
    }
  }
})
