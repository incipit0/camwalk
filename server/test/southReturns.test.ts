import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { southFurniture } from '../../client/src/three/SouthPaving'

test('Both University Centre piers opposite the boat shed block the walking line', () => {
  // The 7.16 m bay is split across several short survey edges.
  for (const [x, z] of [
    [-82.173, 326.921],
    [-80.098, 332.976],
  ]) {
    assert.ok(southFurniture.some(({ pos: [u, v], r }) => Math.hypot(x - u, z - v) < 0.01 && r >= 0.2))
  }
})

// Distances along and right of each original survey axis, in metres.
function section(id: string, start = 0) {
  const [[x, z], [u, v]] = city.roads.find((f) => f.id === id)!.points.slice(start)
  const d = Math.hypot(u - x, v - z)
  const dx = (u - x) / d,
    dz = (v - z) / d
  return (s: number, r: number) => pavementLift(x + dx * s - dz * r, z + dz * s + dx * r)
}

test('Granta Place keeps both footways between the University Centre, the rail and the shed', () => {
  // Measure across the long segment of w3993079 before it turns to
  // Little St Mary’s Lane. The lane narrows and shifts west past the doors.
  const at = section('w3993079', 1)
  for (const [s, east, west] of [
    [9, -1.85, 1.74],
    [18, -0.99, 1.69],
    [26, -0.75, 1.52],
    [34, -0.77, 1.38],
    [42, -0.36, 1.84],
    [48, -0.25, 2.07],
    [55.5, -0.43, 2.03],
  ]) {
    assert.equal(at(s, 0), 0)
    for (const edge of [east, west]) {
      const side = Math.sign(edge)
      assert.equal(at(s, edge - side * 0.12), 0)
      assert.ok(at(s, edge + side * 0.08) > 0.04)
      assert.ok(at(s, edge + side * 0.44) > 0.032)
    }
  }
})

test('Little St Mary’s Lane keeps a clear lane and supports both margins at the library', () => {
  const at = section('w143722827')
  for (const s of [8.5, 12, 14]) {
    assert.equal(at(s, -2.35), 0)
    assert.equal(at(s, 0.55), 0)
    assert.ok(at(s, -3.24) > 0.03)
    assert.ok(at(s, 1.28) > 0.03)
    assert.equal(at(s, -7.3), 0) // University Centre
  }
  for (const s of [24, 25, 26]) {
    // Between the substation (-2.02 m) and the library (+1.45 m).
    for (const r of [-1.05, 0, 0.85]) assert.equal(at(s, r), 0)
    assert.ok(at(s, -1.86) > 0.03)
    assert.ok(at(s, 1.36) > 0.03)
  }
  assert.equal(at(1.8, 4), 0) // Granta Place
  assert.equal(at(30, 0), 0) // Cycle link
})

test('Tennis Court Road continues the flags and clears the driveways at Fitzwilliam Street', () => {
  const at = section('w1463083908')
  for (const s of [-5, 5, 10, 15]) {
    for (const side of [-1, 1]) {
      assert.equal(at(s, side * 2.4), 0)
      assert.ok(at(s, side * 2.66) > 0.045)
      assert.ok(at(s, side * 3.6) > 0.03)
    }
  }
  // The flag courses finish along the sides of the entrances, including
  // the two oblique returns where the regional roads meet the core.
  for (const s of [-2, 2, 18.2]) assert.ok(at(s, 4.7) > 0.031)
  assert.ok(at(18.2, -6) > 0.031)
  assert.equal(at(12, -16.4), 0) // Pathology frontage
  for (const r of [3, 4, 5]) {
    for (const s of [-1.5, 0, 1.5]) {
      assert.equal(at(s, r), 0) // Peterhouse drive
      assert.equal(at(20.7 + s, -r), 0) // Service road
    }
    for (const s of [19.3, 21.5, 23.7]) assert.equal(at(s, r), 0) // Fitzwilliam Street
  }
})
