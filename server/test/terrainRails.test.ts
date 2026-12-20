import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { rails } from '../../client/src/three/causeway'
import { riverside } from '../../client/src/three/Bridges'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { marketLanes } from '../../client/src/three/MarketLanes'
import { surfaceCover } from '../../client/src/three/Stonework'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { fenceRails } from '../../client/src/three/terrainRails'
import { hostelCauseway } from '../../client/src/three/WestPaving'

test('The eastern Garret Hostel slip railing follows its falling landing on both sides', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  terrain(k, () => riverside(k))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const [a, b] = city.roads.find((f) => f.id === 'w1243707570')!.points
  const yaw = yawOf(a, b),
    run = length(a, b) - 0.36
  function check(u: number, v: number, levels: number[]) {
    const x = a[0] + u * Math.cos(yaw) + v * Math.sin(yaw)
    const z = a[1] - u * Math.sin(yaw) + v * Math.cos(yaw)
    const y = terrainHeight(x, z)
    ray.ray.origin.set(x, y + 1.3, z)
    const hits = ray.intersectObject(model)
    for (const h of levels)
      assert.ok(
        hits.some(({ point }) => Math.abs(point.y - y - h) < 0.006),
        'Missing rail at ' + [x, h, z]
      )
    assert.equal(streetClear(x, z), false)
  }
  for (let i = 0; i <= 10; i++) {
    check((i * run) / 10, -1.93, [0.945])
    if (i < 10) check(((i + 0.5) * run) / 10, -1.93, [0.464, 0.929])
  }
  check(0.917, 1.9215, [0.464, 0.929])
  check(1.834, 2.39, [0.464, 0.929])
})

test('The Avenue and Garret Hostel Lane rails meet the uprights through changes of grade', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  const [a, b] = city.walls.find((f) => f.id === 'w779691090')!.points
  terrain(k, () => {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      fenceRails(k, a, b, 1.48, '#333333', '#999999')
    })
    hostelCauseway(k)
  })
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function check(start: Vec2, end: Vec2, spacing: number, levels: number[]) {
    const count = Math.ceil(length(start, end) / spacing)
    for (let i = 1; i < count; i++) {
      const x = start[0] + ((end[0] - start[0]) * i) / count,
        z = start[1] + ((end[1] - start[1]) * i) / count
      const ground = terrainHeight(x, z)
      ray.ray.origin.set(x, ground - ray.ray.direction.y * 2, z)
      const hits = ray.intersectObject(model)
      for (const h of levels)
        assert.ok(
          hits.some(({ point }) => Math.abs(point.y - ground - h) < 0.006),
          'Rail at ' + [x, h, z]
        )
    }
  }
  check(a, b, 0.42, [0.23, 1.52])
  for (const [p, q] of rails) {
    check(p, q, 2.23, [0.576, 1.062])
    // Rays through the real end posts meet both the coping and the finials.
    // The walkway must open again a step beyond each post.
    for (const [start, end] of [
      [p, q],
      [q, p],
    ]) {
      const [x, z] = start
      const h = terrainHeight(x, z)
      // Sample just inside the end face so Float32 rounding of a shared
      // triangle edge cannot move a ray off the coping.
      const lengthMetres = length(start, end)
      const inset = 0.012 / lengthMetres
      ray.ray.origin.set(x + (end[0] - x) * inset, h + 2, z + (end[1] - z) * inset)
      const hits = ray.intersectObject(model)
      assert.ok(hits.some(({ point }) => Math.abs(point.y - h - 0.174) < 0.003))
      assert.ok(hits.some(({ point }) => point.y - h > 1.08))
      assert.equal(streetClear(x, z), false)
      const t = 0.55 / lengthMetres
      assert.ok(streetClear(x + (x - end[0]) * t, z + (z - end[1]) * t))
    }
  }
  ray.ray.direction.y = 1
  check(a, b, 0.42, [-0.12])
})

test('An iron cover follows the steep crossfall at the Garret Hostel landing', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  const x = -224.393,
    z = -216.024,
    yaw = 0.46
  terrain(k, () => surfaceCover(k, x, z, 0.043, yaw))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  for (const a of [-0.22, 0, 0.22])
    for (const b of [-0.18, 0.18]) {
      const u = x + a * Math.cos(yaw) + b * Math.sin(yaw)
      const v = z - a * Math.sin(yaw) + b * Math.cos(yaw)
      const ground = terrainHeight(u, v)
      ray.ray.origin.set(u, ground + 1, v)
      const hits = ray.intersectObject(model)
      for (const offset of [0.049, 0.054])
        assert.ok(hits.some(({ point }) => Math.abs(point.y - ground - offset) < 0.0001))
    }
})

test('St Tibb’s Row rails and drain frames follow the ramp and the carriageway independently', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  terrain(k, () => marketLanes(k))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function check(x: number, z: number, levels: number[], tolerance: number) {
    const ground = terrainHeight(x, z)
    ray.ray.origin.set(x, ground + 3, z)
    const hits = ray.intersectObject(model)
    for (const h of levels)
      assert.ok(
        hits.some(({ point }) => Math.abs(point.y - ground - h) < tolerance),
        'Surface at ' + [x, h, z]
      )
  }
  // Across the first 35 m the ground rises about 3 m and the ramp
  // falls 24 cm relative to it. Sample the cap and pipe tops between posts.
  for (const f of [0.017, 0.211, 0.524, 0.837, 0.983]) {
    const x = 297.81981 + f * (320.23947 - 297.81981)
    const z = 30.96052 + f * (57.90819 - 30.96052)
    const ramp = 1.218 - f * 0.23954
    check(x, z, [ramp + 0.099, ramp + 0.312, ramp + 0.761, ramp + 1.248], 0.005)
  }
  // Each frame sits 3.5 mm above the asphalt even across a terrain seam.
  for (const [x, z] of [
    [314.08089, 45.37768],
    [325.94778, 64.01518],
  ])
    for (const side of [-1, 1]) check(x + side * 0.16, z + side * 0.17, [-0.006, -0.0025, 0], 0.0001)
})
