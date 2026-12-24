import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { bridgeRibbon } from '../../client/src/three/regional/bridges'
import { classicsLink } from '../../client/src/three/regional/classicsLink'
import { roadSection } from '../../client/src/three/regional/roadSection'
import { streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('The private Classics bridge spans the approach at first-floor height and puts no rails on the path', () => {
  const way = region.roads.find((r) => r.id === classicsLink.id)!
  const path = region.roads.find((r) => r.id === 'w112683013')!
  const { points, low, high } = classicsLink
  assert.equal(way.tags.bridge, 'yes')
  assert.equal(way.tags.access, 'private')
  assert.equal(way.points.length, 2)
  for (const [x, z] of way.points) {
    assert.ok(points[0][0] < x && points[2][0] > x)
    assert.ok(points[0][1] > z && points[2][1] < z)
  }
  const section = roadSection(path, 0)
  for (let j = 0; j <= 26; j++) {
    const [x, , z] = section.point((j + 6) / section.d, 0, 0)
    assert.ok(streetClear(x, z, 0.52))
    assert.ok(low - walkHeight(x, z) > 3.15)
  }
  let y = 0,
    bottom = Infinity,
    top = -Infinity
  const k = {
    at(_x: number, dy: number, _z: number, _yaw: number, fn: () => void) {
      y += dy
      fn()
      y -= dy
    },
    box(_x: number, h: number, _z: number, _w: number, d: number) {
      bottom = Math.min(bottom, y + h - d / 2)
      top = Math.max(top, y + h + d / 2)
    },
  } as unknown as Kit
  assert.ok(bridgeRibbon(k, way, 0, roadSection(way, 0), 'flags:#fff', false))
  assert.ok(Math.abs(bottom - low) < 1e-6)
  assert.ok(Math.abs(top - high) < 1e-6)
})
