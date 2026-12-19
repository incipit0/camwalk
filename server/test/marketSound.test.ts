import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { test } from 'node:test'
import { marketStalls } from '@camwalk/shared'
import { marketFocus, marketSound, marketTakes, type MarketSource } from '../../client/src/audio/marketSound'
import { marketMotion } from '../../client/src/three/life/marketCrowd'

const day = { night: false, talking: false, rain: false }
const far = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0 }
const clip = { duration: 37.8 } as AudioBuffer
const at = (id: number) => {
  const { x, z, yaw } = marketStalls.find((s) => s.id === id)!
  return { ...far, x: x + Math.sin(yaw) * 1.5, z: z + Math.cos(yaw) * 1.5, yaw }
}

test('Stall recordings load on approach, release across town and never start from a late response', async () => {
  let requests = 0,
    plays = 0
  const load = async (url: URL) => {
    assert.ok(statSync(url).size < 230 * 1024)
    if (++requests === 1) throw Error('offline')
    return clip
  }
  const update = marketSound(() => plays++, new Map(), load)
  const tick = (now: number, p = at(20)) => update(p, day, now, now)
  tick(0, far)
  assert.equal(requests, 0)
  tick(1)
  tick(2)
  await Promise.resolve()
  tick(30)
  assert.equal(requests, 1)
  tick(31)
  tick(32, far)
  await Promise.resolve()
  tick(33, far)
  assert.equal(plays, 0)
  tick(34)
  await Promise.resolve()
  tick(35)
  tick(36)
  assert.equal(requests, 3)
  tick(37, far)
  tick(38)
  assert.equal(requests, 4)
})

test('Stall sounds follow the listener, soften behind awnings and leave room for voice chat', () => {
  const source = { ...marketStalls[0], cue: 'pour', order: false } as const
  const hear = (yaw: number) => marketFocus({ ...far, x: source.x - 2, z: source.z, yaw }, source, day)
  assert.ok(hear(0).pan > 0.3 && hear(Math.PI).pan < -0.3)
  assert.equal(marketFocus(far, source, day).level, 0)
  const back = marketFocus({ ...far, x: source.x + 2, z: source.z }, source, day)
  assert.ok(back.level < hear(0).level * 0.3)
  for (const cue of ['call', 'thanks'] as const) {
    const voice = { ...source, cue, order: cue === 'thanks' }
    assert.ok(marketFocus(at(0), voice, day).level > 0.8)
    assert.equal(marketFocus(at(0), voice, { ...day, talking: true }).level, 0)
  }
})

test('A late, distant or repeated order cannot replay the handover', async () => {
  for (const stall of marketStalls) {
    const orders = new Map<number, number>()
    const heard: MarketSource[] = []
    const tick = marketSound(
      (_, __, source) => {
        if (source.order) heard.push(source)
      },
      orders,
      async () => clip
    )
    const p = at(stall.id)
    tick(p, day, 0, 100)
    await Promise.resolve()
    orders.set(stall.id, 101)
    tick(p, day, 4, 104)
    assert.equal(heard.length, 0)
    orders.set(stall.id, 105)
    tick(p, day, 5, 105)
    tick(p, day, 5.2, 105.2)
    const cue = stall.kind === 'juice' ? 'pour' : stall.kind === 'coffee' ? 'cups' : 'paper'
    assert.deepEqual(
      heard.map((s) => s.cue),
      [cue, 'thanks']
    )
    orders.set(stall.id, 106)
    tick({ ...p, x: p.x + 10 }, day, 6, 106)
    tick(p, day, 6.1, 106.1)
    assert.equal(heard.length, 2)
    orders.set(stall.id, 108)
    tick(p, { ...day, talking: true }, 8, 108)
    assert.deepEqual(
      heard.map((s) => s.cue),
      [cue, 'thanks', cue]
    )
  }
})

test('Market activity follows the queue clock, avoids repeated takes and falls quiet at night', async () => {
  const seen = new Set<string>()
  for (const stall of marketStalls) {
    const last = new Map<string, number>()
    const vendor = marketMotion({ role: 'vendor', stall: stall.id })
    let now = 0
    const tick = marketSound(
      ({ offset, duration }, _, source) => {
        assert.ok(offset >= 0 && offset + duration <= clip.duration + 0.001)
        assert.ok(marketTakes[source.cue].some(([t]) => t === offset))
        assert.notEqual(last.get(source.cue), offset)
        last.set(source.cue, offset)
        seen.add(source.cue)
        if (stall.kind === 'bakery' && source.cue === 'paper' && source.x === stall.x)
          assert.ok(vendor(now, day)!.serve > 0.84)
        if (now >= 120) assert.notEqual(source.cue, 'call')
      },
      new Map(),
      async () => clip
    )
    const p = at(stall.id)
    tick(p, day, 0, 0)
    await Promise.resolve()
    for (let i = 1; i < 2000; i++) {
      now = i * 0.08
      tick(p, now < 120 ? day : { ...day, night: true }, now, now)
    }
  }
  assert.deepEqual([...seen].sort(), ['board', 'call', 'cups', 'grill', 'paper', 'pour', 'steam'])
})
