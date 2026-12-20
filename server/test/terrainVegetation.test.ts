import assert from 'node:assert/strict'
import { test } from 'node:test'
import { camDeckHeight, terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { allTrees, regionalBranchRadius, regionalTreePoint } from '../../client/src/geo/trees'
import { groundShadowMesh } from '../../client/src/three/groundShadowMesh'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { regionalDeckHeight } from '../../client/src/three/regional/bridgeDecks'
import { homertonLimes } from '../../client/src/three/regional/homerton'
import { southFurniture } from '../../client/src/three/SouthPaving'
import { inCam } from '../../client/src/three/terrainMesh'
import { trunkFoot, willowClearance } from '../../client/src/three/vegetation/planting'

test('Mapped stems stay on land, including the crowns over Mill Pond and First Island', () => {
  const points = [
    ...allTrees.map((tree) => tree.point),
    ...region.trees.map(regionalTreePoint),
    ...homertonLimes,
  ]
  for (const [x, z] of points) {
    assert.ok(!inCam(x, z), `stem over the Cam at ${x}, ${z}`)
    assert.ok(Number.isFinite(terrainHeight(x, z)))
  }
  assert.equal(inCam(-178, 355), true)
  assert.equal(inCam(-195, 353), false)
})

test('Branches beside elevated paths stop short of the rail and retain the river-facing crown', () => {
  // Unit directions from each stem towards the nearest deck edge, and
  // the distance to that edge in metres. Bearings use +Z as zero.
  for (const [x, z, dx, dz, distance] of [
    [1332.8, -771.5, -0.981, 0.194, 2.08],
    [1335.8, -776.4, -0.981, 0.194, 5.97],
    [1311.4, -737.9, 0.979, -0.205, 4.7],
    [726.1, -926.9, 0.791, 0.611, 6.38],
    [-110.4, 959.4, -0.286, 0.958, 3.95],
  ]) {
    assert.ok(region.trees.some(([a, b]) => a === x && b === z))
    const angle = Math.atan2(dx, dz)
    const spread = regionalBranchRadius(x, z, angle, 7)
    assert.ok(spread > distance / 2 && spread < distance - 0.35)
    assert.equal(regionalDeckHeight(x + dx * spread, z + dz * spread), undefined)
    assert.notEqual(regionalDeckHeight(x + dx * (distance + 0.1), z + dz * (distance + 0.1)), undefined)
    assert.equal(regionalBranchRadius(x, z, angle, 1), 1)
  }
  assert.equal(regionalBranchRadius(1332.8, -771.5, Math.PI / 2, 4.6), 4.6)
})

test('A leaning, flared trunk reaches the downhill side of the planted bank', () => {
  for (const [x, z] of [
    [-191, 319],
    [-195, 353],
    [-248.5, 33],
    [18, -342],
  ]) {
    const girth = 0.45,
      lean = 0.15
    const base = trunkFoot(x, z, girth, lean)
    assert.ok(base > terrainHeight(x, z) - 1)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const r = 2 * girth
      const ground = terrainHeight(x + r * Math.cos(a), z + r * Math.sin(a))
      assert.ok(base + r * lean < ground)
    }
  }
})

test('Willow trails clear the water datum, bank and path by the Xu Zhimo memorial', () => {
  assert.equal(inCam(-230, 29), true)
  assert.equal(willowClearance('t1836', -230, 29), 0.3)
  assert.equal(willowClearance('t1836', -248, 32), terrainHeight(-248, 32) + 0.3)
  assert.equal(willowClearance('t1836', -250, 32), terrainHeight(-250, 32) + 4.2)
})

test('Contact shadows follow the bank, preserve their gradient and stop at the Cam', () => {
  const shadows = groundShadowMesh()
  shadows.band(
    [
      [-205, 319],
      [-180, 319],
    ],
    0.8,
    0.5,
    false
  )
  shadows.oval(-191, 319, 2.41, 2.03, 0.32)
  const tiles = shadows.finish()
  let count = 0,
    gradient = false
  for (const tile of tiles) {
    const positions = tile.getAttribute('position')
    const shades = tile.getAttribute('shade')
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        z = positions.getZ(i)
      const lift = pavementLift(x, z)
      const y = terrainHeight(x, z) + (lift > 0 ? lift + 0.004 : -0.004)
      assert.ok(!inCam(x, z))
      assert.ok(Math.abs(positions.getY(i) - y) < 0.0001)
      const strength = shades.getX(i)
      assert.ok(strength >= 0 && strength < 0.51)
      if (strength > 0.01 && strength < 0.31) gradient = true
    }
    const indices = tile.getIndex()!
    for (let i = 0; i < indices.count; i += 3) {
      const a = indices.getX(i),
        b = indices.getX(i + 1),
        c = indices.getX(i + 2)
      const x = (positions.getX(a) + positions.getX(b) + positions.getX(c)) / 3
      const y = (positions.getY(a) + positions.getY(b) + positions.getY(c)) / 3
      const z = (positions.getZ(a) + positions.getZ(b) + positions.getZ(c)) / 3
      assert.ok(!inCam(x, z))
      assert.ok(y > terrainHeight(x, z) - 0.008)
      count++
    }
    tile.dispose()
  }
  assert.ok(count > 14)
  assert.ok(gradient)
})

test('The Silver Street lamp shadows stay on the deck even over a water cell', () => {
  const shadows = groundShadowMesh()
  shadows.oval(-151, 235, 0.67, 0.59, 0.54)
  shadows.oval(-133, 227, 0.67, 0.59, 0.54)
  let contacts = 0
  for (const tile of shadows.finish()) {
    const position = tile.getAttribute('position')
    const shade = tile.getAttribute('shade')
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        z = position.getZ(i)
      const deck = camDeckHeight(x, z)
      assert.ok(deck !== undefined)
      assert.ok(Math.abs(position.getY(i) - deck - Math.max(0.008, pavementLift(x, z)) - 0.004) < 0.0001)
      if (shade.getX(i) > 0.5) contacts++
    }
    tile.dispose()
  }
  assert.equal(contacts, 2)
})

test('Silver Street parapets, benches and cart use the fixture height above the deck', () => {
  const shadows = groundShadowMesh()
  const sites = southFurniture.filter((item) => 'absolute' in item && item.absolute)
  assert.ok(sites.length > 0)
  for (const site of sites) shadows.fixture(site)
  shadows.fixture({ pos: [-145, 230], r: 0.1, h: 8, absolute: true })
  shadows.fixture({ pos: [18, -342], r: 0.1, h: 3.1 })
  const contacts: number[][] = []
  for (const tile of shadows.finish()) {
    const p = tile.getAttribute('position')
    const shade = tile.getAttribute('shade')
    for (let i = 0; i < p.count; ++i) {
      if (shade.getX(i) > 0.38) contacts.push([p.getX(i), p.getY(i), p.getZ(i)])
    }
    tile.dispose()
  }
  assert.equal(contacts.length, sites.length)
  for (const {
    pos: [x, z],
  } of sites) {
    const deck = camDeckHeight(x, z)!
    assert.ok(contacts.some(([a, y, b]) => Math.hypot(a - x, b - z) < 0.001 && y - deck > 0.08))
  }
})
