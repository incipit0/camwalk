import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { footWidth, streets } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { paintVerge, vergeTrees } from '../../client/src/three/regional/verges'
import { nearest, roadWidth } from '../../client/src/three/streetPlan'

test('Trees of a street file stand on its verges, out of reach and clear of roads and walls', () => {
  const named = [...studies.values()].reduce((n, { trees }) => n + (trees?.length ?? 0), 0)
  assert.ok(named > 20)
  assert.equal(vergeTrees.length, named)
  for (const { way, at, height } of vergeTrees) {
    const about = way + ' tree at ' + at.map(Math.round)
    assert.ok(height > 3 && height < 20, about)
    // Navigation does not know these trunks.
    assert.ok(!withinCity(...at), about + ' stands in the walk')
    for (const f of region.roads)
      for (const [i, b] of f.points.slice(1).entries()) {
        const foot = streets.has(f.tags.highway) ? footWidth(f) : 0
        assert.ok(nearest(...at, f.points[i], b) > (roadWidth(f) / 2 + foot) ** 2, about + ' stands in ' + f.id)
      }
    for (const f of region.buildings)
      for (const [i, a] of f.points.entries())
        assert.ok(nearest(...at, a, f.points[(i + 1) % f.points.length]) > 1.5 ** 2, about + ' touches ' + f.id)
  }
})

test('Each tree is drawn once, with its stretch of the road, and stays light', () => {
  const k = new Kit('district')
  const stems: string[] = []
  let count = 0
  const { at, tri, rod, cyl } = k
  k.at = (x, y, z, yaw, paint) => {
    stems.push([x, z].join())
    at.call(k, x, y, z, yaw, paint)
  }
  k.tri = (...a) => {
    count++
    for (const p of a.slice(0, 3) as number[][]) assert.ok(p.every(Number.isFinite))
    tri.apply(k, a)
  }
  k.rod = (...a) => {
    count += 4 * (a[8] ?? 8)
    rod.apply(k, a)
  }
  k.cyl = (...a) => {
    count += 4 * (a[7] ?? 12)
    cyl.apply(k, a)
  }
  for (const f of region.roads) for (let i = 1; i < f.points.length; i++) paintVerge(k, f.id, i - 1)
  assert.deepEqual(stems.sort(), vergeTrees.map((t) => t.at.join()).sort())
  assert.ok(count / vergeTrees.length < 2500, 'each has ' + count / vergeTrees.length)
})
