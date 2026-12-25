import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { coat, type Point } from '../../client/src/three/regional/homeFinish'
import { paintBay, paintWindow, type Hole } from '../../client/src/three/regional/homeFronts'
import { frontBays, homeSolids, planHomes, toWorld } from '../../client/src/three/regional/homePlan'
import { homeTypes, type HomeChange } from '../../client/src/three/regional/homeTypes'
import { paintRoof } from '../../client/src/three/regional/homeRoof'
import { bayHeads, openings } from '../../client/src/three/regional/suburbanHome'
import { occupies } from '../../client/src/three/streetPlan'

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

test('Brick jambs stand on both sides of the front windows and stop at the corner', () => {
  const hole: Hole = { kind: 'window', x: 1, w: 0.8, low: 1, top: 2.5, deep: 0.09, lights: 1 }
  const bricks = (change: HomeChange, o: Partial<Hole> = {}) => {
    const [plan] = terrace(change)
    const xs: number[] = []
    const tint = coat('brick:#8f5644').tint
    const k = {
      tri: (...[a, b, c, t]: [Point, Point, Point, string]) => t === tint && xs.push(a[0], b[0], c[0]),
    }
    paintWindow({ ...k, box: () => {} } as unknown as Kit, plan, { ...hole, ...o }, 2)
    return xs.length ? [Math.min(...xs), Math.max(...xs)].map((x) => x.toFixed(2)) : []
  }
  const jambs = 'brick:#8f5644' as const
  assert.deepEqual(bricks({}), [])
  assert.deepEqual(bricks({ jambs }), ['0.38', '1.62'])
  assert.deepEqual(bricks({ jambs }, { x: 1.5 }), ['0.88', '2.00'])
  // Small windows at the back stay as they are.
  assert.deepEqual(bricks({ jambs }, { plain: true }), [])
})

test('A garage door takes its own colour and leaves the front door alone', () => {
  const doors = (paint?: `#${string}`) => {
    const [plan] = terrace({
      paint: '#7b3a2c',
      add: [{ at: [-2.8, 0, 0.5, 6], wing: { eaves: 2.6, garage: true, paint } }],
    })
    return [plan.main, ...plan.wings].flatMap((block) =>
      block.edges.flatMap((edge) =>
        openings(plan, block, edge)
          .filter((o) => o.kind === 'door')
          .map((o) => [o.style, o.colour])
      )
    )
  }
  assert.deepEqual(doors(), [
    [undefined, undefined],
    ['garage', undefined],
  ])
  assert.deepEqual(doors('#7a5238'), [
    [undefined, undefined],
    ['garage', '#7a5238'],
  ])
})

test('A squared outline with a rear wing and an added part is guarded once a piece', () => {
  // The mapped outline of 8 Seymour Street has a step in its front.
  const [plan] = planHomes([
    {
      way: region.roads.find((f) => f.id === 'w3959621')!,
      row: {
        type: 'infill',
        edge: 3,
        fill: true,
        depth: 9,
        rear: 2.7,
        garden: 'none',
        homes: [['w133625076', 'L', { add: [{ at: [-3, 0, 1, 6], wing: 2.4 }] }]],
      },
    },
  ])
  const solids = homeSolids(plan).map((f) => [f.id.slice(plan.id.length + 1), f.height])
  assert.deepEqual(solids, [
    ['main', plan.eaves],
    ['main-1', 2.7],
    ['wing-0', 2.4],
  ])
})

test('A free-standing wall has a coping of its own', () => {
  const edges = (trim?: `#${string}`) => {
    const [plan] = terrace({
      trim: '#2b2d2f',
      gutter: '#2b2d2f',
      add: [{ at: [-3, -2.8, -4, -1], wing: { eaves: 1.1, trim } }],
    })
    return new Set(boxes((k) => paintRoof(k, plan, plan.wings.at(-1)!)).map((b) => b.tint))
  }
  // The gutters of the house do not run round a garden wall.
  assert.deepEqual([...edges()], [coat(homeTypes.gaultBay.wall!).tint])
  assert.deepEqual([...edges('#8f8675')], ['#8f8675'])
})

test('A fence stands where the street file puts it, and the rest of the outline can stay open', () => {
  const [usual] = terrace()
  const [home] = terrace({
    side: false,
    rear: false,
    fences: [
      ['fence', [0.1, 8], [0.1, 12], 1.7, '#694a3e'],
      ['wall', [1, 12], [4, 12]],
    ],
  })
  const added = home.garden!.items.slice(usual.garden!.items.length)
  assert.deepEqual(
    added.map(({ kind, a, b, height, colour }) => [kind, a, b, height, colour]),
    [
      ['fence', [0.1, 8], [0.1, 12], 1.7, '#694a3e'],
      ['wall', [1, 12], [4, 12], 1.8, undefined],
    ]
  )
  assert.deepEqual(home.garden!.items.slice(0, -2), usual.garden!.items)
  const solids = new Map(homeSolids(home).map((s) => [s.id, s]))
  for (const [i, { kind, height }] of added.entries()) {
    const solid = solids.get([home.id, kind, usual.garden!.items.length + i].join('-'))!
    assert.ok(occupies(...toWorld(home.frame, i ? [2.5, 12] : [0.1, 10]), solid, 0.01))
    assert.equal(solid.height, height)
  }
  // Nothing covers the rest of the outline.
  assert.ok(usual.wings.some((w) => w.place === 'rear'))
  assert.ok(!home.wings.some((w) => w.place === 'rear'))
  assert.throws(() => terrace({ fences: [['fence', [0, 8], [0, 9], 1, '#69' as never]] }), /fence colour/)
})
