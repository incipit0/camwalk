import assert from 'node:assert/strict'
import { test } from 'node:test'
import { insetCityPoint, withinCity } from '@camwalk/shared'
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
import { streetClear } from '../../client/src/three/streetPlan'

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

test('Street-edge pins stay on the same block when giving the player room', () => {
  for (const point of [
    [380, -87],
    [380, -10],
    [358, -100],
    [-427, 316],
  ] as Vec2[]) {
    const adjusted = insetCityPoint(...point, 0.4)
    assert.ok(withinCity(...adjusted, 0.4))
    assert.ok(distance(adjusted, point) < 0.57)
  }
})
