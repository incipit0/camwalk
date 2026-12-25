import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { coat } from '../../client/src/three/regional/homeFinish'
import {
  homePlans,
  homeSolids,
  planHomes,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { doorHead, openings, paintHome } from '../../client/src/three/regional/suburbanHome'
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
