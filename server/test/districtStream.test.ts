import assert from 'node:assert/strict'
import { test } from 'node:test'
import { InstancedMesh, Matrix4, Mesh, PerspectiveCamera } from 'three'
import { inSections } from '../../client/src/three/kit'
import { DistrictStream, type District } from '../../client/src/three/districtStream'
import { detailCatalogue } from '../../client/src/three/blocks/detailPacks'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

function shop(id: string): BuildingDetail {
  return { id, name: id, view: [0, 0, 1, 1, 2] }
}

function block(painted: string[], name: string, at = 0): District {
  return {
    distance: (x) => Math.abs(at - x),
    paint(kit) {
      painted.push(name)
      kit.box(1, 0, 1, 1, 2, 3, '#825432')
    },
  }
}

test('A travel change keeps overlapping districts, discards stale jobs and paints the arrival first', async () => {
  const stream = new DistrictStream()
  const painted: string[] = []
  const a = block(painted, 'a', 100)
  const b = block(painted, 'b')
  const c = block(painted, 'c')
  stream.select(new Set([a, b]))
  stream.buildPending(0)
  assert.deepEqual(painted, ['b'])
  const kept = stream.root.children[0]
  stream.select(new Set([b, c]))
  stream.buildPending(Infinity)
  assert.deepEqual(painted, ['b', 'c'])
  assert.ok(stream.root.children.includes(kept))
  let releases = 0
  const mesh = kept.children[0]
  assert.ok(mesh instanceof Mesh)
  mesh.geometry.addEventListener('dispose', () => releases++)
  stream.select(new Set([c]))
  assert.equal(kept.parent, null)
  assert.equal(releases, 0, 'Old program references survive the replacement draw')
  await Promise.resolve()
  assert.equal(releases, 1)
  stream.dispose()
  assert.equal(releases, 1)
  assert.equal(stream.root.children.length, 0)
})

test('First arrivals wait only for nearby missing shells, never distant work', () => {
  const stream = new DistrictStream()
  const painted: string[] = []
  const near = block(painted, 'near', 39)
  const far = block(painted, 'far', 100)
  stream.select(new Set([far, near]))
  stream.buildPending(0)
  assert.equal(stream.hasArrivalCoverage(), false)
  stream.select(new Set([far]))
  stream.buildPending(0)
  assert.equal(stream.hasArrivalCoverage(), true)
  assert.equal(painted.length, 0)
  stream.dispose()
})

test('An arrival includes the opposite river bank in view, without waiting for the street behind', () => {
  const stream = new DistrictStream()
  const camera = new PerspectiveCamera()
  const bank = { ...block([], 'bank'), distance: (x: number, z: number) => Math.hypot(x, z + 69) }
  stream.select(new Set([bank]))
  stream.buildPending(0, 0, 0, camera)
  assert.equal(stream.hasArrivalCoverage(), false)
  camera.rotateY(Math.PI)
  camera.updateMatrixWorld()
  stream.buildPending(0, 0, 0, camera)
  assert.equal(stream.hasArrivalCoverage(), true)
  stream.dispose()
})

test('Pack updates coalesce and preserve fitted geometry until replacement, even on a close tile', async () => {
  const stream = new DistrictStream()
  const painted: string[] = []
  const site = block(painted, 'shop')
  const ids = ['a', 'b']
  const catalogue = detailCatalogue(
    new Set(ids),
    {},
    ids.map((id) => ({
      ids: [id],
      load: async () => [shop(id)],
    }))
  )
  site.detail = catalogue.tile(ids.map((id) => ({ id })))
  stream.select(new Set([site]))
  stream.buildPending(Infinity)
  const fitted = stream.root.children[0]
  assert.equal(typeof fitted.userData.fittedAt, 'number')
  await catalogue.loadAll()
  stream.buildPending(0)
  assert.equal(stream.root.children[0], fitted)
  stream.buildPending(Infinity)
  assert.equal(stream.root.children.length, 1)
  assert.notEqual(stream.root.children[0], fitted)
  assert.equal(stream.root.children[0].userData.fittedAt, undefined)
  assert.deepEqual(painted, ['shop', 'shop'])
  stream.dispose()
})

test('A fitted upgrade cannot postpone the first coverage of another nearby district', async () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  const old = block(painted, 'fitted')
  const next = block(painted, 'near')
  const catalogue = detailCatalogue(new Set(['a']), {}, [{ ids: ['a'], load: async () => [shop('a')] }])
  old.detail = catalogue.tile([{ id: 'a' }])
  stream.select(new Set([old]))
  stream.buildPending(Infinity)
  await catalogue.loadAll()
  stream.select(new Set([old, next]))
  stream.buildPending(0)
  assert.deepEqual(painted, ['fitted', 'near'])
  stream.buildPending(Infinity)
  assert.deepEqual(painted, ['fitted', 'near', 'fitted'])
  stream.dispose()
  assert.equal(stream.root.children.length, 0)
})

test('A pack completing after departure cannot repaint the old street', async () => {
  const painted: string[] = []
  const site = block(painted, 'shop')
  const stream = new DistrictStream()
  const catalogue = detailCatalogue(new Set(['a']), {}, [
    {
      ids: ['a'],
      load: async () => [shop('a')],
    },
  ])
  site.detail = catalogue.tile([{ id: 'a' }])
  stream.select(new Set([site]))
  stream.buildPending(Infinity)
  stream.dispose()
  await catalogue.loadAll()
  stream.buildPending(Infinity)
  assert.deepEqual(painted, ['shop'])
  assert.equal(stream.root.children.length, 0)
})

test('A short second teleport promotes a queued street without changing the selection', () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  stream.select(new Set([block(painted, 'far', 80), block(painted, 'first'), block(painted, 'next', 34)]))
  stream.buildPending(0, 0, 0)
  assert.deepEqual(painted, ['first'])
  stream.buildPending(0, 34, 0)
  assert.deepEqual(painted, ['first', 'next'])
  stream.dispose()
})

test('A partially built district remains detached and a short jump finishes it in place', (t) => {
  let time = 0
  t.mock.method(performance, 'now', () => time)
  const stream = new DistrictStream()
  const painted: string[] = []
  const first = block(painted, 'first')
  const last = block(painted, 'last')
  const road: District = {
    distance: (x) => Math.abs(x - 34),
    ...inSections(function* (kit) {
      kit.at(10, 0, 0, 0, () => first.paint(kit))
      time += 20
      yield
      last.paint(kit)
    }),
  }
  stream.select(new Set([road]))
  stream.buildPending(5)
  assert.deepEqual(painted, ['first'])
  assert.equal(stream.root.children.length, 0)
  stream.buildPending(0, 34, 0)
  assert.deepEqual(painted, ['first', 'last'])
  assert.equal(stream.root.children.length, 1)
  // Both sections must share the same batch, with each local transform intact.
  const [batch] = stream.root.children[0].children
  assert.ok(batch instanceof InstancedMesh)
  assert.equal(batch.count, 2)
  const matrix = new Matrix4()
  batch.getMatrixAt(0, matrix)
  assert.equal(matrix.elements[12], 11)
  batch.getMatrixAt(1, matrix)
  assert.equal(matrix.elements[12], 1)
  stream.dispose()
})

test('Leaving a street discards unfinished buildings', (t) => {
  let time = 0
  t.mock.method(performance, 'now', () => time)
  const stream = new DistrictStream()
  const work: string[] = []
  const road: District = {
    distance: () => 100,
    ...inSections(function* () {
      work.push('begin')
      time += 20
      yield
      work.push('end')
    }),
  }
  stream.select(new Set([road]))
  stream.buildPending(5)
  stream.select(new Set())
  stream.buildPending(Infinity)
  assert.deepEqual(work, ['begin'])
  stream.select(new Set([road]))
  stream.buildPending(Infinity)
  assert.deepEqual(work, ['begin', 'begin', 'end'])
  stream.dispose()
})

test('A second pack restarts a partial upgrade before it can mix building revisions', async (t) => {
  const ids = ['a', 'b']
  const catalogue = detailCatalogue(
    new Set(ids),
    {},
    ids.map((id) => ({
      ids: [id],
      load: async () => [shop(id)],
    }))
  )
  const detail = catalogue.tile(ids.map((id) => ({ id })))!
  let time = 0
  t.mock.method(performance, 'now', () => time)
  const work: number[] = []
  const road: District = {
    distance: () => 0,
    detail,
    ...inSections(function* () {
      work.push(detail.revision())
      time += 20
      yield
      work.push(detail.revision())
    }),
  }
  const stream = new DistrictStream()
  stream.select(new Set([road]))
  stream.buildPending(0)
  const fitted = stream.root.children[0]
  assert.ok(fitted)
  await detail.packs[0].load()
  stream.buildPending(5)
  assert.equal(stream.root.children[0], fitted)
  assert.deepEqual(work, [0, 0, 1])
  await detail.packs[1].load()
  stream.buildPending(5)
  assert.equal(stream.root.children[0], fitted)
  stream.buildPending(Infinity)
  assert.deepEqual(work, [0, 0, 1, 2, 2])
  assert.equal(stream.root.children.length, 1)
  assert.notEqual(stream.root.children[0], fitted)
  assert.equal(stream.root.children[0].userData.fittedAt, undefined)
  stream.dispose()
})

test('Look, zoom and likely crossings rank work behind the street underfoot', (t) => {
  t.mock.method(performance, 'now', () => 100)
  const painted: string[] = []
  const stream = new DistrictStream()
  const camera = new PerspectiveCamera()
  camera.rotation.y = -Math.PI / 2
  camera.updateMatrixWorld()
  const left = block(painted, 'left', -77)
  const right = block(painted, 'right', 116)
  const below = block(painted, 'here', 1)
  const next = block(painted, 'next', 85)
  const required = new Set([left, right, below])
  stream.select(required, new Set([next]))
  stream.buildPending(0, 0, 0, camera)
  assert.deepEqual(painted, ['here'])
  camera.zoom = 4
  stream.buildPending(500, 0, 0, camera)
  assert.deepEqual(painted, ['here', 'right', 'left', 'next'])
  stream.dispose()
})

test('A retained district draws nothing, reattaches the same mesh and releases it after the outer limit', async () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  const street = new Set([block(painted, 'one')])
  stream.select(street)
  stream.buildPending(Infinity)
  const group = stream.root.children[0]
  const mesh = group.children[0]
  assert(mesh instanceof Mesh)
  let released = 0
  mesh.geometry.addEventListener('dispose', () => released++)
  stream.select(new Set(), new Set(), street)
  await Promise.resolve()
  assert.equal(group.parent, null)
  assert.equal(released, 0)
  stream.select(street)
  stream.buildPending(Infinity)
  assert.deepEqual(painted, ['one'])
  assert.equal(stream.root.children[0], group)
  stream.select(new Set(), new Set(), street)
  stream.select(new Set())
  await Promise.resolve()
  assert.equal(released, 1)
  stream.dispose()
  assert.equal(released, 1)
})

test('Context loss releases detached geometry without evicting the current street', () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  const a = block(painted, 'a')
  const b = block(painted, 'b')
  stream.select(new Set([a, b]))
  stream.buildPending(Infinity)
  const [first, second] = stream.root.children
  const mesh = first.children[0]
  assert(mesh instanceof Mesh)
  let count = 0
  mesh.geometry.addEventListener('dispose', () => count++)
  stream.select(new Set([b]), new Set(), new Set([a]))
  stream.clearRecent()
  assert.equal(count, 1)
  assert.equal(second.parent, stream.root)
  stream.select(new Set([a, b]))
  stream.buildPending(Infinity)
  assert.deepEqual(painted, ['a', 'b', 'a'])
  stream.dispose()
  assert.equal(count, 1)
})

test('A quick return reuses the committed arrival, even with no pending jobs at departure', (t) => {
  let time = 50
  t.mock.method(performance, 'now', () => time)
  const stream = new DistrictStream()
  const painted: string[] = []
  const a = block(painted, 'a', 4)
  const b = block(painted, 'b', 800)
  function arrive(street: District, x: number) {
    stream.select(new Set([street]), new Set(), new Set())
    stream.buildPending(5, x)
    return stream.root.children[0]
  }
  const first = arrive(a, 0)
  const next = arrive(b, 800)
  assert.equal(first.parent, null)
  assert.equal(arrive(a, 0), first)
  assert.deepEqual(painted, ['a', 'b'])
  time += 15500
  stream.buildPending(5, 0)
  assert.notEqual(arrive(b, 800), next)
  assert.deepEqual(painted, ['a', 'b', 'b'])
  stream.dispose()
})

test('Claim the return before parking the next departure into a full reserve', () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  const street = Array.from({ length: 8 }, (_, i) => block(painted, String(i)))
  const station = block(painted, 'station', 733)
  stream.select(new Set(street))
  stream.buildPending(0)
  const first = stream.root.children[0]
  stream.select(new Set([station]), new Set(), new Set())
  stream.buildPending(0, 733)
  stream.select(new Set([street[0]]), new Set(), new Set())
  stream.buildPending(0)
  assert.equal(stream.root.children[0], first)
  assert.equal(painted.length, 9)
  stream.dispose()
})

test('A provisional arrival is never reused after the pack lands while away', async () => {
  const painted: string[] = []
  const stream = new DistrictStream()
  const site = block(painted, 'shop')
  const catalogue = detailCatalogue(new Set(['a']), {}, [{ ids: ['a'], load: async () => [shop('a')] }])
  site.detail = catalogue.tile([{ id: 'a' }])
  stream.select(new Set([site]))
  stream.buildPending(0)
  const fitted = stream.root.children[0]
  assert.ok(fitted.userData.fittedAt !== undefined)
  stream.select(new Set(), new Set(), new Set([site]))
  await catalogue.loadAll()
  stream.select(new Set([site]), new Set(), new Set())
  stream.buildPending(0)
  assert.deepEqual(painted, ['shop', 'shop'])
  assert.notEqual(stream.root.children[0], fitted)
  assert.equal(stream.root.children[0].userData.fittedAt, undefined)
  stream.dispose()
})
