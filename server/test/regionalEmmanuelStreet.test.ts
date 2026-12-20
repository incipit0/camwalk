import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { roadSection, localFootway } from '../../client/src/three/regional/footways'

test('Emmanuel Street keeps the refuge raised and the cycle fork and through lanes flush', () => {
  for (const [x, z] of [
    [380.039, -13.932],
    [382.203, -12.682],
    [383.337, -14.365],
    [377.14, -15.74], // Smaller splitter
  ]) {
    assert.ok(Math.abs(pavementLift(x, z) - 0.06) < 0.001, [x, z].join(', '))
  }
  assert.ok(Math.abs(pavementLift(382.096, -13.828) - 0.013) < 0.001, 'low crossing')
  const street = region.roads.find((r) => r.id === 'w947874751')!
  const { point, d, half } = roadSection(street, 0)
  const kerb = (s: number) => {
    const [x, , z] = point(1 - s / d, -half - 0.09, 0)
    return pavementLift(x, z)
  }
  assert.ok(kerb(5.6) < 0.012 && kerb(8.3) > 0.045)
  const cycle = city.roads.find((r) => r.id === 'w947874750')!
  for (let i = 1; i < cycle.points.length; i++) {
    const [x, z] = cycle.points[i - 1],
      [u, v] = cycle.points[i]
    for (let j = 0; j <= 20; j++) {
      const t = j / 20
      const along = (u - x) * t,
        down = (v - z) * t
      const half = 0.6 / Math.hypot(u - x, v - z)
      for (const offset of [-half, 0, half])
        assert.equal(
          pavementLift(x + along - (v - z) * offset, z + down + (u - x) * offset),
          0,
          'cycle fork ' + i + ', ' + j
        )
    }
  }
  for (const id of ['w43407810', 'w947874751']) {
    const { point, d } = roadSection(region.roads.find((r) => r.id === id)!, 0)
    for (let s = 0; s < d; s += 0.25)
      for (const r of [-1.91, 0, 1.91]) {
        const [x, , z] = point(s / d, r, 0)
        assert.equal(pavementLift(x, z), 0, id + ' lane ' + r + ' at ' + s)
      }
  }
  assert.equal(pavementLift(377.37, -7.46), 0)
})

test('Emmanuel College flags reach the gate and leave the Front Slips lawn intact', () => {
  const { point, d, half } = roadSection(region.roads.find((r) => r.id === 'w43407810')!, 0)
  for (let s = 8.1; s <= d; s += 0.5) {
    const at = (r: number) => {
      const [x, , z] = point(s / d, -half - localFootway + r, 0)
      return pavementLift(x, z)
    }
    assert.ok(at(-0.02) > 0.06 && Math.abs(at(0.02) - at(-0.02)) < 0.002, 'joint at ' + s)
  }
  for (const [x, z] of [
    [414.4, 50.6],
    [416.2, 49.4],
    [419.2, 47.6],
    [421.85, 46.05],
  ])
    assert.ok(pavementLift(x, z) > 0.05, [x, z].join(', '))
  assert.equal(pavementLift(410, 32), 0)
})
