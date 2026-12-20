import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Feature } from '../../client/src/geo'
import { coreLawns } from '../../client/src/three/coreLawns'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { occupies } from '../../client/src/three/streetPlan'

function footprint(features: Feature[]) {
  const parts = features.map((f) => {
    const xs = f.points.map((p) => p[0])
    const zs = f.points.map((p) => p[1])
    return { f, west: Math.min(...xs), east: Math.max(...xs), north: Math.min(...zs), south: Math.max(...zs) }
  })
  return (x: number, z: number) =>
    parts.some(
      ({ f, west, east, north, south }) =>
        x >= west && x <= east && z >= north && z <= south && occupies(x, z, f)
    )
}

test('Convex lawns keep both sides of every mapped outline, including garden paths and holes', () => {
  const parts: Feature[] = []
  coreLawns({
    convexGround(points, y, color) {
      assert.equal(color, 'grass:#70a34e')
      assert.equal(y, -0.04)
      assert.ok(points.length >= 3)
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length],
          c = points[(i + 2) % points.length]
        assert.ok((b[1] - a[1]) * (c[0] - a[0]) >= (b[0] - a[0]) * (c[1] - a[1]) - 1e-8)
      }
      parts.push({ id: '', points, tags: {} })
    },
  })
  const expected = footprint(city.grass.filter((f) => f.id !== 'w229900115'))
  const actual = footprint(parts)
  // Include the All Saints' Garden aggregate boundary. Sample off-centre
  // to avoid hitting a shared vertex on the opposite edge by accident.
  for (const f of city.grass) {
    for (const ring of [f.points, ...(f.holes ?? [])]) {
      let a = ring[ring.length - 1]
      for (const b of ring) {
        const dx = b[0] - a[0],
          dz = b[1] - a[1]
        const d = Math.hypot(dx, dz)
        if (d)
          for (const side of [-0.02, 0.02]) {
            const x = a[0] + dx * 0.48163 - (side * dz) / d
            const z = a[1] + dz * 0.48163 + (side * dx) / d
            assert.equal(actual(x, z), expected(x, z), f.id + ' at ' + [x, z])
          }
        a = b
      }
    }
  }
})

test('The compact lawn mesh retains coverage, world texture coordinates, tint and ground clearance', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  k.tileGround = true
  terrain(k, () => coreLawns(k))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  const grass = new T.Color('#70a34e')
  let area = 0,
    triangles = 0
  model.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const g: T.BufferGeometry = o.geometry
    const { position: p, uv, color } = g.attributes
    for (let i = 0; i < p.count; i++) {
      assert.equal(uv.getX(i), p.getX(i))
      assert.equal(uv.getY(i), -p.getZ(i))
      assert.ok(Math.abs(color.getX(i) - grass.r) < 1 / 65535)
      assert.ok(Math.abs(color.getY(i) - grass.g) < 1 / 65535)
      assert.ok(Math.abs(color.getZ(i) - grass.b) < 1 / 65535)
    }
    const index = g.index!.array
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2]
      const face =
        (p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a))
      assert.ok(face > 0)
      area += face / 2
      triangles++
      const x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3
      const z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3
      const y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3
      assert.ok(Math.abs(y - terrainHeight(x, z) + 0.04) < 0.0001)
    }
  })
  // Union of the original Earcut faces in square metres, allowing for
  // float32 vertices. Draping the input triangles separately took 149,286.
  assert.ok(Math.abs(area - 313778.618) < 0.1)
  assert.ok(triangles < 80000)
})
