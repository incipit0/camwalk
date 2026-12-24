import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import { nearest, roadWidth, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { footWidth, roadSection, streets } from '../../client/src/three/regional/roadSection'
import { streetFrontage } from '../../client/src/three/regional/frontage'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { studies } from '../../client/src/three/regional/streetStudies'
import { gardenEdges, terracePlots } from '../../client/src/three/regional/terracePlan'

const shared = sharedBuildingWalls(region.buildings)
const buildings = new Map(region.buildings.map((b) => [b.id, b]))
const spans = region.roads
  .filter((f) => streets.has(f.tags.highway) || f.tags.highway === 'pedestrian')
  .flatMap((f) => f.points.slice(1).map((_, index) => ({ f, index })))

for (const [roadId, { terraces }] of studies) {
  if (!terraces) continue
  const way = region.roads.find((f) => f.id === roadId)!
  const ids = terraces.rows.flatMap((r) => r.ids)
  const houses = ids.map((id) => buildings.get(id)!)

  test(roadId + ' terraces face their street and share the nominated eaves and ridges', () => {
    if (way.id === 'w1113762764') assert.equal(houses.length, 44)
    assert.ok(houses.every(Boolean), roadId)
    for (const bay of terraces.bays) assert.ok(ids.includes(bay), bay)
    for (const b of houses) {
      const { front, road } = streetFrontage(b, spans, shared, () => false)
      const plot = terracePlots.get(b.id)
      assert.ok(plot, b.id)
      assert.equal(road?.f, way, b.id)
      assert.equal(front, plot.front, b.id)
      const layout = buildingLayout(b, shared, front)
      assert.equal(layout.plan?.plot, plot, b.id)
      assert.equal(layout.plan.count, 1, b.id)
      assert.equal(plot.bay !== undefined, terraces.bays.includes(b.id), b.id)
      const { levels } = plot.row
      if (!levels) continue
      const top = foundationLevel(b) + layout.h
      assert.ok(Math.abs(top - levels[0]) < 1e-6, b.id)
      assert.ok(Math.abs(top + layout.rise - levels[1]) < 1e-6, b.id)
    }
  })

  test(roadId + ' gardens keep the public footways and the paths to each door clear', () => {
    for (const { id, points: p } of houses) {
      const { row, gate, door, bay, walls } = terracePlots.get(id)!
      const i = row.edge
      let a = p[i],
        b = p[(i + 1) % p.length]
      if (p.reduce((s, [x, z], j) => s + x * p[(j + 1) % p.length][1] - z * p[(j + 1) % p.length][0], 0) > 0)
        [a, b] = [b, a]
      const yaw = yawOf(a, b)
      const at = (x: number, z: number): Vec2 => [
        (a[0] + b[0]) / 2 + x * Math.cos(yaw) + z * Math.sin(yaw),
        (a[1] + b[1]) / 2 - x * Math.sin(yaw) + z * Math.cos(yaw),
      ]
      for (let depth = 0.45; depth < gate + 1.3; depth += 0.1)
        for (const offset of [-0.2, 0, 0.2]) assert.ok(streetClear(...at(door + offset, depth), 0.38), id)
      assert.equal(walls.length, 2, id)
      for (const wall of walls) assert.ok(!streetClear(...at(wall.x, wall.z), 0), id)
      if (bay !== undefined) assert.ok(!streetClear(...at(bay, 0.62), 0), id)
    }
    const localFootway = footWidth(way)
    const verge = roadWidth(way) / 2 + localFootway
    for (const edge of gardenEdges.filter((e) => ids.some((id) => e.id.startsWith(id + '-')))) {
      for (const p of edge.points)
        for (let i = 1; i < way.points.length; i++)
          assert.ok(nearest(...p, way.points[i - 1], way.points[i]) > (verge + 0.1) ** 2, edge.id)
    }
    if (roadId !== 'w1113762764') return
    // Follow both flag courses through the dropped crossing at Gwydir Cottages.
    for (let i = 0; i < way.points.length - 1; i++) {
      const { point, half, d } = roadSection(way, i)
      for (let t = 0; t <= d; t += 0.125)
        for (const s of [-1, 1]) {
          const [x, , z] = point(t / d, s * (half + localFootway / 2), 0)
          assert.ok(streetClear(x, z, 0.44), `${i} side ${s} near ${x}, ${z}`)
        }
    }
  })
}
