import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ShapeUtils, Vector2 } from 'three'
import { city } from '../../client/src/geo'
import { surveyHeight, surveyLift } from '../../client/src/geo/heights'
import { surveyMesh } from '../../client/src/surveyMesh'
import { Kit } from '../../client/src/three/kit'

test('The export survey roof leaves only the outer and courtyard edges open at G. David', () => {
  const site = city.buildings.find((b) => b.id === 'r2196957')!
  const { eaves } = surveyHeight(site.id)!
  const rings = [site.points, ...site.holes!].map((ring) => ring.map((p) => new Vector2(...p)))
  const triangles = ShapeUtils.triangulateShape(rings[0], rings.slice(1))
  const flat = rings.flat().map(({ x, y }): [number, number, number] => [x, eaves, y])

  // Cancel matched 3D edges at the precision used in a GLB. A T-junction
  // or a different lift on just one side leaves extra boundary length.
  const open = new Map<string, number>()
  const kit = new Kit()
  kit.tri = (a, b, c) => {
    const points = [a, b, c].map((p) => p.map(Math.fround))
    for (const [i, p] of points.entries()) {
      const q = points.at(i - 1)!
      const key = [p.join(','), q.join(',')].sort().join('|')
      if (!open.delete(key)) open.set(key, Math.hypot(p[0] - q[0], p[2] - q[2]))
    }
  }
  surveyMesh(kit, 'slate', flat, triangles, (x, z) => [x, surveyLift(site.id, x, z, eaves) ?? eaves, z])
  let perimeter = 0
  for (const ring of rings) {
    for (const [i, point] of ring.entries()) perimeter += point.distanceTo(ring.at(i - 1)!)
  }
  const boundary = [...open.values()].reduce((sum, length) => sum + length, 0)
  assert.ok(Math.abs(boundary - perimeter) < 0.001, `Open roof edges ${boundary} m, expected ${perimeter} m`)
})
