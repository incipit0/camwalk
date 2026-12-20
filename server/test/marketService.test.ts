import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { canOrderMarket, marketStalls, type Pose } from '@camwalk/shared'
import { counters } from '../../client/src/three/Stalls'
import { streetClear, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
import { crowd } from '../../client/src/three/People'

test('A player can stand in the aisle of each mapped food stall and only order at that counter', () => {
  for (const stall of marketStalls) {
    const { id, x, z, yaw } = stall
    const [a, b] = counters[id]
    assert.ok(Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) < 0.01)
    assert.ok(Math.abs(yawOf(a, b) - yaw) < 0.001)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const px = x + s * 1.4 + c * 0.48,
      pz = z + c * 1.4 - s * 0.48
    const player = { x: px, y: walkHeight(px, pz), z: pz, yaw, pitch: 0 }
    assert.ok(streetClear(player.x, player.z), stall.name)
    assert.deepEqual(
      marketStalls.filter((other) => canOrderMarket(player, other.id)).map((other) => other.id),
      [id]
    )
    assert.equal(canOrderMarket({ ...player, x: x - s, z: z - c }, id), false)
    assert.equal(canOrderMarket({ ...player, seated: true }, id), false)
    assert.equal(canOrderMarket({ ...player, y: player.y + 1.3 }, id), false)
  }
})

test('Greetings and sales animate nearby vendors in the existing batches and leave surveys and distant views alone', () => {
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  const walkers = new Map<string, { current: Pose }>()
  const weather = { rain: false, night: false, servedAt: new Map<number, number>(), walkers }
  const live = crowd(true),
    survey = crowd()
  const sample = (cast: typeof live) => {
    cast.update(4, camera, weather, 100)
    return (cast.group.children as T.InstancedMesh[])
      .filter((m) => m.visible)
      .map((m) => m.instanceMatrix.array.slice(0, m.count * 16))
  }
  try {
    for (const [x, z, near] of [
      [119.5, -133.8, true],
      [10, -10, false],
    ] as const) {
      camera.position.set(x, walkHeight(x, z) + 1.65, z)
      camera.rotation.y = -1.44
      camera.updateMatrixWorld()
      weather.servedAt.clear()
      const before = sample(live),
        still = sample(survey)
      weather.servedAt.set(83, 99.45)
      const after = sample(live)
      assert.equal(after.length, 4)
      assert.deepEqual(sample(survey), still)
      if (near) assert.ok(after.some((matrices, i) => matrices.some((v, j) => v !== before[i][j])))
      else assert.deepEqual(after, before)
      weather.servedAt.set(83, 97)
      assert.deepEqual(sample(live), before)

      // Compare identical queue phases with and without a visible player.
      weather.servedAt.clear()
      const visitor = { x: 119.5, y: walkHeight(119.5, -133.8), z: -133.8, yaw: -1.44, pitch: 0, seated: true }
      walkers.set('guest', { current: visitor })
      for (const seated of [true, false]) {
        visitor.seated = seated
        for (let i = 8; i > 0; i--) {
          live.update(4 - i / 10, camera, weather, 100 - i / 10)
          survey.update(4 - i / 10, camera, weather, 100 - i / 10)
        }
        const greeting = sample(live)
        assert.equal(greeting.length, 4)
        assert.deepEqual(sample(survey), still)
        if (near && !seated) assert.notDeepEqual(greeting, before)
        else assert.deepEqual(greeting, before)
      }
      walkers.clear()
    }
  } finally {
    live.dispose()
    survey.dispose()
  }
})
