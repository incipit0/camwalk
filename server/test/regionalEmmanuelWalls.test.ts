import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { regionalTreePoint } from '../../client/src/geo/centreTrees'
import views from '../../client/src/geo/regionalBlockViews.json'
import { gatePosts, leaves, railing } from '../../client/src/three/regional/emmanuelCourt'
import {
  courtLeaves,
  emmanuelWalls,
  gardenCorner,
  gardenDoor,
  northGate,
  northLine,
  queensGate,
  queensLine,
  queensRailing,
} from '../../client/src/three/regional/emmanuelWalls'
import { footWidth, streets } from '../../client/src/three/regional/roadSection'
import { length, nearest, occupies, roadWidth } from '../../client/src/three/streetPlan'

const kerb = (p: Vec2, f: (typeof region.roads)[number]) =>
  Math.sqrt(Math.min(...f.points.slice(1).map((b, i) => nearest(...p, f.points[i], b)))) - roadWidth(f) / 2

test('Emmanuel’s boundary walls stand behind the footways, clear of every mapped path', () => {
  const near = region.roads.filter((f) => f.points.some(([x, z]) => x > 380 && x < 560 && z > -160 && z < 0))
  assert.ok(near.length > 20)
  for (const wall of emmanuelWalls) {
    assert.ok(wall.width > 0.2 && wall.width < 7, wall.id)
    for (const f of near) {
      // The courtyard drive is mapped as a ring through its own gate. The
      // subway steps lie inside the passage range beside it.
      if (wall.side === 'court' && ['w161131113', 'w161131093'].includes(f.id)) continue
      const margin = streets.has(f.tags.highway) ? footWidth(f) + 0.15 : 0.4
      for (const p of [...wall.points, wall.centre])
        assert.ok(kerb(p, f) > margin, [wall.id, wall.kind, f.id, kerb(p, f).toFixed(2)].join(' '))
    }
  }
})

test('Trees, arrivals and open gateways keep a clear space beside the walls', () => {
  const free = (p: Vec2, r: number, what: string) => {
    for (const wall of emmanuelWalls)
      assert.ok(
        !occupies(...p, { ...wall, tags: {} }, r),
        what + ' at ' + p.map((v) => v.toFixed(1)) + ' ' + wall.id
      )
  }
  for (const point of region.trees) free(regionalTreePoint(point), 0.45, 'tree')
  for (const { id, pos } of views) free(pos as Vec2, 0.6, id)
  // Walk straight through each opening, from both sides.
  for (const [line, [from, to], width] of [
    [northLine, northGate, 3.6],
    [queensLine, queensGate, 1.5],
    [gardenDoor.line, [gardenDoor.from, gardenDoor.to], 1.3],
  ] as const) {
    assert.ok(to - from >= width)
    for (let r = -2.4; r <= 2.4; r += 0.2) free(line.at((from + to) / 2, r), 0.42, 'opening')
  }
  const [a, b] = gatePosts
  assert.ok(length(a, b) > 3.5)
  for (let t = 0.2; t < 0.85; t += 0.1)
    free([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], 0.42, 'court gate')
})

test('The walking guard repeats the railings and gate leaves drawn with the court', () => {
  assert.equal(queensRailing.length, railing.length)
  queensRailing.forEach((p, i) => assert.ok(length(p, railing[i]) < 0.02))
  courtLeaves.flat().forEach((p, i) => assert.ok(length(p, leaves.flat()[i]) < 0.02))
  // No gap is left between the railings and the garden wall.
  assert.ok(length(railing.at(-1)!, gardenCorner) < 0.17)
})
