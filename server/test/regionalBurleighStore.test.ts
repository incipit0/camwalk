import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import model from '../../client/src/three/blocks/w104591113'
import { Kit } from '../../client/src/three/kit'
import { foundationLevel } from '../../client/src/three/foundations'
import { length, nearest, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('The central entrance of 62–74 Burleigh Street faces the pedestrian way and meets the paving', () => {
  const site = region.buildings.find((f) => f.id === model.id)!
  const a = site.points[5],
    b = site.points[6]
  const [x, z, u, v] = model.view
  assert.equal(site.tags.name, model.name)
  assert.ok(length(a, b) > 75 && length(a, b) < 76)
  assert.ok(nearest(u, v, a, b) < 0.2 ** 2)
  assert.ok(streetClear(x, z, 0.43))
  const yaw = yawOf(a, b)
  const step = walkHeight(u + 0.25 * Math.sin(yaw), v + 0.25 * Math.cos(yaw)) - foundationLevel(site)
  for (const scope of ['district', 'building'] as const) {
    const k = new Kit(scope)
    let offset = 0,
      doors = 0,
      displays = 0,
      high = 0,
      peak = 0
    const levels = new Set<number>()
    const signs = new Set<string>()
    k.at = (_x, y, _z, _yaw, paint) => {
      offset += y
      paint()
      offset -= y
    }
    k.sign = (_x, _y, _z, _w, _h, t) => {
      signs.add(t)
    }
    k.box = (_x, y, _z, w, h, d, tint) => {
      assert.ok(w > 0 && h > 0 && d > 0 && Number.isFinite(y), tint)
      peak = Math.max(peak, y + h / 2 + offset)
      if (tint.startsWith('plateGlass:')) displays++
      if (tint.startsWith('shopWindow:')) assert.fail('Missing physical display')
      if (tint === 'stone:#ac9d83') {
        doors++
        assert.ok(Math.abs(offset - (scope === 'district' ? step : 0)) < 0.012)
      }
      if (d === 0.19 && y > 15) {
        high++
        levels.add(y)
      }
    }
    model.extra!(k, site, model.eaves!)
    assert.equal(doors, 2)
    assert.equal(displays, 10)
    assert.equal(high, 8)
    assert.equal(levels.size, 2)
    assert.ok(peak > 19 && peak < 19.5)
    assert.deepEqual([...signs], ['PRIMARK'])
  }
})
