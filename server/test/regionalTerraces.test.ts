import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import { nearest, roadWidth, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { localFootway, roadSection, streets } from '../../client/src/three/regional/footways'
import { streetFrontage } from '../../client/src/three/regional/frontage'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { gwydir } from '../../client/src/three/regional/gwydir'
import { gardenEdges, terracePlots } from '../../client/src/three/regional/terracePlan'

const way = region.roads.find((f) => f.id === gwydir.way)!
const ids = gwydir.rows.flatMap((r) => r.ids)
const houses = region.buildings.filter((f) => ids.includes(f.id))

test('Both rows on south Gwydir Street face the way and share the nominated eaves and ridges', () => {
  const shared = sharedBuildingWalls(region.buildings)
  const spans = region.roads
    .filter((f) => streets.has(f.tags.highway) || f.tags.highway === 'pedestrian')
    .flatMap((f) => f.points.slice(1).map((_, index) => ({ f, index })))
  assert.equal(houses.length, 44)
  assert.equal(houses.length, ids.length)
  for (const b of houses) {
    const { front, road } = streetFrontage(b, spans, shared, () => false)
    const plot = terracePlots.get(b.id)
    assert.ok(plot, b.id)
    assert.equal(road?.f, way, b.id)
    assert.equal(front, plot.front, b.id)
    const layout = buildingLayout(b, shared, front)
    assert.equal(layout.plan?.plot, plot, b.id)
    assert.equal(layout.plan.count, 1, b.id)
    assert.equal(plot.bay !== undefined, gwydir.bays.includes(b.id), b.id)
    const { levels } = plot.row
    if (!levels) continue
    const top = foundationLevel(b) + layout.h
    assert.ok(Math.abs(top - levels[0]) < 1e-6, b.id)
    assert.ok(Math.abs(top + layout.rise - levels[1]) < 1e-6, b.id)
  }
})

test('Gwydir gardens keep the public footways and the paths to each door clear', () => {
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
  const verge = roadWidth(way) / 2 + localFootway
  for (const edge of gardenEdges.filter((e) => ids.some((id) => e.id.startsWith(id + '-')))) {
    for (const p of edge.points)
      for (let i = 1; i < way.points.length; i++)
        assert.ok(nearest(...p, way.points[i - 1], way.points[i]) > (verge + 0.1) ** 2, edge.id)
  }
  // Follow the painted footway on both sides of the bends. At the
  // northern junction w860363268 projects into the last metre of the
  // flush crossing. Bend gently towards the kerb there.
  for (let i = 0; i < way.points.length - 1; i++) {
    const { point, half, d } = roadSection(way, i)
    const end = i === way.points.length - 2
    for (let t = 0; t <= d; t += 0.125)
      for (const s of [-1, 1]) {
        const width = end && s < 0 ? Math.min(localFootway / 2, 0.4 + 0.068 * (d - t)) : localFootway / 2
        const [x, , z] = point(t / d, s * (half + width), 0)
        assert.ok(streetClear(x, z, 0.38), `${i} side ${s} near ${x}, ${z}`)
      }
  }
})
