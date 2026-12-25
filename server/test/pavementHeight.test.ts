import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { allTrees } from '../../client/src/geo/trees'
import { bridgeSection, camDeckHeight, deckSteps, silverFootway } from '../../client/src/three/bridgeProfile'
import { build, disposeGroup, terrain } from '../../client/src/three/kit'
import { eachPavementTriangle, pavementLift } from '../../client/src/three/pavementHeight'
import {
  localFootway,
  onHillsApproach,
  raisedFootway,
  roadSection,
} from '../../client/src/three/regional/footways'
import { onWater } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Silver Street carries both footways continuously over the two skew approach joints', () => {
  const { point, approach } = bridgeSection({ id: 'w13488289' })
  const { centre, half, flags, kerb } = silverFootway
  const height = (t: number, v: number) => {
    const p = point(t, v)
    return (camDeckHeight(...p) ?? terrainHeight(...p)) + pavementLift(...p)
  }
  for (const s of [-1, 1]) {
    const edge = centre + s * half
    assert.equal(pavementLift(...point(0.5, edge + 0.1 * s)), kerb)
    assert.equal(pavementLift(...point(0.5, edge + 0.64 * s)), flags)
    assert.equal(pavementLift(...point(0.5, edge - 0.1 * s)), 0)
    for (const t of [-approach / deckSteps, 1 + approach / deckSteps]) {
      for (const offset of [0.1, 0.64]) {
        const v = edge + offset * s
        // Compare points about 3 cm either side of the joint.
        assert.ok(Math.abs(height(t - 0.002, v) - height(t + 0.002, v)) < 0.015)
      }
    }
  }
  assert.equal(pavementLift(-108, 268.8), 0, 'keep the Mill Lane gangway independent')
})

test('Silver Street widens at the bus gate without running kerbs through either merge', () => {
  // Approach from the Queen's Road and bridge ends. The centre only
  // rises between the divided lanes at the traffic island.
  for (const [x, z] of [
    [-254.35, 340.64],
    [-250.26, 337.77],
    [-233.24, 325.47],
    [-230.78, 323.75],
  ]) {
    assert.equal(pavementLift(x, z), 0)
  }
  const start = [-244.84, 333.62]
  const dx = 7.25,
    dz = -5.54,
    d = Math.hypot(dx, dz)
  for (let n = 0; n <= 10; n++) {
    const sample = (lateral: number) =>
      pavementLift(start[0] + (dx * n) / 10 - (dz * lateral) / d, start[1] + (dz * n) / 10 + (dx * lateral) / d)
    assert.ok(sample(0) > 0.07)
    for (const side of [-1, 1]) {
      for (const offset of [0.65, 2.5, 3.9]) assert.equal(sample(offset * side), 0)
      assert.ok(sample(5.5 * side) > 0.06)
    }
  }
  // Keep the former inferred crown centre clear at the east merge.
  assert.ok(allTrees.every(({ point: [x, z] }) => Math.hypot(x + 220, z - 317) > 3.5))
})

test('Western Silver Street carries both pavements through the bus gate to Queen’s Road', () => {
  const road = region.roads.find((f) => f.id === 'w4604369')!
  const { point, half, d } = roadSection(road, 0)
  for (const s of [-1, 1]) {
    // Cross from the bespoke gate onto the regional flags. Probe both
    // sides of the mitre and continue through the previous 4.6 m drop.
    for (const offset of [0.3, 0.9, 1.3]) {
      let previous = 0
      for (const distance of [-0.1, -0.01, 0, 0.01, 0.1, 2.5, 4.6, 6.2]) {
        const [x, , z] = point(distance / d, s * (half + offset), 0)
        const lift = pavementLift(x, z)
        assert.ok(lift > 0.025, 'raised at both sides of the join')
        if (previous && Math.abs(distance) <= 0.1) assert.ok(Math.abs(lift - previous) < 0.005)
        previous = lift
      }
    }
    const [x, , z] = point(0.5, s * (half + 0.95), 0)
    assert.ok(pavementLift(x, z) > 0.05)
    const [front, , near] = point(0.5, s * (half + 0.05), 0)
    assert.ok(pavementLift(front, near) > 0.025 && pavementLift(front, near) < 0.035)
    const [u, , v] = point(0.5, s * (half - 0.3), 0)
    assert.equal(pavementLift(u, v), 0)
  }
  // Former through-lane kerbs at the split and Queen's Road.
  assert.equal(pavementLift(-263.4, 347.2), 0)
  assert.equal(pavementLift(-299.7, 370.75), 0)
})

test('Regional pavements follow the mapped side and leave divided carriageways open', () => {
  for (const [id, left, right] of [
    ['w3752111', true, false], // Perne Road
    ['w860620810', false, true], // Clara Rackham Street
    ['w3752110', true, true], // Burnside, estimated local street profile
    ['w3994623', true, false], // Elizabeth Way beside the parallel lane
  ] as const) {
    const road = region.roads.find((f) => f.id === id)!
    const { point, half } = roadSection(road, 0)
    for (const side of [-1, 1]) {
      const [x, , z] = point(0.5, side * (half + 0.9), 0)
      assert.equal(pavementLift(x, z) > 0.04, side < 0 ? left : right, id)
    }
  }
})

test('Both Riverside footways stay on land and the two junctions remain level', () => {
  const road = region.roads.find((f) => f.id === 'w3875326')!
  for (const id of ['w3875506', 'w1570733956']) {
    const [x, z] = region.roads.find((f) => f.id === id)!.points[0]
    assert.ok(
      road.points.some(([u, v]) => x === u && z === v),
      id
    )
    assert.equal(pavementLift(x, z), 0)
  }
  for (let i = 0; i + 1 < road.points.length; i++) {
    const { point, half, d } = roadSection(road, i)
    const steps = Math.ceil(d / 0.25)
    for (let j = 0; j <= steps; j++) {
      for (const side of [-1, 1]) {
        const [x, , z] = point(j / steps, side * (half + localFootway), 0)
        assert.ok(!onWater(x, z, 0.2), 'Insufficient dry bank along Riverside at ' + [x, z])
      }
    }
  }
})

test('Through-way pavement joins share a mitre and a ramp, including reversed ways', () => {
  const edge = (id: string, start: boolean, side: number) => {
    const f = region.roads.find((r) => r.id === id)!
    const { point, d, half } = roadSection(f, start ? 0 : f.points.length - 2)
    const [x, , z] = point(start ? 0.02 / d : 1 - 0.02 / d, side * (half + 0.93), 0)
    return [x, pavementLift(x, z), z]
  }
  for (const [a, b, reversed] of [
    ['w3752110', 'w513357608', false], // Burnside and Brookfields
    ['w43407810', 'w947874751', false], // St Andrew's Street and Emmanuel Street
    ['w3993113', 'w53142666', true], // Manor Street and King Street
  ] as const)
    for (const side of [-1, 1]) {
      const [x, y, z] = edge(a, true, side)
      const [u, v, w] = edge(b, reversed, reversed ? -side : side)
      assert.ok(Math.hypot(x - u, z - w) < 0.06, a)
      assert.ok(Math.abs(y - v) < 0.002, a)
    }
})

test('Continuous paved forecourts keep the road kerb and meet the apron without a rear step', () => {
  for (const [id, index, side] of [
    ['w3992968', 0, -1], // Chesterton Road opposite the Tivoli
    ['w27421490', 2, -1],
    ['w894616968', 0, -1], // Hills Road
    ['w147495430', 1, 1], // St Andrew's Street
    ['w3986748', 2, -1],
    ['w3987006', 6, -1], // New Street
  ] as const) {
    const road = region.roads.find((r) => r.id === id)!
    const section = roadSection(road, index)
    let lip = 0
    raisedFootway(road, index, side, section, undefined, (a, b, c, d) => {
      lip = Math.max(lip, a[1], d[1])
      // The infill lies at −41 mm and extends under the outside edge.
      for (const p of [b, c]) assert.ok(Math.abs(p[1] + 0.041) < 0.005, id)
    })
    assert.ok(Math.abs(lip - 0.03) < 0.001, id)
  }
  assert.equal(pavementLift(416.61, -1088.96), 0)
  assert.equal(pavementLift(418.9, -1090.06), 0)
})

test('The Hills Road approach leaves both lower routes clear of duplicate ground kerbs', () => {
  const way = (id: string) => region.roads.find((f) => f.id === id)!
  for (const [id, index] of [
    ['w108856417', 1], // north approach
    ['w1558210077', 0], // east footway
  ] as const) {
    const f = way(id)
    assert.ok(onHillsApproach(f, index))
    assert.ok(!onHillsApproach(f, 1 - index))
    const section = roadSection(f, index)
    for (const side of [-1, 1])
      raisedFootway(f, index, side, section, undefined, () => assert.fail('duplicate ground pavement'))
  }
  for (const [id, index] of [
    ['w507356339', 14], // cycle track
    ['w89356175', 0], // guided busway
  ] as const) {
    const f = way(id)
    assert.ok(!onHillsApproach(f, index))
    const { point, half, d } = roadSection(f, index)
    let hits = 0
    for (let i = 0; i <= d; i += 0.25)
      for (const side of [-0.5, 0, 0.5]) {
        const [x, , z] = point(i / d, side * half, 0)
        const ground = terrainHeight(x, z)
        if (walkHeight(x, z) < ground + 2) continue
        assert.equal(pavementLift(x, z), 0)
        assert.equal(walkHeight(x, z, ground), ground)
        hits++
      }
    assert.ok(hits > 150, id)
  }
})

test('Skew crossings leave the lanes, guided busway path and station plaza clear', () => {
  for (const [x, z] of [
    [1300.293, -1061.265], // Elizabeth Way
    [-1816.766, -987.151], // Madingley Road
    [-2014.383, -1656.799], // Eddington Avenue
    [256.111, 520.249], // Grove Lane
    [184.103, 417.097], // Fitzwilliam Street
    [387.665, -12.864], // Emmanuel Street
    [410.705, -378.623], // Manor Street
    [1185.117, 1473.613], // cycleway parallel to the guided busway
    [1311.613, 1125.693], // station plaza
  ])
    assert.ok(pavementLift(x, z) < 0.012, [x, z].join(', '))
})

function checkSupport(probes: number[][], minimum: number, tolerance = 0.001) {
  const top = probes.map(() => -Infinity)
  eachPavementTriangle((a, b, c) => {
    const bx = b[0] - a[0],
      bz = b[2] - a[2],
      cx = c[0] - a[0],
      cz = c[2] - a[2]
    const area = bz * cx - bx * cz
    assert.ok(area > 0 && Number.isFinite(a[1] + b[1] + c[1]), 'pavement support must face up')
    for (let i = 0; i < probes.length; i++) {
      const [x, z] = probes[i]
      const u = ((z - a[2]) * cx - (x - a[0]) * cz) / area
      const v = (bz * (x - a[0]) - bx * (z - a[2])) / area
      if (u >= 0 && v >= 0 && u + v <= 1)
        top[i] = Math.max(top[i], a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]))
    }
  })
  for (const [i, [x, z]] of probes.entries()) {
    const lift = pavementLift(x, z)
    assert.ok(lift > minimum)
    assert.ok(Math.abs(terrainHeight(x, z) + lift - top[i]) < tolerance, `${x}, ${z}`)
  }
}

test('Long paving panels follow the ground through shallow rises and dips', () => {
  checkSupport(
    [
      [-675.05, -195], // Burrell’s Walk
      [-448.05, -193.19],
      [-321.39, -193.26], // Jerwood approach
      [-446.8714, -458.271], // long narrow kerb across a hollow
      [-315.3583, 308.0634], // crossfall at the Queen’s Road turn
      [0.1451, 12.2855], // King’s Parade
    ],
    0.012,
    0.015
  )
})

test('The collision mesh follows short ridges along kerbs and inside paving slabs', () => {
  checkSupport(
    [
      [-97.2257, 298.0491], // by Granta Place
      [143.1001, -56.9562],
      [399.3016, -172.6961], // eastern approach to Christ’s Lane
    ],
    0.03,
    0.003
  )
  // Two grid vertices inside a pair of faces can be missed even when
  // every outside edge and the shared diagonal follow the pavement.
  checkSupport(
    [
      [-312, 364],
      [-84, 96],
      [340, -68],
    ],
    0.02,
    0.017
  )
})

test('The walking mesh follows Silver Street crossfall through the banks and the Queens’ forecourt', () => {
  checkSupport(
    [
      [-190.00164, 281.06796],
      [-105.11875, 204.77968],
      [-158.84755, 249.95483],
    ],
    0.05
  )
})

test('The Pembroke Street kerbs and slabs follow the crown on both sides of the bend', () => {
  checkSupport(
    [
      [128.66, 172.57],
      [128, 173.06],
      [118.95, 182.69],
      [121.02, 179],
      [113.55, 193.55],
      [114, 193.17],
    ],
    0.03
  )
})

test('Both walks follow the slope around Botolph Lane and the Heycock Wing', () => {
  checkSupport(
    [
      [110.51, 171.57],
      [118.85, 166.59],
      [124.63, 163.94],
      [126.1, 163.9],
      [128.11, 167.98],
      [131.8, 164],
      [132.82, 164.06],
      [134.21, 166.23],
    ],
    0.03
  )
})

test('Raised and dropped pavements meet the grass when viewed from the verge', () => {
  for (const [id, index, x, z, u, v] of [
    ['w3994572', 3, -27.1947, -974.0455, -30.5742, -975.6505], // Hertford Street
    ['w3030381', 3, 1290.4919, -310.6598, 1288.1507, -307.7943], // St Matthew’s Street
  ] as const) {
    const road = region.roads.find((f) => f.id === id)!
    const model = build((k) => {
      // Exercise the real clipping and raycasting without browser texture loads.
      const triangle = k.tri.bind(k)
      k.tri = (a, b, c) => triangle(a, b, c, '#888')
      const edge = k.groundWall?.bind(k)
      if (edge) k.groundWall = (a, b, c, d) => edge(a, b, c, d, '#888')
      terrain(k, () => raisedFootway(road, index, 1, roadSection(road, index), k))
    })
    const eye = new Vector3(x, walkHeight(x, z) + 1.68, z)
    for (const offset of [-0.042, -0.068, -0.097]) {
      const target = new Vector3(u, terrainHeight(u, v) + offset, v)
      const ray = new Raycaster(eye, target.clone().sub(eye).normalize())
      const hit = ray.intersectObject(model, true)[0]
      assert.ok(hit && hit.point.distanceTo(target) < 0.002, id + ' rear edge')
    }
    disposeGroup(model)
  }
})

test('St Andrew’s Street continues across the west setback to the Downing Street corner', () => {
  const road = region.roads.find((way) => way.id === 'w43407810')!
  const { point, half, d } = roadSection(road, 0)
  // The regional mitre extends into the shop pavement for its first 3.5 m.
  for (let s = 0; s <= 57; s += 0.25) {
    const at = (offset: number) => {
      const [x, , z] = point(s / d, half + offset, 0)
      return pavementLift(x, z)
    }
    const back = at(localFootway + 0.02)
    assert.ok(back > (s >= 6 ? 0.06 : 0.025), 'shop side at ' + s)
    assert.ok(Math.abs(at(localFootway - 0.02) - back) < 0.002, 'rear join at ' + s)
    assert.equal(at(-0.2), 0, 'clear carriageway')
  }
  // Shop row, John Lewis door, corner, return and the lawn at Front Slips.
  assert.ok(pavementLift(378.16, 11.67) > 0.04)
  assert.ok(pavementLift(387.448, 31.081) > 0.07)
  assert.ok(pavementLift(398.11, 47.8) > 0.03)
  assert.ok(pavementLift(386.35, 53.05) > 0.03)
  assert.equal(pavementLift(410, 32), 0)
})
