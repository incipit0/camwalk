import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import divinity from '../../client/src/three/blocks/w26987097'
import pendlebury from '../../client/src/three/blocks/w132558147'
import villa from '../../client/src/three/blocks/w132558230'
import { alongRun, bays, course, flatRoof, wallRun } from '../../client/src/three/regional/bandedWall'
import { streetClear } from '../../client/src/three/streetPlan'

type Point = [number, number, number]

/** Highest of the given slopes over a point on the map. */
function heightAt(pitches: Point[][], x: number, z: number) {
  let y = -Infinity
  for (const [a, b, c] of pitches) {
    const det = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
    const f = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / det,
      g = ((z - a[2]) * (b[0] - a[0]) - (x - a[0]) * (b[2] - a[2])) / det
    if (f >= -1e-6 && g >= -1e-6 && f + g <= 1 + 1e-6)
      y = Math.max(y, a[1] + f * (b[1] - a[1]) + g * (c[1] - a[1]))
  }
  return y
}

/** Record every part in map space without building any meshes. */
function record(scope: 'district' | 'building') {
  const k = new Kit(scope)
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const place = ([x, y, z]: Point): Point => {
    const c = Math.cos(frame.yaw),
      s = Math.sin(frame.yaw)
    return [frame.x + x * c + z * s, frame.y + y, frame.z - x * s + z * c]
  }
  const boxes: { at: Point; size: Point; finish: string }[] = []
  const triangles: { points: Point[]; finish: string }[] = []
  const signs: { at: Point; text: string }[] = []
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    const [X, Y, Z] = place([x, y, z])
    frame = { x: X, y: Y, z: Z, yaw: before.yaw + yaw }
    paint()
    frame = before
  }
  k.box = (x, y, z, w, h, d, finish) => {
    assert.ok([x, y, z, w, h, d].every(Number.isFinite) && Math.min(w, h, d) > 0, finish + [x, y, z, w, h, d])
    boxes.push({ at: place([x, y, z]), size: [w, h, d], finish })
  }
  k.cyl = (x, y, z, a, b, h) => assert.ok([x, y, z, a, b, h].every(Number.isFinite) && h > 0)
  k.tri = (a, b, c, finish) => triangles.push({ points: [a, b, c].map(place), finish })
  k.sign = (x, y, z, _w, _h, text) => signs.push({ at: place([x, y, z]), text })
  // Stands, trees and garden walls each stand on their own level. The
  // precinct test checks those against the mapped paths and doors.
  k.place = (level, paint) => {
    if (level === true) paint()
  }
  return { k, boxes, triangles, signs }
}

function area(points: Vec2[]) {
  return Math.abs(
    points.reduce((sum, [x, z], i) => {
      const [u, v] = points[(i + 1) % points.length]
      return sum + x * v - z * u
    }, 0) / 2
  )
}

function distance(x: number, z: number, ring: Vec2[]) {
  let best = Infinity,
    inside = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
    best = Math.min(best, Math.hypot(x - a - t * (c - a), z - b - t * (d - b)))
    if (b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a)) inside = !inside
  })
  return inside ? -best : best
}

test('Banded courses share one mitre at outside and inside corners', () => {
  // Outdoors is south, then east around an outside corner, then south again.
  const run = wallRun([
    [0, 0],
    [4, 0],
    [4, -3],
    [7, -3],
  ])
  assert.ok(Math.abs(run.turns[1] - 1) < 1e-9 && Math.abs(run.turns[2] + 1) < 1e-9)
  for (const depth of [0.2, -0.45]) {
    for (const [s, x, z] of [
      [4, 4 + depth, depth],
      [7, 4 + depth, -3 + depth],
    ]) {
      const before = alongRun(run, s - 1e-7, depth),
        after = alongRun(run, s, depth)
      for (const p of [before, after]) assert.ok(Math.hypot(p[0] - x, p[1] - z) < 1e-5)
    }
  }
  const { k, boxes } = record('building')
  course(k, run, [1, 2], [0, 0.3], 'matte:#ffffff')
  // The outside corner reaches past the wall and closes the notch.
  assert.deepEqual(
    boxes.map((b) => b.size[0].toFixed(2)),
    ['4.30', '3.30', '3.00']
  )
  assert.deepEqual(
    bays(run, 1.3).filter(([s, t]) => s < 4 !== t <= 4),
    [],
    'a pane never bends around a corner'
  )
})

test('A level roof faces the sky whichever way round its outline runs', () => {
  const outline: Vec2[] = [
    [0, 0],
    [6, 0],
    [6, 2],
    [2, 2],
    [2, 5],
    [0, 5],
  ]
  for (const ring of [outline, outline.slice().reverse()]) {
    const { k, triangles } = record('building')
    flatRoof(k, ring, 3, 'matte:#ffffff')
    let total = 0
    for (const { points } of triangles) {
      const [a, b, c] = points
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert.ok(up > 0)
      total += up / 2
    }
    assert.ok(Math.abs(total - 18) < 1e-9)
  }
})

test('The Divinity drum, terraces and low range close over the mapped outline', () => {
  const site = region.buildings.find((b) => b.id === divinity.id)!
  assert.ok(streetClear(divinity.view[0], divinity.view[1], 0.45))
  for (const scope of ['building', 'district'] as const) {
    const { k, boxes, triangles, signs } = record(scope)
    assert.equal(divinity.mass!(k, site), true)
    const decks = new Map<number, number>()
    // The low terrace must not break out through the parapet of its rear
    // wall. Measure how far east of that wall each corner lies.
    const [p, q] = [site.points[16], site.points[17]]
    const east = (x: number, z: number) =>
      ((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / Math.hypot(q[0] - p[0], q[1] - p[1])
    const terrace = triangles.filter(
      ({ points, finish }) => finish.startsWith('flags:') && points.every((p) => Math.abs(p[1] - 4.05) < 0.01)
    )
    assert.ok(terrace.length)
    for (const { points } of terrace)
      for (const [x, , z] of points)
        assert.ok(east(x, z) > 0.1, 'terrace corner at ' + [x.toFixed(2), z.toFixed(2)])
    for (const { points, finish } of triangles) {
      if (!/^(matte|flags|setts):/.test(finish) || new Set(points.map((p) => p[1])).size > 1) continue
      const [a, b, c] = points
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert.ok(up > 0)
      const y = Math.round(a[1] * 100) / 100
      decks.set(y, (decks.get(y) ?? 0) + up / 2)
    }
    const [low, middle, high, drum] = [4.05, 7.65, 10.45, 12.5].map((y) => decks.get(y) ?? 0)
    assert.ok(drum > 320 && drum < 380, 'drum ' + drum)
    assert.ok(low > 85 && low < 130 && middle > 90 && high > 90)
    // The upper deck passes under the drum. Nothing else overlaps.
    const covered = low + middle + high + drum
    assert.ok(covered > area(site.points) * 0.9 && covered < area(site.points) * 1.2, 'cover ' + covered)
    // Only the setts by the entrance are laid outside the building.
    const setts = decks.get(-0.01) ?? 0
    assert.ok(scope === 'district' ? setts > 20 && setts < 28 : setts === 0, 'setts ' + setts)
    // Walls that people can touch stay with the collision outline.
    for (const { at, size, finish } of boxes) {
      if (at[1] - size[1] / 2 > 2 || finish.startsWith('metal:')) continue
      const d = distance(at[0], at[2], site.points)
      assert.ok(
        d < (finish.startsWith('grass:') ? 0.75 : 0.65),
        finish + ' at ' + at + ' stands ' + d.toFixed(2) + ' m out'
      )
    }
    assert.deepEqual(
      signs.map((s) => s.text),
      ['FACULTY OF DIVINITY']
    )
    const [x, , z] = signs[0].at
    assert.ok(distance(x, z, site.points) < 1.6)
    const tops = boxes.map(({ at, size }) => at[1] + size[1] / 2)
    assert.ok(Math.max(...tops) < 13.8)
  }
})

test('The library and villa roofs cover their outlines and face the sky', () => {
  for (const [model, finish, high, low] of [
    [pendlebury, /^(metal:#a3abae|matte:#6d6f6b)/, 5.25, 2.86],
    [villa, /^slate:/, 11.7, 2.8],
  ] as const) {
    const site = region.buildings.find((b) => b.id === model.id)!
    assert.ok(streetClear(model.view[0], model.view[1], 0.45))
    const { k, triangles, signs } = record('building')
    assert.equal(model.mass!(k, site), true)
    assert.equal(signs.length, 0)
    const pitches = triangles.filter((t) => finish.test(t.finish)).map((t) => t.points)
    let peak = 0
    for (const [a, b, c] of pitches) {
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert.ok(up > 1e-6, 'a slope faces down at ' + a)
      peak = Math.max(peak, a[1], b[1], c[1])
    }
    assert.ok(Math.abs(peak - high) < 0.02)
    // The highest slope over each point leaves no gap at a hip or valley.
    const xs = site.points.map((p) => p[0]),
      zs = site.points.map((p) => p[1])
    let points = 0
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.37)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.41) {
        if (distance(x, z, site.points) > -0.1) continue
        points++
        const y = heightAt(pitches, x, z)
        assert.ok(y > low, model.name + ' is open at ' + [x, z] + ' ' + y)
      }
    assert.ok(points > 1500)
  }
})

test('The slates of the villa overhang its skewed east wall by one width as far as the gable', () => {
  const site = region.buildings.find((b) => b.id === villa.id)!
  const { k, triangles } = record('building')
  villa.mass!(k, site)
  const pitches = triangles.filter((t) => t.finish.startsWith('slate:')).map((t) => t.points)
  const [a, b] = [site.points[1], site.points[2]],
    w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    along: Vec2 = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  // Beyond the main gable, from its bargeboard to the north-east corner.
  for (let s = 11.4; s < w - 0.1; s += 0.3) {
    const at = (out: number) =>
      heightAt(pitches, a[0] + along[0] * s - along[1] * out, a[1] + along[1] * s + along[0] * out)
    const wall = at(0)
    assert.ok(Math.abs(wall - 7.4) < 0.06, 'slates meet the wall head at ' + wall)
    assert.ok(at(0.2) < wall && at(0.2) > 6.9, 'no overhang ' + s.toFixed(1) + ' m along')
    assert.equal(at(0.32), -Infinity)
  }
})
