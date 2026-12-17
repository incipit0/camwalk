import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Triangle, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { resolveWaypoint } from '../../client/src/geo/walkingRoute'
import cinema from '../../client/src/three/blocks/w135859534'
import hotel from '../../client/src/three/blocks/w28629386'
import theatre from '../../client/src/three/blocks/w28629451'
import garage from '../../client/src/three/blocks/w4196870'
import { leisureSquare } from '../../client/src/three/regional/junction'

test('The repeated Cambridge Leisure Park map name leads to the plaza, with a separate car park stop', () => {
  const name = (id: string) => region.buildings.find((b) => b.id === id)!.tags.name
  assert.equal(name(cinema.id), name(garage.id))
  for (const block of [cinema, garage, theatre, hotel]) {
    for (const term of [block.name, ...(block.aliases ?? [])]) {
      const stop = resolveWaypoint(term)
      assert.equal(stop?.name, block.name, term)
      assert.deepEqual(stop?.pos, block.view.slice(0, 2), term)
    }
  }
  assert.deepEqual(resolveWaypoint('Cambridge Junction')?.pos, [1280, 1492.8])
})

test('Leisure square meets the three façades and stops at the lawn without covering existing paths', () => {
  const tiles: Triangle[] = []
  leisureSquare({
    tri(a, b, c) {
      for (const [, y] of [a, b, c]) assert.ok(y < -0.037 && y > -0.05)
      const triangle = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c))
      assert.ok(triangle.getNormal(new Vector3()).y > 0)
      tiles.push(triangle)
    },
  })
  const count = ([x, z]: Vec2) => tiles.filter((t) => t.containsPoint(new Vector3(x, 0, z))).length
  // Sample between the cinema and hotel, across the turn into the theatre
  // apron and along w587712625 between the music hall and the cinema.
  for (const [a, b] of [
    [
      [1281.15, 1533.25],
      [1322.97, 1533.25],
    ],
    [
      [1251, 1495.79],
      [1324, 1495.79],
    ],
    [
      [1321.72, 1471.7],
      [1318.98, 1567.3],
    ],
  ]) {
    for (let step = 0; step <= 100; step++) {
      const p: Vec2 = [a[0] + ((b[0] - a[0]) * step) / 100, a[1] + ((b[1] - a[1]) * step) / 100]
      assert.equal(count(p), 1, 'Paving seam at ' + p.join(','))
    }
  }
  assert.equal(count([1298, 1568.1]), 1)
  assert.equal(count([1298, 1568.6]), 0)
  assert.equal(count([1306, 1575]), 0)
})
