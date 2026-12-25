import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { coat } from '../../client/src/three/regional/homeFinish'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import { homeSolids, planHomes, toWorld, type HomePlan } from '../../client/src/three/regional/homePlan'
import type { HomeChange, HomeType } from '../../client/src/three/regional/homeTypes'
import { openings, paintHome } from '../../client/src/three/regional/suburbanHome'
import { nearest, occupies } from '../../client/src/three/streetPlan'

/** Plan one building of the estate with the given changes to its street data. */
function plan(id: string, type: HomeType, change: HomeChange = {}) {
  const way = region.roads.find((f) => f.id === 'w23911352')!
  return planHomes([{ way, row: { type, ...change, homes: [[id, 'L']] } }])
}
const front = (change: HomeChange) => {
  const [home] = plan('w173047012', 'estateRow', { edge: 1, road: 'w458719105', ...change })
  return openings(home, home.main, home.main.edges.find((e) => e.face === 'front')!)
}

test('A window can leave the line of the others', () => {
  const usual = front({
    lower: [
      [0.15, 0.7, 0],
      [0.75, 1.5, 2],
    ],
    upperWindows: [[0.15, 0.6, 1]],
  })
  const named = front({
    lower: [
      [0.15, 0.7, 0, 1.36, 1.2],
      [0.75, 1.5, 2, 2, 1],
    ],
    upperWindows: [[0.15, 0.6, 1, 3.9, 1.1]],
  })
  const sizes = (holes: typeof usual) => holes.map((o) => [o.kind, o.low, o.top].map(String))
  const [entrance, ...rest] = named.map((o) => [o.kind, +o.low.toFixed(3), o.top])
  assert.deepEqual(rest, [
    ['door', 0.16, 1.36],
    ['window', 1, 2],
    ['window', 2.8, 3.9],
  ])
  // The front door and the places along the wall stay as they were.
  assert.deepEqual(sizes(named)[0], sizes(usual)[0])
  assert.equal(entrance[0], 'door')
  assert.deepEqual(
    named.map((o) => [o.x, o.w, o.lights]),
    usual.map((o) => [o.x, o.w, o.lights])
  )
})

test('Paths, drives and garages reach the footway over a verge', () => {
  const garage = (front: number) => ({
    at: [3.5, 6, front, front + 4.6] as [number, number, number, number],
    wing: { eaves: 2.35, garage: true },
  })
  const change: HomeChange = { edge: 0, garden: 'fence', footway: 11.05, add: [garage(-9.1), garage(12)] }
  const [usual] = plan('w173047002', 'estateRow', change)
  const [home] = plan('w173047002', 'estateRow', { ...change, crossing: 4.83 })
  const [path, drive, ...rest] = home.garden!.paving
  assert.deepEqual(rest, [], 'only a garage in front of the house has a drive to the street')
  // The path runs on straight, 6.22 m further, and starts at the door as before.
  assert.deepEqual(path.slice(2), usual.garden!.paving[0].slice(2))
  path.slice(0, 2).forEach(([u, v], i) => {
    const [x, y] = usual.garden!.paving[0][i]
    assert.ok(u === x && Math.abs(y - v - (11.05 - 4.83)) < 1e-9)
  })
  assert.deepEqual(drive.slice(2), [
    [5.85, -9.1],
    [3.65, -9.1],
  ])
  const road = region.roads.find((f) => f.id === 'w23911352')!
  const reach = Math.min(
    ...road.points
      .slice(1)
      .map((b, i) => Math.sqrt(nearest(...toWorld(home.frame, drive[0]), road.points[i], b)))
  )
  // A little under the back edge of the footway.
  assert.ok(reach > 4.3 && reach < 4.83, String(reach))
  // Boundaries and gates stay where they were.
  assert.deepEqual(home.garden!.items, usual.garden!.items)
  assert.deepEqual(home.garden!.gates, usual.garden!.gates)
})

test('A named fence stands where the street file puts it, solid and in its own colour', () => {
  const change: HomeChange = { edge: 1, road: 'w458719105' }
  const [usual] = plan('w173047012', 'estateRow', change)
  const [home] = plan('w173047012', 'estateRow', {
    ...change,
    fences: [
      ['fence', [0.1, 8], [0.1, 14], 1.7, '#694a3e'],
      ['wall', [1, 14], [5, 14], 1.8, '#8c4d3a'],
    ],
  })
  const added = home.garden!.items.slice(usual.garden!.items.length)
  assert.deepEqual(
    added.map(({ kind, a, b, height }) => [kind, a, b, height]),
    [
      ['fence', [0.1, 8], [0.1, 14], 1.7],
      ['wall', [1, 14], [5, 14], 1.8],
    ]
  )
  assert.deepEqual(home.garden!.items.slice(0, -2), usual.garden!.items)
  const solids = homeSolids(home).slice(-2)
  for (const [i, u, v] of [
    [0, 0.1, 11],
    [1, 3, 14],
  ]) {
    assert.ok(occupies(...toWorld(home.frame, [u, v]), solids[i], 0.01))
    assert.equal(solids[i].height, added[i].height)
  }
  const boards = new Set<string>()
  const k = new Kit()
  k.at = (_x, _y, _z, _yaw, draw) => draw()
  k.convexGround = () => {}
  k.box = (_x, _y, _z, _w, _h, _d, tint) => void boards.add(String(tint))
  k.tri = (_a, _b, _c, tint) => void boards.add(String(tint))
  paintGarden(k, home)
  assert.ok(boards.has('#694a3e'))
  assert.ok(boards.has('#8c4d3a'), 'coping of the wall')
  assert.throws(
    () =>
      plan('w173047012', 'estateRow', { ...change, fences: [['fence', [0, 8], [0, 9], 1, '#69' as never]] }),
    /w173047012.*fence colour/
  )
})

test('A door round the corner leaves the front closed and gets a path of its own', () => {
  const [home] = plan('w173047002', 'estateRow', {
    edge: 0,
    doorStyle: 'none',
    door: -0.8,
    garden: 'open',
    drive: 'none',
    lower: [],
    walls: { left: { door: 0.7 } },
  })
  const kinds = (face: string) =>
    openings(home, home.main, home.main.edges.find((e) => e.face === face)!).map((o) => o.kind)
  assert.ok(!kinds('front').includes('door'))
  assert.ok(kinds('left').includes('door'))
  const [path] = home.garden!.paving
  const back = Math.max(...path.map((q) => q[1]))
  assert.ok(Math.abs(back - (0.3 * home.depth + 0.6)) < 1e-6, String(back))
  assert.ok(path.every(([u]) => u < 0))
})

test('A garage in the line of a garden edge takes the place of the hedge', () => {
  const change: HomeChange = { edge: 0, garden: 'hedge', drive: 'none' }
  const edge = (home: HomePlan) =>
    home.garden!.items.filter(({ a, b }) => Math.abs(a[1] - b[1]) < 0.1 && a[1] < 0)
  const [usual] = plan('w173047002', 'estateRow', change)
  const line = edge(usual)[0].a[1]
  const [home] = plan('w173047002', 'estateRow', {
    ...change,
    add: [{ at: [3.8, 5.9, line - 0.5, line + 3], wing: { eaves: 2.35, garage: true } }],
  })
  assert.ok(edge(usual).some((i) => i.b[0] > 4))
  assert.ok(edge(home).every((i) => i.b[0] <= 3.8 + 1e-6 || i.a[0] >= 5.9 - 1e-6))
  assert.ok(edge(home).every(({ a, b }) => b[0] - a[0] > 1 - 1e-6 || b[0] <= 2.5))
})

/** Width of each upright face which a house draws in the given finish. */
function faces(finish: string, change: HomeChange) {
  const [home] = plan('w173047012', 'estateRow', { edge: 1, road: 'w458719105', garden: 'none', ...change })
  const { tint } = coat(finish)
  const sides: number[] = []
  const k = new Kit()
  k.tri = (a, b, c, paint) => {
    const side = (p: number[], q: number[]) => Math.hypot(q[0] - p[0], q[2] - p[2])
    if (paint === tint && Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]) > 0.01)
      sides.push(Math.max(side(a, b), side(b, c), side(c, a)))
  }
  paintHome(k, home)
  return sides
}

test('A stack can be longer than its pots need', () => {
  const stackWall = 'brick:#7a4a3c'
  const long = (stackLong?: number) =>
    Math.max(...faces(stackWall, { stack: 'far', pots: 2, stackWall, stackLong }))
  // The two courses below the pots stand out a little on each side.
  const added = long() - (0.34 + 2 * 0.26)
  assert.ok(added > 0 && added < 0.15, String(added))
  assert.ok(Math.abs(long(2.25) - 2.25 - added) < 1e-6)
})

test('Panels stand under every upper window over the given width', () => {
  const panels = 'tile:#7a4a3c'
  const widths = (panelFrom?: number) => {
    const upperWindows: HomeChange['upperWindows'] = [
      [0.2, 0.7, 1],
      [0.5, 1, 2],
      [0.8, 1.7, 3],
    ]
    const drawn = faces(panels, { panels, panelFrom, upperWindows })
    return [...new Set(drawn.map((side) => +side.toFixed(2)))].sort()
  }
  assert.deepEqual(widths(), [1.7])
  assert.deepEqual(widths(0.8), [1, 1.7])
  assert.deepEqual(widths(0.6), [0.7, 1, 1.7])
})
