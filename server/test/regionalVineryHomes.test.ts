import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { coat } from '../../client/src/three/regional/homeFinish'
import { planHomes, toWorld, type HomePlan } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { doorHead, paintHome } from '../../client/src/three/regional/suburbanHome'

const vinery = region.roads.find((f) => f.id === 'w47185234')!
/** The pair at the park end of the terrace 95 to 113, described again. */
const pair = (change: HomeChange = {}) =>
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
          ['w133270429', 'R'],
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
