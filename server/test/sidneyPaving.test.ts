import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Triangle, Vector3 } from 'three'
import { eastPaving } from '../../client/src/three/EastPaving'
import { Kit } from '../../client/src/three/kit'
import { shoppingStreets } from '../../client/src/three/ShoppingStreets'
import { sidneyFurniture, sidneyPaving, sidneyWear } from '../../client/src/three/SidneyPaving'
import { eachSidneySurface, marketEnd, paveSidney, sidney } from '../../client/src/three/sidneySurface'

type Point = [number, number, number]
function face(a: Point, b: Point, c: Point, material: string) {
  const flat = ([x, , z]: Point) => new Vector3(x, 0, z)
  const plan = new Triangle(flat(a), flat(b), flat(c))
  const bounds = new Box3().setFromPoints([plan.a, plan.b, plan.c])
  return { plan, bounds, material, heights: new Vector3(a[1], b[1], c[1]) }
}
type Face = ReturnType<typeof face>
const visual: Face[] = [],
  support: Face[] = []
paveSidney((a, b, c, m) => visual.push(face(a, b, c, m)))
eachSidneySurface((a, b, c) => support.push(face(a, b, c, 'walk')))

function sample(faces: Face[], x: number, z: number) {
  const p = new Vector3(x, 0, z)
  const hits = faces.filter((f) => f.bounds.containsPoint(p) && f.plan.containsPoint(p))
  assert.equal(hits.length, 1, `(${x}, ${z}) · ${hits.map((h) => h.material).join(', ')}`)
  const { plan, material, heights } = hits[0]
  return { material, y: plan.getBarycoord(p, new Vector3())!.dot(heights) }
}

test('Sidney’s kerbs, drains and ramps have upward faces and the same walking surface', () => {
  // Sample every render triangle, including the narrow metal flanges.
  // Kerb joints are omitted in the coarser collision mesh.
  for (const f of visual) {
    assert.ok(f.plan.getNormal(new Vector3()).y > 0)
    const { x, z } = f.plan.getMidpoint(new Vector3())
    const height = (f.heights.x + f.heights.y + f.heights.z) / 3
    assert.ok(Math.abs(sample(support, x, z).y - height) < 0.0005, `Step at ${x}, ${z}`)
  }
  assert.ok(support.length < visual.length / 2)
})

test('Sidney’s block paving holds its scale through the sharp turn by Waterstones', () => {
  let count = 0
  paveSidney((a, b, c, material, uv) => {
    if (!material.startsWith('brindle:')) return
    count++
    for (const [i, p] of [b, c].entries()) {
      const distance = Math.hypot(p[0] - a[0], p[2] - a[2])
      const mapped = Math.hypot(uv[i + 1][0] - uv[0][0], uv[i + 1][1] - uv[0][1])
      assert.ok(Math.abs(distance - mapped) < 1e-7)
    }
  })
  assert.ok(count >= sidney.spans.length * 2)
})

test('The two herringbone directions meet a single flush course across the Market Street bend', () => {
  const { x, z, nx, nz } = sidney.knots[8]
  const scale = Math.hypot(nx, nz)
  for (const offset of [-1.53, -0.44, 0.38, 1.34]) {
    const at = (along: number) =>
      sample(visual, x + offset * nx + (along * nz) / scale, z + offset * nz - (along * nx) / scale)
    assert.match(at(-0.01).material, /^brindle:/)
    assert.match(at(0.05).material, /^flags:/)
    assert.match(at(0.11).material, /^brindle:/)
    assert.ok(Math.abs(at(0.05).y - at(0.11).y) < 1e-6)
  }
})

test('The service frames on Sidney Street follow the flags and their local weathering', () => {
  const marks: number[][] = []
  sidneyWear(([x, z], [u, v], radius, weight) => {
    const point = [(x + u) / 2, (z + v) / 2]
    assert.ok(radius > 0.6 && radius < 1 && weight > 0)
    marks.push(point)
  })
  let count = 0
  const k = new Kit()
  k.at = (x, y, z, yaw, build) => {
    if (!marks.some(([u, v]) => Math.hypot(x - u, z - v) < 1e-6)) return
    k.tri = (a, b, c, finish) => {
      if (finish !== 'metal:#403c35') return
      assert.ok(y + a[1] > 0.033 && y + a[1] < 0.04)
      count++
      for (const [u, , v] of [a, b, c]) {
        const wx = x + u * Math.cos(yaw) + v * Math.sin(yaw)
        const wz = z - u * Math.sin(yaw) + v * Math.cos(yaw)
        assert.match(sample(visual, wx, wz).material, /^york:/)
        assert.ok(Math.abs(sample(support, wx, wz).y - 0.033) < 1e-6)
      }
    }
    build()
  }
  sidneyPaving(k)
  assert.equal(marks.length, 7)
  assert.equal(count, 2 * marks.length)
})

test('The two dropped approaches clear the posts and the church stands sit on flags', () => {
  for (const {
    pos: [x, z],
  } of sidneyFurniture) {
    if (x < 198 || x > 224 || z < -290 || z > -198) continue
    assert.ok(Math.abs(sample(support, x, z).y - 0.033) < 1e-5, `Floating fixture at ${x}, ${z}`)
  }
})

test('Adjoining streets leave Sidney’s paving and slot drains clear', () => {
  const joined = visual.slice()
  const k = {
    at() {},
    box() {},
    cyl() {},
    ball() {},
    rod() {},
    sign() {},
    tri(a: Point, b: Point, c: Point, m: string) {
      if (a[0] < 185 || a[0] > 274 || a[2] < -307 || a[2] > -135) return
      // The decorative sett and silver channel sit on the Sussex Street slab.
      if (a[2] < -211 && (m === 'flags:#ada89e' || m === 'setts:#c9d3e2')) return
      joined.push(face(a, b, c, m))
    },
  } as unknown as Kit
  shoppingStreets(k)
  eastPaving(k)
  function scan(x0: number, z0: number, x1: number, z1: number) {
    const bounds = new Box3(new Vector3(x0, 0, z0), new Vector3(x1, 0, z1))
    const local = joined.filter((f) => f.bounds.intersectsBox(bounds))
    for (let x = x0; x < x1; x += 0.159) for (let z = z0; z < z1; z += 0.173) sample(local, x, z)
  }
  scan(201.63, -243.69, 220.5, -234.3)
  scan(208.12, -245.88, 219.88, -243.72)
  scan(196.72, -280.21, 210.76, -278.68)
  scan(200.55, -282.25, 207.36, -276.71)

  // Trace the west side from the Petty Cury junction past its north edge.
  const { x, z, half } = sidney.knots[3]
  const { nx, nz } = sidney.spans[3]
  for (let d = 0.13; d < 9; d += 0.19) {
    const at = (r: number) => sample(joined, x + d * nz - r * nx, z - d * nx - r * nz).material
    assert.match(at(half - 0.39), /^brindle:/)
    assert.match(at(half - 0.18), /^flags:/)
    assert.match(at(half - 0.06), /^grate:/)
    assert.match(at(half + 0.12), /^flags:/)
    assert.match(at(half + 0.35), /^york:/)
  }
  // Petty Cury’s flags still reach the outside of Sidney’s apron.
  assert.match(sample(joined, 252.5, -152.7).material, /^flags:/)
})

test('Low slot drains meet flush crossings with a gradual return to full-height flags', () => {
  for (const [i, t] of [
    [7, 1 - 1.95 / sidney.spans[7].l],
    [11, 0.47],
    [10, 0.57],
  ]) {
    for (const side of [-1, 1]) {
      function at(offset: number) {
        const [a, b] = sidney.knots.slice(i, i + 2).map((j) => {
          const r = side * (j.half + offset)
          return [j.x + r * j.nx, j.z + r * j.nz]
        })
        return sample(visual, a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
      }
      assert.match(at(-0.39).material, /^brindle:/)
      assert.match(at(-0.069).material, /^grate:/)
      assert.ok(Math.abs(at(-0.069).y - 0.003) < 1e-6)
      const dropped = i !== 10
      assert.ok(Math.abs(at(0.11).y - (dropped ? 0.003 : 0.033)) < 1e-6)
      assert.ok(Math.abs(at(0.555).y - (dropped ? 0.018 : 0.033)) < 0.001)
      assert.ok(Math.abs(at(0.932).y - 0.033) < 1e-5)
    }
  }
})

test('The Market Street brick run rises smoothly to the Sidney Street apron', () => {
  const [x, z] = marketEnd
  const [dx, dz] = [208.34 - x, -237.86 - z]
  for (let t = 0.03; t < 1; t += 0.11) {
    const p = sample(visual, x + dx * t - 0.27 * dz, z + dz * t + 0.27 * dx)
    assert.match(p.material, /^brindle:/)
    assert.ok(Math.abs(p.y - (0.002 + t * 0.031)) < 1e-6)
  }
})
