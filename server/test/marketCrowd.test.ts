import assert from 'node:assert/strict'
import { test } from 'node:test'
import { marketStalls } from '@camwalk/shared'
import { chairs, fountain } from '../../client/src/three/CitySurface'
import { marketCast, marketMotion } from '../../client/src/three/life/marketCrowd'
import { nearest, streetClear } from '../../client/src/three/streetPlan'

const day = { rain: false, night: false }

test('Every customer queues, receives food from the vendor and steps aside to eat', () => {
  const motions = marketCast.map(marketMotion)
  const vendors = marketCast.filter((a) => a.role === 'vendor')
  assert.deepEqual(
    vendors.map((a) => a.stall),
    marketStalls.map((s) => s.id)
  )
  const counters = marketCast.map((actor) =>
    marketCast.findIndex((a) => a.role === 'vendor' && a.stall === actor.stall)
  )
  const seen = marketCast.map(() => new Set<string>())
  // The longest line repeats after 42.5 seconds.
  for (let frame = 0; frame <= 430; frame++) {
    const poses = motions.map((sample) => sample(frame / 10, day)!)
    for (const [i, pose] of poses.entries()) {
      const { x, z, walk, serve, food, eat } = pose
      if (marketCast[i].role === 'vendor') continue
      assert.ok(streetClear(x, z))
      assert.ok(Math.hypot(x - fountain[0], z - fountain[1]) > 2.6)
      for (const other of chairs) assert.ok(Math.hypot(x - other.x, z - other.z) > 0.7)
      for (let j = 0; j < i; j++) assert.ok(Math.hypot(x - poses[j].x, z - poses[j].z) > 0.65)
      // The other side of the counter remains accessible to players.
      for (const stall of marketStalls) {
        const s = Math.sin(stall.yaw),
          c = Math.cos(stall.yaw)
        const u = stall.x + c * 0.48,
          v = stall.z - s * 0.48
        assert.ok(nearest(x, z, [u, v], [u + 2.85 * s, v + 2.85 * c]) > 0.7 ** 2)
        // A friend can walk up the centre. Someone one metre to the left
        // at the edge of ordering range can still see past the queue.
        const edgeX = stall.x + 2.85 * s,
          edgeZ = stall.z + 2.85 * c
        assert.ok(nearest(x, z, [stall.x, stall.z], [edgeX, edgeZ]) > 0.7 ** 2)
        if (marketCast[i].role === 'customer' && marketCast[i].stall === stall.id) {
          const vendor = poses[counters[i]]
          assert.ok(nearest(x, z, [vendor.x, vendor.z], [edgeX - c, edgeZ + s]) > 0.3 ** 2)
        }
      }
      if (marketCast[i].role !== 'customer') continue
      if (serve > 0) {
        assert.equal(walk, 0)
        assert.ok(Math.abs(poses[counters[i]].serve - serve) < 1e-8)
        seen[i].add('order')
      } else if (!food && !walk) seen[i].add('wait')
      if (walk && food) seen[i].add('leave')
      if (eat > 0.8 && food && !walk) seen[i].add('eat')
    }
  }
  marketCast.forEach((actor, i) => {
    if (actor.role === 'customer') assert.equal(seen[i].size, 4)
  })
})

test('Rain and night thin the crowd without closing counters or changing resumed poses', () => {
  const motions = marketCast.map(marketMotion)
  const initial = motions.map((sample) => ({ ...sample(34, day) }))
  for (const weather of [
    { ...day, rain: true },
    { ...day, night: true },
  ]) {
    const active = marketCast.filter((_, i) => motions[i](80, weather))
    assert.ok(active.length < marketCast.length)
    assert.ok(active.some((a) => a.role === 'customer'))
    assert.equal(active.filter((a) => a.role === 'vendor').length, marketStalls.length)
  }
  assert.deepEqual(
    motions.map((sample) => sample(34, day)),
    initial
  )
})
