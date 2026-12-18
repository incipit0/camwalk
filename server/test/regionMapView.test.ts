import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cityBoundary, withinCity } from '@camwalk/shared'
import { centreView, regionView, constrainView } from '../../client/src/geo/mapView'
import { annotations } from '../../client/src/geo/mapLabels'
import { mapPoint, worldPoint } from '../../client/src/geo/atlas'
import context from '../../client/src/geo/mapContext.json'
import { decode, region } from '../../client/src/geo/region'

test('Full map draws the regional directory even when a destination has no matching OSM tags', () => {
  // Exercise the real label layout without requiring a browser in the unit suite.
  const noop = () => {}
  const canvas = {
    measureText: (label: string) => ({ width: label.length * 7 }),
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    fillText: noop,
    strokeText: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
  } as unknown as CanvasRenderingContext2D
  for (const [width, height] of [
    [360, 415],
    [973, 720],
  ]) {
    const hits = annotations(canvas, regionView(width, height), false, [], [])
    assert.ok(hits.some(({ place }) => place.name === 'Cambridge Railway Station'))
    assert.ok(hits.some(({ place }) => place.name === 'Homerton College'))
  }
  // At this scale the overview also has room for independently added buildings.
  const mappedNames = new Set(region.pois.map(({ tags }) => tags.name))
  const wide = annotations(canvas, regionView(1558, 1080), false, [], [])
  assert.ok(
    wide.some(({ place }) => !mappedNames.has(place.name)),
    'Expected an authored regional label'
  )
})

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
