import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cityBoundary, cityBounds } from '@camwalk/shared'
import { annotations, hitPlace } from '../../client/src/geo/mapLabels'
import { centreView } from '../../client/src/geo/mapView'

test('Map captions reuse measurements for one paint and still respect the perimeter', (t) => {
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
  const view = centreView(960, 720)
  const icon = { left: 480, top: 360, name: 'King’s Parade', pos: [8, -13] as [number, number], color: 'blue' }
  function caption(v: typeof view) {
    measured.clear()
    const hits = annotations(pen as unknown as CanvasRenderingContext2D, v, false, [icon], [])
    return hits.find(({ place }) => place.name === icon.name)
  }
  const first = caption(view)
  assert.ok(first)
  assert.equal(hitPlace([first], [520, 360])?.name, icon.name)
  charWidth = 9
  const second = caption(view)
  assert.ok(second && second.box[2] > first.box[2])

  // Even with a marker on screen, captions beyond the western edge stay hidden.
  const [x, z] = cityBoundary.find(([east]) => east === cityBounds.west)!
  assert.equal(caption({ ...view, x: x - 25, z, scale: 2 }), undefined)
})
