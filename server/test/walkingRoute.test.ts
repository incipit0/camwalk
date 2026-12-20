import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cityBounds } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { mapPoint, worldPoint } from '../../client/src/geo/atlas'
import {
  destinations,
  distance,
  inCity,
  resolveWaypoint,
  searchWaypoints,
  snapDestination,
  travelIntent,
  walkingRoute,
} from '../../client/src/geo/walkingRoute'
import { streetClear, nearest } from '../../client/src/three/streetPlan'
import { visibleWall } from '../../client/src/three/CitySurface'
import { streetObstacles } from '../../client/src/three/fixtures'
import { radius } from '../../client/src/three/motor'
import { gate, onPembrokeLawn } from '../../client/src/three/pembrokePlan'

const walls = city.walls
  .filter(visibleWall)
  .flatMap((f) => f.points.slice(1).map((b, i) => ({ a: f.points[i], b })))
const { parade, court, bridge, dock } = destinations

test('Every map destination is reachable on foot from every other one', () => {
  for (const [a, start] of Object.entries(destinations))
    for (const [b, end] of Object.entries(destinations)) {
      const route = walkingRoute(start, end)
      assert.deepEqual(route[0], start)
      assert.ok(distance(route.at(-1)!, end) < 2, `${a} to ${b} missed its entrance`)
      // Probe the inside of each run, not just turns and endpoints. Include
      // thin boundary fences, which do not appear in building outlines.
      for (let i = 1; i < route.length; i++) {
        const [x, z] = route[i - 1],
          [u, w] = route[i]
        const samples = Math.max(1, Math.ceil(distance(route[i - 1], route[i]) / 0.2))
        const nearby = walls.filter(
          ({ a, b }) =>
            Math.min(a[0], b[0]) <= Math.max(x, u) + 0.35 &&
            Math.max(a[0], b[0]) >= Math.min(x, u) - 0.35 &&
            Math.min(a[1], b[1]) <= Math.max(z, w) + 0.35 &&
            Math.max(a[1], b[1]) >= Math.min(z, w) - 0.35
        )
        for (let j = 0; j <= samples; j++) {
          const px = x + ((u - x) * j) / samples,
            pz = z + ((w - z) * j) / samples
          if (!streetClear(px, pz, 0.35) || nearby.some(({ a, b }) => nearest(px, pz, a, b) < 0.34 ** 2)) {
            assert.fail(`${a} to ${b} crossed an obstacle at (${px}, ${pz})`)
          }
        }
      }
    }
})

test('Routes use the arch in both directions and cross the Cam by bridge', () => {
  const passes = (path: Vec2[], [x, z]: Vec2) =>
    path.slice(1).some((b, i) => nearest(x, z, path[i], b) < 2 ** 2)
  const entry = walkingRoute(parade, court)
  assert.ok(passes(entry, gate))
  assert.ok(onPembrokeLawn(...entry.at(-1)!))
  assert.ok(passes(walkingRoute(court, dock), gate))
  assert.ok(passes(walkingRoute(parade, [-251, 27]), bridge))
})

test('The directory contains real landmarks and omits invented venues and activities', () => {
  for (const name of [
    'The Lantern Pub',
    'Rooftop Observatory',
    'Cavendish Discovery Hall',
    'prism table',
    'observatory gate',
  ]) {
    assert.equal(resolveWaypoint(name), undefined, name)
    assert.deepEqual(searchWaypoints(name), [], name)
  }
  assert.equal(resolveWaypoint('pub')?.name, 'The Eagle')
  assert.match(resolveWaypoint('Cavendish')?.name ?? '', /Cavendish Laboratory/)
  assert.match(resolveWaypoint('punting')?.name ?? '', /Mill Lane/)
})

test('A clicked waypoint maps back to the same street position after pan and zoom', () => {
  for (const scale of [0.4, 1.4, 7]) {
    const v = { x: 52, z: 112, scale, width: 835, height: 630 }
    for (const point of Object.values(destinations))
      assert.ok(distance(worldPoint(v, mapPoint(v, point)), point) < 1e-8)
  }
})

test('Map and chat travel commands share aliases and street spellings', () => {
  for (const [input, intent, target] of [
    ['Walk me to the market, please!', 'walk', 'market'],
    ["Please walk me to King's Parade", 'walk', 'parade'],
    ['Can you take me to the River Cam?', 'walk', 'dock'],
    ['Teleport me to the chapel', 'teleport', 'chapel'],
    ['Guide me to Pembroke College', 'walk', 'court'],
    ['Auto-walk to the market', 'walk', 'market'],
    ['TELEPORT TO THE RIVER CAM', 'teleport', 'dock'],
    ['Navigate to King’s College Bridge', 'walk', 'bridge'],
  ] as const) {
    assert.equal(travelIntent(input), intent, input)
    assert.deepEqual(resolveWaypoint(input)?.pos, destinations[target], input)
    assert.equal(searchWaypoints(input)[0]?.name, resolveWaypoint(input)?.name)
  }
  assert.equal(resolveWaypoint('walk me to Silver St.')?.name, 'Silver Street')
  assert.equal(resolveWaypoint('Queens Rd')?.name, "Queen's Road")
  assert.equal(resolveWaypoint('Corpus Clock')?.name, 'Corpus Clock')
  assert.equal(travelIntent('How long is the walk to market?'), undefined)
  assert.equal(travelIntent('Pembroke Courtyard'), undefined)
  assert.equal(travelIntent('/pip walk me to the market'), undefined)
  assert.equal(travelIntent('Hey Pip, teleport me to the River Cam'), undefined)
  assert.equal(resolveWaypoint('Walk me to Market ZZZ'), undefined)
  assert.equal(resolveWaypoint('Walk me to'), undefined)
  assert.equal(resolveWaypoint('Trinity'), undefined)
  assert.ok(searchWaypoints('Trinity').length > 1)
})

test('A street number cannot match the last digit of a different address', () => {
  assert.equal(resolveWaypoint('2 King Street')?.name, '13 Weeks')
  assert.ok(!searchWaypoints('2 King Street').some((s) => s.name === 'Flannels'))
  assert.ok(!searchWaypoints('3 King Street').some((s) => s.name === 'King’s Dough'))
  assert.equal(resolveWaypoint('24–32 King Street')?.name, 'Flannels')
  assert.equal(resolveWaypoint('Walk me to 52 Sydney St')?.name, 'Lakeland')
})

test('Pins inside restored King’s Parade shops snap to walkable ground', () => {
  const footprints = new Set(['w134519859', 'w134519864', 'w134519861', 'w134519860', 'w134519862'])
  const shops = city.buildings.filter((b) => footprints.has(b.id))
  assert.equal(shops.length, footprints.size)
  for (const { points, id } of shops) {
    const point = points.reduce<Vec2>(
      ([x, z], [u, w]) => [x + u / points.length, z + w / points.length],
      [0, 0]
    )
    assert.ok(!streetClear(...point), id)
    const target = snapDestination(point)
    assert.ok(target && streetClear(...target, 0.55), id)
    assert.deepEqual(walkingRoute(parade, point).at(-1), target, id)
  }
})

test('Street names select their own approaches, with room past the signs and parked cycles', () => {
  const benet = resolveWaypoint('walk me to Benet St')!
  assert.equal(benet.name, 'Bene’t Street')
  assert.equal(resolveWaypoint('Eagle pub')?.name, 'The Eagle')
  const passage = resolveWaypoint('Senate House Passage')!
  assert.equal(passage.name, 'Senate House Passage')
  const west: Vec2 = [-76, -176.6]
  for (const goal of [benet.pos, passage.pos, west]) {
    const path = walkingRoute(parade, goal)
    assert.ok(distance(path.at(-1)!, goal) < 1)
    for (const { pos, r } of streetObstacles)
      for (let i = 1; i < path.length; i++)
        assert.ok(
          nearest(...pos, path[i - 1], path[i]) > (r + radius + 0.04) ** 2,
          'Obstructed by fixture at ' + pos
        )
  }
})

test('Every mapped street inside the playable region is searchable, including clipped streets', () => {
  const names = new Set(
    [...city.roads, ...region.roads].filter((f) => f.tags.name && f.points.some(inCity)).map((f) => f.tags.name)
  )
  for (const name of names) {
    const target = resolveWaypoint(name)
    assert.ok(target && inCity(target.pos), name)
  }
  for (const name of [
    'Silver Street',
    'Market Hill',
    'Pembroke Street',
    'Hobsons Passage',
    'Mathematical Bridge',
    "Burrell's Walk",
  ]) {
    assert.ok(walkingRoute(parade, resolveWaypoint(name)!.pos).length, name)
  }
})

test('Map search and chat reach the regional landmarks ahead of similarly named streets and car parks', () => {
  for (const [query, name] of [
    ['Cambridge station', 'Cambridge Railway Station'],
    ['Mill Road Mosque', 'Cambridge Central Mosque'],
    ['Computer museum', 'The Centre for Computing History'],
    ['Train station', 'Cambridge Railway Station'],
    ['Botanic Gardens', 'Cambridge University Botanic Garden'],
    ['University Library', 'Cambridge University Library'],
    ['The Fitzwilliam', 'Fitzwilliam Museum'],
    ['West Cambridge', 'West Hub'],
    ['Petersfield', 'Petersfield'],
    ['Newnham', 'Newnham'],
    ['The Kite', 'The Kite'],
    ['Castle Hill', 'Castle Hill'],
  ]) {
    const first = searchWaypoints(query)[0]
    assert.equal(first.name, name)
    assert.deepEqual(resolveWaypoint('Walk me to ' + query), first)
    assert.deepEqual(resolveWaypoint('Teleport to ' + query), first)
  }
})

test('Long navigation replans from the walker’s new position and rejects points beyond the polygon', () => {
  const goal = resolveWaypoint('Cambridge Station')!.pos
  const route = walkingRoute(parade, goal)
  assert.ok(route.length > 3)
  const mid = Math.floor(route.length / 2)
  const resume = walkingRoute(route[mid], goal)
  assert.deepEqual(resume.slice(1), route.slice(mid))
  const offPath = resolveWaypoint('Eddington')!.pos
  const corrected = walkingRoute(offPath, goal)
  assert.deepEqual(corrected[0], offPath)
  assert.ok(distance(corrected.at(-1)!, goal) < 1.5)
  const outside: Vec2 = [cityBounds.east - 1, cityBounds.north + 1]
  assert.ok(!inCity(outside))
  assert.equal(snapDestination(outside), undefined)
  assert.deepEqual(walkingRoute(parade, outside), [])
  assert.deepEqual(walkingRoute(outside, goal), [])
})

test('The route from King’s Parade to the mosque uses Mill Road Bridge across the railway', () => {
  const deck = region.roads.find((f) => f.id === 'w4241931')!
  assert.equal(deck.tags.name, 'Mill Road')
  assert.ok(deck.tags.bridge)
  const [a, b] = [deck.points[0], deck.points.at(-1)!]
  const midpoint: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const path = walkingRoute(parade, resolveWaypoint('Cambridge Central Mosque')!.pos)
  assert.ok(path.slice(1).some((to, i) => nearest(...midpoint, path[i], to) < 5 ** 2))
})

test('Snapping arbitrary pins stays on dry ground or a bridge and rejects invalid coordinates', () => {
  for (let x = -427; x <= 358; x += 31)
    for (let z = -428; z <= 316; z += 31) {
      const target = snapDestination([x, z])
      assert.ok(target && inCity(target) && streetClear(...target, 0.55), 'No safe landing near ' + [x, z])
    }
  assert.ok(distance(snapDestination(bridge)!, bridge) < 1)
  assert.equal(snapDestination([Infinity, 0]), undefined)
  assert.equal(snapDestination([0, NaN]), undefined)
  assert.equal(snapDestination([cityBounds.west - 1, 100]), undefined)
})
