import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import type { Pose } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { destinations, distance, resolveWaypoint, walkingRoute } from '../../client/src/geo/walkingRoute'
import { halfHeight, pedestrian, radius } from '../../client/src/three/motor'
import { safeLanding } from '../../client/src/three/navigation'
import { collegeKerb, kerbPoint } from '../../client/src/three/regional/magdalenePlan'
import { chapelPoint, hallAxis, hallOrigin } from '../../client/src/three/regional/selwynPlan'
import {
  guardRails,
  historyOrigin,
  historyTurn,
  inset,
  libraryLine,
} from '../../client/src/three/regional/sidgwickPlan'
import { frameAt } from '../../client/src/three/regional/solidSpans'
import { crossesWall, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
import { attachWalkSurfaces } from '../../tools/verification/walkSurfaces.mjs'

const legs = (path: Vec2[]) => path.slice(1).map((b, i): [Vec2, Vec2] => [path[i], b])
const metres = (path: Vec2[]) => legs(path).reduce((sum, [a, b]) => sum + distance(a, b), 0)
/** Walk both ways between two open spots, up to the pins themselves. */
function between(a: Vec2, b: Vec2, most: number) {
  for (const [from, to] of [
    [a, b],
    [b, a],
  ]) {
    const label = `${from} to ${to}`,
      path = walkingRoute(from, to)
    assert.ok(path.length > 1, label)
    assert.ok(distance(path[path.length - 1], to) < 1.3, label)
    for (const [p, q] of legs([...path, to])) assert.ok(!crossesWall(p, q), `${label} at ${p}`)
    assert.ok(metres(path) < most, `${label} ${metres(path).toFixed(0)} m`)
  }
}
async function ground() {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  world.timestep = 1 / 60
  attachWalkSurfaces(world)
  const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
  world.step()
  return { world, body, capsule }
}

test('The yards between Mawson Road and Tenison Road keep both of their ways in', () => {
  const [mawson, tenison]: Vec2[] = [
    [1225, 485],
    [1312, 447.5],
  ]
  // The middle of the block, through the garages on Felton Street.
  between(mawson, [1262, 480], 125)
  // The yard behind the hall, through its alley.
  between(tenison, [1290, 429], 40)
  between(mawson, [1285, 425], 245)
  between([1262, 480], [1285, 425], 250)
})

test('A pin on a building lands on the street side of a shut yard', async () => {
  const { world, body } = await ground()
  // On the Museum, the Faculty of English, Newnham, New Court at Emmanuel,
  // Benson Court and the garden court of Magdalene.
  const pins: Vec2[] = [
    [-201.7, -755.5],
    [-618.7, 182.4],
    [-618.2, 409.1],
    [411, -19.2],
    [-119.5, -717.2],
    [-15.5, -751],
  ]
  for (const pin of pins) {
    assert.ok(!streetClear(...pin), String(pin))
    const landing = safeLanding(world, R, body, pin)
    assert.ok(landing, String(pin))
    const at: Vec2 = [landing.x, landing.z]
    assert.ok(distance(at, pin) < 16, `${pin} ${at}`)
    assert.ok(walkingRoute(at, destinations.parade).length, `out of ${pin}`)
    const path = walkingRoute(destinations.parade, pin)
    assert.ok(path.length, `into ${pin}`)
    // The route and the landing agree on the side to arrive at.
    assert.ok(walkingRoute(path[path.length - 1], at).length, `${pin} ${at}`)
  }
  // Open ground inside a yard is still a choice of its own, and a friend who
  // stands there is joined there.
  const yard: Vec2 = [-614.4, 422.2]
  const chosen = safeLanding(world, R, body, yard)!
  assert.deepEqual([chosen.x, chosen.z], yard)
  assert.equal(walkingRoute(yard, destinations.parade).length, 0)
  const wall: Vec2 = [-618.2, 409.1]
  const friend = safeLanding(world, R, body, wall, walkHeight(...yard))!
  assert.ok(distance([friend.x, friend.z], wall) < 3, `${friend.x},${friend.z}`)
})

test('Walkers go round the guard rails of the Seeley Library and behind them', () => {
  const at = frameAt(historyOrigin, historyTurn)
  for (const line of guardRails)
    for (const [a, b] of legs(line)) {
      const middle: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      assert.ok(!streetClear(...at(...middle), 0), String(middle))
    }
  const garrod = resolveWaypoint('Dorothy Garrod Building')!
  for (const from of [
    [-160, -735],
    [-20, -790],
    [-120, -830],
  ] as Vec2[]) {
    const path = walkingRoute(from, garrod.pos)
    assert.ok(path.length > 1, String(from))
    for (const [p, q] of legs(path)) assert.ok(!crossesWall(p, q), `${from} at ${p}`)
  }
  // The strip in front of the reading room is open at its western end, and
  // the passage behind the tiled bank at its northern end.
  const strip = inset(libraryLine, -1.6)
  for (const [a, b] of legs(strip.slice(0, 4)))
    between([-600, 205], at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), 190)
  between([-600, 205], [-593.6, 226.6], 40)
})

test('A walker can use the college pavement of Magdalene Street from end to end', async () => {
  const { world, body, capsule } = await ground()
  const actor = pedestrian(world)
  // Behind the first six bollards, then between the cabinet and the kerb.
  const row = [4.5, 7, 9.5, 12, 14.5, 16.5].map((s) => kerbPoint(s, collegeKerb + 0.33))
  for (const line of [row, [...row].reverse()]) {
    const p: Pose = { x: line[0][0], y: walkHeight(...line[0]) + 0.02, z: line[0][1], yaw: 0, pitch: 0 }
    actor.place(body, p)
    world.step()
    for (const to of line.slice(1)) {
      for (let i = 0; i < 240 && distance([p.x, p.z], to) > 0.12; i++) {
        const [dx, dz] = [to[0] - p.x, to[1] - p.z],
          speed = 3 / Math.max(0.05, Math.hypot(dx, dz))
        actor.move(body, capsule, p, dx * speed, dz * speed, false)
        world.step()
      }
      assert.ok(distance([p.x, p.z], to) < 0.13, `${p.x.toFixed(2)},${p.z.toFixed(2)} short of ${to}`)
    }
  }
})

test('Masonry that stands out from a wall stops a walker', () => {
  const hall = frameAt(hallOrigin, hallAxis)
  const solid: [what: string, at: Vec2][] = [
    ['south-east corner of Selwyn Chapel', chapelPoint(30.45, 5.8)],
    ['east end of Selwyn Chapel, north', chapelPoint(31.6, -4.55)],
    ['east end of Selwyn Chapel, south', chapelPoint(31.6, 4.55)],
    ['vestry turret', chapelPoint(31.2, -9.6)],
    ...[1, 2, 3].map((i): [string, Vec2] => ['buttress of Selwyn Hall', hall(i * 4.262, 0.6)]),
    ['river wall of the garden court', [-7.75, -750.75]],
  ]
  for (const [what, at] of solid) assert.ok(!streetClear(...at, 0), `${what} ${at}`)
  // The river wall runs without a gap from corner to corner.
  assert.ok(crossesWall([-10.1, -751.9], [-4.5, -749.4]))
})
