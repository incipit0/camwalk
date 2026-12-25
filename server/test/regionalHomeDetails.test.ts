import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { planHomes } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'

// Three terraced homes in one outline on Vinery Road.
const way = region.roads.find((f) => f.id === 'w775132614')!
const terrace = (change: HomeChange = {}) =>
  planHomes([
    { way, row: { type: 'gaultBay', edge: 2, depth: 7.5, ...change, homes: [['w134015972', 'RLR']] } },
  ])

test('A named divider stands between the front gardens and leaves the street side as it was', () => {
  const pieces = (change: HomeChange) =>
    terrace(change).flatMap((p) =>
      p.garden!.items.map(({ kind, a, b }) => ({ kind, across: Math.abs(a[0] - b[0]) < 0.01 }))
    )
  const [usual, walls] = [pieces({}), pieces({ divider: 'wall' })]
  assert.equal(usual.length, walls.length)
  for (const [i, piece] of walls.entries()) {
    assert.equal(piece.across, usual[i].across)
    if (piece.across) assert.deepEqual([usual[i].kind, piece.kind], ['fence', 'wall'])
    else assert.equal(piece.kind, usual[i].kind)
  }
  assert.ok(walls.filter((p) => p.across).length > 2)
})
