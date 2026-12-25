import assert from 'node:assert/strict'
import test from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { paintBlockPlan, roofPieces } from '../../client/src/three/regional/homeBlockPaint'
import {
  beside,
  blockSolids,
  openFloorOf,
  planBlock,
  shown,
  within,
  type BlockPlan,
} from '../../client/src/three/regional/homeBlockPlan'
import { blockTypes, type BlockOptions, type BlockType } from '../../client/src/three/regional/homeBlocks'
import { heightAt, roofHeight, toLocal } from '../../client/src/three/regional/homePlan'

// A slab, a square block, an L and a block with bays, all in the east of the city.
const outlines = ['w133496590', 'w48472492', 'w245291298', 'w884149370']
const types = Object.keys(blockTypes) as BlockType[]
const near = (name: string) => region.roads.filter((f) => f.tags.name === name)
const streets: Record<string, string> = {
  w133496590: 'Cavendish Place',
  w48472492: 'Milford Street',
  w245291298: 'Janes Court',
  w884149370: "St Matthew's Gardens",
  w132630019: 'Cromwell Road',
}
const plan = (id: string, type: BlockType, changes?: BlockOptions) =>
  planBlock([id, type, changes], near(streets[id]))
const size = (ring: Vec2[]) =>
  Math.abs(
    ring.reduce((s, [u, v], i) => {
      const [a, b] = ring[(i + 1) % ring.length]
      return s + u * b - a * v
    }, 0)
  ) / 2
/** Counts triangles and refuses a corner which is not a number. */
class Count {
  scope = 'district'
  n = 0
  at(_x: number, _y: number, _z: number, _yaw: number, paint: () => void) {
    paint()
  }
  place(_level: unknown, paint: () => void) {
    paint()
  }
  tri(a: number[], b: number[], c: number[], tint: string) {
    assert.ok([...a, ...b, ...c].every(Number.isFinite), tint)
    this.n++
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number) {
    assert.ok([x, y, z].every(Number.isFinite) && w > 0 && h > 0 && d > 0, [x, y, z, w, h, d].join(' '))
    this.n += 12
  }
  cyl(_x: number, _y: number, _z: number, _t: number, _b: number, h: number, _c: string, sides = 12) {
    assert.ok(h > 0)
    this.n += sides * 4
  }
  rod(...line: unknown[]) {
    this.n += ((line[8] as number) ?? 8) * 4
  }
  convexGround() {}
}
const cost = (p: BlockPlan) => {
  const k = new Count()
  paintBlockPlan(k as unknown as Kit, p)
  return k.n
}

// Every type as it stands, and the roofs which no type has.
const forms: [BlockType, BlockOptions?][] = [
  ...types.map((type): [BlockType] => [type]),
  ['gardenCourt', { gableEnd: 'left', crown: 3 }],
  ['courtFlats', { ridgeAt: 3, rearEaves: 6.4 }],
  ['gardenCourt', { bars: [{ at: [0, 12, 0, 11] }, { turret: [3, 2, 2.4], ridge: 14 }] }],
]
test('The roof of every type covers its block once and meets the top of each wall', () => {
  for (const id of outlines)
    for (const [type, changes] of forms)
      for (const volume of plan(id, type, changes).volumes) {
        const pieces = roofPieces(volume).flat()
        const covered = pieces.reduce((s, p) => s + size(p.ring), 0)
        const about = `${type} on ${id}`
        // The eaves come out by less than half a metre on every side.
        const round = volume.walls
          .filter((w) => w.kind !== 'step')
          .reduce((s, { p, q }) => s + Math.hypot(q[0] - p[0], q[1] - p[1]), 0)
        assert.ok(covered > size(volume.ring) - 0.1, about)
        assert.ok(covered < size(volume.ring) + round * 0.47 + 2, about)
        // Exactly one slope over every point, and it is the one the walls were built for.
        const us = volume.ring.map((p) => p[0]),
          vs = volume.ring.map((p) => p[1])
        for (let u = Math.min(...us) + 0.317; u < Math.max(...us); u += 1.13)
          for (let v = Math.min(...vs) + 0.291; v < Math.max(...vs); v += 1.09) {
            const p: Vec2 = [u, v]
            if (!within(p, volume.ring)) continue
            const over = pieces.filter((s) => within(p, s.ring))
            assert.equal(over.length, 1, `${about} at ${p}`)
            const part = shown(volume.parts, p)
            const high = part ? roofHeight(part.planes, p) : volume.deck
            assert.ok(Math.abs(heightAt(over[0].plane, p) - high) < 0.02, about)
          }
        for (const wall of volume.walls) {
          if (wall.kind === 'step') continue
          const long = Math.hypot(wall.q[0] - wall.p[0], wall.q[1] - wall.p[1])
          assert.ok(Math.abs(wall.stretches[0].x0) < 0.02 && Math.abs(wall.stretches.at(-1)!.x1 - long) < 0.02)
          wall.stretches.forEach((s, i) => i && assert.ok(Math.abs(s.x0 - wall.stretches[i - 1].x1) < 0.02))
        }
      }
})

test('Doors and windows stand apart inside their wall and below the roof', () => {
  for (const id of outlines)
    for (const type of types)
      for (const { walls, floors } of plan(id, type).volumes)
        for (const { p, q, openings, stretches } of walls) {
          const long = Math.hypot(q[0] - p[0], q[1] - p[1])
          openings.forEach((o, i) => {
            const about = `${type} on ${id}: ${o.letter} at ${o.x}`
            assert.ok(o.x - o.w / 2 > 0.05 && o.x + o.w / 2 < long - 0.05 && o.top > o.low + 0.5, about)
            for (const s of stretches)
              if (s.x0 < o.x + o.w / 2 && s.x1 > o.x - o.w / 2)
                assert.ok(o.top < Math.max(s.y0, s.y1), about + ' reaches the roof')
            assert.ok(o.low >= floors[0] - 0.01, about)
            for (const other of openings.slice(i + 1))
              assert.ok(
                Math.abs(o.x - other.x) > (o.w + other.w) / 2 ||
                  o.low > other.top - 0.3 ||
                  other.low > o.top - 0.3,
                about + ' meets ' + other.letter
              )
          })
        }
})

test('Ten flats of any type stay below six thousand triangles', () => {
  for (const type of types) {
    if (/store|oriel/.test(type)) continue
    const p = plan('w48472492', type)
    const flats =
      (size(p.volumes[0].ring) * (p.options.floors! + (type === 'mansardFlats' || p.options.top ? 1 : 0))) / 62
    const [close, far] = [cost(p), cost({ ...p, far: true })]
    if (process.env.COST) console.log(type, close, far, 'ten flats', Math.round((close / flats) * 10))
    assert.ok((close / flats) * 10 < 6000, type + ' ' + close)
    assert.ok(far < close * 0.45, type + ' far ' + far)
  }
})

test('A shared door opens to the street past its posts and fences', () => {
  for (const type of types) {
    if (/store|oriel/.test(type)) continue
    const p = plan('w132630019', type, { front: 3 })
    const doors = p.paths.filter((path) => path.door)
    assert.ok(doors.length, type + ' has a way in')
    const solids = blockSolids(p)
    for (const { line } of doors)
      for (let i = 1; i < line.length; i++)
        for (let t = 0; t <= 1; t += 0.05) {
          const at: Vec2 = [
            line[i - 1][0] + t * (line[i][0] - line[i - 1][0]),
            line[i - 1][1] + t * (line[i][1] - line[i - 1][1]),
          ]
          assert.ok(!within(at, p.site.points), type + ' path leaves the block')
          for (const s of solids) assert.ok(!within(at, s.points), `${type}: ${s.id} stands in the path`)
        }
  }
})

test('A passage runs right through and the parking stays open', () => {
  const p = plan('w132630019', 'courtFlats', { front: 3, walls: { 3: ['wwwww', 'wTwUU'] } })
  const open = openFloorOf(p)!
  assert.equal(p.under.length, 2)
  assert.equal(open.walks.length, 1)
  const [from, to] = open.walks[0]
  for (let t = 0; t <= 1; t += 0.02)
    for (const ring of open.solid)
      assert.ok(!within([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])], ring))
  // Behind the parking the ground floor is solid again, and so is the rest.
  const solid = (u: number, v: number) =>
    open.solid.some((r) =>
      within(
        [u, v],
        r.map((q) => toLocal(p.frame, q))
      )
    )
  assert.ok(solid(1.5, 3) && !solid(13, 2) && solid(13, 7))
  // The curve over it is filled up to the wall above.
  const plain = plan('w132630019', 'courtFlats', { front: 3, walls: { 3: ['wwwww', 'wTwUU'] }, arch: false })
  assert.ok(cost(p) > cost(plain) + 100 && cost(p) < cost(plain) + 400)
  // The far wall has the same opening.
  assert.ok(p.volumes[0].walls.some((w) => w.openings.some((o) => o.letter === 'O')))
})

test('Parts of two heights have a wall between them and a small gable rises over its bay', () => {
  const p = plan('w48472492', 'councilFlats', {
    front: 0,
    bars: [{ at: [0, 12, 0, 11.4] }, { at: [12, 20.4, 0, 11.4], roof: 'flat', eaves: 3 }],
    gablets: [[0, 0.2, 4]],
  })
  const step = p.volumes[0].walls.filter((w) => w.kind === 'step')
  assert.ok(step.some((w) => w.stretches.some((s) => s.y0 > 7 && w.foot! < 3.1)))
  // The rooms above the low part keep their windows.
  assert.ok(step.some((w) => w.openings.length > 2 && w.openings.every((o) => o.low > 3.1)))
  const front = p.volumes[0].walls.find((w) => w.source.includes(0))!
  const peak = Math.max(...front.stretches.flatMap((s) => [s.y0, s.y1]))
  assert.ok(peak > p.options.eaves! + 1)
  // Nothing opens above the low part.
  for (const o of front.openings) if (beside(front, o.x, 0)[0] > 12.5) assert.ok(o.top < 3)
})

test('A top storey keeps its distance from the edge of an L, except on the walls it may stand on', () => {
  const p = plan('w245291298', 'cityFlats', { front: 10, top: { back: 1.8, keep: [10] } })
  const [main, top] = p.volumes
  assert.equal(p.volumes.length, 2)
  assert.ok(top.ring.length > 4 && size(top.ring) > size(main.ring) * 0.4)
  for (const corner of top.ring)
    for (const { p: a, q: b, source } of main.walls) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      const t = ((corner[0] - a[0]) * (b[0] - a[0]) + (corner[1] - a[1]) * (b[1] - a[1])) / long
      if (long < 2 || t < 0 || t > long) continue
      const off = Math.abs((corner[0] - a[0]) * (b[1] - a[1]) - (corner[1] - a[1]) * (b[0] - a[0])) / long
      assert.ok(off > (source.includes(10) ? 0.02 : 1.7), `${corner} is ${off} from edge ${source}`)
    }
})

test('A glazed box hangs over the door without closing it', () => {
  const p = plan('w48472492', 'councilFlats', {
    front: 0,
    walls: { 0: ['www', 'wDw'] },
    add: [{ type: 'oriel', at: [9.2, 11.2, -0.6, 0], above: 2.7, eaves: 5.4 }],
  })
  const front = p.volumes[0].walls.find((w) => w.source.includes(0))!
  assert.ok(front.openings.some((o) => o.letter === 'D'))
  const [, box] = p.volumes
  assert.ok(box.hung && box.foot === 2.7 && Math.abs(box.options.eaves! - 5.4) < 1e-6)
  assert.ok(!blockSolids(p).some((s) => s.id.includes('part')))
})

test('A stair recess runs up to the eaves over its door and flower boxes hang below their windows', () => {
  const p = plan('w48472492', 'councilFlats', {
    front: 0,
    walls: { 0: ['WIW', 'WIW', 'WDW'] },
    boxes: { 0: ['a.a', '...', '...'] },
    finishes: { a: 'render:#b9686c' },
  })
  const { openings } = p.volumes[0].walls.find((w) => w.source.includes(0))!
  const [stair, ...more] = openings.filter((o) => o.letter === 'I')
  assert.ok(!more.length && stair.storeys === 2 && stair.top > p.options.eaves! - 0.5)
  const door = openings.find((o) => o.letter === 'D')!
  assert.ok(stair.low > door.top && Math.abs(stair.x - door.x) < 0.01)
  assert.deepEqual(
    openings.filter((o) => o.box).map((o) => o.floor),
    [2, 2]
  )
})

test('Mistakes in the data are named', () => {
  const wrong = (changes: BlockOptions, text: RegExp) =>
    assert.throws(() => plan('w48472492', 'councilFlats', changes), text)
  wrong({ walls: { 9: ['w'] } }, /edge 9/)
  wrong({ walls: { 0: ['ww', 'w'] } }, /same number of bays/)
  wrong({ walls: { 0: ['wz'] } }, /no opening is called z/)
  wrong({ clad: { 0: ['a'] } }, /No finish is called a/)
  wrong({ widths: { 0: [1, 2] }, walls: { 0: ['www'] } }, /3 bays/)
})
