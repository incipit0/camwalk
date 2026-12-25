import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { regionalTreePoint } from '../../client/src/geo/centreTrees'
import { region } from '../../client/src/geo/region'
import views from '../../client/src/geo/regionalBlockViews.json'
import church, { boundary } from '../../client/src/three/blocks/w93900071'
import westcott, { gateway } from '../../client/src/three/blocks/w100328256'
import { Kit } from '../../client/src/three/kit'
import { signals } from '../../client/src/three/regional/jesusLanePlan'
import {
  axis,
  churchPoint,
  churchReturn,
  collegeLine,
  gateCentre,
  gateLine,
  gateOpening,
  jesusLaneWalls,
  passage,
  pillarBox,
  store,
  westcottLine,
} from '../../client/src/three/regional/jesusLaneWalls'
import { collegeWalls, malcolmGarden, westcottGround } from '../../client/src/three/regional/jesusLaneWork'
import { footWidth, streets } from '../../client/src/three/regional/roadSection'
import { length, nearest, occupies, roadWidth } from '../../client/src/three/streetPlan'

const roads = region.roads.filter((f) => f.points.some(([x, z]) => x > 270 && x < 480 && z > -580 && z < -400))
const kerb = (p: Vec2, f: (typeof roads)[number]) =>
  Math.sqrt(Math.min(...f.points.slice(1).map((b, i) => nearest(...p, f.points[i], b)))) - roadWidth(f) / 2
const free = (p: Vec2, r: number, what: string) => {
  for (const wall of jesusLaneWalls)
    assert.ok(
      !occupies(...p, { ...wall, tags: {} }, r),
      what + ' at ' + p.map((v) => v.toFixed(1)) + ' ' + wall.id + ' ' + wall.kind
    )
}

test('The walls of Jesus Lane stand behind the footways and clear of every mapped path', () => {
  assert.ok(roads.length > 25)
  for (const wall of jesusLaneWalls) {
    assert.ok(wall.width > 0.2 && wall.width < 21.8, wall.id)
    // The mapped paths of Westcott House run through its shut gate, and up to
    // the terrace. Both are checked with that building.
    for (const f of roads) {
      if (wall.host === 'other' && ['w100328266', 'w335342944'].includes(f.id)) continue
      const margin = streets.has(f.tags.highway) ? footWidth(f) + 0.05 : wall.kind === 'grille' ? -0.01 : 0.2
      // Leave more than a metre of pavement in front of the pillar box.
      const least = wall === pillarBox ? Math.min(1.05, margin) : margin
      for (const p of [...wall.points, wall.centre])
        assert.ok(kerb(p, f) > least, [wall.id, wall.kind, f.id, kerb(p, f).toFixed(2)].join(' '))
    }
  }
})

test('Trees, arrivals and the open gates keep a clear space beside the walls', () => {
  for (const point of region.trees) free(regionalTreePoint(point), 0.45, 'tree')
  for (const { id, pos } of views) free(pos as Vec2, 0.6, id)
  // Walk the Chimney from the street to the college, then the service lane.
  assert.ok(gateOpening > 1.6)
  const chimney = axis(gateCentre, [404, -561])
  for (let r = -3; r < 3; r += 0.2) free(gateLine.at(0, r), 0.6, 'gate')
  for (let t = 0; t <= chimney.length; t += 0.25) free(chimney.at(t), t < 2.8 ? 0.6 : 1.9, 'path')
  const lane = region.roads.find((f) => f.id === 'w161063833')!
  const drive = axis(lane.points[0], lane.points[1])
  for (let t = 0; t <= drive.length; t += 0.25) free(drive.at(t), 1.9, 'service lane')
  // Both walls stop short of the lane and steps by the Master’s Lodge.
  for (const wall of [passage.west, passage.east]) assert.ok(wall.at(wall.length)[1] > -553)
})

test('The boundary meets No. 32, the store and the church without a gap', () => {
  const spans = jesusLaneWalls.filter((w) => w.host === 'college')
  const ends = spans.flatMap((w) => {
    const c = (Math.cos(w.yaw) * w.width) / 2,
      s = (Math.sin(w.yaw) * w.width) / 2
    return [
      [w.centre[0] - c, w.centre[1] + s],
      [w.centre[0] + c, w.centre[1] - s],
    ] as Vec2[]
  })
  const house = region.buildings.find((f) => f.id === 'w100414433')!
  assert.ok(ends.some((p) => length(p, house.points[0]) < 0.12))
  for (const p of collegeLine.filter((_, i) => i !== 5))
    assert.ok(
      ends.some((q) => length(p, q) < 0.25),
      p.join()
    )
  // The church return ends against the side of the store.
  const [x, z] = churchPoint(churchReturn.at(-1)!)
  assert.ok(Math.abs(length([x, z], westcottLine.at(-store.width, store.front))) < 1.2)
  assert.deepEqual([boundary.lane[0], boundary.curve.at(-1)], [boundary.lane[0], boundary.lane[0]])
  // The kerb walls in the guard list stand at the arch in the model.
  const gate = westcottLine.at(gateway)
  assert.equal(
    jesusLaneWalls.filter((w) => w.kind === 'drawn' && Math.abs(length(w.centre, gate) - 2.05) < 0.15).length,
    2
  )
  assert.ok(church.name && westcott.name)
})

test('Walls, gates, paving and signals stay within a modest budget and face up', () => {
  let triangles = 0
  let paving = 0
  const k = new Kit('district')
  const count = (n: number) => () => void (triangles += n)
  k.box = count(12)
  k.ball = count(80)
  k.cyl = (_x, _y, _z, _a, _b, _h, _c, sides = 12) => void (triangles += sides * 4)
  k.rod = (_x, _y, _z, _a, _b, _c, _r, _t, sides = 8) => void (triangles += sides * 4)
  k.tri = (a, b, c, tint) => {
    triangles++
    for (const v of [a, b, c].flat()) assert.ok(Number.isFinite(v))
    if (!tint.startsWith('pavement:')) return
    paving++
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(up > 0)
    // Kerb height at the front, down to the foot of the wall.
    for (const [, y] of [a, b, c]) assert.ok(y > -0.05 && y < 0.07)
  }
  collegeWalls(k)
  malcolmGarden(k)
  westcottGround(k)
  assert.ok(paving > 150 && paving < 900, String(paving))
  assert.ok(triangles > 10000 && triangles < 60000, String(triangles))
  // Four posts, two on either kerb, with a head towards each approach.
  assert.equal(signals.length, 4)
  for (const f of [-1, 1]) assert.ok(signals.filter(([, , faces]) => faces.includes(f)).length > 1)
  const empty = new Kit('building')
  empty.box = empty.tri = () => assert.fail('Street surfaces belong to the district')
  collegeWalls(empty)
  malcolmGarden(empty)
  westcottGround(empty)
})
