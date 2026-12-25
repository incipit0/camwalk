import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { planHomes, toWorld } from '../../client/src/three/regional/homePlan'
import type { HomeChange, HomeType } from '../../client/src/three/regional/homeTypes'
import { openings } from '../../client/src/three/regional/suburbanHome'
import { nearest } from '../../client/src/three/streetPlan'

/** Plan one building of the estate with the given changes to its street data. */
function plan(id: string, type: HomeType, change: HomeChange = {}) {
  const way = region.roads.find((f) => f.id === 'w23911352')!
  return planHomes([{ way, row: { type, ...change, homes: [[id, 'L']] } }])
}
const front = (change: HomeChange) => {
  const [home] = plan('w173047012', 'estateRow', { edge: 1, road: 'w458719105', ...change })
  return openings(home, home.main, home.main.edges.find((e) => e.face === 'front')!)
}

test('A window can leave the line of the others', () => {
  const usual = front({
    lower: [
      [0.15, 0.7, 0],
      [0.75, 1.5, 2],
    ],
    upperWindows: [[0.15, 0.6, 1]],
  })
  const named = front({
    lower: [
      [0.15, 0.7, 0, 1.36, 1.2],
      [0.75, 1.5, 2, 2, 1],
    ],
    upperWindows: [[0.15, 0.6, 1, 3.9, 1.1]],
  })
  const sizes = (holes: typeof usual) => holes.map((o) => [o.kind, o.low, o.top].map(String))
  const [entrance, ...rest] = named.map((o) => [o.kind, +o.low.toFixed(3), o.top])
  assert.deepEqual(rest, [
    ['door', 0.16, 1.36],
    ['window', 1, 2],
    ['window', 2.8, 3.9],
  ])
  // The front door and the places along the wall stay as they were.
  assert.deepEqual(sizes(named)[0], sizes(usual)[0])
  assert.equal(entrance[0], 'door')
  assert.deepEqual(
    named.map((o) => [o.x, o.w, o.lights]),
    usual.map((o) => [o.x, o.w, o.lights])
  )
})

test('Paths, drives and garages reach the footway over a verge', () => {
  const garage = (front: number) => ({
    at: [3.5, 6, front, front + 4.6] as [number, number, number, number],
    wing: { eaves: 2.35, garage: true },
  })
  const change: HomeChange = { edge: 0, garden: 'fence', footway: 11.05, add: [garage(-9.1), garage(12)] }
  const [usual] = plan('w173047002', 'estateRow', change)
  const [home] = plan('w173047002', 'estateRow', { ...change, crossing: 4.83 })
  const [path, drive, ...rest] = home.garden!.paving
  assert.deepEqual(rest, [], 'only a garage in front of the house has a drive to the street')
  // The path runs on straight, 6.22 m further, and starts at the door as before.
  assert.deepEqual(path.slice(2), usual.garden!.paving[0].slice(2))
  path.slice(0, 2).forEach(([u, v], i) => {
    const [x, y] = usual.garden!.paving[0][i]
    assert.ok(u === x && Math.abs(y - v - (11.05 - 4.83)) < 1e-9)
  })
  assert.deepEqual(drive.slice(2), [
    [5.85, -9.1],
    [3.65, -9.1],
  ])
  const road = region.roads.find((f) => f.id === 'w23911352')!
  const reach = Math.min(
    ...road.points
      .slice(1)
      .map((b, i) => Math.sqrt(nearest(...toWorld(home.frame, drive[0]), road.points[i], b)))
  )
  // A little under the back edge of the footway.
  assert.ok(reach > 4.3 && reach < 4.83, String(reach))
  // Boundaries and gates stay where they were.
  assert.deepEqual(home.garden!.items, usual.garden!.items)
  assert.deepEqual(home.garden!.gates, usual.garden!.gates)
})
