import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city, type Feature } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { workplacePlan, workplaceStoreys, paintWorkplace } from '../../client/src/three/regional/workplaces'
import { length, nearest, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!
const shared = new WeakSet<Feature['points'][number]>()

function draw(b: Feature, index: number, facade: boolean, ring = b.points) {
  const a = ring[index],
    v = ring[(index + 1) % ring.length],
    w = length(a, v)
  const { h, workplace: plan } = buildingLayout(b, shared, facade ? a : undefined)
  assert.ok(plan, b.id)
  const k = new Kit()
  const finishes = new Set<string>()
  const signs: string[] = [],
    appliances: number[] = []
  let pieces = 0,
    thresholds = 0,
    triangles = 0
  function within(x: number, y: number, z: number) {
    assert.ok(
      Math.abs(x) <= w / 2 + 1e-6 && y >= -1e-6 && y <= h + 1e-6 && Number.isFinite(z),
      `${b.id} [${index}], with frontage ${facade}, outside ${w} x ${h} at ${[x, y, z]}`
    )
    if (y < 2.4) assert.ok(z <= 0.32, b.id)
  }
  k.box = (x, y, z, width, height, depth, material) => {
    assert.ok(Math.min(width, height, depth) > 0, b.id)
    within(x - width / 2, y - height / 2, z + depth / 2)
    within(x + width / 2, y + height / 2, z + depth / 2)
    if (material === 'stone:#aba399') thresholds++
    if (plan.kind === 'fire' && width > 4 && width < 5 && y === height / 2 && height > 4) appliances.push(x)
    finishes.add(material.split(':')[0])
    pieces++
  }
  k.sign = (x, y, z, width, height, text) => {
    signs.push(text)
    within(x - width / 2, y - height / 2, z)
    within(x + width / 2, y + height / 2, z)
  }
  k.tri = (a, b, c) => {
    for (const p of [a, b, c]) within(...p)
    assert.ok((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]))
    triangles++
  }
  paintWorkplace(
    k,
    plan,
    { a, b: v, w, h, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2, yaw: yawOf(a, v) },
    facade
  )
  return { pieces, thresholds, finishes, triangles, signs, appliances }
}

test('Only the Parkside elevation has the four 6 m appliance bays and identified lettering', () => {
  const b = get('w137012438')
  assert.equal(workplaceStoreys(b), undefined)
  const { floors, h } = buildingLayout(b, shared)
  assert.equal(floors, 4)
  assert.equal(h, 12.84)
  assert.equal(workplacePlan(b, 12.84, 4)?.roofRise, 0)
  const front = draw(b, 4, true)
  assert.deepEqual(front.signs, ['CAMBRIDGE FIRE STATION'])
  assert.equal(front.appliances.length, 4)
  assert.equal(front.appliances[3] - front.appliances[0], 18)
  for (const i of [1, 2, 3]) {
    const side = draw(b, i, true)
    assert.equal(side.appliances.length + side.thresholds + side.signs.length, 0)
  }
})

test('The street parade crosses a building tag boundary, leaving unrelated houses and mapped levels alone', () => {
  for (const id of [
    'w134808006',
    'w134808011',
    'w134808010',
    'w134808007',
    'w407494963',
    'w134808009',
    'w134808012',
  ]) {
    const b = get(id)
    assert.equal(workplaceStoreys(b), 3)
    assert.equal(workplacePlan(b, 9.79, 3)?.kind, 'parade')
  }
  const frontage = draw(get('w134808011'), 3, true)
  assert.equal(frontage.thresholds, 1)
  assert.ok(frontage.triangles > 0 && frontage.finishes.has('shopWindow'))
  const b = get('w134808012')
  assert.equal(workplacePlan({ ...b, id: 'w999' }, 9.79, 3), undefined)
  assert.equal(workplacePlan(b, 9.79, 3, [0, 0]), undefined)
  for (const tag of ['house', 'railway', 'college', 'garage', 'school', 'apartments'])
    assert.equal(workplacePlan({ ...b, id: 'w999', tags: { building: tag } }, 9.79, 3), undefined)
})

test('Mitcham’s Corner fanlights, old library reading room and Hobson House have distinct grounded entrances', () => {
  const inn = draw(get('w166369101'), 0, true)
  assert.equal(inn.thresholds, 3)
  assert.ok(inn.triangles > 0 && inn.finishes.has('cafeWindow'))
  const library = draw(get('w135009397'), 2, true)
  assert.equal(library.thresholds, 1)
  assert.ok(library.triangles > 0 && !library.finishes.has('sash'))
  const station = draw(get('w191546289'), 1, true)
  assert.equal(station.thresholds, 1)
  assert.ok(station.finishes.has('portland') && station.finishes.has('lattice'))
  assert.ok(!station.finishes.has('shopWindow'))
})

test('Boat storage faces the Cam even where the street lookup points the other way', () => {
  const river = [...region.water, ...city.water].filter((e) => e.id === 'w304067419' || e.id === 'w169783540')
  const distance = (x: number, z: number) =>
    Math.min(...river.flatMap(({ points: p }) => p.map((a, i) => nearest(x, z, a, p[(i + 1) % p.length]))))
  let total = 0
  for (const b of region.buildings) {
    const plan = workplacePlan(b, 6.74, 2)
    if (!plan?.boat) continue
    const i = plan.boat.edge,
      a = b.points[i],
      v = b.points[(i + 1) % b.points.length]
    const x = (a[0] + v[0]) / 2,
      z = (a[1] + v[1]) / 2,
      dx = (a[1] - v[1]) / length(a, v),
      dz = (v[0] - a[0]) / length(a, v)
    assert.ok(distance(x + dx * 2.5, z + dz * 2.5) < distance(x - dx * 2.5, z - dz * 2.5), b.id)
    assert.equal(plan.river, a)
    const storage = draw(b, i, false)
    assert.ok(storage.pieces >= plan.boat.bays * 9)
    assert.equal(storage.thresholds, 0)
    assert.equal(draw(b, (i + 1) % b.points.length, true).thresholds, 0)
    total++
  }
  assert.equal(total, 26)
})

test('Tank bands continue across sub-1.4 m industrial chords without doors or lights', () => {
  for (const id of ['w359146619', 'w359146643', 'w359146651']) {
    const b = get(id)
    assert.equal(workplacePlan(b, 6.5, 1)?.kind, 'tank')
    for (const i of b.points.keys()) {
      const face = draw(b, i, true)
      assert.equal(face.thresholds, 0)
      assert.ok(face.pieces >= 4 && face.finishes.has('metal') && !face.finishes.has('glass'))
    }
  }
})

test('Commercial details fit real footprint edges. Rear walls have no doors and stay within the geometry budget', () => {
  let pieces = 0,
    baseline = 0,
    buildings = 0
  for (const b of region.buildings) {
    const { floors, workplace: plan } = buildingLayout(b, shared)
    if (!plan) continue
    buildings++
    for (const ring of [b.points, ...(b.holes ?? [])])
      for (const [i, a] of ring.entries()) {
        const w = length(a, ring[(i + 1) % ring.length])
        if (w < 0.01) continue
        const back = draw(b, i, false, ring)
        assert.equal(back.thresholds, 0)
        assert.ok(back.pieces > 0)
        pieces += back.pieces
        if (w >= 1.8)
          baseline +=
            1 +
            (['industrial', 'warehouse'].includes(b.tags.building)
              ? 0
              : 2 * floors * Math.max(1, Math.round(w / 3.18)))
        if (ring === b.points) draw(b, i, true)
      }
  }
  assert.ok(buildings >= 687)
  assert.ok(pieces <= baseline, `${pieces} pieces vs ${baseline} previously`)
})
