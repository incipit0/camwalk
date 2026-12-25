import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import views from '../../client/src/geo/regionalBlockViews.json'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { gilesPiers, villageGate } from '../../client/src/three/regional/castleEndPlan'
import { gardenGate, gatePosts, northGate, northLine } from '../../client/src/three/regional/emmanuelWalls'
import { chimneyGate, churchGate, jesusLaneWalls } from '../../client/src/three/regional/jesusLaneWalls'
import { gateLine, riverDoor } from '../../client/src/three/regional/magdalenePlan'
import { bolton, boltonLine } from '../../client/src/three/regional/mawsonPlan'
import { courtLeaves } from '../../client/src/three/regional/newnhamPlan'
import { parkedCars } from '../../client/src/three/regional/parkingPlan'
import { districtWalls, regionalWalls } from '../../client/src/three/regional/regionalWalls'
import { driveLeaves, screenGate } from '../../client/src/three/regional/selwynPlan'
import { gardenWall, gateSpan } from '../../client/src/three/regional/sidgwickPlan'
import { frameOf, type Solid } from '../../client/src/three/regional/solidSpans'
import { crossesWall, regionalFurniture, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const name = (p: Vec2) => p.map((v) => v.toFixed(1)).join()
const steps = (a: Vec2, b: Vec2, step = 0.1) => {
  const n = Math.ceil(distance(a, b) / step)
  return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n))
}
/** Every leg of a walk, from the start to the last turn. */
const legs = (path: Vec2[]) => path.slice(1).map((b, i): [Vec2, Vec2] => [path[i], b])
/** A point beside the longer face of a span, d metres out. */
function beside(wall: Solid, d: number): [Vec2, Vec2] {
  const [p, q, r, s] = wall.points
  const [a, b, c] = distance(p, q) >= distance(q, r) ? [p, q, r] : [q, r, s]
  const at = frameOf(a, b),
    half = distance(b, c) / 2
  // The far face lies on one side of ab or the other.
  const side = distance(at(0, half), wall.centre) < 0.01 ? 1 : -1
  return [at(0, -side * d), at(0, side * (2 * half + d))]
}
const long = (wall: Solid) => Math.max(...wall.points.map((p, i) => distance(p, wall.points[(i + 1) % 4])))

// Openings that stand open in the models, from jamb to jamb or pier to pier.
type Gate = [Vec2, Vec2]
const boltons = region.buildings.find((f) => f.id === 'w134708386')!
const shopFront = frameOf(boltons.points[2], boltons.points[3])
const gates: Record<string, Record<string, Gate>> = {
  castleEnd: {
    'St Giles’ churchyard': [gilesPiers[1].at, gilesPiers[2].at],
    'Magdalene village': villageGate,
  },
  emmanuel: {
    'North Court': northGate.map((t) => northLine.at(t, -0.22)) as Gate,
    'New Court': [gatePosts[0], gatePosts[1]],
    'the way to the Queen’s Building': gardenGate,
  },
  jesusLane: {
    'the Chimney': chimneyGate,
    'All Saints’ churchyard': churchGate,
    'the service entrance': jesusLaneWalls.filter((w) => w.kind === 'drivePier').map((w) => w.centre) as Gate,
  },
  magdalene: { 'the river path': riverDoor, 'River Court': gateLine },
  mawson: {
    // Between the tips of the open wicket and the one boarded leaf.
    'the yard of Bolton’s Warehouse': [
      bolton.from + bolton.wicket.u + bolton.wicket.w * Math.cos(bolton.wicket.turn),
      bolton.to - bolton.leaf.w,
    ].map((u) => shopFront(u, boltonLine(boltons))) as Gate,
  },
  newnham: { 'the garden court': [courtLeaves[0][0], courtLeaves[1][0]] },
  selwyn: {
    'the garden screen': screenGate,
    'the drive': driveLeaves.at.map((x) => [x, driveLeaves.z]) as Gate,
  },
  sidgwick: {
    'the Divinity garden': gateSpan.map((t) => mix(...gardenWall, t / distance(...gardenWall))) as Gate,
  },
}
// Real gates that are shut, by the start of their name.
const shut = [
  'castle-end-museum-gate',
  'jesus-lane-passage-gate',
  'magdalene-forecourt',
  'mawson-cottage-gate',
  'newnham-yard-gate',
  'newnham-walk-gate',
  'selwyn-avenue-gate',
  'selwyn-west-link',
  'sidgwick-court-screen',
]
// A pin in these places has no route of its own. The first are shut off in
// reality too: a yard, a planted strip, a railed garden, a forecourt or a bed.
const closed: [what: string, x: number, z: number, r: number][] = [
  ['yard of the Museum of Cambridge', -192, -747, 10],
  ['railed garden in front of New Court', 418, -30, 18],
  ['forecourt of Benson Court', -121, -714, 14],
  ['service yard at Newnham', -618, 417, 14],
  ['strip behind the wall of Newnham library', -650, 407, 18],
  ['court garden of the Faculty of English', -619, 170, 16],
  ['bed inside the long seat at Sidgwick', -556, 195, 12],
  ['garden court on the river at Magdalene', -10, -752, 8],
  ['planted moat north of the Seeley Library', -612, 210, 10],
  // A walker still fits into these strips, but the planner’s grid does not.
  ['shrubs in front of All Saints’ Church', 398, -480, 14],
  ['gap between that church and the store', 374.5, -482.5, 2],
  ['shrubs between the hedge and the Faculty of English', -616, 147, 14],
  ['terrace of the garden court at Magdalene', -72, -777, 2],
  ['front gardens on Tenison Road', 1306, 451, 3],
  ['end of a garden plot at Newnham', -544, 481, 3],
  ['back gardens between Mawson Road and Covent Garden', 1243, 531, 17],
]

test('Every district lists its walls, for the planner and the ground mesh alike', () => {
  assert.equal(new Set(regionalWalls.map((w) => w.id)).size, regionalWalls.length)
  assert.deepEqual(Object.keys(districtWalls).sort(), Object.keys(gates).sort())
  const listed = new Set<unknown>(regionalFurniture)
  for (const [district, walls] of Object.entries(districtWalls)) {
    assert.ok(walls.length > 60, `${district} ${walls.length}`)
    assert.ok(walls.filter((w) => long(w) > 1.5 && w.height > 0.6).length > 15, district)
    for (const w of walls) {
      assert.ok(listed.has(w), w.id)
      assert.ok(w.points.flat().every(Number.isFinite), w.id)
      // Walkers step over anything lower than 0.29 m. The top of a span is
      // level, so the ground may not fall far along it.
      assert.ok(w.height > 0.29 && w.height < 16, `${w.id} ${w.height}`)
      const y = walkHeight(...w.centre)
      for (const p of w.points) assert.ok(Math.abs(walkHeight(...p) - y) < 0.15 + w.height / 5, w.id)
    }
  }
})

test('A walker is stopped at both faces of every wall and stands free beside most', () => {
  for (const [district, walls] of Object.entries(districtWalls)) {
    let free = 0
    for (const w of walls) {
      assert.ok(!streetClear(...w.centre, 0), w.id)
      const near = beside(w, 0.25)
      assert.ok(
        near.every((p) => !streetClear(...p)),
        w.id
      )
      if (beside(w, 0.4).some((p) => streetClear(...p))) free++
    }
    assert.ok(free > walls.length * 0.75, `${district} ${free} of ${walls.length}`)
  }
  for (const id of shut) {
    const leaves = regionalWalls.filter((w) => w.id.startsWith(id))
    assert.ok(leaves.length > 0, id)
    for (const w of leaves) assert.ok(crossesWall(...beside(w, 0.5)), id)
  }
})

test('Open gates let a walker through, and routes use them', () => {
  for (const [district, list] of Object.entries(gates))
    for (const [what, [a, b]] of Object.entries(list)) {
      const at = frameOf(a, b),
        [from, to] = [at(0, -2.4), at(0, 2.4)],
        label = `${district}: ${what}`
      for (const p of steps(from, to)) assert.ok(streetClear(...p, 0.4), `${label} ${name(p)}`)
      const path = walkingRoute(from, to)
      assert.ok(path.length > 1, label)
      const walk = legs(path).reduce((sum, [p, q]) => sum + distance(p, q), 0)
      assert.ok(walk < 13, `${label} ${walk.toFixed(1)}`)
      for (const [p, q] of legs(path)) assert.ok(!crossesWall(p, q), label)
    }
})

test('A route from one side of a wall to the other goes round it', () => {
  for (const [district, walls] of Object.entries(districtWalls)) {
    let round = 0
    for (const w of walls) {
      if (long(w) < 1.2) continue
      const [from, to] = beside(w, 0.8)
      if (!streetClear(...from, 0.75) || !streetClear(...to, 0.75)) continue
      const label = `${w.id} from ${name(from)} to ${name(to)}`
      const path = walkingRoute(from, to)
      const inside = closed.some(([, x, z, r]) => [from, to].some((p) => distance(p, [x, z]) < r))
      assert.ok(path.length || inside, label)
      // Only a pin in a closed place may end on the other side of its wall.
      const walked = inside ? legs(path).slice(1) : legs([...path, to])
      for (const [p, q] of walked) assert.ok(!crossesWall(p, q), `${label} at ${name(p)}`)
      const walk = legs(path).reduce((sum, [p, q]) => sum + distance(p, q), 0)
      if (walk > distance(from, to) + 3) round++
    }
    assert.ok(round > 6, `${district} ${round}`)
  }
})

test('Cameras and parked cars keep clear of the walls', () => {
  for (const { id, pos } of views) assert.ok(streetClear(...(pos as Vec2), 0.45), id)
  for (const { centre, yaw, scale, way } of parkedCars) {
    const at = (u: number, v: number): Vec2 => [
      centre[0] + u * Math.cos(yaw) + v * Math.sin(yaw),
      centre[1] - u * Math.sin(yaw) + v * Math.cos(yaw),
    ]
    const [l, w] = [2.2 * scale, 0.9 * scale]
    for (const [a, b] of [
      [at(-l, -w), at(l, -w)],
      [at(-l, w), at(l, w)],
      [at(-l, -w), at(-l, w)],
      [at(l, -w), at(l, w)],
    ])
      assert.ok(!crossesWall(a, b), `${way} ${name(centre)}`)
  }
})
