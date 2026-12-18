import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cityBoundary, cityBounds, insetCityPoint, withinCity } from '@camwalk/shared'

// Cross-check the horizontal band lookup with an independent vertical ray
// over the full ring. Include projected end points as well as mid-segment hits.
function reference(x: number, z: number) {
  let inside = false,
    gap = Infinity
  for (const [i, [a, b]] of cityBoundary.entries()) {
    const [c, d] = cityBoundary[(i + 1) % cityBoundary.length]
    if (a > x !== c > x && z < b + ((x - a) * (d - b)) / (c - a)) inside = !inside
    const length = Math.hypot(c - a, d - b)
    const along = ((x - a) * (c - a) + (z - b) * (d - b)) / length
    const distance =
      along <= 0
        ? Math.hypot(x - a, z - b)
        : along >= length
          ? Math.hypot(x - c, z - d)
          : Math.abs((x - a) * (d - b) - (z - b) * (c - a)) / length
    gap = Math.min(gap, distance)
  }
  return { inside, gap }
}

test('Membership and capsule clearance agree with the full perimeter around every bend', () => {
  const { west, east, north, south } = cityBounds
  const check = (x: number, z: number) => {
    const { inside, gap } = reference(x, z)
    for (const r of [0, 0.4, 0.75, 4, 4.1, 150]) {
      assert.equal(withinCity(x, z, r), gap < 1e-8 ? r === 0 : inside && gap >= r, 'Probe at ' + [x, z, r])
    }
    const clamped = insetCityPoint(x, z)
    assert.ok(withinCity(...clamped))
    assert.ok(Math.abs(Math.hypot(x - clamped[0], z - clamped[1]) - (inside ? 0 : gap)) < 1e-7)
  }
  for (const [i, [x, z]] of cityBoundary.entries()) {
    const [a, b] = cityBoundary[(i + 1) % cityBoundary.length]
    check(x, z)
    for (const offset of [-4.03, -0.61, 0, 0.53, 3.91]) {
      const t = offset / Math.hypot(a - x, b - z)
      check((a + x) / 2 + (b - z) * t, (b + z) / 2 - (a - x) * t)
    }
  }
  for (let x = west - 10; x <= east + 120; x += 171.7)
    for (let z = north - 15; z <= south + 120; z += 153.3) check(x, z)
})

test('The southern edge follows the brooks, playing fields and inside pavements beyond Homerton', () => {
  for (const [x, z] of [
    [872.6, 1326.7], // former Brooklands Avenue edge
    [1200, 1480], // Hills Road railway bridge
    [1706.5, 1736.6], // former Cherry Hinton Road edge
    [956.7, 2226.5], // south-west corner of the college grounds
    [1420.3, 2073.1], // Hills Road entrance
  ])
    assert.ok(withinCity(x, z, 10), String([x, z]))
  for (const [x, z] of [
    [594, 1752], // across Vicar’s Brook
    [820, 2180], // Clare College Sports Ground
    [1358, 2245], // south of Luard Road
    [1799, 2114], // south of Cavendish Avenue
    [2220, 1945], // east of Hinton Avenue
  ])
    assert.equal(withinCity(x, z), false, String([x, z]))
})

test('An extreme finite network pose is clipped to the perimeter, and invalid pins are rejected', () => {
  for (const x of [-Number.MAX_VALUE, Number.MAX_VALUE]) {
    const p = insetCityPoint(x, 0)
    assert.ok(withinCity(...p))
    assert.equal(p[0], x > 0 ? cityBounds.east : cityBounds.west)
  }
  for (const invalid of [NaN, Infinity, -Infinity]) {
    assert.equal(withinCity(0, invalid), false)
    assert.equal(withinCity(invalid, 0), false)
  }
})
