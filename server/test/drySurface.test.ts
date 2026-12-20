import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Group, Scene } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { build, disposeGroup, terrain, type Kit } from '../../client/src/three/kit'
import { DistrictStream } from '../../client/src/three/districtStream'
import { districtBytes } from '../../client/src/three/districtReserve'
import { DrySurface, paintDrop } from '../../client/src/three/drySurface'
import { followSurface } from '../../client/src/three/avatarSteps'

const x = 640,
  z = 230,
  floor = terrainHeight(x, z)
const drop = (scene: Scene) => Math.round(1000 * paintDrop(scene, x, z, floor))
const paint = (k: Kit, y: number) =>
  terrain(k, () =>
    k.at(x, 0, z, 0.43, () =>
      k.convexGround(
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ],
        y,
        '#8c8c72'
      )
    )
  )

test('Only mounted terrain contributes through district retention, ancestor removal and scene changes', () => {
  const scene = new Scene(),
    other = new Scene(),
    stream = new DistrictStream()
  const base = build((k) => {
    k.tileGround = true
    paint(k, -0.046)
  })
  const district = { distance: () => 0, paint: (k: Kit) => paint(k, -0.017) }
  const keep = new Set([district])
  stream.select(keep)
  stream.buildPending(Infinity)
  const model = stream.root.children[0]
  scene.add(stream.root)
  assert.equal(drop(scene), 0)
  scene.add(base)
  assert.equal(drop(scene), -17)
  stream.select(new Set(), undefined, keep)
  assert.equal(drop(scene), -46)
  stream.select(keep)
  assert.equal(stream.root.children[0], model)
  assert.equal(drop(scene), -17)
  other.add(stream.root)
  assert.equal(drop(scene), -46)
  assert.equal(drop(other), 0)
  other.add(base)
  assert.equal(drop(scene), 0)
  assert.equal(drop(other), -17)
  stream.dispose()
  assert.equal(drop(other), -46)
  other.remove(base)
  disposeGroup(base)
  assert.equal(drop(other), 0)
})

test('Arrivals and higher paths attach immediately while jumps release the painted ground smoothly', () => {
  const scene = new Scene(),
    ground = new Group()
  new DrySurface().finish(ground, true)
  scene.add(ground)
  const p = { x, y: floor, z, yaw: 0, pitch: 0 }
  const step = 1 / 60
  const drop = followSurface(scene, p, floor, undefined, step)
  assert.equal(drop, -0.1)
  assert.equal(followSurface(scene, p, floor, 0, step), -2 * step)
  assert.equal(followSurface(scene, { ...p, seated: true }, floor, drop, step), 0)
  const higher = floor + 0.12
  assert.equal(followSurface(scene, { ...p, y: higher }, higher, drop, step), 0)
  const above = { ...p, y: floor + 0.22 }
  assert.equal(followSurface(scene, above, floor, drop, step), drop + 2 * step)
  assert.equal(followSurface(scene, above, floor, undefined, step), 0)
  assert.equal(p.y, floor)
})

test('A ramp follows its highest paint while raised support, ponds and broad crossing decks mask the base', () => {
  const scene = new Scene(),
    base = new Group()
  const layer = new DrySurface()
  const a = x - 1,
    b = x + 1,
    l = z - 1,
    r = z + 1
  layer.tri([a, -0.037, l], [b, -0.037, l], [x, 0.017, r], 'pavement')
  layer.tri([a, 0, l], [b, 0, l], [x, 0, r], 'marking')
  layer.finish(base, true)
  scene.add(base)
  assert.equal(drop(scene), -10)
  // Walking crowds query from their own group in the scene. This ramp
  // crosses two cells and owns one triangle plus two count/index pairs.
  assert.equal(districtBytes(base), 9 * Float32Array.BYTES_PER_ELEMENT + 4 * Int32Array.BYTES_PER_ELEMENT)
  const crowd = new Group()
  scene.add(crowd)
  assert.equal(paintDrop(crowd, x, z, floor), paintDrop(scene, x, z, floor))
  scene.remove(crowd)
  assert.equal(paintDrop(crowd, x, z, floor), 0)
  assert.equal(paintDrop(scene, x, z, floor + 0.035), 0)
  assert.equal(paintDrop(scene, x + 3, z, terrainHeight(x + 3, z)), -0.1)
  for (const [name, y] of [
    ['water', -0.025],
    ['flags', 0.031],
    ['tactile', 0.021],
  ] as const) {
    const cover = new DrySurface(),
      root = new Group()
    cover.tri([a, y, l], [b, y, l], [x, y, r], name)
    cover.finish(root, false)
    scene.add(root)
    assert.equal(drop(scene), 0)
    scene.remove(root)
    assert.equal(drop(scene), -10)
  }
})
