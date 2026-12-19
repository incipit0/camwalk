import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import type { Kit } from '../../client/src/three/kit'
import { paradeVerge } from '../../client/src/three/ParadePaving'

type Point = [number, number, number]

test('King’s Parade keeps both gutter widths, a flush drain and continuous flag courses through a mitre', () => {
  for (const side of [1, -1]) {
    const flags = side === 1 ? 'wornFlags' : 'york'
    const origin = side === 1 ? 0 : -39
    const area = new Map<string, number>()
    const courses: Vec2[] = []
    const kit = {
      tri(a: Point, b: Point, c: Point, material: string, uv: Vec2[]) {
        const finish = material.split(':')[0]
        assert.ok([...a, ...b, ...c, ...uv.flat()].every(Number.isFinite))
        const plan = (b[2] - a[2]) * (c[0] - a[0]) - (c[2] - a[2]) * (b[0] - a[0])
        assert.ok(plan >= 0, 'inverted course')
        area.set(finish, (area.get(finish) ?? 0) + plan / 2)
        for (const [i, [x, y, z]] of [a, b, c].entries()) {
          if (finish === 'grate') assert.equal(y, -0.003)
          if (finish === flags && x === side * 0.135 && Math.abs(z - origin - 0.135 * 0.12) < 1e-6)
            courses.push(uv[i])
          assert.ok(y <= 0.046)
        }
      },
    } as unknown as Kit
    // Opposite verges traverse the road in opposite directions. The end
    // sections are parallel, with a shared oblique cut between them.
    const edge =
      (z: number, skew: number) =>
      (offset: number, y: number): Point => [side * offset, y, origin + z + offset * skew]
    const bend = edge(0, 0.12)
    paradeVerge(kit, edge(7 * side, 0), bend, side === 1)
    paradeVerge(kit, bend, edge(-7 * side, 0), side === 1)
    assert.ok(courses.length >= 2)
    for (const uv of courses) assert.deepEqual(uv, courses[0])
    const gutter = area.get('cobble')! + area.get('metal')! + area.get('grate')!
    const width = side === 1 ? 1.68 : 0.34
    assert.ok(Math.abs(gutter / 14 - (width + 0.104 - 0.065)) < 1e-6)
    assert.ok(Math.abs(area.get(flags)! / 14 - 3.813) < 1e-6)
    assert.ok(Math.abs(area.get('stone')! / 14 - 0.2) < 1e-6)
  }
})

test('The flags turn back into the gate without folding over the lawn', () => {
  const reaches: Vec2[] = []
  const kit = {
    tri(a: Point, b: Point, c: Point, finish: string) {
      if (!finish.startsWith('york:')) return
      const plan = (b[2] - a[2]) * (c[0] - a[0]) - (c[2] - a[2]) * (b[0] - a[0])
      assert.ok(plan > 0, 'inverted or degenerate flag at ' + a)
      for (const [x, y, z] of [a, b, c]) if (y === 0.024) reaches.push([-x, z])
    },
  } as unknown as Kit
  // The kerb points south while the mitres point west, slightly north.
  const edge =
    (z: number) =>
    (offset: number, y: number): Point => [-offset, y, z - 0.12 * offset]
  const cuts = [-63.78, -45.07, -29.21, -13.84, 6.87]
  for (let i = 1; i < cuts.length; i++) paradeVerge(kit, edge(cuts[i - 1]), edge(cuts[i]), false)
  assert.ok(reaches.some(([w, z]) => w > 3.9 && z > -27.4 && z < -27))
  assert.ok(reaches.some(([w, z]) => w > 3.9 && z < -53 && z > -53.65))
  assert.ok(reaches.every(([w, z]) => z < -27 || w < 1.6))
  assert.ok(reaches.every(([w, z]) => z > -53.65 || w < 2.9))
})
