import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bridgeSection, deckSteps, terrainHeight } from '@camwalk/shared'
import { Mesh, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { silverFlagsEdge, silverFootway } from '../../client/src/three/bridgeProfile'
import { build, disposeGroup } from '../../client/src/three/kit'
import { queensElevations, queensMasonry } from '../../client/src/three/QueensPhoto'

test('Queens’ roof plates retain their survey levels and the two photographs meet at the Lodge windows', () => {
  const tops = { lodge: 12.55, tower: 16, essex: 14.15, range: 12.2, bridge: 13.26 }
  const rims = { lodge: new Set<string>(), bridge: new Set<string>() }
  for (const [name, make] of queensElevations) {
    const g = make()
    g.computeBoundingBox()
    assert.ok(Math.abs(g.boundingBox!.max.y - tops[name]) < 0.25, name)
    if (name === 'lodge' || name === 'bridge') {
      const points = g.getAttribute('position')
      for (let i = 0; i < points.count; i++) {
        const p = new Vector3().fromBufferAttribute(points, i)
        if (p.x > -180) rims[name].add(p.toArray().join())
      }
    }
    g.dispose()
  }
  // The Cripps plate also contains two nine-sided stone window surrounds
  // on the far bank. Their inner vertices must meet the Lodge glazing.
  assert.equal([...rims.bridge].filter((v) => rims.lodge.has(v)).length, 18)
})

test('The Lodge door meets the timber landing and the Queens’ foundations meet both banks', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const model = build(queensMasonry)
  t.after(() => disposeGroup(model))
  const deck = bridgeSection({ id: 'w148215555' })
  const [x, z] = deck.point(1, 0)
  // Probe the underside of the centre board from the Cam, 17 cm out
  // from the mapped wall. Allow a small overlap with the last plank.
  const ray = new Raycaster(new Vector3(x - 0.167 * deck.c, 0, z + 0.167 * deck.s), new Vector3(0, 1, 0))
  const sill = ray.intersectObject(model)[0]?.distance
  assert.ok(sill <= deck.height(1) && sill > deck.height(1) - 0.04)

  for (const [, make] of queensElevations) model.add(new Mesh(make()))
  // The Essex wall diverges from the bridge centreline. At every station
  // the north flags should just tuck under the foot of the wall.
  const silver = bridgeSection({ id: 'w13488289' })
  ray.far = 0.65
  for (let i = 1; i <= silver.approach; i++) {
    const u = -i / deckSteps
    const [a, b] = silver.point(u, silverFlagsEdge(u, 1) - ray.far)
    ray.set(
      new Vector3(a, silver.height(u) + silverFootway.flags + 0.03, b),
      new Vector3(silver.s, 0, silver.c)
    )
    const hit = ray.intersectObject(model)[0]
    assert.ok(hit && hit.distance > ray.far - 0.12, 'paving at station ' + u)
  }
  ray.far = 1.12
  // Check real geometry from the outside at the waterline and along the
  // sloping lawn and pavement, independently of the generic shell.
  for (const [ax, az, bx, bz, river] of [
    [-172.02, 181.52, -169.22, 186.32, true],
    [-161.64, 195.13, -153.54, 207.64, true],
    [-153.54, 207.64, -145.34, 219.4, true],
    [-145.34, 219.4, -140.03, 223.97, true],
    [-140.03, 223.97, -121.87, 207.4, false],
    [-121.87, 207.4, -99.96, 201.41, false],
    [-99.96, 201.41, -76.9, 195.49, false],
    [-185.48, 211.36, -211.54, 165.39, false],
    [-195.7, 217.11, -185.48, 211.36, false],
  ] as const) {
    const inward = new Vector3(bz - az, 0, ax - bx).normalize()
    for (let i = 0; i < 12; i++) {
      const f = (i + 0.5) / 12
      const point = new Vector3(ax + (bx - ax) * f, 0, az + (bz - az) * f)
      const ground = river ? 0 : terrainHeight(point.x, point.z)
      point.addScaledVector(inward, -1.1)
      for (const y of river ? [0.01, 1.1, 2.15] : [ground + 0.03]) {
        ray.set(point.setY(y), inward)
        assert.ok(ray.intersectObject(model).length, 'gap near ' + point.toArray())
      }
    }
  }
})
