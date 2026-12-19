import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DistrictPlan } from '../../client/src/three/districtPlan'
import { detailCatalogue } from '../../client/src/three/blocks/detailPacks'

function cell(x: number, z = 0) {
  return {
    x,
    z,
    distance: (a: number, b: number) => Math.hypot(x - a, z - b),
    paint() {},
  }
}

test('A crossing anticipates one interval and keeps the current street intact through a turn', () => {
  const front = cell(322)
  const back = cell(-270)
  const far = cell(370)
  const corner = cell(30, 312)
  const plan = new DistrictPlan([front, back, far, corner], [], cell(0))
  const start = plan.current
  assert.deepEqual([...start.wanted], [back])
  assert.equal(plan.update(11, 0), undefined)
  const walking = plan.update(24, 0)!
  assert.equal(walking.centre, start.centre)
  assert.deepEqual([...walking.ahead], [front])
  assert.deepEqual(walking.wanted, start.wanted)
  const turned = plan.update(25, 20, { waypoints: () => [[27, 48]] })!
  assert.deepEqual([...turned.ahead], [corner])
  assert.deepEqual(turned.wanted, start.wanted)
  const stop = plan.update(25, 34, { waypoints: () => [[25, 35]] })!
  assert.equal(stop.ahead.size, 0, 'Do not project past the destination')
  const through = plan.update(46, 0)!
  assert.deepEqual([...through.wanted], [front])
  assert.deepEqual([...through.retained], [back])
  const next = plan.update(92, 0)!
  assert.deepEqual([...next.wanted], [front, far])
  assert.equal(next.retained.size, 0)
  assert.equal(plan.update(135, 0, undefined, false), undefined)
  assert.equal(plan.update(0, 0)!.retained.size, 1)
})

test('Regional pack lead follows the route, coalesces tiles and drops old subscriptions on a jump', () => {
  const catalogue = detailCatalogue(new Set(['a']), {}, [{ ids: ['a'], load: async () => [] }])
  const detail = catalogue.tile([{ id: 'a' }])!
  const tile = (x: number) => ({
    ...cell(x),
    near: (a: number, b: number, r: number) => Math.hypot(x - a, b) < r,
    detail,
  })
  const near = tile(380)
  const far = tile(430)
  const plan = new DistrictPlan([], [near, far], cell(0))
  assert.equal(plan.current.packs.length, 0)
  const approach = plan.update(24, 0)!
  assert.deepEqual([...approach.ahead], [near])
  assert.deepEqual(approach.packs, detail.packs)
  assert.equal(plan.update(0, 0)!.packs, approach.packs)
  const next = plan.update(46, 0)!
  assert.deepEqual([...next.wanted], [near])
  assert.equal(next.packs, approach.packs)
  const leave = plan.update(0, 0)!
  assert.deepEqual([...leave.retained], [near])
  const arrival = plan.update(-850, -500)!
  assert.equal(arrival.packs.length, 0)
  assert.equal(arrival.retained.size, 0)
  assert.equal(arrival.ahead.size, 0)
  assert.deepEqual([...plan.update(410, 0)!.wanted], [near, far])
})

test('The next street follows the first crossing even if the route immediately turns back', () => {
  const pastCorner = cell(329, -10)
  const plan = new DistrictPlan([pastCorner], [], cell(0))
  assert.equal(plan.update(12, 0), undefined)
  const route = {
    waypoints: () =>
      [
        [46, 0],
        [42, 15],
      ] as const,
  }
  assert.deepEqual([...plan.update(36, 0, route)!.ahead], [pastCorner])
})

test('Cancelling a return does not evict a recently visited street within its exit margin', () => {
  const old = cell(-270)
  const plan = new DistrictPlan([old], [], cell(0))
  assert(plan.update(46, 0)!.retained.has(old))
  assert(plan.update(22, 0)!.ahead.has(old))
  assert(plan.update(46, 0)!.retained.has(old))
})

test('A bend does not request a second pack beyond the predicted tiles', () => {
  const far = cell(430)
  const catalogue = detailCatalogue(new Set(['b']), {}, [{ ids: ['b'], load: async () => [] }])
  const tile = {
    ...far,
    near: (x: number, z: number, radius: number) => far.distance(x, z) < radius,
    detail: catalogue.tile([{ id: 'b' }]),
  }
  const plan = new DistrictPlan([cell(310)], [tile], cell(0))
  const route = { waypoints: () => [[55, 0]] as const }
  const next = plan.update(24, 0, route)!
  assert.equal(next.ahead.size, 1)
  assert.equal(next.packs.length, 0)
  assert.equal(plan.update(24, 0)!.ahead.size, 0, 'Stopping the planned walk cancels the forecast')
})
