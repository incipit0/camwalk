import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cityBoundary, withinCity } from '@camwalk/shared'
import { centreView, regionView, constrainView } from '../../client/src/geo/mapView'
import { mapPoint, worldPoint } from '../../client/src/geo/atlas'
import context from '../../client/src/geo/mapContext.json'
import { decode, region } from '../../client/src/geo/region'

test('Full map fits every boundary corner above the map credits on phone, tablet and desktop', () => {
  for (const [width, height] of [
    [360, 415],
    [536, 390],
    [640, 720],
    [973, 720],
    [1558, 1080],
  ]) {
    const view = regionView(width, height)
    assert.deepEqual(constrainView(view), view)
    assert.ok(view.scale < centreView(width, height).scale)
    for (const point of cityBoundary) {
      const [x, y] = mapPoint(view, point)
      assert.ok(x >= 10 && x <= width - 50 && y >= 50 && y <= height - 48, JSON.stringify({ view, x, y }))
      const [east, south] = worldPoint(view, [x, y])
      assert.ok(Math.hypot(east - point[0], south - point[1]) < 1e-8)
    }
  }
})

test('Pins at the limits of the region can still be centred at street scale', () => {
  for (const [x, z] of cityBoundary) {
    const view = constrainView({ x, z, width: 973, height: 720, scale: 4.4 })
    const [u, v] = mapPoint(view, [x, z])
    assert.ok(u > 100 && u < view.width - 100 && v > 100 && v < view.height - 100)
  }
})

test('Map context stays outside the playable area and joins regional roads at the same coordinates', () => {
  for (const [layer, rows] of Object.entries(context)) {
    for (const row of rows) {
      for (const ring of row.split('.')) {
        const points = decode(ring)
        assert.ok(points.length >= 2 && points.every(([x, z]) => !withinCity(x, z)), layer)
      }
    }
  }
  const ends = new Set(
    context.major.flatMap((row) => {
      const points = decode(row)
      return [String(points[0]), String(points.at(-1))]
    })
  )
  for (const name of [
    'Huntingdon Road',
    'Newmarket Road',
    'Cherry Hinton Road',
    'Trumpington Road',
    'Madingley Road',
  ]) {
    assert.ok(
      region.roads.some(
        ({ tags, points }) =>
          tags.name === name && (ends.has(String(points[0])) || ends.has(String(points.at(-1))))
      ),
      name
    )
  }
})
