import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { navigationGrid } from '../../client/src/geo/navigationGrid'
import { mapDirectory, resolveWaypoint, searchWaypoints } from '../../client/src/geo/walkingRoute'

// Four adjacent 1.2 m cells at a tile corner in Parker’s Piece (w3218253).
// There are no street obstacles here, so isolate the grid's corner rule.
const corners: Vec2[] = [
  [699.6, 238.8],
  [700.8, 238.8],
  [700.8, 240],
  [699.6, 240],
]
const round = ([x, z]: Vec2): Vec2 => [Math.round(x * 10) / 10, Math.round(z * 10) / 10]

test('Each diagonal checks both adjacent cells across tile seams', () => {
  for (let i = 0; i < 4; i++) {
    const start = corners[i],
      end = corners[(i + 2) % 4]
    for (const direction of [-1, 1]) {
      const blocker = corners[(i + direction + 4) % 4],
        free = corners[(i - direction + 4) % 4]
      const grid = navigationGrid()
      // Prepare the starting tile first, then register a wall across
      // a future path in a neighbouring tile. The wall must win.
      assert.deepEqual(round(grid.nearestGround(start)!), start)
      grid.stroke([blocker, blocker], 0.6, true)
      grid.stroke([blocker, free], 1)
      assert.deepEqual(grid.route(start, end).slice(1).map(round), [start, free, end])
      // Reused search buffers must pick up the tiles in the new order.
      assert.deepEqual(grid.route(end, start).slice(1).map(round), [end, free, start])
    }
  }
})

test('Exact names round-trip and shared aliases keep the first ranked map entry', () => {
  for (const place of mapDirectory) assert.deepEqual(resolveWaypoint(place.name), place, place.name)
  for (const query of ['Trinity College', 'Waterhouse Building', 'Fitzbillies', 'Gonville and Caius']) {
    const matches = searchWaypoints(query)
    assert.ok(matches.length > 1, query)
    assert.deepEqual(resolveWaypoint('Pip, take me to ' + query), matches[0], query)
  }
})
