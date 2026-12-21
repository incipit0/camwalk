import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Triangle, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import { coreRoads } from '../../client/src/three/coreRoads'
import { eastPaving } from '../../client/src/three/EastPaving'
import type { Kit } from '../../client/src/three/kit'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { raisedFootway, roadSection } from '../../client/src/three/regional/footways'

type Point = [number, number, number]

test('Market Passage has two narrow borders round the drain and a level surface through its changes of direction', () => {
  const borders: Triangle[] = []
  const flat = ([x, , z]: Point) => new Vector3(x, 0, z)
  eastPaving({
    at() {},
    absolute() {},
    box() {},
    cyl() {},
    ball() {},
    rod() {},
    sign() {},
    groundWall() {},
    tri(a: Point, b: Point, c: Point, material: string) {
      if (material === 'setts:#cdc8c1') borders.push(new Triangle(flat(a), flat(b), flat(c)))
    },
  } as unknown as Kit)
  // w123474941 runs from the bend between the doorways to the soffit.
  const d = Math.hypot(10.47, 25.13)
  const sample = (s: number, r: number) =>
    new Vector3(156.91 + (s * 10.47 - r * 25.13) / d, 0, -259.57 + (s * 25.13 + r * 10.47) / d)
  for (const [s, offset] of [
    [5, -0.14],
    [12, -0.37],
    [17, 0.06],
    [22, -0.12],
  ]) {
    for (const r of [-0.24, -0.15, 0, 0.15, 0.24]) {
      const p = sample(s, offset + r)
      assert.equal(
        borders.some((t) => t.containsPoint(p)),
        Math.abs(r) === 0.15
      )
    }
  }
  for (let s = 3.5; s <= 27; s += 0.25) {
    for (const r of [-0.94, -0.22, 0, 0.16, 0.94]) {
      const { x, z } = sample(s, r)
      assert.ok(Math.abs(pavementLift(x, z) - 0.036) < 0.0001, `s=${s}, r=${r}`)
    }
  }
})

test('Jesus Lane turns the north footway into Bridge Street and keeps the Sidney approach clear', () => {
  // Midpoint and direction of the last span of w3993126.
  for (const along of [-0.8, 0, 0.8]) {
    const x = 129.12 + 0.9362 * along,
      z = -418.47 - 0.3518 * along
    const at = (d: number) => pavementLift(x + 0.3518 * d, z + 0.9362 * d)
    assert.equal(at(-2.75), 0)
    assert.ok(at(-3) > 0.045)
    assert.ok(at(-3.48) > 0.031)
    assert.equal(at(3.48), 0)
  }
  const west = pavementLift(126.9, -421.4),
    east = pavementLift(127.2, -421.4)
  assert.ok(west > 0.03 && Math.abs(west - east) < 0.005)
})

test('Sussex Street stops behind the west kerb and both yellow lines on Hobson Street', () => {
  // West lip positions along the tapered carriageway. Sample the brick
  // apron, stone and asphalt on the same cross-section at both ends.
  for (const [kerb, z] of [
    [260.59, -338.4],
    [260.88, -337],
    [261.29, -335],
    [261.65, -333.3],
  ]) {
    const lift = (offset: number) => pavementLift(kerb + offset, z)
    assert.ok(lift(-0.21) > 0.03)
    assert.ok(lift(-0.08) > 0.025 && lift(-0.08) < 0.03)
    for (const offset of [0.07, 0.21, 0.33, 0.8, 1.6]) assert.equal(lift(offset), 0)
  }
})

test('Core pavements cover regional junctions and meet the grass at the back of each return', () => {
  const faces: { plan: Triangle; material: string }[] = []
  const walls: Triangle[] = []
  const flat = ([x, , z]: Point) => new Vector3(x, 0, z)
  const kit = {
    at() {},
    absolute() {},
    box() {},
    cyl() {},
    ball() {},
    rod() {},
    sign() {},
    groundWall(a: Point, b: Point, c: Point, d: Point) {
      const [p, q, r, s] = [a, b, c, d].map((v) => new Vector3(...v))
      walls.push(new Triangle(p, q, r), new Triangle(p, r, s))
    },
    tri(a: Point, b: Point, c: Point, material: string) {
      if (Math.min(a[2], b[2], c[2]) > -445) return
      faces.push({ plan: new Triangle(flat(a), flat(b), flat(c)), material: material.split(':')[0] })
    },
  } as unknown as Kit
  coreRoads(kit)
  eastPaving(kit)
  // Outside the stone infill, grass lies 100 mm below the survey.
  // Check both the rear of the pavers at Park Street and the return
  // between Peterhouse drive and Fitzwilliam Street on Tennis Court Road.
  for (const [x, z] of [
    [188.988, -481.875],
    [282.955, 343.847],
  ]) {
    for (const y of [0, -0.099]) {
      const point = new Vector3(x, y, z)
      assert.ok(walls.some((t) => t.closestPointToPoint(point, new Vector3()).distanceTo(point) < 0.001))
    }
  }
  const at = (x: number, z: number) => {
    const point = new Vector3(x, 0, z)
    return faces.filter((f) => f.plan.containsPoint(point)).map((f) => f.material)
  }

  // w100328270 north of the former cut at z = -452, including h-e11 and h-e12.
  for (const [x, z] of [
    [307.93, -502.8],
    [307.99, -491.63],
    [308.98, -474.66],
    [310.29, -452.5],
    [310.35, -451.5],
  ]) {
    assert.deepEqual(at(x, z), ['asphalt'])
    for (const side of [-1, 1]) assert.deepEqual(at(x + side * 3.12, z), ['flags'])
  }
  assert.ok(at(310.42, -474.66).includes('marking'), 'southbound cycle line')
  // Both northern spans of w3993126 and the first span south of the old cut.
  for (const [x, z] of [
    [194.9, -478.94],
    [178.21, -464.27],
    [161.09, -448.04],
  ]) {
    assert.deepEqual(at(x - 2.65, z - 2.88), ['pavers'])
    assert.deepEqual(at(x + 2.65, z + 2.88), ['flags'])
    assert.equal(pavementLift(x, z), 0)
    for (const side of [-1, 1]) {
      const kerb = pavementLift(x + side * 2.02, z + side * 2.18)
      const edge = pavementLift(x + side * 2.17, z + side * 2.36)
      const walk = pavementLift(x + side * 2.65, z + side * 2.88)
      assert.ok(kerb > 0.045 && Math.abs(kerb - edge) < 0.008)
      assert.ok(walk > 0.02 && walk < edge)
    }
  }
  // No core flags or raised kerbs across either arm of Jesus Lane or Park Street.
  for (const [x, z] of [
    [304.41, -509],
    [310.64, -507.96],
    [198.6, -487.39],
    [198.71, -485.99],
  ])
    assert.deepEqual(at(x, z), [], `Blocked junction at ${x}, ${z}`)

  // Cross each mitre at the outside of the T. Only one set of paving
  // should cover each point as the two regional ways meet the core.
  for (const [id, i] of [
    ['w3992990', 3],
    ['w53580498', 0],
  ] as const) {
    const f = region.roads.find((f) => f.id === id)!
    raisedFootway(f, i, 1, roadSection(f, i), kit)
  }
  for (const [x, z, u, v, finish] of [
    [197.206, -485.207, 197.228, -485.337, 'pavers'],
    [196.532, -485.321, 196.554, -485.45, 'pavers'],
    [203.622, -481.878, 203.701, -481.94, 'flags'],
    [203.946, -481.47, 204.024, -481.533, 'flags'],
  ] as const) {
    assert.deepEqual(at(x, z), [finish])
    assert.deepEqual(at(u, v), ['pavement'])
    assert.ok(pavementLift(x, z) > 0.02)
    assert.ok(Math.abs(pavementLift(x, z) - pavementLift(u, v)) < 0.002)
  }
})
