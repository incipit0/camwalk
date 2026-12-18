import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { addressLabels } from '../../client/src/geo/mapLabels'
import { streetImage, streetPreview, streetViews } from '../../client/src/geo/previews'
import { region } from '../../client/src/geo/region'
import {
  destinations,
  distance,
  exteriorEntrances,
  physicalPosition,
  publicApproach,
  resolveWaypoint,
  walkingRoute,
} from '../../client/src/geo/walkingRoute'
import { nearest, streetClear } from '../../client/src/three/streetPlan'

// Original way, street-side meeting point, alternative search term.
const cases: [string, Vec2, string][] = [
  ['w143413306', [-818.4, -24], 'Robinson High Court'],
  ['w143413290', [-820.8, -24], 'Robinson Long Court'],
  ['w143413326', [-810, -48], 'Herschel Court'],
  ['w1218908458', [156, 399.6], 'Tunwells Court'],
  ['w53456163', [-210, 674.4], 'Fen Causeway'],
  ['w135762299', [-102, -138], 'Old Schools Cobble Court'],
  ['w135762303', [-102, -136.8], 'Old Schools West Court'],
  ['w681099118', [20.4, -355.16], 'Halfmoon Steps'],
  ['w681114790', [26.4, -348.95], 'Trinity Cloisters'],
  ['w681114787', [21.6, -352.76], 'Trinity Tribunal'],
]

test('Regional way pins and searches reach the same public approaches in both directions', () => {
  for (const [id, stop, alias] of cases) {
    const way = region.roads.find((f) => f.id === id)!
    const place = resolveWaypoint(way.tags.name)
    assert.ok(place, id)
    assert.equal(place.name, way.tags.name)
    assert.deepEqual(resolveWaypoint('Walk me to ' + alias), place)
    assert.deepEqual(place.pos, stop, id)
    assert.ok(streetClear(...stop, 0.4), id)

    // Reconstruct the original directory pin independently of the camera.
    const [a, b] = way.points
      .slice(1)
      .map((end, i) => [way.points[i], end])
      .reduce((best, pair) => (distance(pair[0], pair[1]) > distance(best[0], best[1]) ? pair : best))
    const pin: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    assert.ok(distance(physicalPosition(place), pin) < 0.001, id)
    assert.deepEqual(publicApproach(pin), stop, id)
    const arrival = walkingRoute(destinations.parade, pin).at(-1)
    const back = walkingRoute(stop, destinations.parade).at(-1)
    assert.ok(arrival && distance(arrival, stop) < 1, id)
    assert.ok(back && distance(back, destinations.parade) < 1, id)
  }
})

test('Regional previews show the actual public stop and identify exterior arrivals', () => {
  for (const [id, stop] of cases) {
    const { name } = region.roads.find((way) => way.id === id)!.tags
    const place = resolveWaypoint(name)!
    const shot = streetViews.find((view) => view.name === name)!
    assert.deepEqual(shot.pos, stop, name)
    assert.deepEqual(shot.view, physicalPosition(place), name)
    if (name === 'The Fen Causeway') {
      assert.equal(exteriorEntrances.has(name), false)
      assert.equal(addressLabels[name], 'Lammas Land footway')
      assert.deepEqual(streetPreview(name), { src: streetImage(name), subject: name, label: 'Street preview' })
      continue
    }
    const address = exteriorEntrances.get(name)
    assert.ok(address && address !== name, name)
    assert.equal(addressLabels[name], address + ' · Exterior only', name)
    assert.deepEqual(streetPreview(name), {
      src: streetImage(name),
      subject: address,
      label: 'Exterior preview',
    })
  }
})

test('College approaches face the gate and the Fen Causeway stop stays on the footway', () => {
  for (const [gate, names] of [
    [
      [-93.94, -137.85],
      ['Cobble Court', 'West Court'],
    ],
    [
      [6, -349.25],
      ['Half-Moon Steps', 'The Cloisters', 'Tribunal'],
    ],
  ] as [Vec2, string[]][]) {
    for (const name of names) {
      const place = resolveWaypoint(name)!
      assert.ok(nearest(...gate, place.pos, physicalPosition(place)) < 0.6 ** 2, name)
    }
  }
  const path = region.roads.find((f) => f.id === 'w87285855')!
  const { pos } = resolveWaypoint('The Fen Causeway')!
  assert.ok(path.points.slice(1).some((end, i) => nearest(...pos, path.points[i], end) < 0.2 ** 2))
})
