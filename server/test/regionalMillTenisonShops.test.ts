import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3, type Matrix4 } from 'three'
import type { Feature } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import carlos from '../../client/src/three/blocks/w135032815'
import hairdresser from '../../client/src/three/blocks/w135032826'
import samaan from '../../client/src/three/blocks/w135032814'
import tiddis from '../../client/src/three/blocks/w135032822'
import sainsburys from '../../client/src/three/blocks/w135032816'
import no82 from '../../client/src/three/blocks/w135032813'
import no84 from '../../client/src/three/blocks/w135032820'
import no86 from '../../client/src/three/blocks/w135032817'
import no88 from '../../client/src/three/blocks/w134951138'
import bacchanalia from '../../client/src/three/blocks/w135028960'
import camCycles from '../../client/src/three/blocks/w135028958'
import littlePetra from '../../client/src/three/blocks/w135029005'
import foodStore from '../../client/src/three/blocks/w135028963'
import whiteHouse from '../../client/src/three/blocks/w134708384'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { terraceDormer } from '../../client/src/three/regional/millTenisonTerrace'
import { workplacePlan } from '../../client/src/three/regional/workplaces'
import { occupies, streetClear } from '../../client/src/three/streetPlan'

type Point = [number, number, number]
type Face = { a: Point; b: Point; c: Point; finish: string }
const west = [carlos, hairdresser, samaan, tiddis, sainsburys, no82, no84, no86]
const terrace = [bacchanalia, camCycles, littlePetra, foodStore]
const all = [...west, no88, ...terrace, whiteHouse]
const site = (m: BuildingDetail): Feature => region.buildings.find((f) => f.id === m.id)!

/** Every triangle in map metres, with sign text recorded and not drawn. */
function build(m: BuildingDetail, scope: 'building' | 'district' = 'building') {
  const k = new Kit(scope),
    faces: Face[] = [],
    signs: string[] = []
  let triangles = 0
  const { tri, box, cyl, ball } = k
  k.tri = function (a, b, c, finish, ...rest) {
    const { base } = k as unknown as { base: Matrix4 }
    const at = (p: Point) => new Vector3(...p).applyMatrix4(base).toArray() as Point
    faces.push({ a: at(a), b: at(b), c: at(c), finish })
    tri.call(k, a, b, c, finish, ...rest)
  }
  k.box = function (x, y, z, w, h, d, finish, ...rest) {
    assert.ok(Math.min(w, h, d) > 0, `${m.id} has an inside-out ${finish} box`)
    triangles += 12
    box.call(k, x, y, z, w, h, d, finish, ...rest)
  }
  k.cyl = function (...args) {
    triangles += 4 * (args[7] ?? 12)
    cyl.apply(k, args)
  }
  k.ball = function (...args) {
    triangles += 60
    ball.apply(k, args)
  }
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
    triangles += 2
  }
  assert.equal(m.mass!(k, site(m)), true)
  return { faces, signs, triangles: triangles + faces.length }
}
const lift = ({ a, b, c }: Face) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

test('Each front keeps its public view clear and stands on its mapped outline', () => {
  for (const m of all) {
    const [x, z, u, v] = m.view
    assert.ok(streetClear(x, z, 0.45), m.id)
    assert.ok(!occupies(x, z, site(m)), m.id)
    // The view points at the building it names.
    const near = site(m).points.some(([p, q]) => Math.hypot(p - u, q - v) < 9)
    assert.ok(near, m.id)
  }
})

test('Slates and flat roofs face the sky and cover the whole outline', () => {
  for (const m of all) {
    const { faces } = build(m)
    const points = site(m).points
    const roof = faces.filter(
      (f) => /^slate:|^metal:#7d7f80|^metal:#77797b/.test(f.finish) && Math.abs(lift(f)) > 1e-4
    )
    for (const f of roof) assert.ok(lift(f) > 0, `${m.id} has a slope that faces down`)
    const covered = (x: number, z: number) =>
      roof.some(({ a, b, c }) => {
        const side = (p: Point, q: Point) => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0])
        const s = [side(a, b), side(b, c), side(c, a)]
        return s.every((v) => v <= 1e-6) || s.every((v) => v >= -1e-6)
      })
    const xs = points.map((p) => p[0]),
      zs = points.map((p) => p[1])
    let missed = 0,
      total = 0
    for (let x = Math.min(...xs) + 0.2; x < Math.max(...xs); x += 0.43)
      for (let z = Math.min(...zs) + 0.2; z < Math.max(...zs); z += 0.43)
        if (occupies(x, z, site(m))) {
          total++
          if (!covered(x, z)) missed++
        }
    assert.ok(total > 100)
    assert.ok(missed <= total * 0.01, `${m.id} leaves ${missed} of ${total} roof samples open`)
  }
})

test('Shared roofs meet at one eaves and ridge level across each party wall', () => {
  for (const row of [[carlos, hairdresser], [no82, no84, no86], terrace]) {
    const tops = row.map((m) => {
      const base = foundationLevel(site(m))
      const slates = build(m)
        .faces.filter((f) => f.finish.startsWith('slate:'))
        .flatMap((f) => [f.a[1], f.b[1], f.c[1]])
      return base + Math.max(...slates)
    })
    assert.ok(Math.max(...tops) - Math.min(...tops) < 0.005, tops.join(' '))
  }
})

test('Nos. 90 to 96 alternate hands, with a dormer over every three-light window', () => {
  // Offset of each attic gable from the centre of its front.
  const hand = terrace.map((m) => {
    const p = site(m).points,
      i = m === foodStore ? 3 : 1
    const [a, b] = [p[i], p[(i + 1) % p.length]]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    const apex = build(m).faces.filter((f) => f.finish === '#857f72')
    assert.equal(apex.length, 1)
    const [x, , z] = apex[0].c
    return ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / w - w / 2
  })
  assert.deepEqual(hand.map(Math.sign), [1, -1, 1, -1])
  // The attic window stays in front of the slope that it grows out of.
  const k = new Kit('building'),
    cheeks: number[] = []
  k.tri = (a, b, c, finish) => {
    if (finish === '#857f72') cheeks.push(a[2], b[2], c[2])
  }
  terraceDormer(k, 0, '#ffffff', '#ffffff')
  assert.deepEqual(new Set(cheeks), new Set([-0.72]))
})

test('No. 80 stands a storey above No. 78, and both share one shop below', () => {
  const p = site(sainsburys).points,
    base = foundationLevel(site(sainsburys))
  const { faces, signs } = build(sainsburys)
  const [a, b] = [p[3], p[4]],
    w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const along = (q: Point) => ((q[0] - a[0]) * (b[0] - a[0]) + (q[2] - a[1]) * (b[1] - a[1])) / w - w / 2
  const slates = faces.filter((f) => f.finish.startsWith('slate:')).flatMap((f) => [f.a, f.b, f.c])
  const left = Math.max(...slates.filter((q) => along(q) < 0.9).map((q) => q[1])),
    right = Math.max(...slates.filter((q) => along(q) > 1.5).map((q) => q[1]))
  assert.ok(Math.abs(left + base - 9.98 - 11.3) < 0.02)
  assert.ok(Math.abs(right + base - 9.98 - 8.6) < 0.02)
  // No brick or render of the party wall crosses the shop floor.
  const crossing = faces.filter(
    (f) =>
      /^stock:|^brick:|^#cfbd97/.test(f.finish) &&
      [f.a, f.b, f.c].every((q) => Math.abs(along(q) - 1.2) < 0.05) &&
      Math.min(f.a[1], f.b[1], f.c[1]) < 3
  )
  assert.equal(crossing.length, 0)
  assert.deepEqual(signs, ['Open every day 7am - 11pm', 'Sainsbury’s', 'Local'])
})

test('Shops without a confirmed tenant carry no trading name', () => {
  assert.deepEqual(build(no82).signs, ['82'])
  assert.deepEqual(build(no84).signs, [])
  assert.deepEqual(build(no88).signs, [])
  for (const m of [no82, no84, no86, no88]) assert.match(m.name, /^8[2468] Mill Road$/)
})

test('No. 86 carries only the name read on its Tenison Road signboard', () => {
  assert.deepEqual(new Set(build(no86).signs), new Set(['MAZA', 'TENISON ROAD']))
})

test('The oriels at No. 70 rest on dished brackets with five ribs each', () => {
  const k = new Kit('building'),
    b = site(carlos)
  const feet = new Set<string>()
  const rod = k.rod.bind(k)
  k.rod = (x, y, z, u, v, t, r, finish, n) => {
    if (finish === '#b9b1a3') {
      // Each rib runs inwards and down, and ends against the wall.
      assert.ok(v < y && t <= z + 1e-9)
      if (t <= 0.1001 && v < 3.7) feet.add(u.toFixed(2))
    }
    rod(x, y, z, u, v, t, r, finish, n)
  }
  carlos.mass!(k, b)
  assert.equal(feet.size, 10)
})

test('The models replace the generic dining front and stay within a street budget', () => {
  for (const m of [carlos, no84, no88]) assert.notEqual(workplacePlan(site(m), 7, 2)?.kind, 'dining')
  for (const m of all) {
    // Only the district build carries the paving in front of the shop.
    assert.ok(!build(m).faces.some((f) => f.finish.startsWith('pavement:')), m.id)
    const { faces, triangles } = build(m, 'district')
    assert.ok(
      faces.some((f) => f.finish.startsWith('pavement:')),
      m.id
    )
    assert.ok(triangles < 15000, `${m.id} uses ${triangles} triangles`)
  }
})
