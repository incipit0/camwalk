import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { destinations, distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import almshouses from '../../client/src/three/blocks/w133619937'
import davison from '../../client/src/three/blocks/w134013026'
import corner from '../../client/src/three/blocks/w134018346'
import yard from '../../client/src/three/blocks/w690792120'
import house from '../../client/src/three/blocks/w132854414'
import foundry from '../../client/src/three/blocks/w905010882'
import { Kit } from '../../client/src/three/kit'
import { toWorld } from '../../client/src/three/regional/homePlan'
import { almshouses as edges, millVineryEdges } from '../../client/src/three/regional/millVineryEdges'
import { regionalFurniture, streetClear } from '../../client/src/three/streetPlan'

test('Walls and lobbies outside the mapped outlines stop a walker and never close a mapped path', () => {
  for (const edge of millVineryEdges) {
    assert.ok(regionalFurniture.includes(edge), edge.id)
    const [a, , c] = edge.points
    const middle: [number, number] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
    // The map alone leaves the place open.
    assert.ok(!streetClear(...middle, 0.05), edge.id)
    assert.ok(streetClear(...middle, 0.02, true), edge.id)
    assert.ok(edge.height > 0.4 && edge.height < 7, edge.id)
  }
  // No way through the neighbourhood is closed by them alone.
  const near = millVineryEdges.map((e) => e.points[0])
  for (const { id, points } of region.roads) {
    for (let i = 1; i < points.length; i++) {
      const [p, q] = [points[i - 1], points[i]]
      const steps = Math.ceil(distance(p, q) / 0.25)
      for (let j = 0; j <= steps; j++) {
        const x = p[0] + ((q[0] - p[0]) * j) / steps,
          z = p[1] + ((q[1] - p[1]) * j) / steps
        if (!near.some((n) => distance(n, [x, z]) < 40) || !streetClear(x, z, 0.33, true)) continue
        assert.ok(streetClear(x, z, 0.33), `${id} ${x} ${z}`)
      }
    }
  }
})

test('The gate of Waters Almshouses stands open and every model keeps its route', () => {
  const site = region.buildings.find((b) => b.id === almshouses.id)!
  const [a, b] = edges.front(site.points)
  const d = distance(a, b)
  const frame = { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d }
  const middle = (edges.gate[0] + edges.gate[1]) / 2
  for (let v = edges.line - 1.2; v < edges.porch.v[0] - 0.5; v += 0.1)
    assert.ok(streetClear(...toWorld(frame, [middle, v]), 0.45), String(v))
  for (const m of [almshouses, davison, corner, yard, house, foundry]) {
    // The street version draws on the slope of the ground.
    assert.equal(m.mass!(new Kit('district'), region.buildings.find((b) => b.id === m.id)!), true)
    const [x, z] = m.view
    const route = walkingRoute(destinations.parade, [x, z])
    assert.ok(route.length && distance(route.at(-1)!, [x, z]) < 1.5, m.name)
  }
})
