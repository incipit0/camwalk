import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { shallowDisplay } from '../../client/src/three/blocks/shopDisplays'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { paintWorkplace } from '../../client/src/three/regional/workplaces'
import { paintCivic } from '../../client/src/three/regional/civic'
import { joinery, shopRows } from '../../client/src/three/regional/streetStudies'

test('A physical case fits the original shallow glazing line even on a narrow return', () => {
  for (const span of [1.68, 4.6, 7.1, 10.3]) {
    let panes = 0,
      goods = 0
    const k = new Kit()
    k.box = (x, y, z, w, h, d, finish) => {
      assert.ok(Math.min(w, h, d) > 0)
      assert.ok(Math.abs(x) + w / 2 <= span / 2 + 1e-6)
      assert.ok(y - h / 2 >= -1e-6 && y + h / 2 <= 2.44 + 1e-6)
      if (finish.startsWith('plateGlass:')) {
        panes++
        assert.ok(z - d / 2 > 0.091 && z + d / 2 < 0.108)
      } else {
        assert.ok(z + d / 2 <= 0.091)
        assert.ok(finish.startsWith('#'))
        if (z > 0.025) goods++
      }
    }
    shallowDisplay(k, span, 2.44, 17)
    assert.equal(panes, 1)
    assert.ok(goods >= 6 && goods < 44)
  }
})

test('The shallow shop stock rests on a shelf even in a wide return window', () => {
  for (const index of [0, 1]) {
    const k = new Kit()
    const supports: { x: number; top: number; span: number }[] = []
    let spines = 0,
      prints = 0
    k.box = (x, y, z, w, h, d) => {
      if (d === 0.052 || d === 0.024) {
        const bottom = y - h / 2
        assert.ok(
          supports.some(
            (s) => Math.abs(s.top - bottom) < 1e-6 && Math.abs(s.x - x) + w / 2 <= s.span / 2 + 1e-6
          )
        )
        if (d === 0.052) spines++
        else prints++
      }
      if (z > 0.025) supports.push({ x, top: y + h / 2, span: w })
    }
    shallowDisplay(k, 9.088, 2.488, index)
    assert.equal(spines, 12)
    assert.equal(prints, 4)
  }
})

test('Studied corners keep their original second entrance and replace the photographed room', () => {
  for (const [id, edge] of [
    ['w134913964', 0],
    ['w972913154', 5],
    ['w1037936462', 0],
  ] as const) {
    const b = region.buildings.find((f) => f.id === id)!
    assert.ok(joinery.has(id) || shopRows.has(id))
    const a = b.points[edge],
      v = b.points[(edge + 1) % b.points.length]
    const { workplace, h } = buildingLayout(b, new WeakSet(), a)
    assert.ok(workplace)
    const k = new Kit()
    let cases = 0,
      doors = 0
    k.box = (_x, _y, _z, w, height, d, finish) => {
      assert.ok(Math.min(w, height, d) > 0)
      assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
      if (finish.startsWith('plateGlass:')) cases++
      if (finish === 'stone:#aba399') doors++
    }
    paintWorkplace(
      k,
      workplace,
      {
        a,
        b: v,
        x: (a[0] + v[0]) / 2,
        z: (a[1] + v[1]) / 2,
        w: length(a, v),
        yaw: yawOf(a, v),
        h,
        joinery: true,
      },
      true
    )
    assert.ok(cases > 0, id)
    assert.equal(doors, 1, id)
  }
})

test('The older court template uses plain glass on the approach and return at Sidgwick', () => {
  const b = region.buildings.find((f) => f.id === 'w628604790')!
  assert.ok(joinery.has(b.id))
  const a = b.points[11],
    v = b.points[12]
  const { civic, h } = buildingLayout(b, new WeakSet(), a)
  assert.ok(civic)
  for (const front of [true, false]) {
    const k = new Kit()
    let glass = 0
    k.box = (_x, _y, _z, _w, _height, _d, finish) => {
      assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
      if (finish.startsWith('glass:')) glass++
    }
    paintCivic(
      k,
      civic,
      {
        a,
        b: v,
        x: (a[0] + v[0]) / 2,
        z: (a[1] + v[1]) / 2,
        w: length(a, v),
        yaw: yawOf(a, v),
        h,
        joinery: true,
      },
      front
    )
    assert.ok(glass > 0)
  }
})
