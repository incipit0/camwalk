import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { eachRegionalFootway, raisedFootway, roadSection } from '../../client/src/three/regional/footways'
import { streetClear } from '../../client/src/three/streetPlan'
import { footWidth, profiles } from '../../client/src/three/regional/roadSection'

test('Slab courses follow the kerb continuously through bends and dropped crossings', () => {
  const widths = new Set<number>()
  for (const id of ['w1113762764', 'w3128387', 'w1590428804', 'w894616968']) {
    const f = region.roads.find((b) => b.id === id)!
    const { stations } = profiles.get(f)!
    const width = footWidth(f)
    for (const side of [-1, 1]) {
      const corners = new Map<string, number[]>()
      let last = 0,
        phase: number | undefined,
        joins = 0
      for (let i = 0; i < f.points.length - 1; i++) {
        const section = roadSection(f, i)
        let pair = 0
        const seen = raisedFootway(f, i, side, section, {
          tri(a, b, c, material, uv) {
            if (!material.startsWith('pavement:')) return
            assert.ok(uv)
            const [[u, v], [p, q], [r, s]] = uv
            phase ??= u
            assert.ok(Math.abs(u - phase - last) < 1e-6)
            assert.ok(r > u)
            if (pair++ % 2 === 0) {
              assert.equal(p, u)
              assert.equal(q, s)
              assert.ok(Math.abs(q - v - (width === 1.48 ? 2 : 3) * 0.58) < 1e-6)
            } else {
              assert.equal(p, r)
              assert.equal(v, s)
              last = r - phase
            }
            for (const [j, pt] of [a, b, c].entries()) {
              const key = pt.map((x) => x.toFixed(5)).join(',')
              const previous = corners.get(key)
              if (previous) {
                assert.deepEqual(uv[j], previous)
                joins++
              } else corners.set(key, uv[j])
            }
          },
        })
        assert.ok(seen, id)
        assert.ok(pair > 0 && pair % 2 === 0)
        assert.ok(Math.abs(last - stations[i + 1]) < 1e-6)
      }
      assert.ok(joins > 2)
      widths.add(width)
    }
  }
  assert.deepEqual([...widths].sort(), [1.48, 1.88])
})

test('Both Gwydir pavements continue through the Cottages pinch to the cycle link', () => {
  let last: number[][] | undefined
  for (const id of ['w1113762764', 'w3128387', 'w177429419']) {
    const road = region.roads.find((r) => r.id === id)!
    for (let i = 0; i < road.points.length - 1; i++) {
      const { point, half, d } = roadSection(road, i)
      const width = footWidth(road)
      const corners = (t: number) => [-half - width, -half, half, half + width].map((r) => point(t, r, 0))
      if (last) {
        const start = corners(0)
        last.forEach(([x, , z], j) => assert.ok(Math.hypot(start[j][0] - x, start[j][2] - z) < 1e-6, id))
      }
      last = corners(1)
      for (let j = 0; j <= Math.ceil(d * 4); j++) {
        const t = Math.min(j / (4 * d), 1)
        const [x, , z] = point(t, -half, 0)
        const [u, , v] = point(t, half, 0)
        assert.ok(Math.hypot(x - u, z - v) > 4.35, id)
        for (const side of [-1, 1]) {
          const [px, , pz] = point(t, side * (half + width / 2), 0)
          assert.ok(streetClear(px, pz, 0.51), [id, i, j / 4, px, pz].join())
        }
      }
    }
  }
})

// A street file can name a road without any footway, and its width is 0.
test('Every raised footway has finite corners', () => {
  let count = 0
  eachRegionalFootway((...corners) => {
    count++
    assert.ok(corners.flat().every(Number.isFinite), String(corners))
  })
  assert.ok(count > 1000)
})
