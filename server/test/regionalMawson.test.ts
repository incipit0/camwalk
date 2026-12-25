import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import albert from '../../client/src/three/blocks/w134835584'
import mosque from '../../client/src/three/blocks/w134835587'
import shop from '../../client/src/three/blocks/w134835376'
import joy from '../../client/src/three/blocks/w134707622'
import { Kit } from '../../client/src/three/kit'
import { casement, gableWall } from '../../client/src/three/regional/mawsonJoinery'
import { garden, gardenDepth } from '../../client/src/three/regional/mawsonTerraces'
import { nearest, roadWidth, streetClear, yawOf } from '../../client/src/three/streetPlan'

const ids =
  'w134835587 w134835586 w134835581 w134835582 w134835588 w134835584 w135032819 w134834433 w134821060 w134821062 w134821057 w134834423 w134834429 w134834428 w134834424 w134835376 w134707622 w134707620 w134707625'.split(
    ' '
  )
const site = (id: string) => region.buildings.find((b) => b.id === id)!

// World triangles of the finished model, with the finish of each mesh.
function* triangles(root: T.Object3D) {
  const point = new T.Vector3(),
    matrix = new T.Matrix4()
  for (const mesh of root.children) {
    if (!(mesh instanceof T.Mesh)) continue
    const { index } = mesh.geometry,
      position = mesh.geometry.getAttribute('position')
    const count = index?.count ?? position.count
    const copies = mesh instanceof T.InstancedMesh ? mesh.count : 1
    for (let n = 0; n < copies; n++) {
      if (mesh instanceof T.InstancedMesh) mesh.getMatrixAt(n, matrix)
      for (let i = 0; i < count; i += 3)
        yield {
          flat: !(mesh instanceof T.InstancedMesh),
          corners: [0, 1, 2].map((j): [number, number, number] => {
            point.fromBufferAttribute(position, index ? index.getX(i + j) : i + j)
            if (mesh instanceof T.InstancedMesh) point.applyMatrix4(matrix)
            return [point.x, point.y, point.z]
          }),
        }
    }
  }
}

function inside(x: number, z: number, ring: Vec2[]) {
  let hit = false
  for (const [i, [a, b]] of ring.entries()) {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
const gap = (x: number, z: number, ring: Vec2[]) =>
  Math.sqrt(Math.min(...ring.map((p, i) => nearest(x, z, p, ring[(i + 1) % ring.length]))))

test('Every Mawson Road and Felton Street model roofs its whole footprint and keeps to its own plot', async (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  for (const id of ids) {
    const model: BuildingDetail = (await import(`../../client/src/three/blocks/${id}.ts`)).default
    assert.equal(model.id, id)
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), id)
    const b = site(id)
    const k = new Kit('building')
    k.sign = () => {}
    assert.equal(model.mass!(k, b), true)
    const faces: [number, number, number][][] = []
    let count = 0
    for (const { flat, corners } of triangles(k.finish())) {
      count++
      for (const [x, y, z] of corners) {
        assert.ok(Number.isFinite(x + y + z), id)
        assert.ok(y > -1.6 && y < 13, `${id} height ${y}`)
        if (!inside(x, z, b.points)) assert.ok(gap(x, z, b.points) < 0.75, `${id} leaves its plot`)
      }
      if (flat && corners.every((p) => p[1] > 2.2)) faces.push(corners)
    }
    assert.ok(count < (id === albert.id ? 60000 : 25000), `${id} ${count}`)
    // Drop a fine grid of plumb lines through the roof.
    const xs = b.points.map((p) => p[0]),
      zs = b.points.map((p) => p[1])
    const open: string[] = []
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.45)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.45) {
        if (!inside(x, z, b.points) || gap(x, z, b.points) < 0.12) continue
        const covered = faces.some(([p, q, r]) => {
          const side = (a: number[], c: number[]) => (c[0] - a[0]) * (z - a[2]) - (c[2] - a[2]) * (x - a[0])
          const [d, e, f] = [side(p, q), side(q, r), side(r, p)]
          return (d >= -1e-6 && e >= -1e-6 && f >= -1e-6) || (d <= 1e-6 && e <= 1e-6 && f <= 1e-6)
        })
        if (!covered) open.push(`${x.toFixed(1)},${z.toFixed(1)}`)
      }
    assert.deepEqual(open, [], `${id} has a hole in its roof`)
  }
})

test('A gable keeps its full face when a window starts below the eaves', () => {
  const k = new Kit('building'),
    tint = 'stock:#ffffff'
  const [w, h, rise] = [6.2, 3.9, 3]
  let area = 0
  k.box = () => {}
  k.tri = (a, b, c, finish) => {
    if (finish !== tint || a[2] || b[2] || c[2]) return
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(cross > -1e-9)
    area += cross / 2
  }
  const parts = [
    casement(-0.8, 3.7, 0.44, 1.33, 1, 0.5),
    casement(0.8, 4.2, 0.5, 1, 1, 0.5),
    casement(0, 1, 1.2, 1, 2, 0),
  ]
  gableWall(k, w, 0, h, rise, tint, parts)
  const holes = parts.reduce((sum, { hole }) => sum + hole.w * (hole.head - hole.sill), 0)
  assert.ok(Math.abs(area - (w * h + (w * rise) / 2 - holes)) < 1e-6)
})

test('Albert Houses pair their porches as photographed and keep the gardens behind the footway', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const b = site(albert.id)
  const k = new Kit('building'),
    blocks: number[] = [],
    signs: string[] = []
  const { box, at } = k
  let along = 0
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
  }
  // Houses are nested in the frame of the front wall.
  k.at = (x, y, z, yaw, paint) => {
    const before = along
    along = yaw ? 0 : along + x
    at.call(k, x, y, z, yaw, paint)
    along = before
  }
  k.box = (x, y, z, w, h, d, tint, ...turn) => {
    if (h === 0.165 && w === 0.212) blocks.push(along + x)
    box.call(k, x, y, z, w, h, d, tint, ...turn)
  }
  albert.mass!(k, b)
  assert.equal(blocks.length, 24)
  const porches = Array.from({ length: 12 }, (_, i) => (blocks[2 * i] + blocks[2 * i + 1]) / 2).sort(
    (a, c) => a - c
  )
  // 15 and 17, 19 and 21, 23 and 25, 27 and 29, then 33 and 35 share a pier.
  const paired = porches.flatMap((x, i) =>
    i && x - porches[i - 1] < 1.4 ? [`${13 + 2 * i}|${15 + 2 * i}`] : []
  )
  assert.deepEqual(paired, ['15|17', '19|21', '23|25', '27|29', '33|35'])
  assert.ok(signs.join(' ').includes('ALBERT'))

  const [, , , , from, to] = b.points,
    way = 'w143954794'
  const road = region.roads.find((r) => r.id === way)!
  const depth = gardenDepth(way, from, to),
    edge = roadWidth(road) / 2 + 1.48
  const g = new Kit()
  g.at((from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2, yawOf(from, to), () => {
    for (let x = -24; x <= 24; x += 8) {
      assert.ok(depth(x) > 0.6 && depth(x) < 2.2, `${x} ${depth(x)}`)
      garden(g, x - 2.3, x + 2.3, depth, { gate: [x + 0.4, x + 1.4], hedge: 1.2 })
    }
  })
  let pieces = 0
  for (const { flat, corners } of triangles(g.finish())) {
    if (flat) continue
    pieces++
    for (const [x, , z] of corners)
      for (const [i, p] of road.points.slice(1).entries())
        assert.ok(Math.sqrt(nearest(x, z, road.points[i], p)) > edge - 0.09)
  }
  assert.ok(pieces > 100)
})

test('Only lettering seen in the dated photographs is painted', () => {
  const read = (model: BuildingDetail) => {
    const k = new Kit(),
      signs: string[] = []
    k.sign = (_x, _y, _z, _w, _h, text) => {
      signs.push(text)
    }
    model.mass!(k, site(model.id))
    return signs
  }
  assert.ok(read(mosque).includes('ABUBAKR SIDDIQ ISLAMIC CENTRE'))
  assert.deepEqual(read(joy).sort(), ['COLMAN’S', 'STARCH'])
  assert.deepEqual(read(shop).sort(), ['FELTON STREET', 'MAWSON ROAD'])
})
