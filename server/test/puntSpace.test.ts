import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Hull } from '../../client/src/three/life/hireFleet'
import { millBerth } from '../../client/src/three/life/millBerth'
import { type PuntPose, puntRoutes } from '../../client/src/three/life/puntMotion'
import { overlapsGuide, puntSpace } from '../../client/src/three/life/puntSpace'
import { canFloat } from '../../client/src/three/life/puntWater'

function stopped({ x, z, yaw }: PuntPose): Hull {
  return { x, z, yaw: yaw - Math.PI / 2, speed: 0 }
}

test('The Mill Pond circuit stays on the water and leaves the launch and return lane clear', () => {
  const routes = puntRoutes(),
    space = puntSpace(routes)
  const { x, z, yaw } = millBerth
  for (let t = 0; t < routes[3].duration; t += 0.25) {
    space.clear()
    const guide = space.sample(3, t)
    assert.ok(canFloat(guide.x, guide.z, guide.yaw - Math.PI / 2))
    for (let d = 0; d < 50; d += 0.5) {
      const X = x + d * Math.sin(yaw),
        Z = z + d * Math.cos(yaw)
      assert.equal(overlapsGuide(X, Z, yaw), false)
      assert.equal(overlapsGuide(X, Z, yaw + Math.PI), false)
    }
  }
  space.clear()
})

test('A guide yields to each stranded hull and resumes smoothly as the boats return home', () => {
  const routes = puntRoutes(),
    space = puntSpace(routes)
  const first = stopped(routes[1].sample(28))
  const second = stopped(routes[1].sample(48))
  const hires = [second, first]
  let last = { ...routes[1].sample(0) }
  for (let i = 0; i < 64 * 30; i++) {
    space.clear()
    if (i === 30 * 30 || i === 60 * 30) hires.pop()
    const guide = space.sample(1, i / 30, hires)
    assert.ok(Math.hypot(guide.x - last.x, guide.z - last.z) < 1.4 / 30)
    assert.ok(Math.abs(guide.speed - last.speed) < 0.06)
    for (const h of hires) assert.equal(overlapsGuide(h.x, h.z, h.yaw), false)
    if (i === 29 * 30 || i === 59 * 30) assert.equal(guide.speed, 0)
    if (i === 36 * 30) assert.ok(guide.speed > 0.8)
    last = { ...guide }
  }
  assert.ok(last.speed > 0.8)
  assert.ok(overlapsGuide(last.x, last.z, second.yaw))
  space.clear()
  assert.equal(overlapsGuide(last.x, last.z, second.yaw), false)
})

test('A guide reappearing among hire punts waits behind both across the circuit seam', () => {
  const routes = puntRoutes(),
    space = puntSpace(routes)
  const hires = [stopped(routes[3].sample(0)), stopped(routes[3].sample(routes[3].duration - 9))]
  for (let i = 0; i < 120; i++) {
    space.clear()
    const guide = space.sample(3, i / 30, hires)
    assert.ok(Number.isFinite(guide.x + guide.z + guide.yaw))
    for (const h of hires) assert.equal(overlapsGuide(h.x, h.z, h.yaw), false)
  }
  space.clear()
})
