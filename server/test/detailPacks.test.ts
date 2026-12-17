import assert from 'node:assert/strict'
import { test } from 'node:test'
import { packName } from '../../client/buildingPacks'
import { detailCatalogue, type PackSource } from '../../client/src/three/blocks/detailPacks'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import cameras from '../../client/src/geo/regionalBlockViews.json'

function site(id: string): BuildingDetail {
  return { id, name: id, view: [0, 0, 1, 1, 2] }
}

test('Mill Road models share one download separate from Station Square', () => {
  const pack = (id: string) => packName(cameras.find((c) => c.id === id)!.view)
  const mill = pack('w134995431')
  // Cover both sides of the west end, the crossing at 44A and the
  // gabled shops by St Barnabas Road.
  for (const id of ['w134557069', 'w135037196', 'w134951136', 'w134912762', 'w134995429'])
    assert.equal(pack(id), mill)
  assert.equal(pack('w5639400'), pack('w455715705'))
  assert.notEqual(mill, pack('w5639400'))
})

test('Loading a pack preserves full IDs and updates only tiles still listening for those models', async () => {
  const core = site('w1')
  const a = site('r2'),
    b = site('r2.1'),
    station = site('w3')
  let finish!: (models: BuildingDetail[]) => void
  let calls = 0
  const street: PackSource = {
    ids: [a.id, b.id],
    load: () => {
      calls++
      return new Promise((resolve) => {
        finish = resolve
      })
    },
  }
  const all = [core, a, b, station]
  const catalogue = detailCatalogue(new Set(all.map((m) => m.id)), { './w1.ts': core }, [
    street,
    { ids: [station.id], load: async () => [station] },
  ])
  assert.equal(catalogue.get(core.id), core)
  assert.equal(catalogue.tile([core, site('w4')]), undefined)
  assert.equal(catalogue.has(b.id), true)
  assert.equal(catalogue.get(b.id), undefined)
  const tile = catalogue.tile([a, b])!,
    left = catalogue.tile([b])!,
    other = catalogue.tile([station])!
  assert.equal(tile.packs.length, 1)
  let changes = 0
  tile.subscribe(() => changes++)
  const leave = left.subscribe(() => assert.fail('Tile was unmounted'))
  other.subscribe(() => assert.fail('Different neighbourhood'))
  const request = tile.packs[0].load()
  assert.equal(left.packs[0].load(), request)
  leave()
  assert.equal(tile.revision(), 0)
  finish([a, b])
  await request
  assert.equal(changes, 1)
  assert.equal(tile.revision(), 1)
  assert.equal(catalogue.get(b.id), b)
  assert.equal(catalogue.get(station.id), undefined)
  await left.packs[0].load()
  assert.equal(calls, 1)
  assert.equal(changes, 1)
})

test('Partial, invalid and failed packs leave the fitted facade available for a clean retry', async () => {
  const a = site('w10'),
    b = site('w11')
  const footprints = new Set([a.id, b.id])
  let attempts = 0
  const source: PackSource = {
    ids: [a.id, b.id],
    load: async () => {
      if (++attempts === 1) throw Error('offline')
      if (attempts === 2) return [a]
      if (attempts === 3) return [a, a]
      return [a, b]
    },
  }
  assert.throws(() => detailCatalogue(footprints, { './w10.ts': a }, [source]), /Duplicate/)
  assert.throws(() => detailCatalogue(footprints, { './w10.ts': b }, []), /mismatched/)
  const catalogue = detailCatalogue(footprints, {}, [source])
  for (const error of [/offline/, /Mismatched/, /Mismatched/]) {
    await assert.rejects(catalogue.loadAll(), error)
    assert.equal(catalogue.has(a.id), true)
    assert.equal(catalogue.get(a.id), undefined)
  }
  await catalogue.loadAll()
  assert.deepEqual([...catalogue.values()], [a, b])
})
