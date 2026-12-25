import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eastCourtGates } from '../../client/src/geo/eastCourtStops'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import range, { gateway } from '../../client/src/three/blocks/w100328256'
import hall from '../../client/src/three/blocks/w100328277'
import { brickFace, gableSky, pitch, type Point } from '../../client/src/three/regional/westcottStone'
import { streetClear } from '../../client/src/three/streetPlan'

const site = (id: string) => region.buildings.find((f) => f.id === id)!
const cross = (a: Point, b: Point, c: Point): Point => {
  const [u, v, w] = [0, 1, 2].map((i) => b[i] - a[i])
  const [x, y, z] = [0, 1, 2].map((i) => c[i] - a[i])
  return [v * z - w * y, w * x - u * z, u * y - v * x]
}

test('Brick runs up into a gable, leaves each window open and always faces out', () => {
  const k = new Kit('building')
  let area = 0
  k.tri = (a, b, c) => {
    const [x, y, z] = cross(a, b, c)
    assert.ok(z > 0 && Math.abs(x) + Math.abs(y) < 1e-9)
    area += z / 2
    const mid = [0, 1].map((i) => (a[i] + b[i] + c[i]) / 3)
    assert.ok(!(Math.abs(mid[0] - 0.4) < 0.6 && mid[1] > 2 && mid[1] < 3.5))
  }
  const g = { x: 0, half: 3, foot: 5, apex: 8, shoulder: 0.5 }
  brickFace(k, -3, 3, 0, gableSky(g), [{ x: 0.4, w: 1.2, sill: 2, head: 3.5 }])
  assert.ok(Math.abs(area - (30 + 2.5 * 3 - 1.8)) < 0.02)
})

test('A roof plane faces the sky from either winding and climbs in slope metres', () => {
  const ring: Point[] = [
    [0, 5, 0],
    [4, 5, 0],
    [4, 8, -4],
    [0, 8, -4],
  ]
  for (const points of [ring, ring.slice().reverse()]) {
    const k = new Kit('building')
    let faces = 0
    k.tri = (a, b, c, _tint, coords) => {
      assert.ok(cross(a, b, c)[1] > 0)
      const v = coords!.map((p) => p[1])
      assert.ok(Math.abs(Math.max(...v) - Math.min(...v) - 5) < 1e-9)
      faces++
    }
    pitch(k, points, 'slate:#ffffff')
    assert.equal(faces, 2)
  }
})

test('Westcott House keeps its gate on the arrival, with closed roofs inside the mapped outline', () => {
  const gate = eastCourtGates.find((e) => e.id === range.id)!
  assert.deepEqual([...gate.pos, ...gate.view], range.view.slice(0, 4))
  const b = site(range.id)
  const [east, west] = [b.points[10], b.points[11]]
  const front = Math.hypot(west[0] - east[0], west[1] - east[1])
  const along =
    ((gate.view[0] - east[0]) * (west[0] - east[0]) + (gate.view[1] - east[1]) * (west[1] - east[1])) / front
  assert.ok(Math.abs(along - gateway) < 0.3)
  assert.equal(hall.partOf, range.id)
  assert.ok(!hall.aliases)

  for (const model of [range, hall]) {
    assert.ok(streetClear(model.view[0], model.view[1], 0.45))
    const f = site(model.id)
    const xs = f.points.map((p) => p[0]),
      zs = f.points.map((p) => p[1])
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope)
      const signs: string[] = []
      let top = 0,
        tiles = 0
      const at = k.at.bind(k)
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      k.box = (_x, _y, _z, w, h, d, finish) => {
        assert.ok(Math.min(w, h, d) > 0)
        assert.doesNotMatch(finish, /Window:|^sash:|NaN/)
      }
      // Follow the nested wall frames to check roofs in map metres.
      let frame = (x: number, z: number): [number, number] => [x, z]
      k.at = (x, y, z, yaw, paint) => {
        const parent = frame
        frame = (u, v) =>
          parent(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw))
        at(x, y, z, yaw, paint)
        frame = parent
      }
      k.tri = (a, b, c, finish) => {
        assert.ok([...a, ...b, ...c].every(Number.isFinite))
        if (!finish.startsWith('slate:')) return
        assert.ok(cross(a, b, c)[1] > 0)
        tiles++
        for (const p of [a, b, c]) {
          top = Math.max(top, p[1])
          const [x, z] = frame(p[0], p[2])
          assert.ok(x > Math.min(...xs) - 0.8 && x < Math.max(...xs) + 0.8)
          assert.ok(z > Math.min(...zs) - 0.8 && z < Math.max(...zs) + 0.8)
        }
      }
      assert.equal(model.mass!(k, f), true)
      assert.ok(tiles >= 6)
      assert.ok(model === range ? top > 12.3 && top < 12.7 : top > 11.6 && top < 12.1)
      assert.equal(signs.filter((t) => t === 'WESTCOTT').length, model === range ? 2 : 0)
    }
  }
})
