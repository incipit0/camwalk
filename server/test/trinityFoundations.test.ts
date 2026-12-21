import { test } from 'node:test'
import assert from 'node:assert/strict'
import { city, type Vec2 } from '../../client/src/geo'
import hall from '../../client/src/three/blocks/w137017454'
import north from '../../client/src/three/blocks/w137017440'
import court from '../../client/src/three/blocks/w137017443'
import waterhouse from '../../client/src/three/blocks/w13864058'
import angel from '../../client/src/three/blocks/w680923107'
import { Kit } from '../../client/src/three/kit'
import { buildingLevel } from '../../client/src/three/foundations'
import { length, nearest, yawOf } from '../../client/src/three/streetPlan'
import { streetThreshold } from '../../client/src/three/coreFrontage'
import { trinityLane } from '../../client/src/three/TrinityLane'

function elevation(id: string, a: Vec2, b: Vec2) {
  const outline = city.buildings.find((f) => f.id === id)!.points
  for (const p of [a, b])
    assert.ok(
      outline.some((q) => length(q, p) < 0.001),
      id
    )
  return { a, b, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, h: 12, w: length(a, b), yaw: yawOf(a, b) }
}

test('The Hall piers and Caius downpipes reach the sloping lane without lowering the eaves', () => {
  // Keep the outer stripe clear of the base at either end of a pier.
  const line: [Vec2, Vec2][] = []
  const path = city.roads.find((r) => r.id === 'w3993027')!.points.slice()
  path[0] = [42.32, -250.53]
  const road = new Kit()
  road.at = () => {}
  road.tri = (a, b, c, tint) => {
    if (!tint.startsWith('marking:')) return
    const points: Vec2[] = [a, b, c].map(([x, , z]) => [x, z])
    points.forEach((p, i) => line.push([p, points[(i + 1) % 3]]))
  }
  trinityLane(road, path)
  assert.ok(line.length)
  const faces = [
    [hall, [-48.38, -264.68], [-72.69, -262.47]],
    [north, [-13.53, -261.8], [-41.49, -264.07]],
    [north, [-6.47, -260.07], [-13.53, -261.8]],
    [court, [15.38, -254.99], [-6.47, -260.07]],
    [waterhouse, [40.06, -249.2], [15.38, -254.99]],
  ] as const
  for (const [model, a, b] of faces) {
    const face = elevation(model.id, [...a], [...b])
    const level = buildingLevel(model.id)
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope)
      let contacts = 0
      const contact = (x: number, z: number, base: number) => {
        contacts++
        if (scope === 'building') assert.ok(Math.abs(base) < 1e-6, model.id)
        else {
          const overlap = k.ground(x, z) - level - base
          assert.ok(overlap > 0 && overlap < 0.62, `${model.id} embeds ${overlap} m`)
        }
      }
      k.box = (x, y, z, w, h, d) => {
        if (model !== hall || h < face.h || w >= 1) return
        contact(x, z + d / 2, y - h / 2)
        if (scope === 'district') {
          const c = Math.cos(face.yaw),
            s = Math.sin(face.yaw)
          for (const u of [x - w / 2, x + w / 2]) {
            const X = face.x + u * c + (z + d / 2) * s,
              Z = face.z - u * s + (z + d / 2) * c
            assert.ok(
              line.every(([a, b]) => nearest(X, Z, a, b) > 0.16 ** 2),
              `paint at ${X}, ${Z}`
            )
          }
        }
        assert.ok(Math.abs(y + h / 2 - face.h) < 1e-6)
      }
      k.cyl = (x, y, z, r, R, h, tint) => {
        if (tint === 'stone:#ac906d' && h > 1) contact(x, z + R, y - h / 2)
      }
      k.at(face.x, 0, face.z, face.yaw, () => assert.ok(model.facade(k, face)))
      if (model === hall) assert.equal(contacts, 6)
      else assert.ok(contacts > 0, model.id)
    }
  }
})

test('The Angel Court door returns to the shop floor and keeps its handle above the pavement', () => {
  const face = elevation(angel.id, [35.15, -254.96], [41.42, -253.42])
  const k = new Kit()
  const at = k.at.bind(k)
  let height = 0
  k.at = (x, y, z, yaw, draw) =>
    at(x, y, z, yaw, () => {
      height += y
      draw()
      height -= y
    })
  const handles: number[] = []
  k.cyl = (x, y, z, _r, _R, _h, finish) => {
    if (finish === 'metal:#c19b60') handles.push(height + y - streetThreshold(k, angel.id, face, x, z))
  }
  k.sign = () => {}
  assert.ok(angel.facade(k, face))
  assert.equal(handles.length, 1)
  assert.ok(handles[0] > 0.97 && handles[0] < 1.1)
})
