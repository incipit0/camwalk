import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Color, Mesh, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import R from '@dimforge/rapier3d-compat'
import {
  bridgeSection,
  forEachTerrainCell,
  riverDatum,
  spawn,
  teamSize,
  terrainGrids,
  terrainHeight,
} from '@camwalk/shared'
import { buildingLevel, foundationLevel, wallFooting } from '../../client/src/three/foundations'
import { city } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { drapeTriangle } from '../../client/src/three/terrainDrape'
import { DrapedSurface } from '../../client/src/three/drapedSurface'
import { absolute, disposeGroup, Kit, rigid, terrain } from '../../client/src/three/kit'
import mcgrath from '../../client/src/three/blocks/w157588872'
import { supportsCitySpawns } from '../../client/src/three/navigation'
import { walkHeight } from '../../client/src/three/walkHeight'
import { coveredWalk, underStorey, walks } from '../../client/src/three/coveredWalks'
import { facadeRing, nearest, streetClear } from '../../client/src/three/streetPlan'

function near(actual: number, expected: number, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected} ± ${tolerance}`)
}

test('Cam datum and nested, gap-free survey cover the whole city with a common diagonal', () => {
  near(riverDatum, 5.38)
  const [outer] = terrainGrids
  assert.ok(outer.x <= -3000 && outer.east >= 3000 && outer.z <= -3000 && outer.south >= 2500)
  let area = 0,
    min = Infinity,
    max = -Infinity
  forEachTerrainCell((x, z, step) => {
    area += step ** 2
    const y = terrainHeight(x, z)
    min = Math.min(y, min)
    max = Math.max(y, max)
  })
  assert.equal(area, (outer.east - outer.x) * (outer.south - outer.z))
  assert.ok(min >= 0 && min < 0.2 && max > 20 && max < 40)
  for (const g of terrainGrids) {
    const { x, z, step: s } = g
    const nw = terrainHeight(x, z),
      ne = terrainHeight(x + s, z),
      sw = terrainHeight(x, z + s),
      se = terrainHeight(x + s, z + s)
    near(terrainHeight(x + 0.75 * s, z + 0.25 * s), 0.25 * nw + 0.5 * ne + 0.25 * se)
    near(terrainHeight(x + 0.25 * s, z + 0.75 * s), 0.25 * nw + 0.5 * sw + 0.25 * se)
  }
  for (const child of terrainGrids.slice(1)) {
    const { step } = terrainGrids[child.parent]
    for (const z of [child.z, child.south]) {
      for (let x = child.x; x < child.east; x += child.step) {
        near(terrainHeight(x, z), terrainHeight(x, z + (z === child.z ? -1 : 1) * 1e-5), 1e-5)
        const u = Math.floor(x / step) * step
        near(
          terrainHeight(x, z),
          terrainHeight(u, z) + ((terrainHeight(u + step, z) - terrainHeight(u, z)) * (x - u)) / step,
          2e-6
        )
      }
    }
    for (const x of [child.x, child.east]) {
      for (let z = child.z; z < child.south; z += child.step) {
        near(terrainHeight(x, z), terrainHeight(x + (x === child.x ? -1 : 1) * 1e-5, z), 1e-5)
      }
    }
  }
})

test('The Ridgeway mound and the Hauser pond have their surveyed relief', () => {
  // Crest, tail and foot of the mound, from the laser survey of December 2019.
  near(terrainHeight(-1848, -1488), 19.83, 0.1)
  near(terrainHeight(-1860, -1482), 18.5, 0.25)
  near(terrainHeight(-1838, -1488), 17.6, 0.15)
  // No barrier remains on the way over it.
  for (let x = -1875; x <= -1836; x++) assert.ok(streetClear(x, -1488, 0.35), `blocked at ${x}`)
  // Bed of both pools and the marsh, below the ramp and the boards.
  assert.ok(terrainHeight(-1900, -516) < 8.6 && terrainHeight(-1884, -511) < 8.6)
  assert.ok(terrainHeight(-1886, -502) < 8.5 && terrainHeight(-1858, -498) < 8.4)
  // The floor of each building beside the pond stays on the outer grid.
  for (const [id, level] of [
    ['w116077923', 10.4],
    ['w116077927', 9.82],
    ['w164365620', 11.14],
    ['w164348339', 9.9],
  ] as const) {
    near(foundationLevel(region.buildings.find((f) => f.id === id)!), level, 0.02)
  }
  for (const [x, z] of [
    [-1875.5, -495],
    [-1890, -508.3],
    [-1870.2, -507.1],
    [-1872, -490],
  ])
    assert.ok(terrainHeight(x, z) > 8.9, `ground under the boards and ramp at ${x},${z}`)
})

test('Draping preserves winding, area, texture coordinates and slope across survey joins', () => {
  type V = [number, number, number] & { uv?: [number, number] }
  const point = (x: number, z: number): V =>
    Object.assign([x, 0.08 + 0.016 * x - 0.003 * z, z] as V, { uv: [x / 2, z / -4] as [number, number] })
  const area = (a: V, b: V, c: V) => (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
  for (const [x, z] of [
    [-152.4, 238.2],
    [-312, 108],
    [-36, 372],
    [432, 400],
    [-512, -512],
    [-1888, -1472],
    [-1840, -480],
  ]) {
    const a = point(x - 6.2, z - 16.3),
      b = point(x + 13.4, z + 11.2),
      c = point(x - 11.1, z + 8.7)
    const original = structuredClone([a, b, c])
    let sum = 0
    drapeTriangle(a, b, c, (p, q, r) => {
      const size = area(p, q, r)
      assert.ok(size > 0)
      sum += size
      const x = (p[0] + q[0] + r[0]) / 3,
        z = (p[2] + q[2] + r[2]) / 3
      near((p[1] + q[1] + r[1]) / 3, terrainHeight(x, z) + point(x, z)[1])
      for (const v of [p, q, r]) {
        near(v.uv![0], v[0] / 2)
        near(v.uv![1], v[2] / -4)
      }
    })
    near(sum, area(a, b, c))
    assert.deepEqual([a, b, c], original)
  }
})

test('Tiled paving shares vertices locally and preserves area, colour and UVs across a four-tile join', () => {
  const paving = new DrapedSurface(true)
  const tint = new Color('#e7cfb6')
  paving.add([188, 0.09, -196], [188, 0.09, -187], [198, 0.09, -191], tint)
  const tiles = [...paving.geometries()]
  assert.equal(tiles.length, 4)
  let area = 0,
    shared = 0
  for (const g of tiles) {
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    const color = g.getAttribute('color')
    const index = g.getIndex()!
    const normals = g.getAttribute('normal')
    assert.ok(normals.normalized && normals.array instanceof Int16Array)
    g.deleteAttribute('normal')
    g.computeVertexNormals()
    const expected = g.getAttribute('normal').array
    assert.equal(normals.array.length, expected.length)
    // Each normal should be within half an int16 step of Three's,
    // allowing for the final float32 write in computeVertexNormals.
    for (let i = 0; i < expected.length; i++) near(normals.array[i] / 32767, expected[i], 0.5 / 32767 + 1e-7)
    assert.ok(index && index.array instanceof Uint16Array)
    shared += index.count - pos.count
    const vertices = new Set<number>()
    for (let j = 0; j < index.count; j += 3) {
      const a = index.getX(j),
        b = index.getX(j + 1),
        c = index.getX(j + 2)
      vertices.add(a).add(b).add(c)
      area +=
        ((pos.getZ(b) - pos.getZ(a)) * (pos.getX(c) - pos.getX(a)) -
          (pos.getX(b) - pos.getX(a)) * (pos.getZ(c) - pos.getZ(a))) /
        2
    }
    assert.equal(vertices.size, pos.count)
    for (const i of vertices) {
      const x = pos.getX(i),
        z = pos.getZ(i)
      near(pos.getY(i), terrainHeight(x, z) + 0.09, 0.00001)
      near(uv.getX(i), x)
      near(uv.getY(i), -z)
      near(color.getX(i), tint.r, 0.00001)
      near(color.getY(i), tint.g, 0.00001)
      near(color.getZ(i), tint.b, 0.00001)
    }
    g.dispose()
  }
  assert.ok(shared > 0)
  near(area, 45, 0.0001)
})

test('Only a level, convex road strip with a continuous material can lose its diagonal', () => {
  type Corner = [number, number, number] & { uv?: [number, number] }
  function strip(end: Corner, changeTint = false) {
    const surface = new DrapedSurface(false)
    const tint = new Color(1, 0, 0)
    surface.add([190, 0, -194], [190, 0, -185], [196, 0, -185], tint)
    if (changeTint) tint.setRGB(0, 0, 1)
    surface.add([190, 0, -194], [196, 0, -185], end, tint)
    tint.setRGB(0, 1, 0)
    const [g] = surface.geometries()
    const colors = g.getAttribute('color')
    near(colors.getX(0), 1)
    near(colors.getZ(colors.count - 1), changeTint ? 1 : 0)
    const count = g.index!.count
    g.dispose()
    return count
  }
  const joined = strip([196, 0, -194])
  const separate = strip([196, 0, -194], true)
  assert.ok(joined < separate)
  assert.equal(strip([196, 0.08, -194]), separate)
  const custom: Corner = [196, 0, -194]
  custom.uv = [3, 2]
  assert.equal(strip(custom), separate)
  assert.equal(strip([197, 0, -182]), strip([197, 0, -182], true))
  assert.equal(strip([191, 0, -190]), strip([191, 0, -190], true))
})

test('A vertical kerb stays upright and meets its pavement along every grid crossing', () => {
  let area = 0
  drapeTriangle([-159, 0, 202], [-159, 0.12, 202], [-131, 0, 202], (a, b, c) => {
    const dy = (v: typeof a) => v[1] - terrainHeight(v[0], v[2])
    for (const p of [a, b, c]) {
      assert.equal(p[2], 202)
      assert.ok(dy(p) >= -1e-6 && dy(p) <= 0.12 + 1e-6)
    }
    area += ((dy(b) - dy(a)) * (c[0] - a[0]) - (dy(c) - dy(a)) * (b[0] - a[0])) * 0.5
  })
  near(area, 28 * 0.12 * 0.5)
})

test('Ground frames, rigid buildings and the waterline compose in world space and restore after a throw', () => {
  const k = new Kit()
  const x = -144,
    z = 223
  near(k.ground(x, z), terrainHeight(x, z))
  assert.throws(
    () =>
      k.at(x, 0, z, Math.PI / 2, () => {
        near(k.ground(4, 2), terrainHeight(x + 2, z - 4))
        throw new Error('interrupt')
      }),
    /interrupt/
  )
  near(k.ground(x, z), terrainHeight(x, z))
  for (const kit of [k, new Kit('building')]) {
    const face = () => kit.tri([x, 0.1, z], [x + 0.5, 0.1, z + 0.5], [x + 0.5, 0.1, z], '#993311')
    terrain(kit, () => {
      absolute(kit, face)
      rigid(kit, 7, face)
      face()
    })
    face()
    const model = kit.finish()
    const heights: number[] = []
    for (const child of model.children) {
      assert.ok(child instanceof Mesh)
      const attr = child.geometry.getAttribute('position')
      for (let i = 0; i < attr.count; i++)
        if (attr.getX(i) === x && attr.getZ(i) === z) heights.push(attr.getY(i))
    }
    heights.sort((a, b) => a - b)
    assert.equal(heights.length, 4)
    near(heights[0], 0.1)
    near(heights[1], 0.1)
    near(heights[2], kit.scope === 'building' ? 0.1 : terrainHeight(x, z) + 0.1)
    near(heights[3], kit.scope === 'building' ? 0.1 : 7.1)
  }
})

test('Foundation heights stay rigid while their footings reach sloping ground', () => {
  const id = 'w148215562'
  const house = city.buildings.find((site) => site.id === id)!
  const level = foundationLevel(house)
  near(level, buildingLevel(id))
  near(level, bridgeSection({ id: 'w148215555' }).height(1))
  const a: [number, number] = [-100, 270],
    b: [number, number] = [-120, 290]
  const footing = wallFooting(a, b, 3, -0.05)
  assert.ok(footing <= -0.05 && footing + 3 < terrainHeight(...a) && footing + 3 < terrainHeight(...b))
})

test('King’s Lane stays clear where the east end of the McGrath Centre spans the path', () => {
  const { lower, exit } = walks[mcgrath.id]
  const { points } = mcgrath.shell(city.buildings.find((f) => f.id === mcgrath.id)!)
  const ring = facadeRing(points, 0.06, lower)
  // The east jamb is within 24 mm of the upper wall, so a straight-edge
  // simplification otherwise spreads floor bands over the opening.
  const i = ring.findIndex((p, j) => nearest(...exit, p, ring[(j + 1) % ring.length]) < 0.01)
  assert.ok(i >= 0)
  const [x, z] = ring[i],
    [u, v] = ring[(i + 1) % ring.length]
  assert.ok(underStorey(mcgrath.id, (x + u) / 2, (z + v) / 2))
  assert.ok(lower.includes(ring[i]) || lower.includes(ring[(i + 1) % ring.length]))
})

test('The McGrath lining follows the widening passage and keeps glazing above the path', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const site = city.buildings.find((f) => f.id === mcgrath.id)!
  const { mouth, exit, clearance } = walks[mcgrath.id]
  const k = new Kit('building')
  coveredWalk(k, mcgrath.id, mcgrath.wall)
  mcgrath.extra(k, site)
  const group = k.finish()
  t.after(() => disposeGroup(group))
  group.updateMatrixWorld()
  const axis = new Vector3(exit[0] - mouth[0], 0, exit[1] - mouth[1])
  const along = axis.clone().normalize()
  const across = new Vector3(-along.z, 0, along.x)
  const start = new Vector3(mouth[0], 1.62, mouth[1])
  const width = (f: number) => {
    const eye = start.clone().addScaledVector(axis, f)
    const dist = (side: number) =>
      new Raycaster(eye, across.clone().multiplyScalar(side)).intersectObject(group)[0].distance
    return dist(-1) + dist(1)
  }
  const west = width(0.05),
    east = width(0.95)
  assert.ok(west > 2.4 && west < 2.9)
  assert.ok(east > 3.5 && east < 4)
  const ray = new Raycaster(start, along, 0, axis.length() + 1)
  for (const height of [0.23, 1.62, clearance - 0.2]) {
    ray.ray.origin.y = height
    assert.equal(ray.intersectObject(group).length, 0)
  }
  ray.ray.origin.set(exit[0], 4.42, exit[1]).addScaledVector(along, 2)
  ray.ray.direction.negate()
  const pane = ray.intersectObject(group)[0]?.object
  assert.ok(pane instanceof Mesh && pane.material.name === 'glass')
})

test('The bottom of every covered passage meets the land without tilting the ceiling', () => {
  for (const [id, walk] of Object.entries(walks)) {
    const floor = buildingLevel(id)
    let count = 0
    const k = new Kit()
    k.box = (_x, y, _z, _w, h) => {
      if (count >= walk.lower.length) return
      const [x, z] = walk.lower[count]
      near(y + h * 0.5, walk.clearance + 0.025)
      assert.ok(floor + y - h * 0.5 < terrainHeight(x, z), id)
      count++
    }
    k.at = () => {}
    coveredWalk(k, id, '#ffffff')
    assert.equal(count, walk.lower.length)
  }
})

test('A replacement city needs a floor at every King’s Parade starting position', async (t) => {
  await R.init()
  const world = new R.World({ x: 0, y: -20, z: 0 })
  t.after(() => world.free())
  world.createCollider(R.ColliderDesc.cuboid(10, 0.1, 10).setTranslation(5, -0.1, -10))
  world.step()
  assert.equal(supportsCitySpawns(world, R), false)
  for (let slot = 0; slot < teamSize; slot++) {
    const { x, z } = spawn('parade', slot)
    world.createCollider(R.ColliderDesc.cuboid(0.55, 0.1, 0.55).setTranslation(x, walkHeight(x, z) - 0.1, z))
    world.step()
    assert.equal(supportsCitySpawns(world, R), slot === teamSize - 1)
  }
  const { x, z } = spawn('parade', 2)
  world.createCollider(R.ColliderDesc.cuboid(0.55, 0.1, 0.55).setTranslation(x, walkHeight(x, z) + 0.11, z))
  world.step()
  assert.equal(supportsCitySpawns(world, R), false)
})
