import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { ironLight } from '../../client/src/three/blocks/ironLights'
import brewery from '../../client/src/three/blocks/w134415820'
import { streetClear } from '../../client/src/three/streetPlan'

test('A curved iron light closes against the glass and keeps the glazing bars behind the arch face', () => {
  for (const [w, rise] of [
    [1.46, 0.71],
    [2.11, 0.42],
  ]) {
    const k = new Kit('building')
    let area = 0,
      bars = 0
    k.tri = (a, b, c, finish) => {
      if (!finish.startsWith('glass:')) return
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      assert.ok(cross > 0)
      area += cross / 2
      for (const v of [a, b, c]) {
        assert.ok(Math.abs(v[0]) <= w / 2 && v[1] >= 2 && v[1] <= 2 + rise)
        assert.equal(v[2], 0.034)
      }
    }
    k.box = (x, _y, z, width, height, depth, finish) => {
      if (finish !== '#ede4cd') return
      assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6)
      assert.ok(z + depth / 2 < 0.129 && z + depth / 2 > 0.034)
      if (height > width) bars++
    }
    ironLight(k, 0, 0.4, 2, w, rise)
    const ellipse = (Math.PI * w * rise) / 4
    assert.ok(area > 0.99 * ellipse && area <= ellipse)
    assert.ok(bars >= 5)
  }
})

test('The brewery has one flat tower, three pitched ranges and a clear public approach', () => {
  const b = region.buildings.find((f) => f.id === brewery.id)!
  const [x, z] = brewery.view
  assert.ok(streetClear(x, z, 0.45))
  for (const scope of ['building', 'district'] as const) {
    const k = new Kit(scope)
    let tower = 0,
      apron = 0,
      dials = 0
    const ridges: number[] = [],
      signs: string[] = []
    k.sign = (_x, _y, _z, _w, _h, text) => {
      signs.push(text)
    }
    k.box = (_x, _y, _z, w, h, d, finish) => {
      assert.ok(Math.min(w, h, d) > 0)
      assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
    }
    k.cyl = (_x, _y, _z, r, _b, _h, finish) => {
      if (finish === '#ebdfbb' && r > 0.4) dials++
    }
    k.rod = (_x, y, _z, _u, Y) => {
      assert.equal(y, Y)
      ridges.push(y)
    }
    k.tri = (a, b, c, finish) => {
      if (finish.startsWith('pavement:')) apron++
      if (finish !== 'metal:#817a77') return
      const top = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert.ok(top > 0)
      assert.equal(a[1], brewery.eaves)
      tower += top / 2
    }
    assert.equal(brewery.mass!(k, b), true)
    assert.ok(tower > 47 && tower < 54)
    assert.deepEqual(ridges.map((y) => y.toFixed(2)).sort(), ['8.08', '8.08', '8.72'])
    assert.equal(dials, 2)
    assert.equal(signs.filter((t) => t === 'DALE’S BREWERY').length, 3)
    assert.equal(apron > 0, scope === 'district')
  }
})
