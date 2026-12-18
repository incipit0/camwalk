import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import west from '../../client/src/three/blocks/w134557069'
import east from '../../client/src/three/blocks/w134912769'
import pure from '../../client/src/three/blocks/w134995424'
import taank from '../../client/src/three/blocks/w134995431'
import misu from '../../client/src/three/blocks/w135033205'
import noshe from '../../client/src/three/blocks/w135037192'
import penguin from '../../client/src/three/blocks/w135037194'
import finBoys from '../../client/src/three/blocks/w135037196'
import bikes from '../../client/src/three/blocks/w135037226'
import { Kit } from '../../client/src/three/kit'
import { inscription, smallPrint } from '../../client/src/three/regional/millLettering'
import { length, yawOf } from '../../client/src/three/streetPlan'

test('Mill Road signs keep the original type size while using less transparent canvas', () => {
  // Original type sizes in metres, independent of the clear margin on the board.
  const signs: [BuildingDetail, string[], number][] = [
    [west, ['3', '5', '7', '9'], 0.2413],
    [east, ['11', '13', '15', '17', '19', '21', '23'], 0.1751],
    [finBoys, ['FISH BUTCHERY'], 0.4171],
    [noshe, ['Noshe'], 0.4554],
    [bikes, ['SPARES AND'], 0.1942],
    [penguin, ['1 HOUR CLEANING'], 0.4211],
    [misu, ['Misù'], 0.6152],
    [pure, ['PURE LIVING'], 0.3358],
    [taank, ['OPTOMETRISTS'], 0.2124],
  ]
  let area = 0
  for (const [model, labels, size] of signs) {
    const k = new Kit()
    const found: string[] = []
    k.sign = (_x, _y, _z, w, h, text, background, _ink, _yaw, style) => {
      // Noshe also appears on both faces of the projecting blade.
      if (!labels.includes(text) || (model === noshe && w < 1)) return
      found.push(text)
      assert.equal(background, 'transparent')
      assert.ok(style?.height && !style.border && !style.pixelsPerMetre)
      assert.ok(Math.abs(h * style.height - size) < 0.001, text)
      area += w * h
    }
    const site = region.buildings.find((b) => b.id === model.id)!
    const { points } = model.shell?.(site) ?? site
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length]
      model.facade!(k, {
        a,
        b,
        w: length(a, b),
        h: model.eaves!,
        yaw: yawOf(a, b),
        x: (a[0] + b[0]) / 2,
        z: (a[1] + b[1]) / 2,
      })
    }
    assert.deepEqual(found.sort(), labels.sort(), model.name)
  }
  // The 18 transparent planes covered 10.11 m² at the default texel density.
  assert.ok(area < 8.3, `Combined sign area ${area} m²`)
})

test('The vertical PULL inscription rotates each painted stroke around the centre of the label', () => {
  function strokes(vertical: boolean) {
    const k = new Kit()
    const vertices: number[][] = []
    k.tri = (a, b, c) => vertices.push(a, b, c)
    inscription(k, 0, 0, 0.17, 0.044, 'PULL', '#eeeeee', vertical)
    return vertices
  }
  const horizontal = strokes(false)
  const vertical = strokes(true)
  assert.equal(horizontal.length, 11 * 6) // Eleven strokes, two triangles per stroke.
  assert.equal(vertical.length, horizontal.length)
  for (const [i, [x, y, z]] of horizontal.entries()) {
    const [u, v, d] = vertical[i]
    assert.ok(Math.hypot(u - y, v + x) < 1e-9)
    assert.equal(d, z)
  }
})

test('The raised Petersfield letters sit flush on the board and keep their depth', () => {
  const k = new Kit()
  let strokes = 0
  k.box = (_x, _y, z, w, h, depth) => {
    assert.ok(w > h && h > 0)
    assert.equal(depth, 0.01)
    assert.equal(z + depth / 2, 0.006)
    strokes++
  }
  k.tri = () => assert.fail('Unexpected flat stroke on the raised board')
  smallPrint(k, 0, 0.105, 0.006, 0.971, 0.136, 'PETERSFIELD', '#eeeeee', 0.01)
  assert.equal(strokes, 44)
})
