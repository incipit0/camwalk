import assert from 'node:assert/strict'
import { test } from 'node:test'
import { marketStalls, type Pose } from '@camwalk/shared'
import { attention } from '../../client/src/three/life/attention'

const stall = marketStalls.find((s) => s.id === 83)!
function at(depth: number, side = 0): Pose {
  const { x, z, yaw } = stall
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  return { x: x + depth * s + side * c, z: z + depth * c - side * s, yaw, y: 0, pitch: 0 }
}
const vendor = { ...at(-1.33), yaw: stall.yaw + Math.PI }

test('A trader greets a visitor once, then gets back to work until a new visit', () => {
  const look = attention(3, stall)
  const visitor = at(2, 1)
  const behind = at(-1.7),
    nextDoor = at(1, 2.4)
  for (let i = 0; i < 20; i++) {
    const r = look(i / 20, vendor, [behind, nextDoor])
    assert.equal(r.wave, 0)
  }
  const r = look(1, vendor, [visitor])
  assert.equal(r.focus, 0)
  for (let i = 21; i <= 35; i++) look(i / 20, vendor, [visitor])
  assert.ok(r.turn > 0.26 && r.focus > 0.96 && r.wave === 1 && r.nod > 0.9)
  for (let i = 36; i < 220; i++) {
    look(i / 20, vendor, [visitor])
    if (i >= 60) assert.equal(r.wave, 0)
    if (i >= 120) assert.equal(r.focus, 0)
  }
  for (let i = 220; i < 260; i++) look(i / 20, vendor, i < 245 ? [] : [visitor])
  assert.equal(r.wave, 1)
})

test('Traders turn to the actual buyer even with a closer player at the same stall', () => {
  const look = attention(0, stall)
  const bystander = at(0.8, -1),
    buyer = at(2, 1.4)
  const pair = [bystander, buyer]
  const r = look(0, vendor, pair)
  for (let i = 1; i <= 20; i++) look(i / 20, vendor, pair)
  assert.ok(r.turn < -0.4)
  for (let i = 1; i <= 21; i++) look(1 + i / 20, vendor, pair, i / 20, buyer)
  assert.ok(r.turn > 0.38 && r.nod > 0.95)
  look(2.1, vendor, [bystander], 1.1)
  assert.ok(r.focus < 0.9 && r.turn > 0.38)
  look(3, vendor, [])
  assert.equal(r.focus + r.wave + r.turn, 0)
})

test('Passing walkers glance briefly ahead, never twist round to stare or wave', () => {
  const actor = { x: 0, z: 0, yaw: 0 }
  for (const rate of [20, 60]) {
    const player = { ...actor, y: 0, pitch: 0, x: -1, z: 1 }
    const look = attention(2)
    const r = look(0, actor, [player])
    for (let i = 1; i <= rate; i++) look(i / rate, actor, [player])
    assert.equal(r.focus, 0)
    player.z = -1
    for (let i = 1; i <= rate * 3; i++) {
      look(1 + i / rate, actor, [player])
      if (i === rate / 2) assert.ok(r.turn > 0.7 && r.focus > 0.9)
      assert.equal(r.wave, 0)
    }
    assert.equal(r.focus, 0)
  }
})
