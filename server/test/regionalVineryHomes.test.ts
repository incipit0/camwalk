import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { coat } from '../../client/src/three/regional/homeFinish'
import {
  carportPosts,
  cheeks,
  homePlans,
  homeSolids,
  planHomes,
  porchSides,
  toLocal,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { doorHead, openings, paintHome, under } from '../../client/src/three/regional/suburbanHome'
import { nearest } from '../../client/src/three/streetPlan'

const vinery = region.roads.find((f) => f.id === 'w47185234')!
/** The pair at the park end of the terrace 95 to 113, described again. */
const pair = (change: HomeChange = {}, end: HomeChange = {}) =>
  planHomes([
    {
      way: vinery,
      row: {
        type: 'gaultBay',
        edge: 0,
        depth: 9,
        ...change,
        homes: [
          ['w430553454', 'L'],
          ['w133270429', 'R', end],
        ],
      },
    },
  ])
/** Every flat face of a home with its colour. */
function faces(p: HomePlan) {
  const k = new Kit('building')
  const seen = new Set<string>()
  k.tri = (a, b, c, tint) => void seen.add([tint, ...a, ...b, ...c].join())
  paintHome(k, p)
  return seen
}
const front = (p: HomePlan) => p.main.edges.find((e) => e.face === 'front')!

test('One lintel runs from bay to bay over two doors side by side', () => {
  const plans = pair()
  const ends = plans.map((p) => {
    const edge = front(p)
    const [from, to] = doorHead(p, edge, p.door - edge.p[0])
    // It covers the opening and stops at the edge of the bay.
    assert.ok(from < p.door - edge.p[0] - 0.45 && to > p.door - edge.p[0] + 0.45, p.id)
    const { centre, wide } = p.bay!
    const side = p.side < 0 ? to - (centre - wide / 2 - edge.p[0]) : from - (centre + wide / 2 - edge.p[0])
    assert.ok(Math.abs(side) < 1e-9, p.id)
    return toWorld(p.frame, [(p.side < 0 ? from : to) + edge.p[0], 0])
  })
  assert.ok(Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) < 0.05, 'the halves do not meet')
  // A door in the middle of a wall keeps a lintel of its own.
  const edge = front(plans[0])
  assert.ok(
    doorHead({ ...plans[0], bay: undefined }, edge, 2.3).every((x, i) => Math.abs(x - [1.7, 2.9][i]) < 1e-9)
  )
})

test('A lintel over the door adds one panel and changes nothing else', () => {
  const lintel = 'render:#e8e4d9'
  for (const [i, plain] of pair().entries()) {
    const before = faces(plain),
      after = faces(pair({ doorHead: lintel })[i])
    const added = [...after].filter((f) => !before.has(f))
    assert.equal(added.length, 2, plain.id)
    assert.ok([...before].every((f) => after.has(f)))
    assert.ok(added.every((f) => f.startsWith(coat(lintel).tint)))
  }
})

test('A boundary runs down the open side of a corner plot, behind the footway of the side street', () => {
  const [inner, end] = pair({ garden: 'wall' }, { flank: 'rail' })
  const rails = end.garden!.items.filter((item) => item.kind === 'rail')
  assert.equal(rails.length, 1)
  const [{ a, b }] = rails
  assert.ok(a[0] < -0.3 && a[0] === b[0], 'stands at the open end')
  assert.ok(a[1] < -3 && Math.abs(b[1] - end.depth) < 0.1, 'runs from the street to the back of the house')
  // It takes the place of the usual fence, and the party side stays as it was.
  assert.ok(!end.garden!.items.some((item) => item.kind === 'fence'))
  assert.deepEqual(inner.garden, pair({ garden: 'wall' })[0].garden)
  const court = region.roads.find((f) => f.id === 'w3959606')!.points
  for (const at of [a, b].map((q) => toWorld(end.frame, q)))
    for (let i = 1; i < court.length; i++)
      assert.ok(nearest(...at, court[i - 1], court[i]) > 4.6 ** 2, 'stands on the footway')
  // Beside an open front it stands on its own.
  const [, open] = pair({ garden: 'open' }, { flank: 'fence' })
  assert.deepEqual(
    open.garden!.items.filter((item) => item.kind !== 'bins').map((item) => item.kind),
    ['fence']
  )
  assert.ok(homeSolids(open).some((f) => f.id === open.id + '-fence-0' && !Number.isNaN(f.points[0][0])))
})

test('The doors of a wing can have a colour of their own', () => {
  const add = (paint?: '#b9c6be'): HomeChange => ({
    add: [{ at: [-3, 0, 1, 7], wing: { eaves: 2.6, paint, walls: { front: { door: 0.5 } } } }],
  })
  const doors = (change: HomeChange) => {
    const [, p] = pair({}, change)
    const wing = p.wings.find((w) => w.place === 'left')!
    return wing.edges.flatMap((edge) => openings(p, wing, edge)).filter((o) => o.kind === 'door')
  }
  assert.deepEqual(
    doors(add('#b9c6be')).map((o) => o.colour),
    ['#b9c6be']
  )
  assert.deepEqual(
    doors(add()).map((o) => o.colour),
    [undefined]
  )
  assert.throws(() => pair({}, add('pale' as never)), /wing paint cannot be pale/)
})

test('A house can run on past an old outline', () => {
  const [, short] = pair(),
    [, long] = pair({}, { stretch: [2, 0] })
  assert.ok(Math.abs(long.wide - short.wide - 2) < 1e-9)
  // The party wall stays where it is and the free end moves out.
  const [a, b] = [short, long].map((p) => [0, p.wide].map((u) => toWorld(p.frame, [u, 0])))
  assert.ok(Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) < 1e-9)
  assert.ok(Math.abs(Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) - 2) < 1e-9)
  assert.equal(long.door, long.wide - 0.95)
  const { points } = homeSolids(long).find((f) => f.id === long.id + '-main')!
  assert.ok(Math.min(...points.map((q) => Math.hypot(q[0] - b[0][0], q[1] - b[0][1]))) < 0.1)
  assert.ok(!homeSolids(short).some((f) => f.id.includes('-main')))
})

test('A front boundary with a footway of its own has no gaps at a bend', () => {
  const [flats] = homePlans.get('w430553187')!
  const { items, gates, right } = flats.garden!
  const front = items.filter((i) => i.kind === 'hedge' && Math.abs(i.b[0] - i.a[0]) > 0.5)
  const long = front.reduce((sum, { a, b }) => sum + b[0] - a[0], 0)
  assert.equal(gates.length, 1)
  assert.ok(long + gates[0][1] - gates[0][0] > Math.min(right, flats.wide) - 0.5)
})

/** Boxes and flat faces of a home in its own frame: U, height and V. */
function shapes(p: HomePlan) {
  const k = new Kit('building')
  const boxes: { at: number[]; size: number[]; tint: string }[] = [],
    tris: { points: number[][]; tint: string }[] = []
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const at = k.at.bind(k)
  k.at = (x, y, z, yaw, paint) => {
    const last = frame,
      [c, s] = [Math.cos(last.yaw), Math.sin(last.yaw)]
    frame = { x: last.x + x * c + z * s, y: last.y + y, z: last.z - x * s + z * c, yaw: last.yaw + yaw }
    at(x, y, z, yaw, paint)
    frame = last
  }
  const own = (x: number, y: number, z: number) => {
    const [c, s] = [Math.cos(frame.yaw), Math.sin(frame.yaw)]
    const [u, v] = toLocal(p.frame, [frame.x + x * c + z * s, frame.z - x * s + z * c])
    return [u, frame.y + y, v]
  }
  k.box = (x, y, z, w, h, d, tint) => void boxes.push({ at: own(x, y, z), size: [w, h, d], tint })
  k.tri = (a, b, c, tint) => void tris.push({ points: [a, b, c].map((q) => own(...q)), tint })
  paintHome(k, p)
  return { boxes, tris }
}
const inRing = ([u, v]: number[], ring: [number, number][]) =>
  ring.reduce((odd, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b > v !== d > v && u < a + ((v - b) * (c - a)) / (d - b) ? !odd : odd
  }, false)

test('A home can stand back behind its outline and its neighbour shows a bare wall', () => {
  const [plain] = pair(),
    [near, back] = pair({}, { setBack: 3, depth: 7 })
  const [a, b] = [pair()[1], back].map((p) => toWorld(p.frame, [0, 0]))
  assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - 3) < 1e-9)
  assert.ok(Math.abs(back.depth - 7) < 0.3, 'depth ' + back.depth)
  const wall = near.main.edges.find((e) => e.bare)!
  assert.ok(wall && Math.abs(wall.bare![1] - wall.bare![0] - 3) < 0.1)
  assert.ok(!plain.main.edges.some((e) => e.bare))
  // Verge boards run along the free stretch and no further.
  const edge = (p: HomePlan) =>
    shapes(p).boxes.filter(({ at: [u], size }) => size[1] === 0.17 && size[2] === 0.07 && u < 0.2)
  assert.ok(edge(near).length > edge(plain).length)
  for (const { at } of edge(near)) assert.ok(at[2] < 3.1)
  // The walls which are drawn are solid too, besides the old outline.
  assert.ok(homeSolids(back).some((f) => f.id.endsWith('-main')))
  // 89 Vinery Road stands like this beside 91.
  const [real] = homePlans.get('w133271136')!
  assert.equal(real.options.setBack, 3)
})

test('A drive leads to a garage in front of the house, and the path turns off it', () => {
  const add: HomeChange['add'] = [{ at: [-2.6, 0.6, -3.8, -1.4], wing: { eaves: 2.4, garage: true } }]
  const [, end] = pair({}, { drive: 'garage', garden: 'hedge', add })
  const { gates, paving } = end.garden!
  assert.equal(gates.length, 1)
  assert.ok(gates[0][0] < -1 && gates[0][1] < end.door - 0.5)
  for (const at of [
    [-1, -4.4],
    [end.door, -1],
    [end.door, -4.9],
    [(gates[0][1] + end.door) / 2, -4.8],
  ])
    assert.ok(
      paving.some((r) => inRing(at, r)),
      'no way at ' + at
    )
  // No hedge closes the drive, and none stands in front of the garage alone.
  assert.ok(
    end.garden!.items.every(
      ({ a, b }) => Math.abs(a[1] - b[1]) > 1 || b[0] <= gates[0][0] || a[0] >= gates[0][1]
    )
  )
})

test('A paved front runs from one boundary to the other', () => {
  const [, open] = pair({}, { drive: 'full', garden: 'open' })
  const { left, right, paving } = open.garden!
  assert.ok(Math.abs(paving[0][1][0] - paving[0][0][0] - (right - left - 0.1)) < 1e-9)
  const [, shut] = pair(
    {},
    { drive: 'full', garden: 'open', fences: [['fence', [-0.8, -5], [-0.8, 4], 1.4, '#7f5140']] }
  )
  assert.ok(Math.abs(shut.garden!.paving[0][0][0] + 0.74) < 1e-9)
  const fence = shut.garden!.items.at(-1)!
  assert.deepEqual([fence.kind, fence.height, fence.colour], ['fence', 1.4, '#7f5140'])
  assert.ok(homeSolids(shut).some((f) => f.height > 1.3 && f.id.includes('-fence-')))
  assert.throws(
    () => pair({}, { fences: [['fence', [0, 0], [1, 0], 1, 'red' as never]] }),
    /colour cannot be red/
  )
})

test('A front garden names its brick and what divides it from the next', () => {
  const [inner] = pair({ garden: 'wall', divider: 'wall', gardenWall: 'render:#d8cdb4' })
  assert.ok(inner.garden!.items.filter((i) => i.kind !== 'bins').every((i) => i.kind === 'wall'))
  const [usual] = pair({ garden: 'wall' })
  assert.ok(usual.garden!.items.some((i) => i.kind === 'fence'))
})

test('Beds lie behind the footway and leave the path open', () => {
  const [inner] = pair({ garden: 'beds', drive: 'none' })
  const beds = inner.garden!.items.filter((i) => i.kind === 'beds' && Math.abs(i.a[1] - i.b[1]) < 1)
  const walls = pair({ garden: 'wall', drive: 'none' })[0].garden!.items.filter((i) => i.kind === 'wall')
  assert.ok(beds.length)
  for (const { a, b, thick } of beds) {
    // Its outer edge takes the place of the wall.
    assert.ok(Math.abs(a[1] - thick / 2 - walls[0].a[1]) < 0.2)
    const [g0, g1] = inner.garden!.gates[0]
    assert.ok(b[0] <= g0 + 1e-9 || a[0] >= g1 - 1e-9)
  }
})

test('Side walls carry a flat porch and a glazed one stops at the bay', () => {
  const [p] = pair({ porch: 'cheeks' })
  const solids = homeSolids(p).filter((f) => f.id.includes('-cheek-'))
  assert.equal(solids.length, 2)
  const slab = shapes(p).boxes.find(({ size }) => Math.abs(size[2] - cheeks.out - 0.12) < 1e-9)!
  assert.ok(slab && slab.at[1] > cheeks.high)
  const [glazed] = pair({ porch: 'glazed', porchBase: 'render:#e9e6dc' })
  const [l, r] = porchSides(glazed),
    { centre, wide } = glazed.bay!
  assert.ok(l < glazed.door && r > glazed.door)
  assert.ok(r <= centre - wide / 2 || l >= centre + wide / 2, 'the porch cuts into the bay')
  assert.ok(shapes(glazed).tris.some((t) => t.tint === coat('render:#e9e6dc').tint))
})

test('Posts carry a carport and walkers pass between them', () => {
  const [home] = homePlans.get('w552810607')!
  const wing = home.wings.find((w) => w.wing?.posts)!
  const posts = carportPosts(wing.ring)
  assert.equal(posts.length, 10)
  const solids = homeSolids(home).filter((f) => f.id.includes('-post-'))
  assert.equal(solids.length, posts.length)
  for (const [i, a] of posts.entries())
    for (const b of posts.slice(i + 1)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 2, 'posts too close')
  // A ridge along the street: both long slopes fall to the front and the back.
  assert.ok(wing.planes.every(([a]) => Math.abs(a) < 1e-9))
})

test('Boards of a shed have joints and a wide boarded door is a pair of leaves', () => {
  const [shed] = homePlans.get('w1504751977')!
  const { tris } = shapes(shed)
  const narrow = tris.filter(({ points }) => {
    const wide = Math.hypot(
      Math.max(...points.map((q) => q[0])) - Math.min(...points.map((q) => q[0])),
      Math.max(...points.map((q) => q[2])) - Math.min(...points.map((q) => q[2]))
    )
    return wide < 0.03 && Math.max(...points.map((q) => q[1])) - Math.min(...points.map((q) => q[1])) > 1
  })
  assert.ok(narrow.length > 40, narrow.length + ' joints')
})

test('Courses end at the slopes of a gable', () => {
  const tops: [number, number][] = [
    [0, 5],
    [4, 8],
    [8, 5],
  ]
  assert.deepEqual(under(tops, 4), [0, 8])
  assert.deepEqual(
    under(tops, 6.5).map((x) => +x.toFixed(6)),
    [2, 6]
  )
  assert.ok(under(tops, 9)[0] > under(tops, 9)[1])
  // On a real gable no course stands out from the wall.
  const band = '#4d322b'
  const [, end] = pair(
    {},
    { band: ('brick:' + band) as 'brick:#4d322b', bandAt: [6.4], bandHigh: 0.075, ridge: 7.8 }
  )
  const course = shapes(end).tris.filter((t) => t.tint === coat('brick:' + band).tint)
  assert.ok(course.length)
  const us = course.flatMap((t) => t.points.map((q) => q[2]))
  assert.ok(Math.min(...us) > 0.5 && Math.max(...us) < end.depth - 0.5)
})

test('A painted foot runs round the walls and the bay', () => {
  const plinth = 'render:#3a3d43'
  const [p] = pair({ plinth })
  const tint = coat(plinth).tint
  const faces = shapes(p).tris.filter((t) => t.tint === tint)
  assert.ok(
    faces.some((t) => t.points.every((q) => q[2] < -0.3)),
    'none on the bay'
  )
  assert.ok(
    faces.some((t) => t.points.every((q) => Math.abs(q[2]) < 0.1)),
    'none on the wall'
  )
  for (const t of faces) for (const q of t.points) assert.ok(q[1] < 0.39)
})

test('Rear wings of two outlines meet at the party line', () => {
  for (const id of ['w133270431', 'w133270433', 'w430553175']) {
    const wings = homePlans.get(id)!.flatMap((p) => p.wings.filter((w) => w.place === 'rear'))
    const joined = wings.filter((w) => w.edges.some((e) => e.covers.some((c) => c.joined)))
    assert.ok(joined.length, id + ' stands free')
  }
})
