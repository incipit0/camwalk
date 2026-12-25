import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { paintBay } from '../../client/src/three/regional/homeFronts'
import { frontBays, planHomes } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { bayHeads } from '../../client/src/three/regional/suburbanHome'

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

/** Boxes which a painter draws, in the frame of the last `at`. */
function boxes(paint: (k: Kit) => void) {
  const list: { x: number; y: number; w: number; h: number; tint: string }[] = []
  paint({
    scope: 'district',
    at: (_x: number, _y: number, _z: number, _yaw: number, draw: () => void) => draw(),
    box: (x: number, y: number, _z: number, w: number, h: number, _d: number, tint: string) => {
      assert.ok(w > 0 && h > 0)
      list.push({ x, y, w, h, tint })
    },
    tri: () => {},
    rod: () => {},
  } as unknown as Kit)
  return list
}

test('A bay with piers has one at each corner and one between two sashes in front', () => {
  const stones = (pier?: number) => {
    const [plan] = terrace({ bay: { pier, paint: '#aabbcc' } })
    const [bay] = frontBays(plan)
    const parts = boxes((k) => paintBay(k, plan, bay, 0, bayHeads(plan, bay)))
    return parts.filter((b) => b.tint === '#aabbcc' && b.h > 1 && b.w > 0.09).map((b) => b.w.toFixed(2))
  }
  assert.deepEqual(stones(), [])
  // Left side, front and right side. The halves meet at the corners.
  assert.deepEqual(stones(0.2), ['0.10', '0.10', '0.10', '0.20', '0.10', '0.10', '0.10'])
})
