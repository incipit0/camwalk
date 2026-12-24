import { test } from 'node:test'
import assert from 'node:assert/strict'
import { region } from '../../client/src/geo/region'
import { featureFilter } from '../../tools/buildings/search'
import type { Feature, Vec2 } from '../../client/src/geo'
import { assignments, batches, cellAt, cellOrigin, neighbours } from '../../tools/region/batches.mjs'

test('Place names match across the street map and inventories without merging split IDs', () => {
  const chapel = region.buildings.find((f) => f.id === 'w147318813')!
  for (const spelling of ["St Edmund's College", 'St Edmund’s', 'Saint Edmunds', 'ST. EDMUNDS COLLEGE']) {
    assert.ok(featureFilter(spelling)(chapel.id, [chapel.tags.name]), spelling)
  }
  assert.ok(featureFilter('King’s Dough')('w1', [undefined, "King's Dough"]))
  assert.ok(featureFilter('R14.2')('r14.2', []))
  assert.ok(!featureFilter('r14')('r14.2', ['r14']))
  assert.ok(!featureFilter('r14.2')('r14', ['r14.2']))
  assert.ok(!featureFilter('!')('r14', ['King’s Parade']))
})

const feature = (id: string, points: Vec2[], name?: string): Feature => ({
  id,
  points,
  tags: name ? { name } : {},
})
const square = (id: string, x: number, name?: string) =>
  feature(
    id,
    [
      [x, 1],
      [x, 8],
      [x + 4, 8],
      [x + 4, 1],
    ],
    name
  )

test('Each mapped regional feature retains a unique owner and its full source geometry', () => {
  const rows = assignments(region)
  const labels = new Set<string>()
  for (const { kind, feature, owner, anchor, cells } of rows) {
    const key = kind + '/' + feature.id
    assert.ok(!labels.has(key), key)
    labels.add(key)
    assert.ok(cells.includes(cellAt(anchor)), key)
    assert.equal(cellAt(cellOrigin(owner)), owner)
    for (const p of feature.points) assert.ok(cells.includes(cellAt(p)), key)
  }
  const groups = batches(rows)
  for (const kind of ['buildings', 'roads'] as const) {
    assert.equal(
      groups.reduce((n, row) => n + row[kind], 0),
      region[kind].length
    )
    const source = new Set(region[kind])
    for (const e of rows) if (e.kind === kind) assert.ok(source.delete(e.feature), e.feature.id)
    assert.equal(source.size, 0)
  }
})

test('Keep the whole winding way with its halfway point and visit both ends for joins', () => {
  const u = feature('w8', [
    [2, 10],
    [2, 200],
    [300, 200],
    [300, 10],
  ])
  const [road] = assignments({ buildings: [], roads: [u] })
  assert.equal(road.owner, 'e1s1')
  assert.deepEqual(road.anchor, [151, 200])
  assert.ok(road.cells.includes('e0s0'))
  assert.ok(road.cells.includes('e2s0'))
  assert.ok(!road.cells.includes('e1s0'))
  const near = assignments({ buildings: [square('w9', 1), square('w10', 98), square('w11', 300)], roads: [] })
  assert.deepEqual(
    neighbours([road], [road, ...near]).map((e) => e.feature.id),
    ['w11', 'w9']
  )
  assert.deepEqual(cellOrigin('w1s0'), [-135, 0])
  assert.deepEqual(cellOrigin('e10n2'), [1350, -270])
  assert.throws(() => cellOrigin('not-a-cell'), /Invalid batch/)
  assert.equal(cellAt([-135, 0]), 'w1s0')
  assert.equal(cellAt([-135.1, -0.1]), 'w2n1')
  assert.throws(() => assignments({ buildings: [], roads: [u, u] }), /Duplicate/)
})

test('A courtyard and split parts stay together even across cell edges and input reordering', () => {
  const one = {
    ...square('r14', 125),
    holes: [
      [
        [126, 2],
        [127, 2],
        [127, 3],
        [126, 3],
      ] as Vec2[],
    ],
  }
  const two = square('r14.2', 138)
  const three = square('w3', 267, 'Raised Faculty')
  const four = square('w4', 278, 'Raised Faculty')
  const five = square('w5', 678, 'Raised Faculty')
  const buildings = [one, two, three, four, five]
  const forward = assignments({ buildings, roads: [] })
  assert.deepEqual(assignments({ buildings: buildings.slice().reverse(), roads: [] }), forward)
  assert.equal(forward[0].owner, forward[1].owner)
  assert.deepEqual(forward[0].feature.holes, one.holes)
  assert.equal(forward[2].owner, forward[3].owner)
  assert.notEqual(forward[3].owner, forward[4].owner)
  assert.deepEqual(
    forward.map((e) => e.feature.id),
    ['r14', 'r14.2', 'w3', 'w4', 'w5']
  )
})
