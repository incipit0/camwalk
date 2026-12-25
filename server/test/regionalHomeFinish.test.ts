import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { foundationLevel } from '../../client/src/three/foundations'
import type { Kit } from '../../client/src/three/kit'
import { coat } from '../../client/src/three/regional/homeFinish'
import { planHomes, toLocal, type HomePlan } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { paintHome } from '../../client/src/three/regional/suburbanHome'

// What an option of the street files changes in the drawing of a house. Every
// drawn piece is read back in metres from the front left corner.
type Point = [u: number, v: number, y: number]
type Piece = { tint: string; points: Point[]; uv?: number[][] }

const id = 'w172791848'
const way = region.roads.find((f) => f.id === 'w4196883')!
const box = new T.BoxGeometry().toNonIndexed().attributes.position

function draw(plan: HomePlan): Piece[] {
  const pieces: Piece[] = []
  let base = new T.Matrix4()
  const level = plan.datum - foundationLevel(plan.site)
  const local = (p: T.Vector3): Point => {
    p.applyMatrix4(base)
    return [...toLocal(plan.frame, [p.x, p.z]), p.y - level]
  }
  const solid = (tint: string, m: T.Matrix4) =>
    pieces.push({
      tint,
      points: Array.from({ length: 36 }, (_, i) =>
        local(new T.Vector3().fromBufferAttribute(box, i).applyMatrix4(m))
      ),
    })
  const at = (x: number, y: number, z: number, yaw: number, paint: () => void) => {
    const before = base
    base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    base = before
  }
  const rod = (x: number, y: number, z: number, u: number, v: number, w: number, r: number, tint: string) => {
    const line = new T.Vector3(u - x, v - y, w - z)
    const size = new T.Vector3(2 * r, line.length(), 2 * r)
    const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize())
    solid(tint, new T.Matrix4().compose(new T.Vector3((x + u) / 2, (y + v) / 2, (z + w) / 2), turn, size))
  }
  paintHome(
    {
      scope: 'district',
      at,
      rod,
      box: (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        tint: string,
        a = 0,
        b = 0,
        c = 0
      ) => {
        const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
        solid(tint, new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d)))
      },
      cyl: (x: number, y: number, z: number, top: number, _: number, h: number, tint: string) =>
        rod(x, y - h / 2, z, x, y + h / 2, z, top, tint),
      tri: (a: number[], b: number[], c: number[], tint: string, uv?: number[][]) =>
        pieces.push({ tint, points: [a, b, c].map((p) => local(new T.Vector3(p[0], p[1], p[2]))), uv }),
      sign: () => {},
      convexGround: () => {},
    } as unknown as Kit,
    plan
  )
  return pieces
}
const plain: HomeChange = {
  roof: 'gable',
  depth: 7.5,
  eaves: 5,
  ridge: 7.5,
  wall: 'brick:#8f5644',
  glazing: 'mixed',
  porch: 'none',
  stack: 'far',
  loft: [],
  garden: 'open',
}
function home(change: HomeChange = {}) {
  const [plan] = planHomes([{ way, row: { type: 'councilRow', ...plain, ...change, homes: [[id, 'L']] } }])
  return { plan, pieces: draw(plan) }
}
const span = (pieces: Piece[], axis: 0 | 1 | 2): Vec2 => {
  const all = pieces.flatMap((p) => p.points.map((q) => q[axis]))
  return [Math.min(...all), Math.max(...all)]
}

const own = '#12a4b6'
const colours: [change: HomeChange, tint: string, where: (all: Piece[], plan: HomePlan) => boolean][] = [
  // The leaf of the front door.
  [{ paint: own }, own, (all, p) => span(all, 1)[1] < 0.3 && span(all, 0)[1] < p.wide && span(all, 2)[1] < 2.4],
  // Pipes run down the walls to the ground.
  [{ pipe: own, gutter: '#a1b2c3' }, own, (all) => span(all, 2)[0] < 0.6 && span(all, 2)[1] > 4],
  // The gutter runs along the eaves front and back.
  [{ gutter: own }, own, (all, p) => span(all, 1)[0] < -0.2 && span(all, 1)[1] > p.depth],
  // Window frames on both floors.
  [{ frame: own }, own, (all) => span(all, 2)[0] < 1.5 && span(all, 2)[1] > 3.5],
  [{ sill: own }, own, (all) => span(all, 2)[0] < 1.5 && span(all, 2)[1] > 2.8],
  [{ trim: own }, own, (all) => span(all, 2)[1] > 4.8],
  [{ crest: own }, own, (all, p) => Math.abs(span(all, 2)[1] - p.ridge) < 0.3],
  // Bricks of the stack, and a course of its own near the top.
  [{ stackWall: `brick:${own}` }, coat(`brick:${own}`).tint, (all, p) => span(all, 2)[1] > p.ridge + 0.5],
  [
    { stackBand: `gault:${own}` },
    coat(`gault:${own}`).tint,
    (all, p) => span(all, 2)[0] > p.ridge && span(all, 0)[1] - span(all, 0)[0] < 1.6,
  ],
]
test('Every colour of a street file is drawn on the part which it names', () => {
  for (const [change, tint, where] of colours) {
    const name = Object.keys(change)[0]
    assert.ok(!home().pieces.some((p) => p.tint === tint), name)
    const { plan, pieces } = home(change)
    const all = pieces.filter((p) => p.tint === tint)
    assert.ok(all.length, name + ' is not drawn')
    assert.ok(where(all, plan), [name, ...([0, 1, 2] as const).map((i) => span(all, i).join('..'))].join(' '))
  }
})

test('Gutters hang along both sides of the house', () => {
  const { plan, pieces } = home({ gutter: own, pipe: '#a1b2c3' })
  const gutter = pieces.filter((p) => p.tint === own)
  for (const [from, to] of [
    [-0.6, -0.1],
    [plan.depth + 0.1, plan.depth + 0.6],
  ]) {
    const side = gutter.filter((p) => span([p], 1)[0] > from && span([p], 1)[1] < to)
    assert.ok(side.length, `no gutter from ${from} to ${to} m`)
    const [u0, u1] = span(side, 0)
    assert.ok(u0 < 0.2 && u1 > plan.wide - 0.2, `${u0} ${u1}`)
    const [y0, y1] = span(side, 2)
    assert.ok(y0 > plan.eaves - 0.4 && y1 < plan.eaves + 0.1, `${y0} ${y1}`)
  }
})

test('The finish of the end walls stays off the front', () => {
  const sides = coat(`gault:${own}`).tint
  const { plan, pieces } = home({ sides: `gault:${own}` })
  const all = pieces.filter((p) => p.tint === sides && p.uv)
  const faces = (axis: 0 | 1, at: number) =>
    all.filter((p) => p.points.every((q) => Math.abs(q[axis] - at) < 0.12)).length
  const free = plan.joined.map((next) => !next)
  assert.ok(free.some(Boolean))
  if (free[0]) assert.ok(faces(0, 0), 'left')
  if (free[1]) assert.ok(faces(0, plan.wide), 'right')
  assert.ok(faces(1, plan.depth), 'rear')
  assert.equal(faces(1, 0), 0)
  // The front keeps its own bricks.
  const brick = coat('brick:#8f5644').tint
  const front = pieces.filter((p) => p.tint === brick && p.uv)
  assert.ok(front.some((p) => p.points.every((q) => Math.abs(q[1]) < 0.12)))
})

test('A box on the back slope and lights on the front one appear where the file asks for them', () => {
  const above = (loft: HomeChange['loft'], roofLights?: number[]) => {
    const { plan, pieces } = home({ loft, roofLights })
    const usual = home().pieces.length
    return { plan, added: pieces.slice(), more: pieces.length - usual }
  }
  const box = above(['box'])
  assert.ok(box.more > 8, String(box.more))
  // Its flat roof is nearly as high as the ridge, almost as far back as the rear wall.
  const { plan } = box
  const flat = box.added.filter(
    (p) =>
      span([p], 2)[0] > plan.ridge - 0.5 && span([p], 1)[1] > plan.depth - 0.7 && span([p], 1)[0] < plan.depth
  )
  assert.ok(flat.length, 'the box has no roof')
  const panes = (roofLights?: number[]) =>
    above(['light'], roofLights)
      .added.filter((p) => p.tint === 'glass:#4a5b69' && span([p], 2)[0] > plan.eaves)
      .map((p) => (span([p], 0)[0] + span([p], 0)[1]) / 2 / plan.wide)
      .sort((a, b) => a - b)
  assert.equal(panes().length, 1)
  const three = panes([0.25, 0.5, 0.75])
  assert.equal(three.length, 3)
  three.forEach((u, i) => assert.ok(Math.abs(u - 0.25 * (i + 1)) < 0.03, String(u)))
})

test('Glazing bars divide the panes, and sashes and plain windows differ from them', () => {
  // Thin upright and level bars over the front windows.
  const bars = (glazing: HomeChange['glazing']) =>
    home({ glazing, frame: own }).pieces.filter((p) => {
      if (p.tint !== own || span([p], 1)[1] > 0.3) return false
      const [w, h] = ([0, 2] as const).map((axis) => span([p], axis)[1] - span([p], axis)[0])
      return Math.min(w, h) < 0.035
    }).length
  const counts = Object.fromEntries((['plain', 'mixed', 'bars'] as const).map((g) => [g, bars(g)]))
  assert.ok(counts.bars > counts.plain + 8, JSON.stringify(counts))
  assert.ok(counts.bars > counts.mixed + 4, JSON.stringify(counts))
})

test('Bricks, pebbles and tiles have their real size', () => {
  // Repeats of the scan in a metre of wall.
  const density = (wall: NonNullable<HomeChange['wall']>) => {
    const { tint } = coat(wall)
    const all = home({ wall, sides: wall }).pieces.filter((p) => p.tint === tint && p.uv?.length === 3)
    assert.ok(all.length, wall)
    const scales = all.map(({ points: [a, b], uv }) => {
      const long = Math.hypot(...a.map((x, i) => x - b[i]))
      return Math.hypot(...uv![0].map((x, i) => x - uv![1][i])) / long
    })
    const [low, high] = [Math.min(...scales), Math.max(...scales)]
    assert.ok(high - low < 0.05 * high, `${wall} ${low} ${high}`)
    return low
  }
  for (const wall of ['brick:#8f5644', 'gault:#cdb98c'] as const) assert.ok(Math.abs(density(wall) - 1) < 0.05)
  // The flints of the scan are about 0.12 m wide, the pebbles of a dash about 0.01 m.
  const dash = density('dash:#a69477')
  assert.ok(dash > 8 && dash < 18, String(dash))
})

test('A low gutter ends at the wing which stands beside it', () => {
  // 1 Suez Road and its twin: a taller wing covers a part of the low range and ends a little behind it.
  const low = { eaves: 2.3, ridge: 3.2 }
  const { plan, pieces } = home({
    gutter: own,
    pipe: '#a1b2c3',
    rear: low,
    add: [{ at: [-0.03, 2.6, 7.5, 11.2], wing: { eaves: 5, ridge: 6, roof: 'hip' } }],
  })
  const [, tall] = plan.wings
  assert.ok(tall)
  const gutters = pieces.filter(
    (p) => p.tint === own && span([p], 2)[1] < 3 && span([p], 1)[1] > plan.depth + 0.3
  )
  assert.ok(gutters.length, 'the low range has no gutter')
  for (const p of gutters) assert.ok(span([p], 0)[0] > 2.5, 'the gutter crosses the wall of the taller wing')
})
