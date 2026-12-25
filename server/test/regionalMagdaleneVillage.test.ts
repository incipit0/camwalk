import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { Box3, InstancedMesh, Mesh, Raycaster, Texture, TextureLoader, Vector3, type Object3D } from 'three'
import { region } from '../../client/src/geo/region'
import type { Vec2 } from '../../client/src/geo'
import { disposeGroup, Kit } from '../../client/src/three/kit'
import { streetClear } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import mallory, { crest } from '../../client/src/three/blocks/w137983085'
import almshouses from '../../client/src/three/blocks/w137983096'
import shop, { wing } from '../../client/src/three/blocks/w137983087'
import benson from '../../client/src/three/blocks/w26216792'
import buckingham from '../../client/src/three/blocks/w137992302'
import guests from '../../client/src/three/blocks/w137983100'
import store from '../../client/src/three/blocks/w137983102'
import peter, { nave, tower } from '../../client/src/three/blocks/w127812958'
import churchyard from '../../client/src/three/blocks/w146626436'
import green from '../../client/src/three/blocks/w146626439'
import garden from '../../client/src/three/blocks/w192235931'
import { archedHead, opening, outset } from '../../client/src/three/regional/magdaleneVillage'

// Lowest roof and highest point of each model, above its foundation.
const models: [BuildingDetail, number, number, number][] = [
  [mallory, 2, 15.4, 60000],
  [almshouses, 4.4, 9.9, 25000],
  [shop, 2.4, 9.3, 25000],
  [benson, 7.9, 11.1, 25000],
  [buckingham, 5.8, 7.7, 25000],
  [guests, 3.4, 5.1, 25000],
  [store, 1.9, 2.7, 25000],
  [peter, 4, 23.5, 60000],
  [churchyard, 2.1, 6.5, 25000],
  [green, 2.1, 6.4, 25000],
  [garden, 2.1, 6.1, 25000],
]
// A walled yard on the passage side of Mallory Court is open to the sky.
const yard: Vec2[] = [
  [-172.8, -709.5],
  [-168.1, -712.7],
  [-165.4, -709.2],
  [-170.2, -705.8],
]
const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b) ? !odd : odd
  }, false)
const site = (m: BuildingDetail) => region.buildings.find((f) => f.id === m.id)!

function build(t: TestContext, m: BuildingDetail): Object3D {
  const k = new Kit('building')
  assert.equal(m.mass!(k, site(m)), true, m.id)
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  return model
}

test('Every roof in the Magdalene village covers its plan and faces the sky', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const down = new Vector3(0, -1, 0)
  for (const [m, low, high, budget] of models) {
    const model = build(t, m),
      { points } = site(m)
    let triangles = 0
    model.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const { index, attributes } = o.geometry
      triangles += ((index ?? attributes.position).count / 3) * (o instanceof InstancedMesh ? o.count : 1)
    })
    assert.ok(triangles < budget, `${m.id} has ${triangles} triangles`)
    const box = new Box3().setFromObject(model)
    assert.ok(box.max.y < high && box.max.y > high - 1.6, `${m.id} rises to ${box.max.y}`)
    const xs = points.map((p) => p[0]),
      zs = points.map((p) => p[1])
    // Eaves, balconies and steps stay close to the mapped walls.
    assert.ok(box.min.x > Math.min(...xs) - 1.6 && box.max.x < Math.max(...xs) + 1.6, m.id)
    assert.ok(box.min.z > Math.min(...zs) - 1.6 && box.max.z < Math.max(...zs) + 1.6, m.id)
    for (let x = Math.min(...xs) + 0.31; x < Math.max(...xs); x += 0.83)
      for (let z = Math.min(...zs) + 0.27; z < Math.max(...zs); z += 0.83) {
        if (!inside([x, z], points) || (m === mallory && inside([x, z], yard))) continue
        const [hit] = new Raycaster(new Vector3(x, 40, z), down).intersectObject(model)
        assert.ok(
          hit && hit.point.y > low,
          `${m.id} is open at ${x.toFixed(1)}, ${z.toFixed(1)}: ${hit?.point.y}`
        )
        if (!(hit.object instanceof InstancedMesh))
          assert.ok(hit.face!.normal.y > -0.01, `${m.id} is inside out at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      }
  }
})

test('Each review camera stands on clear ground beside the building it studies', () => {
  const ids = new Set(models.map(([m]) => m.id))
  assert.equal(new Set(models.map(([m]) => m.name)).size, models.length)
  for (const [m] of models) {
    const [x, z, u, v] = m.view
    assert.ok(streetClear(x, z, 0.45), m.id)
    const { points } = site(m)
    const near = Math.min(
      ...points.map((a, i) => {
        const b = points[(i + 1) % points.length],
          d: Vec2 = [b[0] - a[0], b[1] - a[1]]
        const s = Math.max(0, Math.min(1, ((u - a[0]) * d[0] + (v - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)))
        return Math.hypot(u - a[0] - s * d[0], v - a[1] - s * d[1])
      })
    )
    assert.ok(near < 1.6, `${m.id} looks ${near.toFixed(1)} m away from its walls`)
    if (m.partOf) assert.ok(ids.has(m.partOf) && !m.aliases, m.id)
  }
})

test('The shaped gable is symmetrical and the spire is centred on the square tower', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  crest.forEach(([x, y], i) => {
    const [u, v] = crest[crest.length - 1 - i]
    assert.ok(Math.abs(x + u) < 1e-9 && Math.abs(y - v) < 1e-9)
    if (i) assert.ok(x >= crest[i - 1][0])
  })
  // Each shoulder is hollow. It sags below a straight line from its level
  // start to the first square step.
  const [a, b] = [
    [2.55, 11.1],
    [3.42, 9.93],
  ]
  const hollow = crest.filter(([x]) => x > a[0] + 0.01 && x < b[0] - 0.01)
  assert.equal(hollow.length, 7)
  for (const [x, y] of hollow)
    assert.ok(y < a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]) - 0.1, `${x}, ${y}`)
  const model = build(t, peter),
    p = site(peter).points
  const long = Math.hypot(p[0][0] - p[7][0], p[0][1] - p[7][1])
  assert.ok(Math.abs(long - tower.side) < 0.15)
  assert.ok(nave.ridge < tower.strings[1] + 0.5 && tower.parapet < tower.tip)
  // Opposite points at one height on the spire lie the same distance
  // from its axis.
  const e = [-(p[0][1] - p[7][1]) / long, (p[0][0] - p[7][0]) / long].map((v) => -v)
  const cx = (p[0][0] + p[7][0]) / 2 + (e[0] * tower.side) / 2,
    cz = (p[0][1] + p[7][1]) / 2 + (e[1] * tower.side) / 2
  const reach = [0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 2 + 0.3
    const dir = new Vector3(-Math.cos(a), 0, -Math.sin(a))
    const from = new Vector3(cx + 4 * Math.cos(a), tower.tip - 2.5, cz + 4 * Math.sin(a))
    return new Raycaster(from, dir).intersectObject(model)[0].distance
  })
  assert.ok(Math.max(...reach) - Math.min(...reach) < 0.08, reach.join())
})

test('The passage wing steps down behind the shop and keeps its lean-to below the main eaves', () => {
  assert.ok(wing.lean < wing.lowEaves && wing.lowEaves < wing.endEaves && wing.endEaves < wing.eaves)
  assert.ok(wing.lowRidge < wing.ridge)
})

test('Arched heads and eaves stay on the outdoor side of a wall', () => {
  const o = opening(0, 1.2, 0.4, 2.2, 0.1),
    k = new Kit('building')
  k.tri = (...v) => {
    for (const [x, y] of v.slice(0, 3) as [number, number, number][])
      assert.ok(Math.abs(x) <= 0.6 + 1e-9 && y >= 1.8 - 1e-9 && y <= 2.2 + 1e-9)
  }
  assert.equal(archedHead(k, o, 0.4, 'brick:#ffffff'), 1.8000000000000003)
  // Map corners run as they are stored, with outdoors to the left.
  const { points } = site(benson)
  for (const p of outset(
    points,
    points.map(() => 0.3)
  ))
    assert.ok(!inside(p, points))
})
