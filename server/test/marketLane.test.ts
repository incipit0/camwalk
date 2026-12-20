import assert from 'node:assert/strict'
import { test } from 'node:test'
import { marketApproaches } from '../../client/src/geo/marketApproaches'
import east from '../../client/src/three/blocks/w1288730354'
import west from '../../client/src/three/blocks/w1288730358'
import cafe from '../../client/src/three/blocks/w1288730359'
import { elevation, facade, survey } from './frontageSurvey'

const stop = marketApproaches.find((site) => site.name === cafe.name)!

test('The passage doors keep the Ta Bouche approach and both leaves meet the pavement', () => {
  const [x, z, u, v, y] = cafe.view
  assert.deepEqual([stop.pos, stop.view, stop.aliases], [[x, z], [u, v], cafe.aliases])
  assert.equal(stop.pitch, +Math.atan2(y - 1.68, Math.hypot(u - x, v - z)).toFixed(4))
  const { at } = elevation(cafe.id, 1, 0)
  for (const scope of ['district', 'building'] as const) {
    const { k, paint, above } = facade(cafe, 1, 0, scope, 6.7)
    let thresholds = 0,
      shades = 0
    k.box = (x, y, z, w, h, d, finish) => {
      if (finish !== 'stone:#d4bfa5') return
      thresholds++
      const [a, b] = at(x, z)
      assert.ok(Math.hypot(a - u, b - v) < 0.05)
      for (const dx of [-w / 2, 0, w / 2]) {
        const lip = above(x + dx, y + h / 2, z + d / 2)
        assert.ok(lip > 0 && lip < 0.09)
      }
    }
    k.tri = (a, b, c) => {
      if (Math.max(a[2], b[2], c[2]) < 0.5) return
      shades++
      for (const p of [a, b, c]) assert.ok(above(...p) > 2.3)
    }
    paint()
    assert.equal(thresholds, 1)
    assert.ok(shades > 0)
  }
  const { face, level } = elevation(cafe.id, 3, 2)
  assert.equal(cafe.facade(survey(level).k, face), false, 'Leave the north elevation to Mash')
})

test('Market Passage displays stay out of the covered way and clear the narrow stop opposite', () => {
  const { face } = elevation(west.id, 24, 22)
  const { k, above, paint } = facade(west, 24, 22, 'district', 8)
  const dx = stop.pos[0] - face.x,
    dz = stop.pos[1] - face.z
  const u = dx * Math.cos(face.yaw) - dz * Math.sin(face.yaw)
  const v = dz * Math.cos(face.yaw) + dx * Math.sin(face.yaw)
  let windows = 0
  k.box = (x, y, z, w, h, d, finish) => {
    const base = above(x, y - h / 2, z + d / 2)
    if (base > 2.21 || above(x, y + h / 2, z) < 0.04) return
    const gap = Math.hypot(Math.max(0, Math.abs(x - u) - w / 2), Math.max(0, v - z - d / 2))
    assert.ok(gap > 0.42, `Only ${gap} m to ${finish}`)
    assert.ok(x - w / 2 > -face.w / 2 + 4.48)
    if (finish.startsWith('plateGlass:')) {
      windows++
      assert.ok(base > 0.2 && base < 0.5)
    }
  }
  paint()
  assert.ok(windows >= 5)
  const side = facade(east, 1, 0, 'district', 10.8)
  let returns = 0
  side.k.box = (x, y, z, _, h, d) => {
    if (side.above(x, y - h / 2, z) > 2.21) return
    returns++
    assert.ok(z + d / 2 < 0.2)
  }
  side.paint()
  assert.ok(returns > 0)
})

test('Market Passage keeps covered displays behind plate glass and one clear bay beside the tunnel', () => {
  for (const scope of ['district', 'building'] as const) {
    for (const [site, i, j, h] of [
      [east, 1, 0, 10.8],
      [west, 24, 22, 8],
    ] as const) {
      const { k, paint } = facade(site, i, j, scope, h)
      const panes: { x: number; w: number; back: number }[] = []
      const rooms: number[] = []
      const panels: { x: number; front: number }[] = []
      k.box = (x, _, z, w, _h, d, finish) => {
        if (finish.startsWith('plateGlass:')) panes.push({ x, w, back: z - d / 2 })
        if (finish.includes('Window:')) rooms.push(x)
      }
      k.tri = (a, b, c, _, _uv, shade) => {
        assert.ok(shade && shade.every((s) => s > 0 && s <= 1))
        for (const [x, , front] of [a, b, c]) panels.push({ x, front })
      }
      paint()
      const covered = new Set<number>()
      for (const { x, front } of panels) {
        const pane = panes.find((p) => Math.abs(x - p.x) <= p.w / 2 + 1e-6)
        assert.ok(pane && pane.back - front >= 0.004)
        covered.add(pane.x)
      }
      assert.ok(covered.size >= 2)
      assert.deepEqual(
        panes.filter((p) => !covered.has(p.x)).map((p) => p.x),
        rooms
      )
      assert.deepEqual(rooms, site === east ? [Math.max(...panes.map((p) => p.x))] : [])
    }
  }
})
