import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Texture,
} from 'three'
import { districtBytes, DistrictReserve } from '../../client/src/three/districtReserve'
import type { District } from '../../client/src/three/districtStream'

function district(): District {
  return { paint() {}, distance: () => 0 }
}

function model(bytes: number) {
  const result = new Group()
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Uint8Array(bytes), 3))
  result.add(new Mesh(geometry))
  return result
}

test('Count shared buffers and local canvases once, including odd mip levels and instance data', () => {
  const geometry = new BufferGeometry()
  const data = new Float32Array(12)
  geometry.setAttribute('position', new BufferAttribute(data.subarray(0, 9), 3))
  geometry.setAttribute('color', new BufferAttribute(data.subarray(3), 3))
  geometry.setIndex([0, 1, 2])
  const map = new Texture()
  map.image = { width: 5, height: 3 }
  const material = new MeshStandardMaterial({ map, emissiveMap: map })
  const model = new Group()
  const instances = new InstancedMesh(geometry, material, 3)
  instances.setColorAt(0, material.color)
  model.add(instances, new Mesh(geometry, material))
  const buffers = 48 + 2 * 36 + 2 * 6 + 2 * 3 * (16 + 3) * 4
  assert.equal(districtBytes(model), buffers + (15 + 15 + 2 + 1) * 4)
  map.userData.shared = true
  assert.equal(districtBytes(model), buffers)
})

test('The reserve bounds bytes, protects recent arrivals and rejects an oversize district before eviction', () => {
  const retired: Group[] = []
  const reserve = new DistrictReserve((model) => retired.push(model), 300)
  const a = district()
  const b = district()
  const edge = model(90)
  const arrival = model(51)
  const oversized = model(153)
  const second = model(72)
  reserve.keep(a, arrival, true)
  reserve.keep(b, edge, false)
  reserve.keep(district(), oversized, true)
  assert.deepEqual(retired, [oversized])
  reserve.keep(district(), second, true)
  assert.deepEqual(retired, [oversized, edge])
  assert.equal(reserve.take(a), arrival)
  assert.equal(reserve.take(b), undefined)
  reserve.clear()
  assert.deepEqual(retired, [oversized, edge, second])
})

test('The reserve rejects stale revisions, bounds group count and expires without a selection change', (t) => {
  let now = 50
  t.mock.method(performance, 'now', () => now)
  const retired: Group[] = []
  const reserve = new DistrictReserve((model) => retired.push(model))
  const cell = district()
  let revision = 0
  cell.detail = { packs: [], revision: () => revision, subscribe: () => () => {} }
  const stale = model(6)
  reserve.keep(cell, stale, true)
  revision++
  assert.equal(reserve.take(cell), undefined)
  assert.deepEqual(retired, [stale])
  for (let i = 0; i < 10; i++) reserve.keep(district(), model(6), true)
  assert.equal(retired.length, 3)
  now += 15001
  reserve.expire()
  reserve.clear()
  assert.equal(new Set(retired).size, 11)
  assert.equal(retired.length, 11)
  reserve.keep(cell, model(6), true)
  now += 15000
  assert.equal(reserve.take(cell), undefined)
  assert.equal(retired.length, 12)
})
