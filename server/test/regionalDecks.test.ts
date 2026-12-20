import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { lammasSpan, streetClear, waterAreas } from '../../client/src/three/streetPlan'
import { waterBoundary } from '../../client/src/three/waterBoundary'
import { inCam } from '../../client/src/three/terrainMesh'
import { boardwalkApron, bridgeRibbon, lammasDeck } from '../../client/src/three/regional/bridges'
import {
  expandDeckBounds,
  forEachRegionalDeck,
  regionalDeck,
  regionalDeckHeight,
  sighsLevel,
} from '../../client/src/three/regional/bridgeDecks'
import { groundRailLimits, roadSection } from '../../client/src/three/regional/roadSection'
import { clipTerrainPolygon } from '../../client/src/three/terrainDrape'
import { carriageHeight } from '../../client/src/three/life/trafficRoutes'
import { onStreet } from '../../client/src/three/life/streetObserver'
import { roadDeckHeight, walkHeight } from '../../client/src/three/walkHeight'

const way = (id: string) => region.roads.find((f) => f.id === id)!
type XYZ = [number, number, number]
function near(a: number | undefined, b: number, tol = 0.001) {
  assert.ok(a !== undefined && Math.abs(a - b) <= tol, `Expected ${b}, got ${a}`)
}

test('Regional bridge surfaces and soffits use the same triangle diagonal for landing and clearance', () => {
  const ids = new Set<string>()
  forEachRegionalDeck((a, b, c, d, f, rails, under) => {
    ids.add(f.id)
    const triangle = (p: XYZ, q: XYZ, r: XYZ, i: number, j: number, l: number) => {
      const det = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
      assert.ok(det > 0, 'Folded strip on ' + f.id)
      const x = (p[0] + q[0] + r[0]) / 3,
        z = (p[2] + q[2] + r[2]) / 3
      const y = (p[1] + q[1] + r[1]) / 3,
        ceiling = (under[i] + under[j] + under[l]) / 3
      assert.ok(ceiling <= y - 0.24)
      near(regionalDeckHeight(x, z), y, 0.005)
      near(regionalDeckHeight(x, z, ceiling + 0.001), y, 0.005)
      assert.ok(y >= terrainHeight(x, z), f.id + ' buried')
    }
    triangle(a, b, c, 0, 1, 2)
    triangle(a, c, d, 0, 2, 3)
    if (f.id === 'w23207128' || f.id === 'w397798560') assert.equal(rails, 0)
  })
  for (const id of [
    'w26201064',
    'w172186487',
    'w3986910',
    'w4008103',
    'w3993075',
    'w23207128',
    'w30335817',
    'w53664089',
    'w4241931',
    'w4276093',
    'w3709356',
  ])
    assert.ok(ids.has(id), id)
})

test('The three staggered ways on western Fen Causeway share a level deck and clear both banks', () => {
  for (const id of ['w1430230234', 'w37779165', 'w87285858']) {
    const f = way(id)
    const [x, , z] = roadSection(f, 0).point(0.5, 0, 0)
    near(regionalDeckHeight(x, z), 2, 0.04)
    for (const { a, b, c, d } of regionalDeck(f, 0)!) {
      for (const [p, q, r] of [
        [a, b, c],
        [a, c, d],
      ]) {
        const u = new T.Vector3(...q).sub(new T.Vector3(...p))
        const v = new T.Vector3(...r).sub(new T.Vector3(...p))
        const normal = u.cross(v)
        assert.ok(Math.hypot(normal.x, normal.z) < 0.045 * normal.y, id + ' steep crossfall')
        // Height differences are linear inside each clipped triangle.
        clipTerrainPolygon([p, q, r], (...points) => {
          for (const [x, y, z] of points) assert.ok(y - terrainHeight(x, z) > 0.04, id + ' buried approach')
        })
      }
    }
  }
})

test('Lammas Land keeps both rail guards and five paths over the Cam', (t) => {
  const f = region.water.find((f) => f.id === lammasSpan)!
  const [a, b, c, d] = f.points
  const edges = Array.from(waterBoundary(waterAreas))
  for (const [p, q] of [
    [a, b],
    [c, d],
  ])
    assert.ok(edges.some((e) => e.a[0] === q[0] && e.a[1] === q[1] && e.b[0] === p[0] && e.b[1] === p[1]))
  assert.ok(!streetClear(-198, 663) && !streetClear(-192, 686))
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  terrain(k, () => lammasDeck(k, f))
  const group = k.finish()
  t.after(() => disposeGroup(group))
  group.updateMatrixWorld()
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  for (const [x, z] of [
    [-195, 672.5],
    [-196, 669.6],
    [-194, 678.6],
    [-195, 674.6],
    [-190, 673.4],
  ]) {
    assert.ok(inCam(x, z) && streetClear(x, z, 0.75))
    near(walkHeight(x, z), 2.6, 0.12)
    ray.ray.origin.set(x, 4, z)
    near(ray.intersectObject(group)[0].point.y, terrainHeight(x, z) - 0.04)
  }
})

test('Magdalene Bridge carries both mapped pavements on the same deck, with rails only outside', () => {
  const road = regionalDeck(way('w3992971'), 0)!
  for (const [id, side] of [
    ['w1447831381', 1],
    ['w1447830675', 2],
  ] as const) {
    const f = way(id)
    const path = regionalDeck(f, 0)!
    assert.equal(path.length, road.length)
    for (const [i, strip] of path.entries()) {
      assert.equal(strip.rails, side)
      assert.ok(streetClear((strip.a[0] + strip.b[0]) / 2, (strip.a[2] + strip.b[2]) / 2))
      assert.equal(road[i].rails, 0)
      assert.deepEqual(side === 1 ? strip.b : strip.a, side === 1 ? road[i].a : road[i].b)
      assert.deepEqual(side === 1 ? strip.c : strip.d, side === 1 ? road[i].d : road[i].c)
    }
    const { point } = roadSection(f, 0)
    for (let i = 0; i <= 40; i++) {
      const [x, , z] = point(i / 40, 0, 0)
      assert.ok(streetClear(x, z), id)
      const y = regionalDeckHeight(x, z, undefined, new Set([id]))
      assert.ok(y !== undefined && y > 2.44 && y <= 2.77, id)
      near(walkHeight(x, z), y)
    }
  }
})

test('Streaming bounds include both approaches when landing beyond the mapped bridge ends', () => {
  for (const id of ['w3709356', 'w53664089', 'w4276095', 'w397798560']) {
    const f = way(id)
    for (let i = 0; i < f.points.length - 1; i++) {
      const [x, z] = f.points[i],
        [u, v] = f.points[i + 1]
      const tile = {
        left: Math.min(x, u),
        right: Math.max(x, u),
        back: Math.min(z, v),
        forward: Math.max(z, v),
      }
      const deck = regionalDeck(f, i)!
      expandDeckBounds(tile, f, i)
      for (const { a, b, c, d } of deck) {
        for (const [x, , z] of [a, b, c, d]) {
          assert.ok(x >= tile.left && x <= tile.right && z >= tile.back && z <= tile.forward, id)
        }
      }
    }
  }
})

test('Mapped road and cycle routes choose the right level at a grade separation', () => {
  const x = 1325.9,
    z = -761
  const road = new Set(['w23207128']),
    below = new Set(['w397798564'])
  const y = walkHeight(x, z)
  near(carriageHeight(x, z, road), y + 0.005)
  near(carriageHeight(x, z, below), terrainHeight(x, z) - 0.008)
  assert.ok(onStreet({ x, y, z }, road))
  assert.ok(!onStreet({ x, y, z }, below))
  assert.ok(!onStreet({ x, y: terrainHeight(x, z), z }, road))
  assert.ok(onStreet({ x, y: terrainHeight(x, z), z }, below))
  for (const [u, v, id] of [
    [1190.5, 1457.1, 'w507356339'],
    [1392, 884.8, 'w375786053'],
  ] as const) {
    const floor = terrainHeight(u, v)
    assert.ok(walkHeight(u, v) > floor + 2.5)
    assert.ok(walkHeight(u, v, floor) < floor + 0.15)
    assert.equal(roadDeckHeight(u, v, new Set([id])), undefined)
  }
})

test('Mill Road stair landing connects the two-metre opening to the lower path', () => {
  const landing = regionalDeck(way('w101836400'), 0)![0]
  const stairs = regionalDeck(way('w101848416'), 0)![0]
  const road = regionalDeck(way('w4241931'), 0)!.find((s) => s.rails === 2)!
  assert.deepEqual([road.a, road.d], [landing.b, landing.c])
  assert.deepEqual([stairs.a, stairs.b], [landing.d, landing.c])
  assert.equal(landing.rails, 5)
  assert.ok(stairs.a[1] - stairs.d[1] > 3.6)
  for (const [x, y, z] of [stairs.c, stairs.d]) near(y, terrainHeight(x, z) + 0.032)
})

test('Carter stairs finish when the path turns at the station car park', () => {
  const landing = regionalDeck(way('w401628783'), 0)![0]
  const stairs = regionalDeck(way('w32048795'), 0)![0]
  const ramp = regionalDeck(way('w3709356'), 1)!.find((s) => s.rails === 1)!
  assert.deepEqual([ramp.c, ramp.b], [landing.a, landing.b])
  assert.deepEqual([stairs.a, stairs.b], [landing.d, landing.c])
  assert.equal(regionalDeck(way('w32048795'), 1), undefined)
  near(stairs.a[1], 13.36, 0.015)
  for (const [x, y, z] of [stairs.c, stairs.d]) near(y, terrainHeight(x, z) + 0.032)
})

test('Elizabeth Way stays continuous across both carriageways and cycles, with a road below', () => {
  // Cut through all four mapped ways above Walnut Tree Avenue.
  for (let x = 1313; x <= 1332; x += 0.25) {
    const z = -761 - (x - 1325.9) * 0.274
    const y = regionalDeckHeight(x, z)
    assert.ok(y !== undefined && y > 6.75 && y < 7.1, 'Gap at ' + [x, z])
    assert.equal(regionalDeckHeight(x, z, terrainHeight(x, z) + 1.85), undefined)
  }
})

test('Bridge markings taper between the approach axes and the centre of the span', () => {
  for (const id of ['w37779165', 'w3993075', 'w4276093']) {
    const f = way(id)
    const deck = f.points.slice(1).flatMap((_, i) => regionalDeck(f, i)!)
    assert.deepEqual(
      deck.filter((s) => s.tie).map((s) => s.tie),
      [1, 2]
    )
    for (const [i, s] of deck.entries()) {
      if (i) near(s.centre![0], deck[i - 1].centre![1])
      const half = Math.hypot(s.b[0] - s.a[0], s.b[2] - s.a[2]) / 2
      assert.ok(Math.abs(s.centre![0]) < half - 0.5)
    }
    assert.ok(deck.some((s) => s.centre![0] === 0 && s.centre![1] === 0))
    if (id === 'w37779165') {
      near(deck[0].centre![0], -0.976, 0.005)
      near(deck.at(-1)!.centre![1], -0.56, 0.005)
    }
  }
})

test('Separate road and cycle surfaces share batches and the kerbs follow the deck crossfall', () => {
  for (const id of ['w23207128', 'w397798560', 'w4276093', 'w4276095', 'w37779165', 'w3993075', 'w3992971']) {
    const f = way(id)
    const cycle = f.tags.highway === 'cycleway',
      divided = f.tags.oneway === 'yes',
      dashed = !cycle && !divided && f.tags.highway !== 'residential'
    const batches = new Set<string>()
    let kerbs = 0,
      markers = 0
    const k = {
      rod() {},
      cyl() {},
      tri(a: XYZ, b: XYZ, c: XYZ, finish: string) {
        batches.add(finish.split(':')[0])
        if (finish === 'stone:#c6bfae') kerbs++
        else if (finish === 'asphalt:#eae7da' || finish === 'marking:#d9d7c7') markers++
        else return
        for (const [x, y, z] of [a, b, c]) {
          const delta = y - regionalDeckHeight(x, z)!
          assert.ok(delta > 0.002 && delta < 0.045, id + ' floating or buried edge at ' + [x, z])
        }
      },
    } as unknown as Kit
    for (let i = 0; i < f.points.length - 1; i++) {
      bridgeRibbon(k, f, i, roadSection(f, i), 'asphalt:#c6c1b7', dashed)
    }
    assert.equal(kerbs > 0, !cycle)
    assert.equal(markers > 0, divided || dashed)
    assert.deepEqual(batches, new Set(dashed ? ['stone', 'asphalt', 'marking'] : ['stone', 'asphalt']))
  }
})

test('Equiano lookouts and the Elizabeth stair stay attached through the outer rail', () => {
  for (const id of ['w24493055', 'w24493055.2', 'w24493056', 'w24493056.2', 'w272542825', 'w272542830']) {
    const { points } = way(id)
    let previous: number | undefined
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.1)
      for (let j = 0; j <= steps; j++) {
        const y = regionalDeckHeight(x + ((u - x) * j) / steps, z + ((v - z) * j) / steps)
        assert.ok(y !== undefined && Math.abs(y - (previous ?? y)) < 0.03, id + ' disconnected')
        previous = y
      }
    }
  }
  near(regionalDeckHeight(1721.6, -1088.81), 4.08, 0.01)
  near(regionalDeckHeight(1682.48, -1130.54), 2.95, 0.01)
})

test('The riverside and Hills Road stairs follow their treads through each turn', () => {
  for (const id of ['w1131980869', 'w127722320', 'w127722319', 'w1131980868', 'w108856416', 'w272542830']) {
    const f = way(id)
    let previous: number | undefined
    let treads = 0,
      edges = 0
    const posts: XYZ[] = []
    const k = {
      rod() {},
      cyl(x: number, y: number, z: number) {
        posts.push([x, y, z])
      },
      tri(a: XYZ, b: XYZ, c: XYZ, finish: string) {
        if (finish === 'stone:#8a8376') edges++
        else if (finish === 'stone:#bfb9a9') treads++
        else return
        // At most half a 15 cm riser, plus a small ground crossfall.
        for (const [x, y, z] of [a, b, c]) near(regionalDeckHeight(x, z), y, 0.09)
      },
    } as unknown as Kit
    for (let i = 0; i < f.points.length - 1; i++) {
      const section = roadSection(f, i)
      assert.ok(bridgeRibbon(k, f, i, section, 'flags:#e3dacc', false))
      const n = Math.ceil(section.d / 0.1)
      for (let j = 0; j <= n; j++) {
        const [x, , z] = section.point(j / n, 0, 0)
        const y = regionalDeckHeight(x, z)
        assert.ok(y !== undefined && Math.abs(y - (previous ?? y)) < 0.06, id + ' disconnected')
        previous = y
      }
    }
    if (f.tags.highway === 'steps') {
      assert.ok(treads > 30 && edges > 30, id + ' missing treads or nosings')
      const foot = regionalDeck(f, 0)!.at(-1)!
      for (const [x, , z] of [foot.c, foot.d])
        assert.equal(posts.filter(([a, , b]) => Math.hypot(x - a, z - b) < 0.01).length, 1, id + ' bottom post')
    }
  }
})

test('The rendered Wren, Sighs and Carter floors, rails, covers and arch follow their profiles', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  terrain(k, () => {
    for (const id of ['w26201064', 'w172186487', 'w3709356']) {
      const f = way(id)
      for (let i = 0; i < f.points.length - 1; i++)
        assert.equal(bridgeRibbon(k, f, i, roadSection(f, i), 'flags:#e3dacc', false), true)
    }
  })
  const group = k.finish()
  t.after(() => disposeGroup(group))
  group.updateMatrixWorld()
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  function hit(x: number, y: number, z: number) {
    ray.ray.origin.set(x, y, z)
    const first = ray.intersectObject(group)[0]
    assert.ok(first, 'No contact at ' + [x, y, z])
    return first.point.y
  }
  near(hit(-126.65, 4, -450.8), 2.83)
  near(hit(-117.6, 5, -490.7), sighsLevel)
  near(hit(-117.6, 12, -490.7), sighsLevel - 0.031 + 4.54)
  const carter = regionalDeckHeight(1475.8, 904.7)!
  near(hit(1475.8, carter + 1, 904.7), carter, 0.004)
  near(hit(1475.8, carter + 4, 904.7), carter + 2.65, 0.004)
  const strip = regionalDeck(way('w26201064'), 0)![9]
  const { a, d } = strip
  near(hit((a[0] + d[0]) / 2, 5, (a[2] + d[2]) / 2), (a[1] + d[1]) / 2 + 1.036, 0.012)
  ray.ray.direction.y = 1
  near(hit(-126.65, 0, -450.8), 2.58)
  assert.ok(hit(-119, 0, -448.72) < 1.35)
})

test('Minor dry bridges keep the draped road and both ends of each rail follow the grade', () => {
  const f = way('w143413259')
  const rods: XYZ[][] = []
  const k = {
    rod(x: number, y: number, z: number, u: number, v: number, w: number, r: number) {
      if (r > 0.1)
        rods.push([
          [x, y, z],
          [u, v, w],
        ])
    },
    cyl() {},
  } as unknown as Kit
  for (let i = 0; i < f.points.length - 1; i++)
    assert.equal(bridgeRibbon(k, f, i, roadSection(f, i), 'asphalt:#655f58', false), false)
  assert.ok(rods.length >= 2)
  for (const [x, y, z] of rods.flat()) near(y, terrainHeight(x, z) + 0.031 + 0.083)
})

test('The Quayside alley meets both timber spans along the open edge', () => {
  const southWay = way('w1421108253'),
    northWay = way('w48650737')
  const i = southWay.points.length - 2
  const south = roadSection(southWay, i),
    north = roadSection(northWay, 0)
  const end = (t: number) => south.point(t, south.half + 0.1, 0)
  const start = (t: number) => north.point(t, north.half + 0.1, 0)
  for (const side of [-1, 1]) {
    const p = south.point(1, side * (south.half + 0.1), 0)
    const q = north.point(0, side * (north.half + 0.1), 0)
    near(p[0], q[0])
    near(p[2], q[2])
  }
  const alley = roadSection(way('w3992997'), 0)
  const faces: XYZ[][] = []
  const k = {
    tri: (a: XYZ, b: XYZ, c: XYZ) => faces.push([a, b, c]),
    groundWall() {},
  } as unknown as Kit
  const t = boardwalkApron(k, alley, -0.021, 'flags:#e3dacc')
  const edge = [
    start(groundRailLimits(northWay, 0, 1, north.d)![0]),
    start(0),
    end(groundRailLimits(southWay, i, 1, south.d)![1]),
    alley.point(t, alley.half, -0.021),
    alley.point(t, -alley.half, -0.021),
  ]
  // Interior edges cancel in pairs. The remaining loop must run from
  // post to post along the boards and back along the dry paving.
  const boundary = new Set<string>()
  for (const [a, b, c] of faces) {
    assert.ok((b[2] - a[2]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[2] - a[2]))
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      if (!boundary.delete(q + '/' + p)) boundary.add(p + '/' + q)
    }
  }
  assert.deepEqual(boundary, new Set(edge.map((p, i) => p + '/' + edge[(i + 1) % edge.length])))
})

test('Minor Cam crossings close the edge beneath each parapet and keep timber flush with feet', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const k = new Kit()
  const probes: XYZ[] = []
  terrain(k, () => {
    for (const id of ['w1421108253', 'w48650737', 'w143469267', 'w1132172554']) {
      const f = way(id)
      for (let i = 0; i < f.points.length - 1; i++) {
        const section = roadSection(f, i)
        assert.equal(bridgeRibbon(k, f, i, section, 'pavement:#dbd6cb', false), true)
        for (const offset of [-0.7, 0, 0.7]) {
          const [x, , z] = section.point(0.5, offset, 0)
          probes.push([x, f.tags.surface === 'wood' ? walkHeight(x, z) : terrainHeight(x, z) + 0.031, z])
        }
      }
    }
  })
  const group = k.finish()
  t.after(() => disposeGroup(group))
  group.updateMatrixWorld()
  const ray = new T.Raycaster()
  for (const [x, top, z] of probes) {
    for (const sign of [-1, 1]) {
      ray.ray.origin.set(x, top - sign * 0.35, z)
      ray.ray.direction.set(0, sign, 0)
      near(ray.intersectObject(group, true)[0]?.point.y, sign < 0 ? top : top - 0.18)
    }
  }
})
