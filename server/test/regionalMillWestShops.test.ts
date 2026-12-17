import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Triangle, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import fish from '../../client/src/three/blocks/w135037196'
import books from '../../client/src/three/blocks/w135037199'
import fagitos from '../../client/src/three/blocks/w135037221'
import tapas from '../../client/src/three/blocks/w135037211'
import agents from '../../client/src/three/blocks/w135037218'
import wholefoods from '../../client/src/three/blocks/w135037193'
import spiceGate from '../../client/src/three/blocks/w135037203'
import { Kit } from '../../client/src/three/kit'
import { length, nearest, streetClear, yawOf } from '../../client/src/three/streetPlan'

const shops = [fish, books, fagitos, tapas, agents, wholefoods]
const footprint = (id: string) => region.buildings.find((b) => b.id === id)!
type Point = [number, number, number]

test('Mill Road shares the front slope, ridge and back slope at every party wall from No. 2 to No. 14', () => {
  let previous: Point[] = []
  for (const model of [...shops, spiceGate]) {
    const k = new Kit()
    const slopes: Point[][] = []
    k.tri = (a, b, c, colour) => {
      if (!colour.startsWith('slate:')) return
      const normal = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c)).getNormal(
        new Vector3()
      )
      assert.ok(normal.y > 0.7, model.id + ' has an inverted or over-steep roof')
      slopes.push([a, b, c])
    }
    model.extra!(k, footprint(model.id), model.eaves!)
    assert.equal(slopes.length, 4)
    const [[a, d, b], [, , e], [, , c], [, , f]] = slopes
    if (previous.length) assert.deepEqual([d, e, f], previous, model.id + ' misses the next roof')
    previous = [a, b, c]
  }
})

test('Each opposite-pavement view picks out the correct display and leaves the party walls empty', () => {
  const names = ['FIN BOYS', 'Bookshop', 'Fagito’s', 'TU CASA', 'HOCKEYS', 'ARJUNA WHOLEFOODS']
  for (const [i, model] of shops.entries()) {
    const [eyeX, eyeZ, tx, tz] = model.view
    const { points } = footprint(model.id)
    assert.ok(streetClear(eyeX, eyeZ), model.id + ' has an obstructed camera')
    let storefronts = 0
    for (const [j, a] of points.entries()) {
      const b = points[(j + 1) % points.length],
        x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const yaw = yawOf(a, b),
        w = length(a, b)
      const k = new Kit()
      const signs: string[] = []
      let panes = 0
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      k.box = (_x, _y, _z, width, height, depth, material) => {
        assert.ok(width > 0 && height > 0 && depth > 0, model.id + ' has an invalid box')
        if (material.includes('Window:')) panes++
      }
      assert.equal(model.facade!(k, { a, b, x, z, w, h: model.eaves!, yaw }), true)
      if (!panes) {
        assert.deepEqual(signs, [])
        continue
      }
      storefronts++
      assert.ok(nearest(tx, tz, a, b) < 0.01, model.id + ' misses its display')
      assert.ok(
        (eyeX - x) * Math.sin(yaw) + (eyeZ - z) * Math.cos(yaw) > 10,
        model.id + ' faces away from the camera'
      )
      assert.ok(signs.includes(names[i]), model.id + ' is missing its shop name')
    }
    assert.equal(storefronts, 1)
  }
})
