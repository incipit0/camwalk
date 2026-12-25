import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import citadel from '../../client/src/three/blocks/w134708383'
import shop from '../../client/src/three/blocks/w134708381'
import warehouse from '../../client/src/three/blocks/w134708386'
import hall from '../../client/src/three/blocks/w134707628'
import terrace, { row } from '../../client/src/three/blocks/w134707624'
import northVillas from '../../client/src/three/blocks/w134746674'
import southVillas from '../../client/src/three/blocks/w134746670'
import { cut, ring, type Hole, type Point } from '../../client/src/three/regional/tenisonMasonry'
import { nearest, streetClear } from '../../client/src/three/streetPlan'

const models = [citadel, shop, warehouse, hall, terrace, northVillas, southVillas]
const site = (m: BuildingDetail) => region.buildings.find((b) => b.id === m.id)!

type Box = { at: Point; size: Point; finish: string }
// Follow every nested wall frame, so the checks can work in map metres.
function record(m: BuildingDetail, scope: 'building' | 'district') {
  const k = new Kit(scope)
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const world = ([x, y, z]: Point): Point => [
    frame.x + x * Math.cos(frame.yaw) + z * Math.sin(frame.yaw),
    frame.y + y,
    frame.z - x * Math.sin(frame.yaw) + z * Math.cos(frame.yaw),
  ]
  const boxes: Box[] = [],
    faces: { points: Point[]; finish: string }[] = [],
    signs: string[] = []
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    const [u, v, w] = world([x, y, z])
    frame = { x: u, y: v, z: w, yaw: before.yaw + yaw }
    paint()
    frame = before
  }
  k.place = (_level, paint) => paint()
  k.ground = () => 0
  k.box = (x, y, z, w, h, d, finish) => {
    assert.ok([x, y, z, w, h, d].every(Number.isFinite), finish)
    assert.ok(Math.min(w, h, d) > 0, `${m.id} ${finish} ${[w, h, d]}`)
    boxes.push({ at: world([x, y, z]), size: [w, h, d], finish })
  }
  k.cyl = (x, y, z, a, b, h) => assert.ok([x, y, z].every(Number.isFinite) && Math.max(a, b) > 0 && h > 0)
  k.ball = k.rod = () => {}
  k.sign = (_x, _y, _z, _w, _h, text) => signs.push(text)
  k.tri = (a, b, c, finish) => {
    assert.ok([...a, ...b, ...c].every(Number.isFinite), finish)
    faces.push({ points: [world(a), world(b), world(c)], finish })
  }
  assert.equal(m.mass!(k, site(m)), true)
  return { boxes, faces, signs }
}

test('Arched and flat openings are cut cleanly out of a gable', () => {
  const holes: Hole[] = [
    { x: -2, w: 1.36, sill: 1, head: 3.2, rise: 0.68 },
    { x: 2, w: 2.7, sill: 1, head: 3.2, rise: 0.36 },
    { x: 0, w: 0.9, sill: 4, head: 5 },
  ]
  const outline: Vec2[] = [
    [-5, 0],
    [5, 0],
    [5, 5],
    [0, 8],
    [-5, 5],
  ]
  const area = (p: Vec2[]) =>
    p.reduce((s, [x, y], i) => s + (x * p[(i + 1) % p.length][1] - y * p[(i + 1) % p.length][0]) / 2, 0)
  const k = new Kit('building')
  let total = 0
  k.tri = (a, b, c) => {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(turn > 0)
    total += turn / 2
  }
  cut(
    k,
    outline,
    holes.map((o) => ring(o)),
    'stock:#ffffff'
  )
  const expected = area(outline) - holes.reduce((s, o) => s + area(ring(o)), 0)
  assert.ok(Math.abs(total - expected) < 1e-6)
  // A round head keeps its spring line at the jambs and its crown at the head.
  const round = ring(holes[0])
  assert.ok(Math.abs(round[2][0] - -1.32) < 1e-6 && Math.abs(round[2][1] - 2.52) < 1e-6)
  assert.ok(Math.abs(Math.max(...round.map((p) => p[1])) - 3.2) < 1e-6)
})

test('Every Tenison Road roof faces the sky and stays over its own plot', () => {
  for (const m of models)
    for (const scope of ['building', 'district'] as const) {
      const { faces } = record(m, scope)
      const roof = faces.filter((f) => f.finish.startsWith('slate:'))
      assert.ok(roof.length >= 4, m.name)
      for (const {
        points: [a, b, c],
      } of roof) {
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
        assert.ok(up > 0, `${m.name}: a slate face is inside out`)
        for (const [x, , z] of [a, b, c]) {
          const ringPoints = site(m).points
          let inside = false,
            gap = Infinity
          ringPoints.forEach((p, i) => {
            const q = ringPoints[(i + 1) % ringPoints.length]
            gap = Math.min(gap, Math.sqrt(nearest(x, z, p, q)))
            if (p[1] > z !== q[1] > z && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0])
              inside = !inside
          })
          // The deepest bays stand just over 80 cm in front of the wall.
          assert.ok(inside || gap < 1.2, `${m.name}: roof ${gap.toFixed(2)} m outside the plot`)
        }
      }
    }
})

test('Garden walls, hedges and railings leave the full pavement clear', () => {
  const road = region.roads.find((f) => f.id === 'w143954797')!.points
  const distance = (x: number, z: number) =>
    Math.sqrt(Math.min(...road.slice(1).map((q, i) => nearest(x, z, road[i], q))))
  const posts = new Set<number>()
  for (const m of models) {
    const [x, z] = m.view
    assert.ok(streetClear(x, z, 0.45), m.name)
    for (const { at, size, finish } of record(m, 'district').boxes) {
      const depth = Math.min(size[0], size[2]) / 2
      // Three photographed timber posts stand by the kerb at the Citadel.
      // They keep a clear metre of the flags between them and the walls.
      if (m === citadel && Math.max(size[0], size[2]) < 0.16 && distance(at[0], at[2]) < 4) {
        assert.ok(distance(at[0], at[2]) - depth > 3 && distance(at[0], at[2]) + 0.11 < 3.43)
        posts.add(at[0])
        continue
      }
      // Half the carriageway and the flags behind it, 2.95 + 1.48 m.
      assert.ok(
        distance(at[0], at[2]) - depth > 4.43 - 0.02,
        `${m.name} ${finish} ${at.map((v) => v.toFixed(2))}`
      )
    }
  }
  assert.equal(posts.size, 3)
})

test('The landmarks keep their recorded lettering and the long row has nineteen houses', () => {
  // Two of the six foundation stones can be read.
  assert.deepEqual(
    record(citadel, 'building').signs.sort(),
    [
      'The Salvation Army',
      ...['Mrs Agnes Smith-Lewis', 'C H Wilkinson Esq'].flatMap((name) => ['Laid by', name, 'March 26th 1914']),
    ].sort()
  )
  assert.deepEqual(record(warehouse, 'building').signs, ['GEORGE BOLTON.'])
  assert.ok(record(warehouse, 'district').signs.includes('23'))
  assert.deepEqual(record(hall, 'building').signs, ['Goods Entrance.', '1915', '2A'])
  assert.ok(record(shop, 'building').signs.includes('SALLY ANN’S'))
  assert.equal(row.length, 19)
  assert.deepEqual([row[0].number, row.at(-1)!.number], [40, 4])
  // Doors pair at 38 and 36, and at 14 and 12. The taller bays end the row.
  assert.deepEqual(
    row.filter((h) => h.hand < 0).map((h) => h.number),
    [38, 14, 4]
  )
  assert.deepEqual(
    row.filter((h) => h.tall).map((h) => h.number),
    [40, 4]
  )
})

test('A single building leaves the pavement and gardens to the street', () => {
  for (const m of models) {
    const alone = record(m, 'building'),
      street = record(m, 'district')
    const ground = /^(flags|asphalt|grass|herringbone):/
    assert.equal(alone.faces.filter((f) => ground.test(f.finish)).length, 0, m.name)
    assert.ok(
      street.faces.some((f) => ground.test(f.finish)),
      m.name
    )
  }
})
