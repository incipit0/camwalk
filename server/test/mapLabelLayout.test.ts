import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { cityBoundary, cityBounds } from '@camwalk/shared'
import type { View } from '../../client/src/geo/atlas'
import { annotations, hitPlace, nearestMapHit, type Hit } from '../../client/src/geo/mapLabels'
import { centreView } from '../../client/src/geo/mapView'
import { destinations, distance, resolveWaypoint, walkingRoute } from '../../client/src/geo/walkingRoute'

function mockMap(t: TestContext) {
  if (typeof Path2D === 'undefined') {
    Object.defineProperty(globalThis, 'Path2D', { value: class {}, configurable: true })
    t.after(() => {
      Reflect.deleteProperty(globalThis, 'Path2D')
    })
  }
  const noop = () => {}
  const measured = new Set<string>()
  let charWidth = 7
  const pen = {
    font: '',
    measureText(label: string) {
      const key = this.font + '\n' + label
      assert.ok(!measured.has(key), 'Repeated measurement of ' + key)
      measured.add(key)
      return { width: label.length * charWidth }
    },
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    fillText: noop,
    strokeText: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
  }
  return (v: View, icons: Parameters<typeof annotations>[3] = [], width = 7) => {
    measured.clear()
    charWidth = width
    return annotations(pen as unknown as CanvasRenderingContext2D, v, false, icons, [])
  }
}

test('Controller aim snaps to the nearest selectable label edge within screen-space reach', () => {
  const left: Hit = { box: [30, 40, 80, 55], place: { name: 'Left', pos: [0, 0] } }
  const right: Hit = { box: [105, 40, 155, 55], place: { name: 'Right', pos: [1, 1] } }
  assert.equal(nearestMapHit([left, right], [100, 48]), right)
  assert.equal(nearestMapHit([right, left], [78, 48]), left)
  assert.equal(nearestMapHit([left], [98, 55]), left)
  assert.equal(nearestMapHit([left], [98, 56]), undefined)
  assert.equal(hitPlace([left], [98, 55]), undefined)
})

test('Map captions reuse measurements for one paint and still respect the perimeter', (t) => {
  const draw = mockMap(t)
  const view = centreView(960, 720)
  const icon = { left: 480, top: 360, name: 'King’s Parade', pos: [8, -13] as [number, number], color: 'blue' }
  function caption(v: View, width?: number) {
    return draw(v, [icon], width).find(({ place }) => place.name === icon.name)
  }
  const first = caption(view)
  assert.ok(first)
  assert.equal(hitPlace([first], [520, 360])?.name, icon.name)
  const second = caption(view, 9)
  assert.ok(second && second.box[2] > first.box[2])

  // Even with a marker on screen, captions beyond the western edge stay hidden.
  const [x, z] = cityBoundary.find(([east]) => east === cityBounds.west)!
  assert.equal(caption({ ...view, x: x - 25, z, scale: 2 }), undefined)
})

test('Central area captions select the same walkable stops as their search terms', (t) => {
  const draw = mockMap(t)
  for (const [label, x, z, destination] of [
    ['Trinity College', -102, -322, 'Trinity Great Gate'],
    ['Grand Arcade', 266, -58, 'Grand Arcade'],
    ['St Catharine’s College', -62, 92, 'St Catharine’s College'],
    ['Corpus Christi College', 74, 100, 'Corpus Christi College'],
    ['The Backs', -324, -43, 'King’s College Bridge'],
    ['King’s College', -111, -30, 'King’s College Chapel'],
    ['Queens’ College', -123, 136, 'Queens’ College'],
    ['Pembroke College', 152, 251, 'Pembroke College Old Court'],
    ['Sidney Sussex College', 230, -396, 'Sidney Sussex College'],
    ['New Museums Site', 155, 76, 'Museum of Zoology'],
    ['Clare College', -137, -139, 'Clare College · Old Court'],
    ['Gonville & Caius', -46, -210, 'Gonville & Caius College'],
  ] as const) {
    const hits = draw({ x, z, width: 960, height: 720, scale: 2 })
    const place = hitPlace(hits, [480, 360])
    assert.ok(place, label)
    assert.equal(place.name, destination, label)
    assert.deepEqual(place, resolveWaypoint(label), label)
    assert.equal(hitPlace(hits, [480 + label.length * 3, 360]), place, label)
    const end = walkingRoute(destinations.parade, place.pos).at(-1)
    assert.ok(end && distance(end, place.pos) < 1.5, label)
  }
  // An icon can hide a caption. Empty canvas beside the marker
  // must still accept a dropped pin, even within the old text bounds.
  const view = { x: -102, z: -322, width: 960, height: 720, scale: 2 }
  const covered = draw(view, [{ ...resolveWaypoint('Trinity College')!, left: 480, top: 360, color: 'blue' }])
  assert.equal(hitPlace(covered, [455, 360]), undefined)
})
