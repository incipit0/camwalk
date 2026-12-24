import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { paintApartments } from '../../client/src/three/regional/apartments'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { paintHouseFront } from '../../client/src/three/regional/housing'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { length, yawOf } from '../../client/src/three/streetPlan'

function elevation(id: string, index: number) {
  const site = region.buildings.find((b) => b.id === id)!
  const p = site.points
  let a = p[index],
    b = p[(index + 1) % p.length]
  if (p.reduce((s, [x, z], i) => s + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0) > 0)
    [a, b] = [b, a]
  const layout = buildingLayout(site, new WeakSet(), p[index])
  const level = foundationLevel(site)
  const face = {
    a,
    b,
    w: length(a, b),
    h: layout.h,
    yaw: yawOf(a, b),
    x: (a[0] + b[0]) / 2,
    z: (a[1] + b[1]) / 2,
  }
  const ground = groundFloor(face, level, wallProfile(a, b, level, -0.12))!
  const k = new Kit()
  let dy = 0
  k.at = (_x, y, _z, _yaw, paint) => {
    dy += y
    paint()
    dy -= y
  }
  return { k, layout, face: { ...face, ground }, ground, height: (y: number) => y + dy }
}

test('Terrace doors follow each plot while upstairs sashes stay level', () => {
  for (const [id, i, homes] of [
    ['w162153182', 2, 3],
    ['w166456182', 21, 16],
  ] as const) {
    const { k, layout, face, ground, height } = elevation(id, i)
    const pitch = face.h / layout.floors
    let doors = 0,
      upstairs = 0,
      downstairs = 0
    k.box = (x, y, _z, w, h, d, material) => {
      if (d === 0.254) {
        const step = height(y) + h / 2 - ground.threshold(x)
        assert.ok(step > 0.06 && step < 0.14)
        doors++
      }
      assert.doesNotMatch(material, /^sash:/)
      // Measure the glass above the sill, excluding the short door
      // fanlights. The new rail and frame leave 17 mm of the original
      // opening above and below the pane and 4.5 mm at each side.
      if (!material.startsWith('glass:') || h < 0.3) return
      const inset = 0.017
      if (height(y) > pitch) {
        assert.ok(Math.abs(height(y) + h / 2 + inset - (1.51 * pitch + 0.765)) < 1e-6)
        upstairs++
      } else {
        assert.ok(height(y) - h / 2 - inset >= ground.sill(x, w + 0.009) - 1e-6)
        downstairs++
      }
    }
    k.cyl = (x, y, _z, _r, _s, h, material) => {
      if (material === 'metal:#494440') assert.ok(y - h / 2 <= ground.threshold(x))
    }
    paintHouseFront(k, layout.plan!, face, 'stock', layout.rise, undefined)
    assert.deepEqual([doors, downstairs, upstairs], [homes, homes, 2 * homes])
  }
})

test('Apartment canopies clear the first landing light on uphill and downhill approaches', () => {
  for (const [id, i] of [
    ['w914709752', 4],
    ['w151072469', 25],
  ] as const) {
    const { k, layout, face, ground, height } = elevation(id, i)
    let door = false,
      canopy = 0,
      landing = Infinity
    k.box = (x, y, _z, w, h, d, material) => {
      if (h === 2.5 && d === 0.12) {
        assert.ok(Math.abs(height(y) - h / 2 - ground.threshold(x)) < 1e-6)
        door = true
      }
      if (d === 0.814) canopy = height(y) + h / 2
      if (d === 0.062 && material.startsWith('glass:')) landing = Math.min(landing, height(y) - h / 2)
      if (material === 'glass:#6e8390' || material.startsWith('lattice:'))
        assert.ok(height(y) - h / 2 >= ground.sill(x, w) - 1e-6)
    }
    paintApartments(k, layout.flats!, face, true)
    assert.ok(door && canopy > 0 && Number.isFinite(landing))
    assert.ok(landing > canopy + 0.06)
  }
})
