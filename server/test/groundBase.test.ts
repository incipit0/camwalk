import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { cityBounds, terrainHeight, withinCity } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { bankWalls, groundTiles } from '../../client/src/three/groundBase'
import type { Kit } from '../../client/src/three/kit'
import { texture } from '../../client/src/three/materials'
import { riverBanks } from '../../client/src/three/riverBanks'
import { StaticTiles } from '../../client/src/three/staticTiles'
import { occupies } from '../../client/src/three/streetPlan'
import {
  dryGrass,
  fieldDescriptor,
  inCam,
  terrainMesh,
  type TerrainField,
} from '../../client/src/three/terrainMesh'

test('Logan’s Meadow and Paradise reserve stop at the river without removing the islands', () => {
  for (const [id, x, z] of [
    ['w26431129', 1687.05, -1032.95],
    ['w369860511', 1687.05, -1032.95],
    ['w91787174', -357.206, 1209.18],
    ['w33235131', -565.398, 1310.438],
  ] as const) {
    const f = region.grass.find((f) => f.id === id)!
    assert.ok(inCam(x, z) && occupies(x, z, f), id)
    const dry = dryGrass(f)
    assert.ok(dry.length && !dry.some((part) => occupies(x, z, part)), id)
  }
  for (const id of ['w143469304', 'w195587325']) {
    const f = region.grass.find((f) => f.id === id)!
    assert.equal(dryGrass(f)[0], f)
  }
})

test('Jesus Lock masonry keeps its courses and metre scale across unordered survey cuts', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const repeat = texture('rubble').repeat.x
  const phases = new Map<number, number>()
  const finishes = new Set<string>()
  let triangles = 0
  const walls = bankWalls({
    tri(a, b, c, tint, uv) {
      triangles++
      assert.match(tint, /^rubble:/)
      finishes.add(tint)
      assert.ok(uv)
      const points = [a, b, c]
      for (let i = 0; i < 3; i++) {
        const [x, y, z] = points[i]
        const u = uv[i][0]
        assert.equal(uv[i][1], y)
        const phase = u * repeat
        const shift = phase - (phases.get(x) ?? phase)
        assert.ok(Math.abs(shift - Math.round(shift)) < 1e-8)
        phases.set(x, phase)
        const j = (i + 1) % 3
        const width = Math.hypot(x - points[j][0], z - points[j][2])
        assert.ok(Math.abs(Math.abs(u - uv[j][0]) - width) < 1e-8)
      }
    },
  })
  walls.edge(224.713, -1007.287, 224, -1007.084)
  walls.edge(212.8, -1003.9, 224, -1007.084)
  walls.edge(224.713, -1007.287, 227.222, -1008)
  walls.finish()
  assert.equal(phases.size, 4)
  assert.equal(finishes.size, 2)
  assert.equal(triangles, 12)
})

test('Indexed grass and stone follow the survey and stop at the mapped Cam', () => {
  const [[x, z], [u, v]] = city.bounds
  const layers = {
    grass: { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity, area: 0 },
    pavement: { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity, area: 0 },
  }
  let banks = 0
  const joints = new Map<string, number>()
  function endpoint(x: number, z: number) {
    const key = Math.round(x * 1000) + ',' + Math.round(z * 1000)
    joints.set(key, (joints.get(key) ?? 0) + 1)
  }
  groundTiles(
    (name, { vertices: p, indices }) => {
      assert.ok(p.length / 3 < 65536, 'visual tiles use 16-bit indices')
      const layer = layers[name]
      for (let i = 0; i < p.length; i += 3) {
        layer.left = Math.min(layer.left, p[i])
        layer.right = Math.max(layer.right, p[i])
        layer.top = Math.min(layer.top, p[i + 2])
        layer.bottom = Math.max(layer.bottom, p[i + 2])
      }
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3,
          b = indices[i + 1] * 3,
          c = indices[i + 2] * 3
        const area = ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[c + 2] - p[a + 2]) * (p[b] - p[a])) / 2
        assert.ok(area > 0 && area <= 128, 'short, upward faces')
        layer.area += area
        const x = (p[a] + p[b] + p[c]) / 3,
          z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3
        const y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3
        assert.ok(Math.abs(y - terrainHeight(x, z)) < 0.0001, 'same diagonal as the walking surface')
        assert.ok(!inCam(x, z), 'dry face over water')
      }
    },
    (x, z, u, v) => {
      banks += Math.hypot(x - u, z - v)
      endpoint(x, z)
      endpoint(u, v)
    }
  )
  const { west, east, north, south } = cityBounds
  const { grass, pavement } = layers
  assert.ok(grass.left <= west - 410 && grass.right >= east + 410)
  assert.ok(grass.top <= north - 410 && grass.bottom >= south + 410)
  assert.ok(Math.abs(pavement.left - x) < 0.0001 && Math.abs(pavement.right - u) < 0.0001)
  assert.ok(Math.abs(pavement.top - z) < 0.0001 && Math.abs(pavement.bottom - v) < 0.0001)
  // Independent polygon areas and length from tools/terrain/hydro.py,
  // allowing for millimetre point quantisation and float32 positions.
  assert.ok(Math.abs(pavement.area - 621526.79) < 0.5)
  assert.ok(Math.abs(banks - 15401.6) < 1)
  // Each bank and island must form a closed loop at millimetre precision.
  for (const [point, degree] of joints) assert.equal(degree, 2, point)
})

test('Rapier fields follow both halves of each cell and join the cutouts without gaps', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -9.81, z: 0 })
  try {
    const fields: TerrainField[] = []
    const { vertices, indices } = terrainMesh(true, fields)
    assert.ok(fields.length && fields.length <= 20)
    assert.ok(indices.length / 3 < 50000, 'only river strips require explicit collision triangles')
    const body = world.createRigidBody(R.RigidBodyDesc.fixed())
    world.createCollider(R.ColliderDesc.trimesh(vertices, indices).setDensity(0), body)
    for (const field of fields) world.createCollider(fieldDescriptor(R, field), body)
    world.step()

    const floor = (x: number, z: number) =>
      world.castRay(new R.Ray({ x, y: 100, z }, { x: 0, y: -1, z: 0 }), 150, true)
    function check(x: number, z: number) {
      if (!withinCity(x, z) || inCam(x, z)) return
      // A vertical ray exactly through a grid corner can slip between the
      // faces, even within one field. Look again a few millimetres away.
      const hit = floor(x, z) ?? floor(x + 0.003, z + 0.005)
      assert.ok(hit, `missing ground at ${x},${z}`)
      assert.ok(Math.abs(100 - hit.timeOfImpact - terrainHeight(x, z)) < 0.001, `wrong diagonal at ${x},${z}`)
    }
    for (const { x, z, nx, nz, step } of fields) {
      const west = x - (nx * step) / 2,
        east = x + (nx * step) / 2,
        north = z - (nz * step) / 2,
        south = z + (nz * step) / 2
      for (let u = west; u <= east; u += step) {
        check(u, north)
        check(u, south)
      }
      for (let v = north; v <= south; v += step) {
        check(west, v)
        check(east, v)
      }
      for (let u = west; u < east; u += step * 11)
        for (let v = north; v < south; v += step * 11) {
          check(u + 0.23 * step, v + 0.63 * step)
          check(u + 0.69 * step, v + 0.29 * step)
        }
    }
    // Mill Lane has a one-metre inset between the water and the street.
    // Cross the old field seam and the steepest part of the retaining wall.
    for (let x = -106; x <= -96; x += 0.25) {
      for (let z = 264; z <= 284; z += 0.25) check(x, z)
    }
    // Mathematical, Silver, King's, Clare, Garret Hostel, Trinity and
    // the separate upper reach. Wren and the Bridge of Sighs are outside
    // the punt route and still need a floor for their walking decks.
    const arches: Vec2[] = [
      [-167.5, 198],
      [-144, 234],
      [-231, 24],
      [-236, -112],
      [-243, -205],
      [-250, -296],
      [-100, 317],
    ]
    const crossings: Vec2[] = [
      [-127, -451],
      [-118, -491],
    ]
    const dry: Vec2[] = [
      [-189, 362],
      [-218, 420],
      [-108, 268.8],
      [0, 0],
    ]
    for (const point of arches) assert.ok(inCam(...point) && !floor(...point), String(point))
    for (const point of crossings) assert.ok(inCam(...point) && floor(...point), String(point))
    for (const point of dry) assert.ok(!inCam(...point) && floor(...point), String(point))
  } finally {
    world.free()
  }
})

test('Static ground tiles respect camera depth when the reflection replaces its far plane', () => {
  const tiles = new StaticTiles()
  const geometry = new T.BoxGeometry(12, 1, 12)
  const material = new T.MeshBasicMaterial()
  const near = new T.Mesh(geometry, material)
  const corner = near.clone(),
    distant = near.clone()
  near.position.set(0, 0, -80)
  corner.position.set(355, 0, -300)
  distant.position.set(0, 0, -1100)
  tiles.add(near, corner, distant)
  tiles.updateMatrixWorld(true)

  // Retain a wide projection as in the oblique pass. At a wide FOV
  // the corner can be visible beyond camera.far in radial distance.
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 5000)
  camera.far = 310
  tiles.update(camera)
  assert.deepEqual(
    tiles.children.map((obj) => obj.visible),
    [true, true, false]
  )
  const copy = tiles.clone()
  assert.equal(copy.children.length, 3)
  assert.ok(copy.children.every((child) => child.visible))
  const ray = new T.Raycaster(new T.Vector3(0, 2, -80), new T.Vector3(0, -1, 0))
  assert.equal(ray.intersectObject(tiles, true)[0].object, near)
  tiles.update(new T.OrthographicCamera())
  assert.ok(tiles.children.every((child) => child.visible))
  geometry.dispose()
  material.dispose()
})

test('Queens’ west coping climbs with the bank while the water stain stays level', () => {
  const base = new T.Matrix4()
  const hits = new T.Raycaster()
  const faces: { a: T.Vector3; b: T.Vector3; c: T.Vector3; tint: string }[] = []
  // Collect world-space faces without loading textures or starting WebGL.
  const k = {
    at(x: number, y: number, z: number, yaw: number, paint: () => void) {
      const before = base.clone()
      base.multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
      paint()
      base.copy(before)
    },
    tri(a: T.Vector3Tuple, b: T.Vector3Tuple, c: T.Vector3Tuple, tint: string) {
      const point = (v: T.Vector3Tuple) => new T.Vector3(...v).applyMatrix4(base)
      faces.push({ a: point(a), b: point(b), c: point(c), tint })
    },
    box() {},
  } as unknown as Kit
  riverBanks(k)
  function ray(origin: T.Vector3, direction: T.Vector3) {
    hits.set(origin, direction)
    const hit = new T.Vector3()
    let distance = Infinity
    let tint = ''
    for (const f of faces) {
      if (hits.ray.intersectTriangle(f.a, f.b, f.c, false, hit) && origin.distanceTo(hit) < distance) {
        distance = origin.distanceTo(hit)
        tint = f.tint
      }
    }
    return { distance, tint }
  }
  // Garden wall w148187173, just upstream of Mathematical Bridge.
  const a = new T.Vector3(-172.34, 0, 204.19),
    b = new T.Vector3(-167.29, 0, 211.88)
  const inward = new T.Vector3(a.z - b.z, 0, b.x - a.x).normalize()
  for (const t of [0.23, 0.46, 0.77]) {
    const p = a.clone().lerp(b, t)
    const y = terrainHeight(p.x, p.z)
    assert.ok(y > 0.6, 'measured bank above the water')
    const foot = ray(p.clone().addScaledVector(inward, -1).setY(0.01), inward)
    const wall = ray(
      p
        .clone()
        .addScaledVector(inward, -1)
        .setY(y * 0.6),
      inward
    )
    const lip = ray(p.clone().setY(y + 1), new T.Vector3(0, -1, 0))
    assert.match(foot.tint, /^#(45502a|504130)$/)
    assert.match(wall.tint, /^rubble:/)
    assert.ok(Math.abs(foot.distance - wall.distance) < 0.001)
    assert.ok(Math.abs(lip.distance - (1 - 0.177)) < 0.05)
  }
})
