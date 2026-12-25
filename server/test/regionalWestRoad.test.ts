import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import richard from '../../client/src/three/blocks/w132558228'
import english, { englishPlan } from '../../client/src/three/blocks/w26378099'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { Kit } from '../../client/src/three/kit'
import { cover, cutWall, hole, solids } from '../../client/src/three/regional/sidgwickFronts'
import { length, occupies, streetClear, yawOf } from '../../client/src/three/streetPlan'

type Face = { points: Vector3[]; tint: string; part: number }
const area = (ring: Vec2[]) =>
  Math.abs(
    ring.reduce((sum, a, i) => {
      const b = ring[(i + 1) % ring.length]
      return sum + a[0] * b[1] - b[0] * a[1]
    }, 0)
  ) / 2
const siteOf = (model: BuildingDetail) => region.buildings.find((b) => b.id === model.id)!

// The six sides of a unit box, each anticlockwise from outside.
const cube = [0, 1, 2].flatMap((axis) =>
  [-0.5, 0.5].map((side) =>
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].map(([u, v]) => {
      const p = [0, 0, 0]
      p[axis] = side
      p[(axis + 1) % 3] = side > 0 ? u : v
      p[(axis + 2) % 3] = side > 0 ? v : u
      return new Vector3(...p)
    })
  )
)

/** Every painted face in survey coordinates, before the terrain moves it. */
function survey(model: BuildingDetail, scope: 'building' | 'district') {
  const k = new Kit(scope)
  const faces: Face[] = [],
    ground: Face[] = [],
    setting: Face[] = [],
    signs: string[] = []
  let frame = new Matrix4(),
    list = faces,
    part = 0
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    frame = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    frame = before
  }
  // Paving follows the terrain. Trees, hedges and stands each have a level.
  k.place = (level, paint) => {
    const before = list
    list = level === true ? ground : setting
    paint()
    list = before
  }
  k.tri = (a, b, c, tint) => {
    assert.ok([...a, ...b, ...c].every(Number.isFinite), model.name)
    const points = [a, b, c].map((p) => new Vector3(...p).applyMatrix4(frame))
    list.push({ points, tint, part: part++ })
  }
  k.box = (x, y, z, w, h, d, tint, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, model.name + ' has an empty box in ' + tint)
    const m = frame
      .clone()
      .multiply(
        new Matrix4().compose(
          new Vector3(x, y, z),
          new Quaternion().setFromEuler(new Euler(rx, ry, rz)),
          new Vector3(w, h, d)
        )
      )
    for (const side of cube) {
      const [a, b, c, e] = side.map((p) => p.clone().applyMatrix4(m))
      list.push({ points: [a, b, c], tint, part }, { points: [a, c, e], tint, part })
    }
    part++
  }
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
  }
  assert.equal(model.mass!(k, siteOf(model)), true)
  return { faces, ground, setting, signs }
}

const surveys = new Map([english, richard].map((m) => [m, survey(m, 'district')]))

test('West Road cladding fills the wall around its openings without covering them', () => {
  const holes = [hole(1, 0, 2, 3), hole(2.5, 4, 1.5, 2), hole(6, 1, 4, 1)]
  assert.deepEqual(solids(10, 5, holes), [
    [0, 2.5],
    [4, 10],
  ])
  assert.deepEqual(solids(10, 1.5, holes, 0.5), [
    [0.5, 1],
    [3, 6],
  ])
  const k = new Kit()
  let covered = 0
  k.tri = (a, b, c) => {
    const twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(twice > 0, 'Cladding faces indoors')
    covered += twice / 2
    const x = (a[0] + b[0] + c[0]) / 3,
      y = (a[1] + b[1] + c[1]) / 3
    assert.ok(!holes.some((o) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h))
  }
  cutWall(k, 10, 0, 8, holes, 'matte:#ffffff')
  // The strips overlap by a millimetre, so allow a little over the exact area.
  assert.ok(Math.abs(covered - (80 - 6 - 3 - 4)) < 0.06, String(covered))

  covered = 0
  const ring: Vec2[] = [
    [0, 0],
    [4, 0],
    [4, 1],
    [1, 1],
    [1, 5],
    [0, 5],
  ]
  k.tri = (a, b, c) => {
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(up > 0, 'Roof faces down')
    covered += up / 2
  }
  cover(k, ring, 3, 'matte:#ffffff')
  cover(k, [...ring].reverse(), 3, 'matte:#ffffff')
  assert.ok(Math.abs(covered - 16) < 1e-6)
})

test('Every West Road wall is closed from the paving to its own eaves', () => {
  for (const [model, { faces }] of surveys) {
    const { points } = siteOf(model)
    // The café gallery and library box are lower than the English range.
    const tops: Record<number, number> = model === english ? { 1: 3.6, 2: 3.6, 4: 7.7, 5: 7.7 } : {}
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length],
        w = length(a, b),
        top = tops[i] ?? model.eaves! - 0.05
      const cell = 0.2,
        start = 0.1037, // clear of the edges, which sit on round figures
        columns = Math.floor((w - 0.12) / cell),
        rows = Math.floor((top - 0.15) / cell)
      const closed = new Uint8Array(columns * rows)
      const local = new Matrix4().makeRotationY(yawOf(a, b)).setPosition(a[0], 0, a[1]).invert()
      const [p, q, r] = [new Vector3(), new Vector3(), new Vector3()]
      for (const { points: face } of faces) {
        p.copy(face[0]).applyMatrix4(local)
        q.copy(face[1]).applyMatrix4(local)
        r.copy(face[2]).applyMatrix4(local)
        // The main stair is the deepest recess, at 2.7 m.
        if (Math.max(p.z, q.z, r.z) < -2.75 || Math.min(p.z, q.z, r.z) > 1.3) continue
        const twice = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)
        if (twice < 1e-7) continue
        const from = (v: number) => Math.max(0, Math.ceil((v - start) / cell))
        for (let m = from(Math.min(p.x, q.x, r.x)); m < columns; m++) {
          const x = start + m * cell
          if (x > Math.max(p.x, q.x, r.x)) break
          for (let n = from(Math.min(p.y, q.y, r.y)); n < rows; n++) {
            const y = start + n * cell
            if (y > Math.max(p.y, q.y, r.y)) break
            const side = (s: Vector3, t: Vector3) => (t.x - s.x) * (y - s.y) - (t.y - s.y) * (x - s.x)
            if (Math.min(side(p, q), side(q, r), side(r, p)) >= -1e-6) closed[m * rows + n] = 1
          }
        }
      }
      const gap = closed.indexOf(0)
      assert.ok(
        gap < 0,
        `${model.name} wall ${i} is open ${(0.1 + Math.floor(gap / rows) * cell).toFixed(1)} m along, ${(0.1 + (gap % rows) * cell).toFixed(1)} m up`
      )
    }
  }
})

test('The West Road roofs cover their outlines, with the café and library below the English range', () => {
  const flat = (model: BuildingDetail, low: number, high: number) =>
    surveys
      .get(model)!
      .faces.filter(({ points }) => {
        const [a, b, c] = points
        return a.y > low && a.y < high && a.y === b.y && b.y === c.y
      })
      .reduce((sum, { points: [a, b, c] }) => {
        const up = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
        return up > 0 ? sum + up / 2 : sum
      }, 0)
  const p = siteOf(english).points
  const { north, south, main } = englishPlan(p)
  const box = area([p[4], p[5], p[6], south]),
    gallery = area([p[1], p[2], p[3], north])
  assert.ok(Math.abs(area(main) + box + gallery - area(p)) < 0.02 * area(p))
  assert.ok(Math.abs(flat(english, english.eaves! - 0.25, english.eaves! - 0.23) - area(main)) < 1)
  assert.ok(flat(english, 7.4, 7.6) >= box - 0.5)
  assert.ok(flat(english, 3.7, 3.73) >= gallery - 0.5)
  const q = siteOf(richard).points
  const stairs = area(q.slice(0, 4)) + area(q.slice(8, 12))
  assert.ok(Math.abs(flat(richard, 13.89, 13.91) - (area(q) - stairs)) < 1)
})

test('West Road fronts leave the pavement clear and keep the paving out of a standalone export', () => {
  for (const [model, { faces, ground }] of surveys) {
    const site = siteOf(model)
    const parts = new Map<number, { low: number; high: number; points: Vector3[] }>()
    for (const { points, part } of faces) {
      const entry = parts.get(part) ?? { low: Infinity, high: -Infinity, points: [] }
      for (const p of points) {
        entry.low = Math.min(entry.low, p.y)
        entry.high = Math.max(entry.high, p.y)
      }
      entry.points.push(...points)
      parts.set(part, entry)
    }
    for (const { low, high, points } of parts.values())
      if (low < 2.1 && high > 0.05)
        for (const p of points)
          assert.ok(
            occupies(p.x, p.z, site, 0.35),
            model.name + ' projects at ' + p.toArray().map((v) => v.toFixed(2))
          )
    assert.ok(ground.length > 0)
    assert.ok(ground.every(({ points }) => points.every((p) => p.y < 0)))
    const alone = survey(model, 'building')
    assert.equal(alone.ground.length + alone.setting.length, 0, model.name)
    const [x, z, u, v] = model.view
    assert.ok(streetClear(x, z, 0.45), model.name)
    assert.ok(occupies(u, v, site, 1.6), model.name)
  }
})

test('The West Road models name only the two faculties and stay within a modest triangle count', () => {
  const limits = new Map([
    [english, 50000],
    [richard, 32000],
  ])
  for (const [model, { faces }] of surveys) {
    assert.ok(faces.length < limits.get(model)!, `${model.name}: ${faces.length}`)
    for (const { tint } of faces) assert.ok(!/^(sash|lattice|shop):/.test(tint), tint)
  }
  assert.deepEqual(surveys.get(english)!.signs, ['Faculty of English', '9 West Road'])
  assert.deepEqual(surveys.get(richard)!.signs, ['Alison Richard Building'])
})
