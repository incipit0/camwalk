import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { riverDatum } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import terrace, { hertfordRuns } from '../../client/src/three/blocks/w162153182'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { walkHeight } from '../../client/src/three/walkHeight'

const site = region.buildings.find((b) => b.id === terrace.id)!
const level = foundationLevel(site)
function area(p: Vec2[]) {
  return p.reduce((sum, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length]
    return sum + (x * v - u * z) / 2
  }, 0)
}

test('Hertford Street steps uphill without changing the single mapped footprint', () => {
  const runs = hertfordRuns(site.points)
  assert.equal(runs.length, 15)
  assert.equal(
    runs.reduce((n, r) => n + r.count, 0),
    41
  )
  assert.ok(runs.every((r) => area(r.ring) < 0))
  assert.ok(Math.abs(runs.reduce((n, r) => n + area(r.ring), 0) - area(site.points)) < 1e-6)
  const vertices = new Set(runs.flatMap((r) => r.ring.map((v) => v.join(','))))
  for (const p of site.points) assert.ok(vertices.has(p.join(',')))
  for (let i = 1; i < runs.length; i++) {
    assert.deepEqual(runs[i].ring[1], runs[i - 1].ring[0])
    assert.deepEqual(runs[i].ring[2], runs[i - 1].ring.at(-1))
  }
})

test('All 41 steps meet Hertford Street and only the district includes garden paths', () => {
  for (const scope of ['building', 'district'] as const) {
    const k = new Kit(scope)
    let matrix = new Matrix4()
    k.at = (x, y, z, yaw, paint) => {
      const prior = matrix
      matrix = prior.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
      paint()
      matrix = prior
    }
    let steps = 0,
      paths = 0,
      high = -Infinity,
      low = Infinity
    k.box = (x, y, z, w, h, d, tint) => {
      assert.ok(w > 0 && h > 0 && d > 0 && Number.isFinite(x + y + z + w + h + d))
      if (tint !== 'stone:#c1b8a6' || w !== 1.27) return
      steps++
      for (const s of [-0.5, 0, 0.5]) {
        const p = new Vector3(x + w * s, y + h / 2, z + d / 2).applyMatrix4(matrix)
        const rise = level + p.y - walkHeight(p.x, p.z)
        assert.ok(rise > 0.05 && rise < 0.17, steps + ' step ' + rise)
      }
    }
    k.tri = (a, b, c, tint) => {
      if (tint.startsWith('flags:')) paths++
      if (tint === 'slate:#a4a2a1') {
        for (const p of [a, b, c]) {
          const y = p[1] + level + riverDatum
          high = Math.max(high, y)
          low = Math.min(low, y)
        }
      }
    }
    k.cyl = () => {}
    k.rod = () => {}
    assert.ok(terrace.mass(k, site))
    assert.equal(steps, 41)
    assert.equal(paths, scope === 'district' ? 78 : 0)
    assert.ok(Math.abs(high - 24.85) < 0.001 && Math.abs(low - 17.15) < 0.001)
  }
})
