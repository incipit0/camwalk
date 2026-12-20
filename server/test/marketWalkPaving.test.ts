import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Triangle, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import type { Kit } from '../../client/src/three/kit'
import { northPaving } from '../../client/src/three/NorthPaving'
import { shoppingStreets } from '../../client/src/three/ShoppingStreets'

type Point = [number, number, number]
type Floor = { plan: Triangle; box: Box3; heights: number[]; material: string }

// Sample the actual paving triangles. Props in local coordinate frames
// (benches, covers and bollards) do not form part of the paved surface.
const faces: Floor[] = []
const kit = {
  at() {},
  box() {},
  cyl() {},
  rod() {},
  ball() {},
  sign() {},
  tri(a: Point, b: Point, c: Point, material: string) {
    if (!material.includes(':') || a[1] > 0.06) return
    const flat = ([x, , z]: Point) => new Vector3(x, 0, z)
    const plan = new Triangle(flat(a), flat(b), flat(c))
    const box = new Box3().setFromPoints([plan.a, plan.b, plan.c])
    faces.push({ plan, box, heights: [a[1], b[1], c[1]], material })
  },
} as unknown as Kit
shoppingStreets(kit)
northPaving(kit)

function section(x: number, z: number, r: number) {
  const area = new Box3(new Vector3(x - r, 0, z - r), new Vector3(x + r, 0, z + r))
  const nearby = faces.filter(({ box }) => area.intersectsBox(box))
  return (x: number, z: number) => {
    const point = new Vector3(x, 0, z)
    const hits = nearby.filter(({ box, plan }) => box.containsPoint(point) && plan.containsPoint(point))
    assert.equal(hits.length, 1, `Paving at (${x}, ${z}) · ${hits.map((f) => f.material).join(', ')}`)
    return hits[0]
  }
}

test('Both edges of All Saints’ Passage stop short of Trinity Street’s brick lane', () => {
  const at = section(37, -370, 6)
  // Both sett margins used to break through the crossfall of the brick lane.
  assert.match(at(35.38, -372.61).material, /^brindle:/)
  assert.match(at(36.38, -368.65).material, /^brindle:/)
  assert.match(at(37.31, -369.72).material, /^wornFlags:/)
  assert.match(at(41.15, -372.11).material, /^wornFlags:/)
})

test('St Mary’s Street and Market Hill meet on a continuous paved bend at the telephone boxes', () => {
  const at = section(82.97, -173.33, 5)
  // Sample off the centreline to catch the triangular gaps and overlaps
  // left by two ribbon end caps meeting at different angles (survey m18).
  for (let x = 81.29; x < 84.8; x += 0.193) for (let z = -176.87; z < -169.95; z += 0.211) at(x, z)
  at(82.04, -178.12)
})

test('The dropped crossing meets the asphalt across the width of the Market Hill approach', () => {
  const [[x0, z0], [x, z]] = city.roads.find((r) => r.id === 'w147493268')!.points.slice(-3)
  const at = section(x, z, 4)
  // A small cut flag closes the western corner against the kerb.
  assert.match(at(78.72, -166.47).material, /^flags:/)
  for (let offset = -2.28; offset < 2.28; offset += 0.183) {
    const lip = z - (offset * (x - x0)) / (z - z0)
    const height = (inset: number) => {
      const { plan, heights } = at(x + offset, lip - inset)
      const point = new Vector3(x + offset, 0, lip - inset)
      return plan.getBarycoord(point, new Vector3())!.dot(new Vector3().fromArray(heights))
    }
    assert.ok(Math.abs(height(0.003) + 0.008) < 0.001)
    assert.ok(Math.abs(height(0.82) - 0.031) < 0.001)
  }
})

test('The fall to the market apron stops before the cobbled Market House crossing', () => {
  const at = section(119, -193, 2)
  const paver = at(119.28, -192.75)
  assert.match(paver.material, /^cobble:/)
  assert.deepEqual(paver.heights, [0.031, 0.031, 0.031])
})

test('Both Market Street drains and half-flag rows fit flush beside the buff walkway', () => {
  const at = section(150, -216, 8)
  // Straight portion by survey m09, before the bend into Market Passage.
  const length = Math.hypot(14.34, 6.97)
  for (const side of [-1, 1])
    for (let along = 4.27; along < 11; along += 0.213) {
      const band = (offset: number) =>
        at(
          143.21 + (14.34 * along + side * offset * 6.97) / length,
          -212.37 + (-6.97 * along + side * offset * 14.34) / length
        )
      assert.match(band(1.51).material, /^grate:/)
      for (const offset of [1.91, 2.18, 2.53]) {
        assert.deepEqual(band(offset).heights, [0.031, 0.031, 0.031])
      }
    }
})

test('The riven flags continue through the changes of width along St Mary’s Passage', () => {
  const at = section(54, -125, 29)
  for (let x = 28.19; x < 81; x += 0.297)
    for (const offset of [-1.69, 0.13, 1.56]) {
      const z = -124.59 - 0.092 * (x - 44.85) + offset
      assert.match(at(x, z).material, /^wornFlags:/)
    }
})
