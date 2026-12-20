import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../client/src/geo'
import { marketFurniture } from '../../client/src/three/CitySurface'
import { marketStonework } from '../../client/src/three/MarketStonework'
import { fixtures, streetObstacles, surveyedLamps } from '../../client/src/three/fixtures'
import { bikeRacks } from '../../client/src/three/furniture'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { nearest, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
import nodes from '../../client/src/geo/fixtures.json'

test('Silver Street seats stay level on the descent to Mill Pond and both feet reach the paving', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  t.mock.method(k, 'sign', () => {})
  terrain(k, () => fixtures(k, () => {}))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  function footing(x: number, z: number) {
    const grade = terrainHeight(x, z)
    ray.ray.origin.set(x, grade - 0.35, z)
    const hit = ray.intersectObject(model)[0]
    // The base paving below the unraised part of the quay sits 85 mm
    // below the grade. The lowest course must reach at least that far.
    assert.ok(hit && hit.point.y < grade - 0.085, 'Unsupported fitting at ' + [x, z])
  }
  const matrix = new T.Matrix4(),
    scale = new T.Vector3()
  for (const id of ['n9997101787', 'n9997101785']) {
    const [x, z] = nodes.find((n) => n.id === id)!.point
    const slats: number[] = []
    for (const batch of model.children) {
      if (!(batch instanceof T.InstancedMesh)) continue
      for (let i = 0; i < batch.count; i++) {
        batch.getMatrixAt(i, matrix)
        const m = matrix.elements
        if (Math.hypot(x - m[12], z - m[14]) > 0.25) continue
        scale.setFromMatrixScale(matrix)
        if (scale.x < 1.7 || scale.y > 0.06) continue
        assert.ok(Math.abs(m[1]) < 1e-5, 'Seat should be level')
        if (!slats.length) {
          for (const s of [-0.674, 0.674]) footing(x + (s * m[0]) / scale.x, z + (s * m[2]) / scale.x)
        }
        slats.push(m[13])
      }
    }
    assert.equal(slats.length, 5)
    assert.ok(Math.max(...slats) - Math.min(...slats) < 1e-5, 'Seat must keep its shape across the slope')
  }
  const bin = nodes.find((n) => n.id === 'n9997101786')!
  footing(bin.point[0], bin.point[1])
})

test('Every Silver Street cycle stand and both wheels stay on the flags clear of the Essex wall', () => {
  const [x, z, count, angle] = bikeRacks.find(([x]) => x < -100)!
  const c = Math.cos(angle),
    s = Math.sin(angle)
  for (let j = 0; j < count; j++) {
    for (const v of [-0.536, 0, 0.536]) {
      const along = v + 0.075 - j * 2.09
      const X = x - 0.19 * c + along * s,
        Z = z + 0.19 * s + along * c
      assert.ok(streetClear(X, Z, 0.2))
      assert.ok(walkHeight(X, Z) - terrainHeight(X, Z) > 0.04)
    }
  }
})

test('The Market Square fountain plinth and northeast spur reach the sloping granite', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  t.mock.method(k, 'sign', () => {})
  marketStonework(k)
  const model = k.finish()
  t.after(() => disposeGroup(model))
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  // The granite in the middle of the square is 2 mm below grade.
  for (const [x, z] of [
    [110.51, -153.65], // Round plinth
    [110.43, -154.02], // Rectangular spur
  ]) {
    const paving = terrainHeight(x, z) - 0.002
    ray.ray.origin.set(x, paving - 0.35, z)
    const hit = ray.intersectObject(model)[0]
    assert.ok(hit && hit.point.y < paving, 'Unsupported granite at ' + [x, z])
  }
})

test('The paired pillar boxes stand on the church pavement behind the Market Hill kerb', () => {
  const road = city.roads.find((f) => f.id === 'w147493268')!
  const [a, b] = road.points.slice(-3)
  let boxes = 0
  marketStonework({
    at(x: number, y: number, z: number) {
      if (Math.hypot(x - 82, z + 131) > 2) return
      boxes++
      const item = marketFurniture.find(({ pos }) => pos[0] === x && pos[1] === z)
      assert.ok(item)
      assert.ok(Math.sqrt(nearest(x, z, a, b)) > roadWidth(road) / 2 + 0.15 + item.r)
      assert.equal(y, walkHeight(x, z))
      assert.ok(y - terrainHeight(x, z) > 0.018)
    },
  } as unknown as Kit)
  assert.equal(boxes, 2)
})

test('The east Market Hill lamp stands behind the kerb clear of both stall fronts', () => {
  const pos = surveyedLamps.find(([x, z]) => Math.hypot(x - 129, z + 128) < 1)
  assert.ok(pos && streetObstacles.some((item) => item.pos === pos))
  assert.ok(streetClear(...pos, 1.4))
  const road = city.roads.find((f) => f.id === 'w147493268')!
  const [a, b] = road.points.slice(2, 4)
  assert.ok(Math.sqrt(nearest(...pos, a, b)) > roadWidth(road) / 2 + 0.35)
  for (const dx of [-0.17, 0.17]) {
    const x = pos[0] + dx
    const lift = walkHeight(x, pos[1]) - terrainHeight(x, pos[1])
    assert.ok(lift > 0.01 && lift < 0.04)
  }
})

test('The Market Hill lamp stands on the footway clear of the bend and the walking line', () => {
  const posts = surveyedLamps.filter(([x, z]) => Math.hypot(x - 86, z + 124) < 4)
  assert.equal(posts.length, 1)
  const pos = posts[0]
  assert.ok(streetObstacles.some((item) => item.pos === pos))
  assert.ok(streetClear(...pos, 0.6))
  function offset(id: string) {
    const way = city.roads.find((r) => r.id === id)!
    const d = Math.min(...way.points.slice(1).map((p, i) => nearest(...pos, way.points[i], p)))
    return { distance: Math.sqrt(d), half: roadWidth(way) / 2 }
  }
  const road = offset('w147493268')
  assert.ok(road.distance > road.half + 0.4)
  const path = offset('w1212634130')
  assert.ok(path.distance > 0.6 && path.distance + 0.17 < path.half)
})
