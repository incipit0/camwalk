import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, Texture, TextureLoader, Triangle, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import optician from '../../client/src/three/blocks/w134995431'
import boarded from '../../client/src/three/blocks/w134995426'
import bistro from '../../client/src/three/blocks/w134995430'
import office from '../../client/src/three/blocks/w134995424'
import grocer from '../../client/src/three/blocks/w134995429'
import { foundationLevel } from '../../client/src/three/foundations'
import { disposeGroup, Kit, rigid } from '../../client/src/three/kit'
import { chestertonApron } from '../../client/src/three/regional/chestertonRoad'
import { nearest, roadWidth } from '../../client/src/three/streetPlan'

type Point = [number, number, number]
const building = (id: string) => region.buildings.find((b) => b.id === id)!

test('Mill Road shares every roof ridge and shop pavement seam from 92A to 102A', () => {
  const street = region.roads.find((f) => f.id === 'w1530338643')!
  const floor = foundationLevel(building(optician.id))
  const edge = roadWidth(street) / 2 + 1.88
  let previous: Point[] = []
  for (const shop of [optician, boarded, bistro, office, grocer]) {
    assert.equal(foundationLevel(building(shop.id)), floor)
    const k = new Kit()
    const flags: Point[][] = [],
      ridge: Point[] = []
    k.rod = (x, y, z, a, b, c) => {
      ridge.push([x, y, z], [a, b, c])
    }
    k.tri = (a, b, c, finish) => {
      if (finish.startsWith('pavement:')) flags.push([a, b, c])
    }
    shop.extra!(k, building(shop.id), shop.eaves!)
    assert.equal(flags.length, 2)
    assert.equal(ridge.length, 2)
    const [[a, p, b], [end, join, q]] = flags
    assert.deepEqual([end, join], [b, p])
    if (previous.length) assert.deepEqual([b, q, ridge[1]], previous)
    previous = [a, p, ridge[0]]
    for (const [x, y, z] of [p, q]) {
      const d = Math.sqrt(Math.min(...street.points.slice(1).map((v, i) => nearest(x, z, street.points[i], v))))
      assert.ok(Math.abs(d - edge) < 0.001, shop.id + ' misses the pavement')
      assert.equal(y, -0.037)
    }
  }
})

test('Chesterton Road keeps a shared pub frontage seam and the footway above the infill', () => {
  const apron = (id: string) => {
    const vertices = new Set<string>()
    const k = new Kit()
    k.tri = (a, b, c) => {
      const n = new Triangle(new Vector3(...a), new Vector3(...b), new Vector3(...c)).getNormal(new Vector3())
      assert.ok(n.y > 0.99)
      for (const v of [a, b, c]) {
        assert.ok(v[1] > -0.046 && v[1] < -0.037)
        vertices.add(v.join(','))
      }
    }
    chestertonApron(k, building(id))
    assert.ok(vertices.size >= 9)
    return vertices
  }
  const west = apron('w110256317'),
    east = apron('w110256311')
  assert.equal([...west].filter((v) => east.has(v)).length, 3)
  apron('w175094997')
})

test('Chesterton Road keeps sloping aprons under the rigid street doors above the river', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  for (const [id, x, z] of [
    ['w110256317', 408.2, -1082.06],
    ['w110256311', 428.8, -1090.45],
    ['w175094997', 465.15, -1102.51],
  ] as const) {
    const k = new Kit()
    const site = building(id)
    const floor = foundationLevel(site)
    assert.ok(Math.abs(floor - terrainHeight(x, z)) < 0.01, id)
    rigid(k, floor, () => chestertonApron(k, site))
    const group = k.finish()
    try {
      assert.ok(group.children.length)
      for (const mesh of group.children) {
        assert.ok(mesh instanceof Mesh)
        const p = mesh.geometry.getAttribute('position')
        for (let i = 0; i < p.count; ++i)
          assert.ok(Math.abs(p.getY(i) - terrainHeight(p.getX(i), p.getZ(i)) + 0.041) < 0.0001, id)
      }
    } finally {
      disposeGroup(group)
    }
  }
})
