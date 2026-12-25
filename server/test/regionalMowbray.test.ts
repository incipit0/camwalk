import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { Kit } from '../../client/src/three/kit'
import { paintBay } from '../../client/src/three/regional/homeFronts'
import { frontBays, homePlans, roofHeight, type HomePlan } from '../../client/src/three/regional/homePlan'
import { bayHeads, openings, paintHome } from '../../client/src/three/regional/suburbanHome'

const plans = (id: string) => homePlans.get(id)!
const front = (p: HomePlan) => p.main.edges.find((e) => e.face === 'front')!
const highest = (ring: Vec2[]) => Math.max(...ring.map((q) => q[1]))

/** Boxes, signs and flat faces of one home in its own frame, with their turn about the vertical. */
function record(paint: (k: Kit) => void) {
  const k = new Kit('district')
  const seen = {
    boxes: [] as { x: number; roll: number }[],
    signs: [] as string[],
    faces: [] as { yaw: number; tint: string }[],
  }
  let depth = 0,
    yaw = 0
  const { at } = k
  k.at = (x, y, z, turn, inner) => {
    const before = yaw
    // The outermost turn places the home on the map.
    if (depth++) yaw += turn
    at.call(k, x, y, z, turn, inner)
    depth--
    yaw = before
  }
  k.box = (x, _y, _z, _w, _h, _d, _tint, _a, _b, roll = 0) => void seen.boxes.push({ x, roll })
  k.tri = (_a, _b, _c, tint) => void seen.faces.push({ yaw, tint })
  k.sign = (_x, _y, _z, _w, _h, text) => void seen.signs.push(text)
  paint(k)
  return seen
}

test('Lilac Court has the two recessed stairs of the survey and its name on the north end', () => {
  const row = plans('w172667568')
  const stairs: Vec2[] = [],
    tall: boolean[][] = []
  let from = 0
  for (const p of row) {
    const forward = p.wings.find((w) => w.place === 'front' && !w.wing!.open)
    const holes = forward
      ? openings(p, forward, forward.edges.find((e) => e.face === 'front')!)
      : openings(p, p.main, front(p))
    if (forward) {
      tall.push(holes.filter((o) => o.low < 2).map((o) => o.top - o.low > 1.8))
      assert.equal(holes.length, 3 * tall.at(-1)!.length, p.id + ' lacks a floor')
    } else {
      stairs.push([from + p.wide / 2, p.wide])
      assert.deepEqual(
        holes.map((o) => o.kind),
        ['door', 'window', 'window'],
        p.id
      )
    }
    from += p.wide
  }
  // Metres from the north end, from the survey of 2022.
  assert.deepEqual(
    stairs.map(([at, wide]) => [Math.round(at), Math.round(wide)]),
    [
      [10, 5],
      [29, 5],
    ]
  )
  assert.deepEqual(tall, [
    [true, false],
    [false, true, true, false],
    [false, true],
  ])
  assert.deepEqual(record((k) => paintHome(k, row[0])).signs, ['LILAC COURT'])
})

test('A square bay through a part in front of the wall keeps its lights on the front', () => {
  for (const id of ['w172927825', 'w177306020'])
    for (const p of plans(id))
      for (const bay of frontBays(p)) {
        assert.ok(bay.out > bay.wide)
        const { faces } = record((k) => k.at(0, 0, 0, 0, () => paintBay(k, p, bay, 0, bayHeads(p, bay))))
        const panes = (side: (yaw: number) => boolean) =>
          faces.filter((f) => f.tint.startsWith('glass') && side(Math.abs(f.yaw))).length / 2
        assert.equal(
          panes((yaw) => yaw < 0.1),
          3,
          p.id
        )
        assert.equal(
          panes((yaw) => yaw > 1.4),
          2,
          p.id
        )
      }
})

test('The shared part of the yellow home and its neighbour keeps one roof in two colours', () => {
  const [, , left, right] = plans('w172927825')
  assert.notEqual(left.options.wall, right.options.wall)
  const [a, b] = [left, right].map((p) => p.wings.find((w) => w.place === 'front')!)
  for (const v of [-1.6, -0.8, 0])
    assert.ok(Math.abs(roofHeight(a.planes, [left.wide, v]) - roofHeight(b.planes, [0, v])) < 0.01, 'at ' + v)
  assert.ok(roofHeight(a.planes, [left.wide, 0]) > roofHeight(a.planes, [left.wide - 3.58, 0]) + 2)
})

test('The house at the Mander Way corner has a front door behind open ground', () => {
  const [p] = plans('w172927827')
  const street = p.wings.find((w) => w.place === 'rear')!
  assert.equal(p.wings.length, 1)
  assert.ok(highest(p.site.points.map(([x, z]) => [z, x])) > 0 && highest(street.ring) < 13.5)
  const edge = street.edges.find((e) => e.face === 'rear')!
  const doors = openings(p, street, edge).filter((o) => o.kind === 'door')
  assert.equal(doors.length, 1)
  assert.ok(doors[0].low < 0.4)
})

test('No verge runs up a roof which an added part carries on', () => {
  const [p] = plans('w174281743')
  const verges = record((k) => paintHome(k, p)).boxes.filter((b) => Math.abs(b.roll) > 0.3)
  // Two slopes at each open end.
  assert.equal(verges.length, 4)
  const [plain] = plans('w174281720')
  assert.equal(record((k) => paintHome(k, plain)).boxes.filter((b) => Math.abs(b.roll) > 0.3).length, 4)
})
