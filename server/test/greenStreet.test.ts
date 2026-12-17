import { test } from 'node:test'
import assert from 'node:assert/strict'
import { city, type Vec2 } from '../../client/src/geo'
import { greenFronts } from '../../client/src/geo/greenStreet'
import { addressLabels, physicalPosition, sites } from '../../client/src/geo/mapLabels'
import {
  destinations,
  distance,
  publicApproach,
  resolveWaypoint,
  searchWaypoints,
  walkingRoute,
} from '../../client/src/geo/walkingRoute'
import { occupies, streetClear } from '../../client/src/three/streetPlan'
import { blueBoarShells } from '../../client/src/three/BlueBoar'

test('Blue Boar Court and the individual shops tile the block without duplicate walls or gaps', () => {
  // Each internal edge must occur twice, each external edge once.
  const edges = (ring: Vec2[]) =>
    ring.map((a, i) => [a.join(','), ring[(i + 1) % ring.length].join(',')].sort().join('/'))
  const building = (id: number) => city.buildings.find((b) => b.id === 'w' + id)!
  for (const [id, ...shops] of [
    [166139209, 1288644219, 1288644222, 1288644223, 1288644221],
    [166139210, 1288648570, 1288648571, 1288648583],
  ]) {
    const court = building(id)
    const outline = [...court.points]
    // The 14 Trinity Street rear wall projects past the college outline.
    if (id === 166139210) outline[29] = [54.79, -295.51]
    const walls = [...blueBoarShells(court), ...shops.map(building)].flatMap((b) => edges(b.points))
    const counts = new Map<string, number>()
    for (const wall of walls) counts.set(wall, (counts.get(wall) ?? 0) + 1)
    assert.ok([...counts.values()].every((count) => count <= 2))
    assert.deepEqual(walls.filter((wall) => counts.get(wall) === 1).sort(), edges(outline).sort())
  }
})

// Keep these independent of the generated catalogue so a swapped street
// number or missing tenant cannot silently remove that case from the test.
const addresses: Record<string, string> = {
  Modish: '3',
  'Laird Hatters': '4',
  'Oliver Brown': '5',
  'Harriet Kelsall Bespoke Jewellery': '6-7',
  'Bird and Blend': '8-9',
  'Cambridge Gin Laboratory': '10',
  'Wex Photo Video': '11',
  "Marvin's Sandwiches": '12',
  'Cloud & Co Hairdressers': '14',
  'Goldrush Vintage': '15',
  'Cafe au Chocolat': '16-17',
  CSL: '23',
  'Mercado Central': '24',
  '25 Green Street': '25',
  '26–27 Green Street': '26–27',
  Knoops: '28',
  OSKA: '29',
  'Stoakley & Son bookbinders': '30–31',
  'TK Maxx Green Street entrance': '32',
  'Bill’s': '34–35',
  iOLLA: '36',
  '37 Green Street': '37',
  Yori: '38–39',
  '40 Green Street': '40',
  'White Stuff': '10 Trinity Street',
  'Space NK': '13 Trinity Street',
  'Free People': '14 Trinity Street',
}

test('Green Street searches, door numbers and map labels identify the same frontage', () => {
  assert.deepEqual(greenFronts.map((f) => f.name).sort(), Object.keys(addresses).sort())
  for (const { name, pos, view } of greenFronts) {
    const address = addresses[name]
    const label = address.endsWith(' Street') ? address : address + ' Green Street'
    assert.equal(addressLabels[name] ?? name, label, name)
    const marker = sites.filter((s) => s.name === name)
    assert.equal(marker.length, 1, name)
    assert.deepEqual(physicalPosition(marker[0]), view, name)
    const queries = new Set([name, label])
    if (!address.endsWith(' Street')) for (const n of address.split(/[-–]/)) queries.add(n + ' Green Street')
    for (const query of queries) {
      assert.equal(searchWaypoints(query)[0]?.name, name, query)
      assert.deepEqual(resolveWaypoint('Walk me to ' + query), { name, pos }, query)
    }
  }
})

test('Every Green Street facade has a clear, connected approach outside its building', () => {
  for (const { name, id, pos, view } of greenFronts) {
    const b = city.buildings.find((b) => b.id === id)
    assert.ok(b, name)
    assert.ok(occupies(view[0], view[1], b, 1.6), name)
    assert.ok(streetClear(pos[0], pos[1], 0.45), name)
    assert.deepEqual(publicApproach(view as Vec2), pos, name)
    const route = walkingRoute(destinations.parade, view as Vec2)
    assert.ok(route.length > 1, name)
    assert.ok(distance(route.at(-1)!, pos as Vec2) < 1.5, name)
  }
})

test('Raw Green Street pins lead to the named business even where nearby shops share a parcel', () => {
  // The imported Bill’s node lies inside iOLLA’s outline. Nearest-wall
  // selection alone routes both pins to the same door.
  const names: Record<string, string> = {
    n1937767000: 'Bill’s',
    n2382226141: 'iOLLA',
    n2382226135: 'Bird and Blend',
    n2382226142: 'Cambridge Gin Laboratory',
    n11898342109: 'Wex Photo Video',
    n2382226134: "Marvin's Sandwiches",
    n2021286688: 'Cafe au Chocolat',
    n2021286686: 'Goldrush Vintage',
    n2382226128: 'Cloud & Co Hairdressers',
    n5295736686: 'Laird Hatters',
    n2382226149: 'Modish',
    n302360857: 'Mercado Central',
    n2382226136: 'CSL',
    n634996368: 'Yori',
    n2382226148: 'Harriet Kelsall Bespoke Jewellery',
    n13157848101: 'Knoops',
    n2021286693: 'Free People',
    n2379150438: 'Space NK',
    n2379150451: 'White Stuff',
  }
  for (const [id, name] of Object.entries(names)) {
    const node = city.pois.find((p) => p.id === id)
    assert.ok(node, id)
    assert.deepEqual(publicApproach(node.point), resolveWaypoint(name)?.pos, name)
  }
  assert.notDeepEqual(resolveWaypoint('iOLLA')?.pos, resolveWaypoint("Bill's")?.pos)
})

test('TK Maxx retains the Market Street default and the separate Green Street entrance', () => {
  const market = resolveWaypoint('TK Maxx')
  const green = resolveWaypoint('TK Maxx Green Street')
  assert.ok(market && green)
  assert.equal(market.name, 'TK Maxx')
  assert.equal(green.name, 'TK Maxx Green Street entrance')
  assert.deepEqual(resolveWaypoint('TK Maxx Market Street'), market)
  assert.deepEqual(resolveWaypoint('12–13 Market Street'), market)
  assert.deepEqual(resolveWaypoint('32 Green Street'), green)
  assert.ok(distance(market.pos, green.pos) > 70)
  assert.ok(distance(physicalPosition(market), physicalPosition(green)) > 70)
})
