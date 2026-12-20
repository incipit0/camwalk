import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DataTexture, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { insetCityPoint, terrainHeight, withinCity } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { sites, physicalPosition, addressLabels } from '../../client/src/geo/mapLabels'
import { andrewFronts, andrewNodes } from '../../client/src/geo/stAndrews'
import {
  destinations,
  distance,
  publicApproach,
  resolveWaypoint,
  walkingRoute,
} from '../../client/src/geo/walkingRoute'
import { arcadePoint, lobbyDepth } from '../../client/src/three/arcadePlan'
import court from '../../client/src/three/blocks/w1039074773'
import lionYard from '../../client/src/three/blocks/w40937938'
import arcade from '../../client/src/three/blocks/w273015950'
import { streetObstacles } from '../../client/src/three/fixtures'
import { foundationLevel } from '../../client/src/three/foundations'
import { build, disposeGroup, Kit, rigid } from '../../client/src/three/kit'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('St Andrew’s Street labels, address searches, routes and business nodes share one entrance per shop', () => {
  assert.equal(new Set(andrewFronts.map((s) => s.name)).size, 18)
  assert.equal(resolveWaypoint('Saint Andrews Street')?.name, 'St Andrew’s Street')
  assert.equal(resolveWaypoint('Christ’s Lane')?.name, "Christ's Lane")
  assert.equal(resolveWaypoint('1 Christ’s Lane')?.name, 'Metro Bank')
  for (const { name, pos, view } of andrewFronts) {
    const matches = sites.filter((s) => s.name === name)
    assert.equal(matches.length, 1, name)
    assert.deepEqual(physicalPosition(matches[0]), view, name)
    assert.deepEqual(publicApproach(view as Vec2), pos, name)
    assert.deepEqual(resolveWaypoint(addressLabels[name]), { name, pos }, name)
    const route = walkingRoute(destinations.parade, pos as Vec2)
    assert.ok(route.length && distance(route.at(-1)!, pos as Vec2) < 1.5, name)
  }
  for (const [id, name] of Object.entries(andrewNodes)) {
    const poi = city.pois.find((p) => p.id === id)
    assert.ok(poi, id)
    assert.deepEqual(publicApproach(poi.point), resolveWaypoint(name)?.pos, name)
  }
})

test('Grand Arcade keeps the main entrance, service road, and UNIQLO separate', () => {
  assert.equal(resolveWaypoint('Grand Arcade')?.name, 'Grand Arcade')
  assert.equal(resolveWaypoint('St Tibbs Row')?.name, 'Grand Arcade · St Tibb’s Row')
  assert.equal(resolveWaypoint('Uniqlo Grand Arcade')?.name, 'UNIQLO')
  const lobby = arcadePoint(0, 1 - lobbyDepth)
  assert.deepEqual(publicApproach(lobby), lobby)
  assert.ok(streetClear(...lobby, 0.45))
  assert.ok(!streetClear(...arcadePoint(0, -1 - lobbyDepth)))
  assert.ok(!streetClear(...arcadePoint(4, -3)))
})

test('Grand Arcade follows both street levels and keeps the portal roof with the mall', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(RGBELoader.prototype, 'load', () => new DataTexture())
  const site = city.buildings.find((b) => b.id === arcade.id)!
  const level = foundationLevel(site)
  const model = build((k) => rigid(k, level, () => arcade.extra(k, site, 20)))
  t.after(() => disposeGroup(model))
  const [x, z] = city.roads.find((r) => r.id === 'w41189619')!.points[0]
  const yaw = Math.atan2(4.49, 6.41)
  const point = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function top(u: number, v: number, y: number, group = model) {
    const [a, b] = point(u, v)
    ray.ray.origin.set(a, y, b)
    const hit = ray.intersectObject(group)[0]
    assert.ok(hit, 'Missing geometry at ' + [a, b])
    return hit.point.y
  }
  // The island extends beyond the closed wall. The player must stop
  // at the rounded nose and still be able to approach either barrier.
  const nose = point(0.837, 0.179)
  const posts = streetObstacles.filter(({ pos }) => distance(pos, nose) < 0.01)
  assert.equal(posts.length, 1)
  const [post] = posts
  assert.ok(distance(post.pos, point(0.837, 0.385)) < post.r)
  const floor = terrainHeight(x, z)
  assert.ok(Math.abs(top(0.837, 0.153, floor + 3) - floor - post.h) < 0.01)
  for (const u of [-0.56, 2.12]) {
    assert.ok(streetObstacles.every(({ pos, r }) => distance(pos, point(u, 0.5)) > r + 0.4))
    assert.ok(streetClear(...point(u, 1)))
    assert.ok(!streetClear(...point(u, -1)))
    const ground = terrainHeight(...point(u, 0.094))
    assert.ok(Math.abs(top(u, 0.094, ground + 1.5) - ground - 1.092) < 0.04)
    for (const v of [-0.05, -4.79]) {
      const road = terrainHeight(...point(u, v))
      assert.ok(Math.abs(top(u, v, road + 0.4) - road) < 0.025)
    }
  }
  assert.ok(Math.abs(top(0, -2, level + 21) - level - 20) < 0.02)
  // An individual export restores its main floor via the GLB origin.
  const kit = new Kit('building')
  arcade.extra(kit, site, 20)
  const local = kit.finish()
  local.position.y = level
  local.updateMatrixWorld(true)
  t.after(() => disposeGroup(local))
  assert.ok(Math.abs(top(0, -2, level + 21, local) - level - 20) < 0.02)
  assert.ok(Math.abs(top(1.5, -0.1, level - 0.5, local) - terrainHeight(x, z)) < 0.025)
  // The main entrance is two metres higher than the mall. Walk through
  // its sloping recess to the inner doors, alongside the UNIQLO threshold.
  for (const group of [model, local]) {
    for (const v of [-0.36, -3.2, 0.6 - lobbyDepth]) {
      const [a, b] = arcadePoint(0, v)
      const y = walkHeight(a, b)
      ray.ray.origin.set(a, y + 1.62, b)
      ray.ray.direction.y = -1
      assert.ok(Math.abs(ray.intersectObject(group)[0]?.point.y - y) < 0.03)
      ray.ray.direction.y = 1
      assert.ok(ray.intersectObject(group)[0]?.distance > 1.7)
    }
    const [a, b] = arcadePoint(11.612, -0.46)
    const y = walkHeight(a, b)
    ray.ray.origin.set(a, y + 0.5, b)
    ray.ray.direction.y = -1
    const threshold = ray.intersectObject(group)[0]?.point.y - y
    assert.ok(threshold > 0.05 && threshold < 0.16)
  }
})

test('Pins on the former city edge keep their exact location after expansion', () => {
  for (const point of [
    [380, -87],
    [380, -10],
    [358, -100],
    [-427, 316],
  ] as Vec2[]) {
    const adjusted = insetCityPoint(...point, 0.4)
    assert.ok(withinCity(...adjusted, 0.4))
    assert.deepEqual(adjusted, point)
  }
})

test('The three court thresholds and door heads clear St Andrew’s Street without lifting the cornice', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(RGBELoader.prototype, 'load', () => new DataTexture())
  const site = city.buildings.find((b) => b.id === court.id)!
  const level = foundationLevel(site)
  const a = site.points[3],
    b = site.points[2]
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const yaw = yawOf(a, b),
    w = length(a, b)
  const model = build((k) => rigid(k, level, () => court.facade(k, { a, b, x, z, yaw, w, h: court.eaves })))
  t.after(() => disposeGroup(model))
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function top(u: number, d: number, y: number) {
    ray.ray.origin.set(u, y, d)
    return ray.intersectObject(model)[0]?.point.y
  }
  for (const i of [-1, 0, 1]) {
    for (const edge of [-1, 0, 1]) {
      const u = i * 0.326 * w + edge
      const floor = walkHeight(
        x + u * Math.cos(yaw) + 0.323 * Math.sin(yaw),
        z - u * Math.sin(yaw) + 0.323 * Math.cos(yaw)
      )
      const step = top(u, 0.3, floor + 0.5) - floor
      assert.ok(step > 0.01 && step < 0.16)
      assert.ok(top(u, 0.18, floor + 2.55) - floor > 2.2)
    }
  }
  assert.ok(Math.abs(top(0, 0.255, level + 11.6) - level - 11.3445) < 0.002)
})

test('The Post Office Terrace sill and channel stay on the street below the Lion Yard roof', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(RGBELoader.prototype, 'load', () => new DataTexture())
  const site = city.buildings.find((b) => b.id === lionYard.id)!
  const model = build((k) => rigid(k, foundationLevel(site), () => lionYard.extra(k, site)))
  t.after(() => disposeGroup(model))
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  function rise(i: number, depth: number) {
    const a = site.points[i + 1],
      b = site.points[i]
    const yaw = yawOf(a, b)
    const x = (a[0] + b[0]) / 2 + depth * Math.sin(yaw)
    const z = (a[1] + b[1]) / 2 + depth * Math.cos(yaw)
    const floor = walkHeight(x, z)
    ray.ray.origin.set(x, floor + 0.7, z)
    return ray.intersectObject(model)[0]?.point.y - floor
  }
  const sill = rise(46, 0.33)
  assert.ok(sill > 0.07 && sill < 0.14)
  for (let i = 47; i < 54; i++) assert.ok(Math.abs(rise(i, 0.6)) < 0.01)
})
