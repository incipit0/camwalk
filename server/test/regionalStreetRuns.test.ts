import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import views from '../../client/src/geo/regionalBlockViews.json'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { Kit } from '../../client/src/three/kit'
import { axisHeight, radius } from '../../client/src/three/motor'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { headroom } from '../../client/src/three/regional/estatePlan'
import { raisedFootway } from '../../client/src/three/regional/footways'
import { along, blockPlans } from '../../client/src/three/regional/homeBlockPlan'
import { paintBlockPlan, roofPieces } from '../../client/src/three/regional/homeBlockPaint'
import { homePlans, toLocal, toWorld } from '../../client/src/three/regional/homePlan'
import { pathBends, pathExits } from '../../client/src/three/regional/pathJoints'
import { placeHomes } from '../../client/src/three/regional/places'
import girtonPathEnds from '../../client/src/three/regional/places/girtonPathEnds'
import lawrenceWeaver from '../../client/src/three/regional/places/lawrenceWeaver'
import { residentialKerbs } from '../../client/src/three/regional/residentialKerbs'
import { footWidth, profiles, roadSection } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { kerbPosts, verges } from '../../client/src/three/regional/vergePlan'
import { nearest, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
import { assignments } from '../../tools/region/batches.mjs'

// The streets in #68 stop at these batches. In particular, a long street can have
// other rows outside the survey. Use the owner of the whole outline, as on the
// district map, instead of the nearest road or a vertex of the house.
const runs = [
  // Girton and Eddington
  'w15n22 w15n21 w13n21 w13n20 w13n19 w16n22 w15n20 w12n19 w15n18 w12n20 w11n20 w15n19 w16n21',
  'w13n18 w16n23 w12n21 w11n21 w16n15 w16n17 w16n16 w16n14 w15n15 w15n16 w17n17 w15n14',
  // Huntingdon Road and Darwin Green
  'w9n15 w10n15 w10n16 w9n16 w12n16 w8n19 w9n19 w9n14 w10n17 w10n14 w11n17 w9n18 w11n14 w10n18 w11n15 w11n16',
  // From Windsor Road across Histon Road to Bateson Road
  'w2n13 w6n13 w1n12 e0n13 w7n15 w6n17 w6n14 e0n12 w6n16 w6n12 w7n13 w5n14 w7n12 w8n15 w8n14 w5n11',
  'w4n15 w1n13 w2n12 w1n14 e0n14 w3n12 w4n14 w7n16 w2n14 w3n14 w3n15 w6n15 w4n12 w5n15 w4n13 w8n13',
  'e1n12 w6n11 w5n13 w9n13 e1n13 w3n13 w5n16 w7n14 w8n12 w2n15 w5n12 w7n11 w9n12 w8n16',
  // Chesterton and Riverside
  'e9n7 e10n9 e10n8 e7n12 e11n11 e11n10 e10n7 e12n11 e12n10 e11n9 e10n10',
  'e10n6 e11n6 e12n6 e13n8 e16n9 e14n9 e15n9 e13n9 e14n8',
  // Gough Way, Accordia, the station, Rustat Road and Blinco Grove
  'w12s2 w11s3 w12s3 e5s11 e5s10 e6s11 e6s10',
  'e9s6 e14s14 e12s14 e12s11 e11s14 e11s11 e13s14 e10s13 e11s13 e9s13 e10s14 e13s15 e12s15 e11s15',
]
const batches = new Set(runs.flatMap((row) => row.split(' ')))
const coverage = assignments(region).filter((e) => batches.has(e.owner))
const buildings = coverage.filter((e) => e.kind === 'buildings' && withinCity(...e.anchor))

test('The surveyed streets keep their complete rows, including houses without a map pin', () => {
  assert.equal(batches.size, 128)
  assert.deepEqual(new Set(buildings.map((b) => b.owner)), batches)
  const cameras = new Set(views.map((view) => view.id))
  const parades = new Set([...studies.values()].flatMap((s) => s.parade?.map(([id]) => id) ?? []))
  const missing: string[] = []
  for (const { owner, feature } of buildings) {
    const { id } = feature
    // A public building may add a camera and its own details to a block of the
    // kit. A private house or a garden painter must have just one renderer.
    const model = cameras.has(id)
    const uses = [homePlans.has(id), placeHomes.has(id), parades.has(id), model || blockPlans.has(id)]
    if (!uses.some(Boolean)) missing.push(owner + ' ' + id)
    else assert.equal(uses.filter(Boolean).length, 1, id)
  }
  assert.deepEqual(missing, [])
})

test('Flats and workshops have complete elevations and a roof over each mapped volume', () => {
  for (const { feature } of buildings) {
    const { id } = feature
    const block = blockPlans.get(id)
    if (!block) continue
    for (const volume of block.volumes) {
      const pieces = roofPieces(volume).flat()
      assert.ok(pieces.length, id)
      for (const { ring, plane } of pieces) {
        assert.ok(plane.every(Number.isFinite) && ring.flat().every(Number.isFinite), id)
      }
      for (const { p, q, kind, stretches, openings } of volume.walls) {
        if (kind === 'step') continue
        const width = Math.hypot(q[0] - p[0], q[1] - p[1])
        let end = 0
        for (const { x0, x1, y0, y1 } of stretches) {
          assert.ok(Math.abs(end - x0) < 0.02 && Number.isFinite(y0) && Number.isFinite(y1), id)
          end = x1
        }
        assert.ok(Math.abs(end - width) < 0.02, id)
        for (const o of openings) {
          assert.ok(o.w > 0 && o.x >= o.w / 2 && o.x + o.w / 2 <= width && o.top > o.low, id)
        }
      }
    }
  }
})

// The paving must turn the same way at all four corners, so neither
// half of the panel folds back across the diagonal shared by its triangles.
function assertPanel(ring: Vec2[], winding: 1 | -1, where: string) {
  assert.equal(ring.length, 4, where)
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4],
      c = ring[(i + 2) % 4]
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(winding * cross > 0, where)
  }
}

test('The flags meet across the garage turns at Howes Place and around the Blinco store', () => {
  for (const id of ['w1460179583', 'w172294669']) {
    const plan = blockPlans.get(id)!
    const flags: Vec2[][] = []
    const k = new Kit()
    k.convexGround = (ring, _level, finish) => {
      if (finish.startsWith('flags:')) flags.push(ring)
    }
    paintBlockPlan(k, plan)
    assert.ok(
      plan.paths.some((p) => p.line.length > 2),
      id
    )
    for (const { line } of plan.paths) {
      const run = flags.splice(0, line.length - 1)
      assert.equal(run.length, line.length - 1, id)
      for (const [i, ring] of run.entries()) {
        if (i) {
          assert.ok(distance(ring[0], run[i - 1][1]) < 0.001, id)
          assert.ok(distance(ring[3], run[i - 1][2]) < 0.001, id)
        }
        assertPanel(ring, -1, id)
      }
    }
  }
})

test('The courtyard exit at Scholars Walk spans the survey point between two walls', () => {
  const { walls } = blockPlans.get('w135673335')!.volumes[0]
  const entry = walls.find((w) => w.source.includes(6))!
  const drive = entry.openings.find((o) => o.letter === 'T')!
  const [left, right] = [3, 4].map((edge) => {
    const wall = walls.find((w) => w.source.includes(edge))!
    const exit = wall.openings.find((o) => o.letter === 'O')
    assert.ok(exit, 'solid wall over the drive on edge ' + edge)
    assert.equal(exit.top, drive.top)
    assert.equal(exit.low, drive.low)
    return [along(wall, exit.x - exit.w / 2), along(wall, exit.x + exit.w / 2)]
  })
  assert.ok(distance(left[1], right[0]) < 0.001)
  assert.ok(Math.abs(distance(left[0], right[1]) - drive.w) < 0.001)
})

test('Jenyns Drive fits between the parallel path and the doors on the last bend', () => {
  const way = region.roads.find((r) => r.id === 'w1493422832')!
  const [a, b] = region.roads.find((r) => r.id === 'w1434317724')!.points
  const last = way.points.length - 2
  const width = footWidth(way)
  // The street axis is only 1.6 m from the end block. The usual section
  // put one walk through the flats and the other beside the mapped path.
  for (const i of [last - 1, last]) {
    const { d, half, point } = roadSection(way, i)
    for (let s = 0; s < d; s += 0.25)
      for (const side of [-1, 1]) {
        const [x, , z] = point(s / d, side * (half + width / 2), 0)
        assert.ok(streetClear(x, z, radius, false, walkHeight(x, z)), 'blocked at ' + [x, z])
        if (i === last && s > 2 && side < 0)
          assert.ok(nearest(x, z, a, b) < (width / 2) ** 2, 'off the path at ' + [x, z])
      }
  }
})

test('Both pavements of Elsworth Place pass the two gables at the Hills Road entrance', () => {
  const way = region.roads.find((r) => r.id === 'w4196839')!
  const width = footWidth(way)
  // The default right kerb and its whole pavement run inside w172139895
  // for 14 metres. Walk the approach and the turn back to the garages.
  for (const i of [0, 1, 2]) {
    const { d, half, point } = roadSection(way, i)
    for (let s = 0; s <= d; s += 0.2) {
      for (const side of [-1, 1]) {
        const [x, , z] = point(s / d, side * (half + width / 2), 0)
        assert.ok(streetClear(x, z, radius, false, walkHeight(x, z)), 'blocked at ' + [x, z])
      }
    }
  }
})

test('The fitted kerbs leave room for a car and keep the inside of each bend from folding over', () => {
  const ways = new Map(coverage.filter((e) => e.kind === 'roads').map(({ feature }) => [feature.id, feature]))
  for (const [id, fit] of Object.entries(residentialKerbs)) {
    const way = ways.get(id)!
    assert.ok(way && fit, id)
    assert.ok(fit.kerbs.length <= way.points.length, id)
    assert.deepEqual(profiles.get(way)?.kerbs, fit.kerbs, id)
    for (const key of Object.keys(fit.bends ?? {})) {
      const i = Number(key)
      assert.ok(fit.kerbs[i] && fit.kerbs[i + 1], id)
    }
    const width = footWidth(way)
    for (let i = 0; i + 1 < way.points.length; i++) {
      const { d, half, point, bends } = roadSection(way, i)
      const [a, b] = [way.points[i], way.points[i + 1]]
      const at = (t: number, offset: number): Vec2 => {
        const [x, , z] = point(t, offset, 0)
        return [x, z]
      }
      // The two short turns on Halifax Road used to put the far end
      // of a paving slab behind its start on the inside of the curve.
      const edges = [-half, half]
      if (way.tags.sidewalk !== 'right') edges.unshift(-half - width)
      if (way.tags.sidewalk !== 'left') edges.push(half + width)
      let t = 0
      for (const u of [...(bends ?? []), 1]) {
        assert.ok(u > t && u <= 1, id)
        // Measure across the street. An oblique mitre can make a lane
        // look wider than it is if we just take its diagonal length.
        for (const s of [t, u]) {
          const left = at(s, -half),
            right = at(s, half)
          const span = (b[0] - a[0]) * (right[1] - left[1]) - (b[1] - a[1]) * (right[0] - left[0])
          assert.ok(span / d >= 2.9, id)
        }
        for (let j = 1; j < edges.length; j++) {
          const l = edges[j - 1],
            r = edges[j]
          assertPanel([at(t, l), at(u, l), at(u, r), at(t, r)], 1, id + ' segment ' + i)
        }
        t = u
      }
    }
  }
})

test('Paired paths meet on both edges and leave the far side of each exit unchanged', () => {
  const owned = new Set(coverage.filter((e) => e.kind === 'roads').map((e) => e.feature.id))
  const ways = new Map(region.roads.map((r) => [r.id, r]))
  const nodes = new Map<string, number>()
  for (const f of ways.values()) for (const p of f.points) nodes.set(String(p), (nodes.get(String(p)) ?? 0) + 1)

  const checked = new Set<string>()
  for (const pair of [...pathBends, ...pathExits]) {
    const [id, next] = pair
    const exit = pathExits.includes(pair)
    assert.ok(owned.has(id) && (exit || owned.has(next)), id)
    const a = ways.get(id)!,
      b = ways.get(next)!
    const ends = [b.points[0], b.points.at(-1)!]
    // The paths near Akeman Street share two nodes. The fork at the
    // west end must still have the original square ends.
    const joins = [a.points[0], a.points.at(-1)!].filter(
      (p) => nodes.get(String(p)) === 2 && ends.some((q) => distance(p, q) < 0.001)
    )
    assert.equal(joins.length, 1, id)
    const p = joins[0]
    assert.ok(!checked.has(String(p)), id)
    checked.add(String(p))
    function cross(f: typeof a) {
      const first = distance(f.points[0], p) < 0.001
      const i = first ? 0 : f.points.length - 2
      const { point, half } = roadSection(f, i)
      const at = (t: number, side: number): Vec2 => {
        const [x, , z] = point(t, side * half, 0)
        return [x, z]
      }
      assertPanel([at(0, -1), at(1, -1), at(1, 1), at(0, 1)], 1, f.id)
      // Compare one metre either side of the axis. A drive and a
      // narrower footway must end on the same line at different widths.
      const u = (first ? 1 : -1) / half
      return [at(first ? 0 : 1, -u), at(first ? 0 : 1, u)]
    }
    const [left, right] = cross(a),
      [r, l] = cross(b)
    assert.ok(distance(left, l) < 0.001 && distance(right, r) < 0.001, id)
    if (exit) {
      const q = distance(p, b.points[0]) < 0.001 ? b.points[1] : b.points.at(-2)!
      const along = (l[0] - r[0]) * (q[0] - p[0]) + (l[1] - r[1]) * (q[1] - p[1])
      assert.ok(Math.abs(along) < 0.001, next)
    }
  }
})

test('The two sharp Girton turns meet the square end of the path beyond the bend', () => {
  for (const [id, exit] of [
    ['w1369938876', 'w679235525'],
    ['w478476245', 'w26370626'],
  ]) {
    const f = region.roads.find((r) => r.id === id)!
    const g = region.roads.find((r) => r.id === exit)!
    const i = f.points.length - 2
    const s = roadSection(f, i)
    const end = roadSection(g, 0)
    assert.deepEqual(f.points[i + 1], g.points[0])
    assert.equal(s.half, end.half)
    const k = new Kit()
    let area = 0
    const seam = new Set([-end.half, end.half].map((r) => String(end.point(0, r, -0.021))))
    k.tri = (a, b, c) => {
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      assert.ok(up > 0, id)
      area += up / 2
      for (const p of [a, b, c]) seam.delete(String(p))
    }
    girtonPathEnds.ribbon(k, f, i, s)
    assert.equal(seam.size, 0, id)
    // Equal widths on either side. The outside wedge should replace
    // exactly the area trimmed off the inside of the turn.
    assert.ok(Math.abs(area - 2 * s.half * s.d) < 0.001, id)
  }
})

test('Both cycle lanes and their white lines meet across the ends of Lawrence Weaver Road', () => {
  // The two southern ways point away from their shared vertex. At the other
  // end Randal Way interrupts the pavement mitre but the lanes run through.
  function edges(id: string, last = false) {
    const f = region.roads.find((r) => r.id === id)!
    const i = last ? f.points.length - 2 : 0
    const junction = f.points[last ? i + 1 : i]
    const k = new Kit()
    const points = new Set<string>()
    k.tri = (a, b, c, material) => {
      if (!/^(asphalt|marking):/.test(material)) return
      for (const [x, y, z] of [a, b, c]) {
        const d = distance([x, z], junction)
        // Both edges of each separator and the outside of each red lane,
        // inside the stone kerbs and clear of the centre dashes.
        if (d > 2.8 && d < 4.45) points.add([x, y, z].map((v) => Math.round(v * 1000)).join(','))
      }
    }
    lawrenceWeaver.ribbon(k, f, i, roadSection(f, i))
    assert.equal(points.size, 6, id)
    return points
  }
  assert.deepEqual(edges('w155192041'), edges('w656658121'))
  assert.deepEqual(edges('w656658121', true), edges('w999743746'))
})

test('Marshall Road bends around the gable and regains its line after the garage approach', () => {
  const way = region.roads.find((r) => r.id === 'w4235902')!
  const [a, b] = way.points
  const section = roadSection(way, 0)
  const { d, point, half, bends } = section
  assert.equal(half, 2.9)
  // No mapped vertices at the gable. Check the displacement against
  // the original street line and both painted lips against the bends.
  const cuts = [11, 23, 42, 66]
  assert.deepEqual(
    bends?.map((t) => Math.round(t * d * 100) / 100),
    cuts
  )
  for (const [s, shift] of [
    [5, 0],
    [11, 0],
    [23, 2.89],
    [30, 2.89],
    [42, 2.89],
    [66, 0],
    [75, 0],
  ]) {
    const [x, , z] = point(s / d, 0, 0)
    const lateral = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / d
    assert.ok(Math.abs(lateral - shift) < 0.001, 'at ' + s + ' m')
  }
  for (const side of [-1, 1]) {
    const painted: Vec2[] = []
    raisedFootway(way, 0, side, section, {
      tri(p, q, r) {
        for (const [x, , z] of [p, q, r]) painted.push([x, z])
      },
    })
    for (const s of cuts) {
      const [x, , z] = point(s / d, side * half, 0)
      assert.ok(
        painted.some((p) => distance(p, [x, z]) < 0.001),
        'missing kerb at ' + s + ' m'
      )
    }
  }
})

test('Both raised walks follow the carriageway through tapers between survey points', () => {
  const stretches: [string, number, number, number][] = [
    ['w4235438', 0, 85, 97.5], // Ravensworth Gardens, last 4.6 m of a long terrace
    ['w4235902', 0, 13, 67], // Both kerbs pass the gable on Marshall Road
    ['w161848544', 0, 181, 273], // Kingfisher Way, before and after the service hut
    ['w161848544', 1, 0, 18], // Return to full width past the corner
    ['w4076089', 0, 13, 86], // Halifax Road, Huntingdon Road to the first long row
    ['w999743746', 0, 17.25, 22], // Galton Road, beyond the drive into the flats
  ]
  for (const [id, i, from, to] of stretches) {
    const way = region.roads.find((r) => r.id === id)!
    const { d, half, point } = roadSection(way, i)
    const width = footWidth(way)
    assert.ok(to <= d, id)
    for (let s = from; s <= to; s += 0.25)
      for (const side of [-1, 1]) {
        const at = (offset: number): Vec2 => {
          const [x, , z] = point(s / d, side * (half + offset), 0)
          return [x, z]
        }
        const where = id + ' at ' + s + ' m, side ' + side
        assert.ok(Math.abs(pavementLift(...at(width / 2)) - 0.048) < 0.002, where)
        assert.equal(pavementLift(...at(-0.1)), 0, where)
        // A lamp can stand on the centre line. Keep a clear route past it.
        assert.ok(
          [width / 2, radius, width - radius].some((r) => {
            const [x, z] = at(r)
            return streetClear(x, z, radius, false, walkHeight(x, z))
          }),
          where
        )
      }
  }
})

test('The new kerb posts and birches stand clear of buildings and one another', () => {
  const ways = new Set(coverage.filter((e) => e.kind === 'roads').map((e) => e.feature.id))
  const trees = verges.flatMap(({ way, birch }) => (birch ? [{ way, at: birch.at }] : []))
  const centres: Vec2[] = []
  for (const { way, at } of [...kerbPosts, ...trees]) {
    if (!ways.has(way) || !withinCity(...at, radius)) continue
    // Ignore the post's own collision box when checking the mapped walls.
    assert.ok(streetClear(...at, 0.15, true), way + ' at ' + at)
    for (const p of centres) assert.ok(distance(at, p) > 0.45, way + ' at ' + at)
    centres.push(at)
  }
  assert.ok(centres.length)
})

test('Garden paths reach the separately mapped walks at the gate', () => {
  // Walking on grass is allowed. Check the ends of the paving itself,
  // since the line used to guide a walker goes further than the flags.
  for (const [id, way] of [
    ['w1211137558', 'w665264595'], // Histon Road
    ['w175583596', 'w128363766'], // Stretten Avenue
    ['w1127507066', 'w906215673'], // Huxley Row
    ['w172152129', 'w4196835'], // Rathmore Road cycleway
  ]) {
    const walk = region.roads.find((r) => r.id === way)!
    const home = homePlans.get(id)![0]
    const strip = home.garden?.paving[0]
    assert.ok(strip, id)
    for (const end of strip.slice(0, 2)) {
      const [x, z] = toWorld(home.frame, end)
      const reached = walk.points.some((b, i) => {
        if (!i) return false
        const { half } = roadSection(walk, i - 1)
        return nearest(x, z, walk.points[i - 1], b) <= half * half
      })
      assert.ok(reached, id + ' stops short of ' + way + ' at ' + [x, z])
    }
  }
})

test('The covered bays on Wallace Way open all the way to the garages behind them', () => {
  for (const [id, rear] of [
    ['w1564410216', 'w1564410225'],
    ['w1564410220', 'w1564410226'],
  ]) {
    const house = homePlans.get(id)![0]
    const garage = homePlans.get(rear)![0]
    const roof = house.wings.find((w) => w.wing?.open)
    assert.ok(roof?.wing?.open, id)
    const ends = roof.ring.map((p) => -toLocal(garage.frame, toWorld(house.frame, p))[1])
    // Test the drive between the posts as well as the opening through
    // the planting. Both garages stand about 13 m behind the footway.
    for (const across of [-0.85, 0, 0.85])
      for (let d = 0.6; d <= 14; d += 0.1) {
        const [x, z] = toWorld(garage.frame, [garage.door + across, -d])
        const y = walkHeight(x, z)
        assert.ok(streetClear(x, z, radius, false, y), id + ' at ' + [x, z])
        if (d >= Math.min(...ends) && d <= Math.max(...ends))
          assert.ok(house.datum + roof.wing.open - y > 2 * axisHeight, id + ' low roof at ' + [x, z])
      }
  }
})

test('The mapped drives through the blocks stay open in both directions', () => {
  for (const id of [
    'w916405693', // Michaelmas Place
    'w1575582589', // Beagle Road
    'w1450145320', // Falmouth Avenue
    'w1460179537', // Howes Place
    'w1460179575',
    'w1460179587',
    'w1460179540',
    'w853003471', // Scholars Walk
    'w884938059', // Great Northern Road
    'w1463200873', // Appleton Way
    'w1549980787', // French’s Loft
    'w273502118', // Signet Court
    'w839847053',
    // The walls of the arch at St Bartholomew’s Court diverge. A thin wedge
    // across the far mouth used to stop the walker on the way back out.
    'w1160708201',
    'w1160708203',
    'w1160708206',
  ]) {
    const way = region.roads.find((r) => r.id === id)!
    const [a, b] = way.points
    assert.equal(way.points.length, 2, id)
    const length = distance(a, b)
    const n = Math.ceil(length / 0.1)
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n
      const z = a[1] + ((b[1] - a[1]) * i) / n
      const y = walkHeight(x, z)
      assert.ok(streetClear(x, z, radius, false, y), id + ' at ' + [x, z])
      // The route planner tests horizontal clearance. On Beagle Road the
      // slope also put the collision ceiling below the top of the capsule.
      if (id === 'w1575582589') {
        const ceiling = blockPlans.get('w1186053692')!.datum + headroom
        assert.ok(ceiling - y > 2 * axisHeight, id + ' low ceiling at ' + [x, z])
      }
    }
    for (const [from, to] of [
      [a, b],
      [b, a],
    ]) {
      const route = walkingRoute(from, to)
      assert.ok(route.length && distance(route.at(-1)!, to) < 1.5, id)
      const walked = route.reduce((sum, p, j) => sum + distance(j ? route[j - 1] : from, p), 0)
      assert.ok(walked < 2 * length, id + ' detours ' + walked + ' m')
    }
  }
})
