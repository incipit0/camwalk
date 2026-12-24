import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { studies } from '../../client/src/three/regional/streetStudies'
import { assignments } from '../../tools/region/batches.mjs'
import { streetRows, streetSheet } from '../../tools/region/street.mjs'

test('The survey sheet keeps the original edge, side, complete ID and station along a bent way', () => {
  const entries = assignments({
    roads: [
      {
        id: 'w1.2',
        points: [
          [0, 0],
          [10, 0],
          [10, 19],
        ],
        tags: { highway: 'residential' },
      },
    ],
    buildings: [
      {
        id: 'w2.3',
        points: [
          [1, 3],
          [5, 3],
          [5, 10],
          [1, 10],
        ],
        tags: { building: 'house' },
      },
      {
        id: 'w2.4',
        points: [
          [8, -4],
          [8, -8],
          [5, -8],
          [5, -4],
        ],
        tags: { building: 'house' },
      },
      {
        id: 'w3',
        points: [
          [13, 11],
          [13, 15],
          [20, 15],
          [20, 11],
        ],
        tags: { building: 'house' },
      },
    ],
  })
  const sheet = streetSheet(entries, 'w1.2')
  assert.equal(sheet.distance, 29)
  assert.deepEqual(
    sheet.fronts.map((f) => [f.id, f.segment, f.along, f.station, f.offset, f.edge]),
    [
      ['w2.3', 0, 3, 3, 3, 0],
      ['w2.4', 0, 6.5, 6.5, -4, 3],
      ['w3', 1, 13, 23, -3, 0],
    ]
  )
  const [header, ...rows] = streetRows(sheet)
  assert.ok(rows.every((r) => r.length === header.length && r.at(-1) === '' && r.at(-2) === ''))
  assert.throws(() => streetSheet(entries, 'w1'), /full regional way ID/)
  assert.throws(() => streetSheet(entries, '../w1.2'), /full regional way ID/)
})

test('The three street sheets retain assigned fronts, owners and separate survey and foundation heights', () => {
  const entries = assignments(region)
  const owners = new Map(entries.filter((e) => e.kind === 'buildings').map((e) => [e.feature.id, e.owner]))
  for (const id of ['w1113762764', 'w134757107', 'w1590428804']) {
    const { fronts } = streetSheet(entries, id)
    assert.ok(fronts.length > 4, id)
    for (const f of fronts) {
      assert.equal(f.owner, owners.get(f.id), f.id)
      assert.ok(f.edge >= 0 && f.edge < f.points.length && Number.isFinite(f.foundation), f.id)
    }
    const data = studies.get(id)!
    const marked = [
      ...(data.parade ?? []).map(([id]) => id),
      ...(data.terraces?.rows ?? []).flatMap((row) => row.ids),
    ]
    assert.deepEqual(
      fronts
        .filter((f) => f.nominated)
        .map((f) => f.id)
        .sort(),
      marked.sort()
    )
    if (id === 'w1113762764') {
      const house = fronts.find((f) => f.id === 'w860363254')!
      assert.equal(house.edge, 0)
      assert.equal(house.roof?.eaves, 5.9)
      assert.equal(house.roof?.ridge, 8.2)
      assert.equal(house.roof?.eaveEdge, 0)
      assert.ok(house.foundation > 0)
    }
  }
})
