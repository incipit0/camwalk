import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DataTexture, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { city, type Vec2 } from '../../client/src/geo'
import { distance, publicApproach, resolveWaypoint, snapDestination } from '../../client/src/geo/walkingRoute'
import { surveyHeight } from '../../client/src/geo/heights'
import ivy from '../../client/src/three/blocks/w136601297'
import { foundationLevel } from '../../client/src/three/foundations'
import { disposeGroup, Kit, rigid } from '../../client/src/three/kit'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Ivy Court keeps its paired lights below the gables and clear of the sloping footway', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(RGBELoader.prototype, 'load', () => new DataTexture())
  const site = city.buildings.find((b) => b.id === ivy.id)!
  const level = foundationLevel(site)
  const { eaves: h } = surveyHeight(site.id)!
  const [b, a] = ivy.shell(site).points
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const w = length(a, b),
    yaw = yawOf(a, b)
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const [startX, startZ] = site.points[1]
  const ray = new Raycaster(new Vector3(), new Vector3(-s, 0, -c))
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    rigid(k, level, () =>
      k.at(x, 0, z, yaw, () => {
        assert(ivy.facade(k, { a, b, x, z, w, yaw, h }))
      })
    )
    const front = k.finish()
    t.after(() => disposeGroup(front))
    // Measure the setback from the original street line.
    const floor = scope === 'district' ? level : 0
    const depth = (u: number, y: number) => {
      ray.ray.origin.set(startX + u * c + s, floor + y, startZ - u * s + c)
      const hit = ray.intersectObject(front)[0]
      assert(hit, `Missing surface at ${u}, ${y}`)
      return 1 - hit.distance
    }
    for (const u of [1.07, 4.42, 6.74, 11.79, 16.86, 22.04, 27.49]) {
      for (const y of [1.51, 5.16, 7.95, 8.76]) {
        assert(depth(u, y) > 0)
        for (const side of [-1, 1]) assert(depth(u + side * 0.14, y) < -0.09)
      }
      const foot =
        scope === 'district' ? walkHeight(startX + u * c + s * 0.12, startZ - u * s + c * 0.12) - floor : 0
      const skirt = depth(u, foot + 0.12)
      assert(skirt >= -0.001 && skirt < 0.08)
    }
    assert(depth(10.02, 5.16) < -0.09)
    assert(Math.abs(depth(10.02, 1.51)) < 0.001)
    for (const u of [2.74, 8.48, 13.93, 19.54, 24.85]) assert(depth(u, 10.41) > -0.1)
  }
})

test('Pembroke Ivy Court uses the street view and leaves the other Ivy Court address intact', () => {
  const [x, z, u, v] = ivy.view
  const pos: Vec2 = [x, z]
  assert(streetClear(x, z, 0.45))
  assert.deepEqual(resolveWaypoint('Pembroke Ivy Court')?.pos, pos)
  assert.equal(resolveWaypoint('Ivy Court')?.name, 'Ivy Court')
  assert.deepEqual(publicApproach([u, v]), pos)
  const landing = snapDestination(pos)
  assert(landing && distance(pos, landing) < 0.01)
})
