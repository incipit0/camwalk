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
import { homePlans, toWorld } from '../../client/src/three/regional/homePlan'
import {
  almshouses as edges,
  frameOf,
  millVineryEdges,
  roadside,
  terracePiers,
  vineryRoad,
} from '../../client/src/three/regional/millVineryEdges'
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

test('The corner gardens of 318 and 334 Mill Road leave the side pavements open', () => {
  for (const [a, b] of [
    [
      [2348.1, 805.5],
      [2347.3, 807.9],
    ],
    [
      [2301.5, 791.7],
      [2301, 793.3],
    ],
  ])
    for (let t = 0; t <= 1; t += 0.1) {
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      assert.ok(streetClear(x, z, 0.33), `${x} ${z}`)
    }
})

test('The front walls at the corner of Hobart Road turn in at the gables', () => {
  for (const [id, out] of [
    ['w132820882', 1],
    ['w132815660', -1],
  ] as const) {
    const [plan] = homePlans.get(id)!
    const { frame, wide, depth, garden } = plan
    const end = out > 0 ? wide : 0
    // The front wall and one low return in line with the gable, clear of the gate.
    const returns = garden!.items.filter(({ a, b }) => a[0] === b[0] && Math.abs(a[0] - end) < 0.2)
    assert.equal(returns.length, 1, id)
    assert.ok(returns[0].kind === 'wall' && Math.abs(returns[0].b[1]) < 0.1, id)
    // The footway of the side street is as wide beside the garden as beside the house.
    for (const u of [0.4, 0.9])
      for (let v = -3; v < depth; v += 0.25)
        assert.ok(streetClear(...toWorld(frame, [end + out * u, v]), 0.33), [id, u, v].join())
  }
})

test('The wall, the trees and the posts of Vinery Road stand behind or beside an open pavement', () => {
  const frame = frameOf(vineryRoad, roadside.front)
  // A person fits on both pavements and down the middle, also at the build-out.
  for (let u = -12; u < 75; u += 0.2)
    for (const v of [-3.69, 0, 3.69]) {
      const [x, z] = toWorld(frame, [u, v])
      if (streetClear(x, z, 0.33, true)) assert.ok(streetClear(x, z, 0.33), `${u} ${v}`)
    }
  // The wall and the fence close the front between 62 and 34.
  for (let u = roadside.wall.u[0]; u < roadside.boards[0].u[1]; u += 0.1)
    assert.ok(!streetClear(...toWorld(frame, [u, 4.97]), 0.05), String(u))
  assert.equal(terracePiers.length, 13)
  for (const { plan, at } of terracePiers) {
    assert.ok(!streetClear(...toWorld(plan.frame, at), 0.05))
    for (const [g0, g1] of plan.garden!.gates) assert.ok(at[0] < g0 || at[0] > g1, plan.id)
  }
})
