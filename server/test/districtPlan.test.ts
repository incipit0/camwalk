import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera } from 'three'
import {
  DistrictPlan,
  holdingArrival,
  onArrivalFrame,
  presentArrival,
  showPhoto,
  stagePhoto,
  sidneyDisplayDelay,
} from '../../client/src/three/districtPlan'
import { detailCatalogue } from '../../client/src/three/blocks/detailPacks'

test('Distant Sidney displays yield to the arriving street until close or zoomed', () => {
  const delay = (metres: number, dt = 1 / 60) => sidneyDisplayDelay(metres, dt, 1, false)
  assert.equal(delay(210), 2)
  assert.equal(delay(210, 0.1), 2)
  assert.equal(delay(185), 0)
  assert.equal(delay(125, 0.1), 0.25)
  assert.equal(delay(60, 0.1), 0)
  assert.equal(sidneyDisplayDelay(210, 0.1, 1.01, false), 0)
  assert.equal(sidneyDisplayDelay(210, 0.1, 1, true), 0)
})

function cell(x: number, z = 0) {
  return {
    x,
    z,
    distance: (a: number, b: number) => Math.hypot(x - a, z - b),
    paint() {},
  }
}

test('A lift starts the nearest missing photo layers at intervals without revealing them', () => {
  const origin = { x: -108, z: 269 }
  const target = { x: 210, z: -239 }
  const { current } = new DistrictPlan([], [], origin)
  const first = stagePhoto(current, target, 10)!
  assert.deepEqual(first.names, ['southernSidney'])
  assert.equal(showPhoto(current, 'southernSidney'), false)
  assert.equal(stagePhoto(current, target, 119, first), first)
  const second = stagePhoto(current, target, 120, first)!
  assert.deepEqual(second.names, ['southernSidney', 'northSidney'])
  const last = stagePhoto(current, target, 231, second)!
  assert.deepEqual(last.names, ['southernSidney', 'northSidney', 'sidneyCollege'])
  assert.equal(stagePhoto(current, target, 840, last), last)
  assert.equal(stagePhoto(current, undefined, 98, first), undefined)
  const here = stagePhoto(current, origin, 130, second)!
  assert.deepEqual(here.names, [])
  assert.equal(here.next, Infinity)
  const another = stagePhoto(current, { ...target }, 132, second)!
  assert.deepEqual(another.names, first.names)
  // There are four eligible elevations within 160 metres of this point.
  const corner = { x: 165, z: -266 }
  let capped: ReturnType<typeof stagePhoto>
  for (let now = 0; now < 500; now += 112) capped = stagePhoto(current, corner, now, capped)
  assert.deepEqual(capped?.names, ['northSidney', 'sidneyCollege', 'southernSidney'])
  const outside = stagePhoto(current, { x: 233, z: -45 }, 16)!
  assert.deepEqual(outside.names, [])
})

test('A small garden streams at its old boundary and stays out of the opening view', () => {
  const garden = { ...cell(-252.74, 35.77), radius: 208 }
  const college = cell(garden.x, garden.z)
  const plan = new DistrictPlan([garden, college], [])
  assert.ok(!plan.current.wanted.has(garden))
  assert.ok(plan.current.wanted.has(college))
  plan.update(-128.95, 219.7)
  assert.ok(!plan.current.wanted.has(garden))
  plan.update(-174.1, 206.2)
  assert.ok(plan.current.wanted.has(garden))
  plan.update(-128.95, 219.7)
  assert.ok(plan.current.retained.has(garden))
  plan.update(18, -13)
  assert.ok(!plan.current.retained.has(garden))
})

test('A teleport waits for the selected neighbourhood and a main-camera draw, not later upgrades', () => {
  const camera = new PerspectiveCamera()
  const plan = new DistrictPlan([], [], cell(0))
  const before = plan.current.centre
  let shown = 0
  onArrivalFrame(camera, () => shown++)
  const dock = plan.update(-108, 268.8)!
  plan.checkArrival(camera, before)
  assert.ok(holdingArrival(camera))
  presentArrival(camera)
  assert.equal(shown, 0, 'The old view is still mounted')
  plan.checkArrival(camera, dock.centre, { hasArrivalCoverage: () => false })
  assert.ok(holdingArrival(camera), 'The first facing street is still missing')
  plan.checkArrival(camera, dock.centre)
  assert.ok(!holdingArrival(camera))
  presentArrival(new PerspectiveCamera())
  assert.equal(shown, 0)
  presentArrival(camera)
  presentArrival(camera)
  assert.equal(shown, 1)

  // A short hop can advance the forecast without moving the selection.
  onArrivalFrame(camera, () => shown++)
  plan.update(-87, 268.8)
  plan.checkArrival(camera, dock.centre)
  presentArrival(camera)
  assert.equal(shown, 2, 'A local hop can finish on the very first draw')
})

test('A delayed view cannot hold the same camera indefinitely', (t) => {
  const camera = new PerspectiveCamera()
  const plan = new DistrictPlan([], [], cell(0))
  let clock = 1000
  t.mock.method(performance, 'now', () => clock)
  let draws = 0
  onArrivalFrame(camera, () => draws++)
  plan.checkArrival(camera, cell(99))
  assert.ok(holdingArrival(camera))
  clock += 160
  plan.checkArrival(camera, cell(99))
  assert.ok(!holdingArrival(camera))
  presentArrival(camera)
  assert.equal(draws, 1)
})

test('Only the latest consecutive hop is presented and an unmounted pilot cannot finish a hop', () => {
  const camera = new PerspectiveCamera()
  const plan = new DistrictPlan([], [], cell(0))
  const start = plan.current.centre
  const visible: string[] = []
  onArrivalFrame(camera, () => visible.push('dock'))
  const dock = plan.update(-108, 268.8)!
  plan.checkArrival(camera, start)
  onArrivalFrame(camera, () => visible.push('square'))
  const square = plan.update(95, -146)!
  plan.checkArrival(camera, dock.centre)
  presentArrival(camera)
  assert.equal(visible.length, 0)
  plan.checkArrival(camera, square.centre)
  presentArrival(camera)
  assert.deepEqual(visible, ['square'])

  // Imported models need no DistrictPlan commit.
  onArrivalFrame(camera, () => visible.push('custom'))
  presentArrival(camera)
  onArrivalFrame(camera, () => visible.push('stale'))
  onArrivalFrame(camera, undefined)
  presentArrival(camera)
  assert.deepEqual(visible, ['square', 'custom'])
})

test('The guided Parade walk stages one entering photo layer per sample and keeps both across the turn', () => {
  const plan = new DistrictPlan([], [], cell(10.75, -58.03))
  const route = { waypoints: () => [[15.59, -105.5] as const] }
  const start = plan.current
  assert.equal(start.early.length, 0)
  assert.equal(showPhoto(start, 'southernSidney'), false)
  assert.equal(showPhoto(start, 'trinity'), false)
  const first = plan.update(15.32, -81.32, route)!
  assert.deepEqual(first.early, ['southernSidney'])
  assert.equal(showPhoto(first, 'trinity'), false)
  const second = plan.update(15.55, -93.37, route)!
  assert.deepEqual(second.early, ['southernSidney', 'trinity'])
  assert.equal(second.centre, start.centre)
  const turn = plan.update(15.59, -103.04, route)!
  assert.equal(turn.early.length, 0)
  for (const view of [second, turn]) {
    assert(showPhoto(view, 'southernSidney'))
    assert(showPhoto(view, 'trinity'))
    assert(showPhoto(view, 'benet'))
    assert.equal(showPhoto(view, 'northSidney'), false)
  }
})

test('Cancelling a photo forecast works even without tile jobs, and a jump selects every arrival layer', () => {
  const route = { waypoints: () => [[15, -106] as const] }
  const plan = new DistrictPlan([], [], cell(15, -58))
  const forecast = plan.update(15, -82, route)!
  assert.equal(forecast.ahead.size, 0)
  assert.equal(forecast.early.length, 1)
  const stop = plan.update(15, -82)!
  assert.equal(stop.early.length, 0)
  const manual = plan.update(15, -94)!
  assert.equal(manual.early.length, 0)
  const jump = plan.update(-108, 268.8)!
  assert.equal(jump.early.length, 0)
  assert(showPhoto(jump, 'millLane'))
  assert(showPhoto(jump, 'queens'))
  const survey = plan.update(15, -104, route, false)!
  assert.equal(survey.early.length, 0)
  assert(showPhoto(survey, 'trinity'))
  assert(showPhoto(survey, 'southernSidney'))
})

test('A sustained manual walk anticipates only one layer already in range after two consistent samples', () => {
  const plan = new DistrictPlan([], [], cell(10.8, -58))
  const first = plan.update(14.8, -81.4)!
  assert.deepEqual(first.early, [])
  const next = plan.update(15.6, -93.45)!
  assert.deepEqual(next.early, ['trinity'])
  assert.equal(plan.update(15.7, -95), undefined)
  const arrival = plan.update(15.7, -103.1)!
  assert(showPhoto(arrival, 'trinity'))
  assert(showPhoto(arrival, 'southernSidney'))
  assert.equal(arrival.early.length, 0)

  const bend = new DistrictPlan([], [], cell(15, -58))
  bend.update(15, -82)
  assert.equal(bend.update(35, -94)!.early.length, 0, 'A changed forecast invalidates the previous one')
  const short = new DistrictPlan([], [], cell(15, -48))
  short.update(15, -72)
  assert.equal(short.update(15, -84)!.early.length, 0, 'No speculative fetch outside the real radius')
})

test('Continued walking can stage a second in-range photo layer separately before the turn', () => {
  const plan = new DistrictPlan([], [], cell(10.62, -58.09))
  const start = plan.current.centre
  plan.update(14.86, -81.48)
  assert.deepEqual(plan.update(15.59, -93.49)!.early, ['trinity'])
  assert.equal(plan.update(15.63, -97.2), undefined, 'Keep the two admissions at least 4 m apart')
  const next = plan.update(15.64, -97.62)!
  assert.equal(next.centre, start)
  assert.deepEqual(next.early, ['trinity', 'southernSidney'])
  assert.equal(plan.update(15.65, -102), undefined)
  const turn = plan.update(15.69, -103.15)!
  assert.deepEqual(turn.early, [])
  assert(showPhoto(turn, 'southernSidney') && showPhoto(turn, 'trinity'))

  // A few metres west the same upcoming crossing is inside both radii,
  // but the 4 m sample itself is still outside Southern Sidney.
  const outside = new DistrictPlan([], [], cell(10.62, -58.09))
  outside.update(10.62, -81.48)
  outside.update(10.62, -93.49)
  assert.deepEqual(outside.update(10.62, -97.62)!.early, ['trinity'])
  const stopped = outside.update(10.62, -97.62, { waypoints: () => [] })!
  assert.deepEqual(stopped.early, [])
  assert(showPhoto(outside.update(10.62, -103.15)!, 'southernSidney'))
})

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
