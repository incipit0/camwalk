import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { planHomes } from '../../client/src/three/regional/homePlan'
import type { HomeChange, HomeType } from '../../client/src/three/regional/homeTypes'
import { openings } from '../../client/src/three/regional/suburbanHome'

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
