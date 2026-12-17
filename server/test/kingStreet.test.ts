import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import { resolveWaypoint, viewpoints } from '../../client/src/geo/walkingRoute'
import { physicalPosition } from '../../client/src/geo/mapLabels'
import { surveyHeight } from '../../client/src/geo/heights'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import pub from '../../client/src/three/blocks/w93900090'
import shops from '../../client/src/three/blocks/w1037990951'
import court from '../../client/src/three/blocks/w13219655'
import { eastFacade } from '../../client/src/three/EastFrontages'
import type { Kit } from '../../client/src/three/kit'
import { length, nearest, streetClear, yawOf } from '../../client/src/three/streetPlan'

test('King Street addresses lead to public viewpoints facing their own shops', () => {
  for (const [name, address] of [
    ['King Street Brew House', '1'],
    ['Yippee Noodle Bar', '7–9'],
    ['King Street Post Office', '11'],
    ['King’s Dough', '13'],
    ['Tindalls Art', '15–21'],
    ['Morresi', '20'],
    ['Flannels', '24–32'],
  ]) {
    const stop = resolveWaypoint('Walk me to ' + name)
    assert.ok(stop && streetClear(...stop.pos, 0.46), name)
    assert.deepEqual(stop, resolveWaypoint(address + ' King Street'), name)
    const shot = viewpoints.find((v) => v.name === name)
    assert.ok(shot && length(stop.pos, shot.view) > 3, name)
    assert.deepEqual(physicalPosition(stop), shot.view, name)
    assert.equal(shot.view[1] > shot.pos[1], ['Morresi', 'Flannels'].includes(name), name)
  }
})

// Exercise all exterior walls, including the back. Preserve the nested local
// transforms so a mirrored shop row or an inward-facing sign fails the test.
function signs(id: string, model?: BuildingDetail) {
  const result: { text: string; x: number; z: number; nx: number; nz: number }[] = []
  let frame = new Matrix4()
  const kit = {
    box() {},
    cyl() {},
    ball() {},
    rod() {},
    at(x: number, y: number, z: number, yaw: number, paint: () => void) {
      const before = frame
      frame = frame.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
      paint()
      frame = before
    },
    sign(...args: Parameters<Kit['sign']>) {
      const [x, y, z, , , text, , , yaw = 0] = args
      const p = new Vector3(x, y, z).applyMatrix4(frame)
      const n = new Vector3(Math.sin(yaw), 0, Math.cos(yaw)).transformDirection(frame)
      result.push({ text, x: p.x, z: p.z, nx: n.x, nz: n.z })
    },
  } as unknown as Kit
  const ring = city.buildings.find((b) => b.id === id)!.points.slice()
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return sum + x * v - z * u
  }, 0)
  if (area > 0) ring.reverse()
  const h = model?.eaves ?? surveyHeight(id)!.eaves
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length]
    const w = length(a, b),
      yaw = yawOf(a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    kit.at(x, 0, z, yaw, () => {
      if (!model?.facade?.(kit, { a, b, x, z, w, h, yaw })) eastFacade(kit, id, w, h, x, z, yaw)
    })
  }
  return result
}

test('King Street signs face the street in the mapped shop order, with one pub return onto Malcolm Street', () => {
  // OSM marks a point within each shop. The two widest units can have
  // fascia centres several metres from these interior points.
  const expected = [
    [pub, [['KING STREET BREW HOUSE', 'n262797752', 6.5]], ['BREW', 'BREW', 'BREW HOUSE']],
    [
      shops,
      [
        ['yippee! noodle bar', 'n302352733', 1.5],
        ['POST OFFICE', 'n3542170061', 1.5],
        ['King’s Dough', 'n1832309362', 1.5],
        ['TINDALLS', 'n1832309352', 1.5],
      ],
      ['POST', 'POST'],
    ],
    [
      court,
      [
        ['MORRESI', 'n9560646353', 1.5],
        ['FLANNELS', 'n1832287963', 4.5],
      ],
      [],
    ],
  ] as const
  for (const [model, traders, extra] of expected) {
    const row = signs(model.id, model)
    const main = row.filter(({ nz }) => Math.abs(nz) > 0.95).sort((a, b) => a.x - b.x)
    assert.deepEqual(
      main.map((s) => s.text),
      traders.map((t) => t[0])
    )
    assert.deepEqual(
      row
        .filter((s) => !main.includes(s))
        .map((s) => s.text)
        .sort(),
      [...extra]
    )
    for (const [i, [name, poi, tolerance]] of traders.entries()) {
      const [x, z] = city.pois.find((p) => p.id === poi)!.point
      const sign = main[i]
      assert.ok(Math.abs(sign.x - x) < tolerance, name)
      assert.ok((sign.z - z) * sign.nz > 0 && sign.nz * (model === court ? -1 : 1) > 0, name)
    }
    for (const sign of row.filter((s) => s.text === 'BREW HOUSE')) assert.ok(sign.nx < -0.95)
  }
})

test('all fourteen mapped Malcolm Street houses have one correctly numbered door facing the road', () => {
  const houses = city.buildings.filter((b) => b.tags['addr:street'] === 'Malcolm Street')
  const roads = city.roads.filter((r) => r.tags.name === 'Malcolm Street')
  const distance = (x: number, z: number) =>
    Math.min(...roads.flatMap(({ points }) => points.slice(1).map((b, i) => nearest(x, z, points[i], b))))
  assert.equal(houses.length, 14)
  for (const house of houses) {
    const labels = signs(house.id)
    assert.deepEqual(
      labels.map((s) => s.text),
      [house.tags['addr:housenumber']],
      house.id
    )
    const { x, z, nx, nz } = labels[0]
    assert.ok(distance(x + nx, z + nz) < distance(x, z), house.id)
  }
})
