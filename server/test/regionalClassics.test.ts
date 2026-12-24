import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { regionalApproaches } from '../../client/src/geo/regionalApproaches'
import cameras from '../../client/src/geo/regionalBlockViews.json'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import main from '../../client/src/three/blocks/w26987091'
import link from '../../client/src/three/blocks/w132558144'
import east from '../../client/src/three/blocks/w135449870'
import { Kit } from '../../client/src/three/kit'
import { foundationLevel } from '../../client/src/three/foundations'
import { sidgwickWall } from '../../client/src/three/regional/sidgwickWall'
import { roadSection } from '../../client/src/three/regional/roadSection'
import { streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Three Classics cameras stream independent models with one public approach', () => {
  const wings = [main, link, east]
  for (const model of wings) {
    const shot = cameras.find((c) => c.id === model.id)!
    assert.ok(streetClear(shot.pos[0], shot.pos[1], 0.55))
    assert.equal(shot.name, model.name)
    if (model !== main) assert.equal(shot.partOf, main.id)
  }
  const sites = regionalApproaches.filter((p) => wings.some((m) => m.name === p.name))
  assert.equal(sites.length, 1)
  assert.equal(sites[0].name, main.name)
  assert.deepEqual(sites[0].pos, main.view.slice(0, 2))
  assert.ok(sites[0].aliases.includes('Faculty of Classics'))
  assert.ok(sites[0].aliases.includes('Museum of Classical Archaeology'))
})

test('Classics follows measured roof bounds and places the glazed lobby on the campus side', () => {
  for (const model of [main, link, east]) {
    const site = region.buildings.find((b) => b.id === model.id)!
    const measured = regionalHeight(model.id)!
    assert.equal(model.eaves, measured.eaves)
    assert.ok(Math.abs(model.eaves! + model.roofRise! - measured.ridge) < 1e-5)
    for (const scope of ['building', 'district'] as const) {
      let top = 0,
        doors = 0
      const k = new Kit(scope)
      let x = 0,
        y = 0,
        z = 0,
        yaw = 0
      k.at = (a, b, c, rot, fn) => {
        const origin = [x, y, z, yaw]
        x += a * Math.cos(yaw) + c * Math.sin(yaw)
        z += c * Math.cos(yaw) - a * Math.sin(yaw)
        y += b
        yaw += rot
        fn()
        ;[x, y, z, yaw] = origin
      }
      k.box = (_u, v, _r, w, h, d, tint) => {
        assert.ok(w > 0 && h > 0 && d > 0 && Number.isFinite(x + y + z + v), tint)
        top = Math.max(y + v + h / 2, top)
        if (v === 0.024 && d === 0.32) {
          assert.ok(z < 366 && Math.cos(yaw) < -0.99)
          const ground = scope === 'building' ? 0 : walkHeight(x, z - 0.34) - foundationLevel(site)
          assert.ok(Math.abs(y - ground) < 0.047)
          doors++
        }
      }
      k.tri = (a, b, c, tint, uv) => {
        if (tint === model.wall && Math.max(a[1], b[1], c[1]) > measured.eaves) {
          assert.ok(uv && Math.max(...uv.map((pair) => pair[0])) > 8)
        }
        top = Math.max(top, a[1], b[1], c[1])
        const [u, v, w] = b.map((t, i) => t - a[i])
        const [r, s, t] = c.map((n, i) => n - a[i])
        const ny = w * r - u * t
        assert.ok(Math.hypot(v * t - w * s, ny, u * s - v * r) > 0.00001)
        assert.ok(ny >= -1e-6, 'roof winding')
      }
      k.sign = () => {}
      k.rod = () => {}
      assert.ok(model.mass!(k, site))
      assert.equal(doors, model === main ? 2 : 0)
      assert.ok(Math.abs(measured.ridge - top) < 0.02)
    }
  }
})

test('Both gates and the drive through the north wall are clear from Sidgwick Avenue', () => {
  for (const { centre } of sidgwickWall) assert.equal(streetClear(...centre), false)
  for (const id of ['w3997840', 'w112683013', 'w132558197']) {
    const way = region.roads.find((r) => r.id === id)!
    const { point, d } = roadSection(way, 0)
    for (let i = 0; i <= 26; i++) {
      const [x, , z] = point(id === 'w112683013' ? 1 - (i * 0.5) / d : (i * 0.5) / d, 0, 0)
      assert.ok(streetClear(x, z, 0.65), [id, x, z].join())
    }
  }
})
