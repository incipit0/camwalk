import { test } from 'node:test'
import assert from 'node:assert/strict'
import { region } from '../../client/src/geo/region'
import { eastCourtGates } from '../../client/src/geo/eastCourtStops'
import { destinations, distance, resolveWaypoint, walkingRoute } from '../../client/src/geo/walkingRoute'
import { emmanuelRails } from '../../client/src/three/regional/emmanuelBoundary'
import { occupies, regionalFurniture, streetClear } from '../../client/src/three/streetPlan'
import { Kit } from '../../client/src/three/kit'
import lodge from '../../client/src/three/blocks/w1258973305'
import essex from '../../client/src/three/blocks/w161131042'
import westmorland from '../../client/src/three/blocks/w161131043'
import chapel from '../../client/src/three/blocks/w161131060'
import hall from '../../client/src/three/blocks/w161131062'
import upperHall from '../../client/src/three/blocks/w161131067'

test('The Emmanuel railings stop at both sides of the approach from St Andrew’s Street', () => {
  const path = region.roads.find((f) => f.id === 'w161131108')!
  assert.equal(path.tags.access, 'private')
  assert.deepEqual(
    emmanuelRails.filter((f) => f.gate).map((f) => f.gate),
    [1, -1]
  )
  for (const rail of emmanuelRails) {
    assert.ok(regionalFurniture.includes(rail))
    assert.ok(!streetClear(...rail.centre), rail.id)
    const [x, z] = rail.centre
    const dx = Math.sin(rail.yaw),
      dz = Math.cos(rail.yaw)
    assert.ok(streetClear(x + 0.93 * dx, z + 0.93 * dz, 0.4), rail.id + ' footway')
  }
  const [door, street] = path.points
  for (let i = 1; i <= 12; ++i) {
    const x = street[0] + (i * (door[0] - street[0])) / 14
    const z = street[1] + (i * (door[1] - street[1])) / 14
    assert.ok(streetClear(x, z, 0.49))
  }
  assert.ok(!streetClear(...door))
})

test('Emmanuel models retain the shared exterior stop and face their own outlines from public streets', () => {
  const gate = eastCourtGates.find((g) => g.id === lodge.id)!
  assert.equal(gate.name, lodge.name)
  assert.deepEqual(lodge.view.slice(0, 4), [...gate.pos, ...gate.view])
  assert.equal(+Math.atan2(lodge.view[4] - 1.68, distance(gate.pos, gate.view)).toFixed(4), gate.pitch)
  assert.deepEqual(resolveWaypoint('Emmanuel College')?.pos, gate.pos)
  for (const m of [lodge, essex, hall, westmorland, upperHall, chapel]) {
    const b = region.buildings.find((b) => b.id === m.id)!
    const [x, z, u, v] = m.view
    assert.ok(streetClear(x, z, 0.45), m.name)
    assert.ok(occupies(u, v, b, 1.6), m.name)
    const route = walkingRoute(destinations.parade, [x, z])
    assert.ok(route.length && distance(route.at(-1)!, [x, z]) < 1.5, m.name)
    assert.deepEqual(resolveWaypoint(m.name)?.pos, [x, z], m.name)
  }
})

test('Emmanuel’s nested lodge has a separate backing only for a standalone export', () => {
  const site = region.buildings.find((b) => b.id === lodge.id)!
  for (const scope of ['building', 'district'] as const) {
    const k = new Kit(scope)
    let shells = 0,
      reveals = 0
    k.box = (_x, _y, _z, w, h, d) => {
      if (h > 7 && d > 4) shells++
    }
    k.tri = (a, b, c, _finish, uv) => {
      assert.ok([...a, ...b, ...c].every(Number.isFinite))
      if (a[2] === b[2] && a[2] === c[2]) return
      // The stone turns back into the opening. Its texture needs depth as
      // well as width at both ends of the arch, including the steep sides.
      assert.ok(uv)
      const [[u, v], [x, y], [p, q]] = uv
      assert.ok(Math.abs((x - u) * (q - v) - (p - u) * (y - v)) > 1e-5)
      reveals++
    }
    assert.equal(lodge.mass!(k, site), true)
    assert.equal(shells, scope === 'building' ? 1 : 0)
    assert.ok(reveals > 0)
  }
})
