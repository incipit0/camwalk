import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import type { Kit } from '../../client/src/three/kit'
import { paintFlats, type FlatOptions } from '../../client/src/three/regional/estateFlats'
import {
  depthAt,
  flight,
  fromFlight,
  headroom,
  lowerStorey,
  planFlats,
  store,
  storey,
} from '../../client/src/three/regional/estatePlan'
import { toWorld } from '../../client/src/three/regional/homePlan'
import { streetClear } from '../../client/src/three/streetPlan'

const main = 'w173044319'
const lopsided = { near: 5.4, ridge: 7.9, far: 7.2, at: 0.77 }
// Stair side, side of the flight and the walls shared with a neighbour.
const blocks: Record<string, [edge: number, flight: -1 | 1, joined: string, more?: Partial<FlatOptions>]> = {
  [main]: [12, -1, 'left', { bar: lopsided, plate: ['right', 'left'], screen: true }],
  w173044314: [11, -1, 'outer'],
  w173044322: [10, -1, 'right outer', { end: lopsided }],
  w172664131: [9, -1, 'right outer', { plate: ['left', 'left'] }],
  w172664173: [10, -1, 'left'],
  w172664187: [10, -1, 'outer'],
  w173044313: [10, -1, 'right', { plate: ['left', 'right'], gardenDoors: true }],
  w173045548: [9, -1, 'outer'],
  w173045549: [4, 1, 'left right'],
  w173045558: [11, 1, 'left outer'],
  w173047011: [11, -1, 'left outer'],
  w172664145: [9, -1, 'right outer'],
  w172664168: [4, 1, 'left'],
  w173045550: [4, 1, 'left right'],
  w173045552: [10, -1, 'outer'],
  w173045553: [10, -1, 'right'],
  w173045554: [11, 1, 'outer'],
  w173045555: [10, -1, 'left'],
  w173047010: [11, -1, 'left outer'],
}
const sites = new Map(region.buildings.map((b) => [b.id, b]))
const planOf = (id: string) => planFlats(sites.get(id)!, blocks[id][0], blocks[id][1])
const modelOf = async (id: string) =>
  ((await import(`../../client/src/three/blocks/${id}.ts`)) as { default: BuildingDetail }).default

// Collect what a block draws as plain triangles, with its own floor at zero.
const cube = new T.BoxGeometry()
class Faces {
  readonly scope = 'building'
  base = new T.Matrix4()
  points: number[] = []
  bars = 0
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  tri(...corners: number[][]) {
    for (const [x, y, z] of corners.slice(0, 3))
      this.points.push(...new T.Vector3(x, y, z).applyMatrix4(this.base).toArray())
  }
  solid(geometry: T.BufferGeometry, m: T.Matrix4) {
    const g = geometry.toNonIndexed().applyMatrix4(m.premultiply(this.base))
    this.points.push(...(g.attributes.position.array as unknown as number[]))
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, _: string, a = 0, b = 0, c = 0) {
    assert.ok(w > 0 && h > 0 && d > 0, [x, y, z, w, h, d].join(' '))
    // Upright glazing bars at the front of the stair box.
    if (w === 0.055 && d === 0.07 && h > 2.3) this.bars++
    const turn = new T.Quaternion().setFromEuler(new T.Euler(a, b, c))
    this.solid(cube, new T.Matrix4().compose(new T.Vector3(x, y, z), turn, new T.Vector3(w, h, d)))
  }
  cyl(x: number, y: number, z: number, top: number, foot: number, h: number, _: string, sides = 12) {
    this.solid(new T.CylinderGeometry(top, foot, h, sides), new T.Matrix4().setPosition(x, y, z))
  }
  rod(x: number, y: number, z: number, u: number, v: number, w: number, r: number, _: string, sides = 8) {
    const line = new T.Vector3(u - x, v - y, w - z),
      h = line.length()
    const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize())
    const centre = new T.Vector3((x + u) / 2, (y + v) / 2, (z + w) / 2)
    this.solid(
      new T.CylinderGeometry(r, r, h, sides),
      new T.Matrix4().compose(centre, turn, new T.Vector3(1, 1, 1))
    )
  }
  convexGround() {}
  mountSign() {}
  mesh() {
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    return new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }))
  }
}
const drawn = new Map(
  Object.entries(blocks).map(([id, [edge, side, , more]]) => {
    const k = new Faces()
    paintFlats(k as unknown as Kit, sites.get(id)!, { edge, flight: side, ...more })
    return [id, { k, mesh: k.mesh() }]
  })
)
const ray = new T.Raycaster()
/** First face from one point of a block towards another. */
function look(id: string, from: Vec2, to: Vec2, y: number) {
  const { frame } = planOf(id)
  const [a, b] = [from, to].map((p) => toWorld(frame, p))
  const line = new T.Vector3(b[0] - a[0], 0, b[1] - a[1]).normalize()
  ray.set(new T.Vector3(a[0], y, a[1]), line)
  return ray.intersectObject(drawn.get(id)!.mesh)[0]?.distance ?? Infinity
}
function down(id: string, p: Vec2) {
  const [x, z] = toWorld(planOf(id).frame, p)
  ray.set(new T.Vector3(x, 20, z), new T.Vector3(0, -1, 0))
  return ray.intersectObject(drawn.get(id)!.mesh)[0]
}
const inside = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax) ? !odd : odd
  }, false)

test('Nineteen blocks belong to one estate entry and are seen from open ground', async () => {
  for (const [id, [, , joined]] of Object.entries(blocks)) {
    const model = await modelOf(id)
    assert.equal(model.id, id)
    assert.equal(model.partOf, id === main ? undefined : main, id)
    assert.ok(streetClear(model.view[0], model.view[1], 0.3), id)
    const walls = Object.entries(planOf(id).joined).filter(([, taken]) => taken)
    assert.equal(walls.map(([side]) => side).join(' '), joined, id)
    // The model passes the same stair side as the table above.
    const k = new Faces()
    assert.equal(model.mass!(k as unknown as Kit, sites.get(id)!), true)
    assert.equal(k.points.length, drawn.get(id)!.k.points.length, id)
    assert.ok(k.points.every(Number.isFinite), id)
    assert.ok(k.points.length / 9 < 6000, id + ' ' + k.points.length / 9)
    // Five lights need four bars.
    assert.equal(k.bars, 4, id)
  }
})

test('The passage and the ground below the bridge are open to look through', () => {
  for (const id of Object.keys(blocks)) {
    const plan = planOf(id)
    const deep = depthAt(plan, plan.stair)
    const far = (plan.end[0][1] + plan.end[1][1]) / 2
    // Between the flight and the store, from the stair side to the unit behind.
    const u = fromFlight(plan, (flight.wide + 2 * plan.half - store.wide) / 2)
    for (const y of [0.3, 1.2, 1.9]) {
      const long = look(id, [u, -2], [u, 0], y)
      assert.ok(long > far + 1.8 && long < far + 2.3, `${id} ${y} ${long}`)
    }
    // Across, between the bar and the unit behind.
    const v = Math.max(deep + store.out + 0.05, (deep + far) / 2)
    const [a, b] = [plan.stair - 3, plan.stair + 3]
    for (const y of [0.3, 1.2, 2.2]) assert.ok(look(id, [a, v], [b, v], y) > 6, `${id} ${y}`)
    // The deck closes the view above.
    assert.ok(look(id, [a, v], [b, v], (headroom + storey) / 2) < 3, id)
  }
})

test('Every roof is closed and faces up, with its ridge where the survey has it', () => {
  for (const id of Object.keys(blocks)) {
    const { bar, end, bridge } = planOf(id)
    const more = blocks[id][3] ?? {}
    for (const [ring, low, high] of [
      [bar, 5.35, more.bar ? 8.05 : 7.05],
      [end, 5.35, more.end ? 8.05 : 7.05],
      [bridge, 5.1, 5.45],
    ] as const) {
      const [a, b, c, d] = ring
      let top = 0
      for (let i = 1; i < 12; i++)
        for (let j = 1; j < 12; j++) {
          // The eaves reach over the near side of the bridge.
          const [s, t] = [i / 12, ring === bridge ? 0.3 + j / 20 : j / 12]
          const at = (n: 0 | 1) => (1 - t) * ((1 - s) * a[n] + s * b[n]) + t * ((1 - s) * d[n] + s * c[n])
          const hit = down(id, [at(0), at(1)])
          assert.ok(hit && hit.point.y > low && hit.point.y < high, `${id} ${s} ${t} ${hit?.point.y}`)
          assert.ok(hit.face!.normal.y > 0, `${id} ${s} ${t}`)
          top = Math.max(top, hit.point.y)
        }
      if (ring !== bridge) assert.ok(top > high - 0.4, `${id} ${top}`)
    }
  }
  // The gable to the road rises to the back. The unit behind the north block falls to the east.
  const deep = depthAt(planOf(main), 2)
  assert.ok(down(main, [2, deep * 0.75]).point.y - down(main, [2, deep * 0.25]).point.y > 1.4)
  const { end } = planOf('w173044322')
  const across = (t: number): Vec2 => [end[0][0] + t * (end[1][0] - end[0][0]), end[0][1] + 3]
  assert.ok(down('w173044322', across(0.75)).point.y - down('w173044322', across(0.25)).point.y > 1.4)
})

test('The open ground floor leaves the mapped paths free', () => {
  // Path below the bridge and the block above it.
  for (const [way, id] of [
    ['w173044331', 'w173045549'],
    ['w173045556', 'w173045550'],
    ['w1276413598', 'w173047011'],
  ]) {
    const { points } = region.roads.find((f) => f.id === way)!
    const solid = lowerStorey(planOf(id))
    let covered = 0
    for (let i = 1; i < points.length; i++)
      for (let t = 0; t < 1; t += 0.01) {
        const [a, b] = [points[i - 1], points[i]]
        const p: Vec2 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
        if (!inside(p, sites.get(id)!.points)) continue
        covered++
        assert.ok(!solid.some((ring) => inside(p, ring)), `${way} ${p}`)
      }
    assert.ok(covered > 3, way)
  }
})
