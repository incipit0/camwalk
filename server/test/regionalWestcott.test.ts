import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city, type Vec2 } from '../../client/src/geo'
import { eastCourtGates } from '../../client/src/geo/eastCourtStops'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import range, { gateway } from '../../client/src/three/blocks/w100328256'
import hall from '../../client/src/three/blocks/w100328277'
import no1 from '../../client/src/three/blocks/w100322373'
import no2 from '../../client/src/three/blocks/w100322385'
import no3 from '../../client/src/three/blocks/w100322384'
import no4 from '../../client/src/three/blocks/w100322383'
import no5 from '../../client/src/three/blocks/w100322379'
import no6 from '../../client/src/three/blocks/w100322378'
import no25 from '../../client/src/three/blocks/w100322365'
import no26 from '../../client/src/three/blocks/w100322359'
import no27 from '../../client/src/three/blocks/w100322360'
import no28 from '../../client/src/three/blocks/w100322361'
import no29 from '../../client/src/three/blocks/w100322355'
import no35 from '../../client/src/three/blocks/w100355794'
import no36 from '../../client/src/three/blocks/w100355796'
import no37 from '../../client/src/three/blocks/w100355795'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { cornice, jesusDatum } from '../../client/src/three/regional/malcolmHouses'
import { brickFace, gableSky, pitch, type Point } from '../../client/src/three/regional/westcottStone'
import { streetClear } from '../../client/src/three/streetPlan'

const site = (id: string) => [...region.buildings, ...city.buildings].find((f) => f.id === id)!
// Follow nested wall frames, to check painted points in map metres.
function track(k: Kit) {
  let frame = (x: number, z: number): [number, number] => [x, z]
  const at = k.at.bind(k)
  k.at = (x, y, z, yaw, paint) => {
    const parent = frame
    frame = (u, v) =>
      parent(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw))
    at(x, y, z, yaw, paint)
    frame = parent
  }
  return (x: number, z: number) => frame(x, z)
}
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
  // The core gate and the range share one stop. The hall has its own in the
  // court, since a wing cannot refer to a name that is pinned twice.
  assert.deepEqual(range.view.slice(0, 2), gate.pos)
  assert.equal(hall.partOf, undefined)
  assert.ok(streetClear(hall.view[0], hall.view[1], 0.45))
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
      k.sign = (_x, _y, _z, _w, _h, text) => {
        signs.push(text)
      }
      k.box = (_x, _y, _z, w, h, d, finish) => {
        assert.ok(Math.min(w, h, d) > 0)
        assert.doesNotMatch(finish, /Window:|^sash:|NaN/)
      }
      const place = track(k)
      k.tri = (a, b, c, finish) => {
        assert.ok([...a, ...b, ...c].every(Number.isFinite))
        if (!finish.startsWith('slate:')) return
        assert.ok(cross(a, b, c)[1] > 0)
        tiles++
        for (const p of [a, b, c]) {
          top = Math.max(top, p[1])
          const [x, z] = place(p[0], p[2])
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

// Heights above sea level of the slates, the top stone course and the door step.
function survey(model: BuildingDetail) {
  const f = site(model.id),
    level = foundationLevel(f)
  const k = new Kit('district')
  const slates: number[] = [],
    courses: number[] = [],
    signs: string[] = []
  let floor = -Infinity,
    foot = Infinity
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
  }
  k.tri = (a, b, c, finish) => {
    assert.ok([...a, ...b, ...c].every(Number.isFinite))
    if (!finish.startsWith('slate:')) return
    assert.ok(cross(a, b, c)[1] > 0)
    slates.push(...[a, b, c].map((p) => p[1] + level))
  }
  k.box = (_x, y, z, w, h, d, finish) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.name} ${finish}`)
    if (finish !== 'portland:#ccc3ad') return
    if (w > 6) courses.push(y + h / 2 + level)
    // Treads are the only thin slabs of this stone.
    if (h === 0.06) {
      floor = Math.max(floor, y + h / 2)
      foot = Math.min(foot, y + h / 2)
      assert.ok(z > -0.2 && z < 1.2)
    }
  }
  assert.equal(model.mass!(k, f), true)
  assert.ok(streetClear(model.view[0], model.view[1], 0.45), model.name)
  assert.ok(floor > 0.1 && floor < 0.8 && floor - foot > 0.12)
  assert.ok(signs.includes(model.name.split(' ')[0]))
  return { top: Math.max(...slates), low: Math.min(...slates), course: Math.max(...courses) }
}

test('Each side of Malcolm Street keeps one cornice and ridge across the falling floor levels', () => {
  for (const [row, neighbour] of [
    [[no1, no2, no3, no4, no5, no6], 'w100322389'],
    [[no25, no26, no27, no28, no29], 'w100322371'],
  ] as const) {
    // The central house beside the row keeps its cornice at the shared height.
    const line = foundationLevel(site(neighbour)) + cornice
    const found = row.map(survey)
    for (const { top, course } of found) {
      assert.ok(Math.abs(course - 0.0335 - line) < 0.012)
      assert.ok(Math.abs(top - found[0].top) < 0.012)
      assert.ok(top - line > 3.6 && top - line < 4.4)
    }
    const floors = row.map((m) => foundationLevel(site(m.id)))
    assert.ok(Math.max(...floors) - Math.min(...floors) > 0.3)
  }
})

test('35 to 37 Jesus Lane share one roof, and the garden wall reaches Malcolm Street', () => {
  const found = [no35, no36, no37].map(survey)
  for (const { top, low } of found) {
    assert.ok(Math.abs(top - jesusDatum - 10.5) < 0.01)
    assert.ok(Math.abs(low - jesusDatum - 6.9) < 0.01)
  }
  // The wall runs from the railings past the west gable to the corner of No 29.
  const k = new Kit('district'),
    place = track(k)
  const wall: Vec2[] = []
  k.tri = (a, b, c, finish) => {
    if (finish === 'stock:#efe2bd') wall.push(...[a, b, c].map((p) => place(p[0], p[2])))
  }
  no35.mass!(k, site(no35.id))
  const near = ([x, z]: Vec2) => Math.min(...wall.map(([u, v]) => Math.hypot(u - x, v - z)))
  assert.ok(near(site(no29.id).points[3]) < 0.3)
  assert.ok(near(site(no35.id).points[3]) < 0.3)
  // It leaves the public pavement of Malcolm Street open, also past the
  // railings of No 29 at its end.
  for (const [x, z] of wall) assert.ok(streetClear(x - 1.4, z, 0.3))
})
