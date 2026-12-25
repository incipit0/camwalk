import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import type { Marker, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { regionalTreePoint } from '../../client/src/geo/trees'
import { places, placeTrees } from '../../client/src/three/regional/places'
import { formOf } from '../../client/src/three/vegetation/forms'
import { Grove, grow, leafyShape, woodShape } from '../../client/src/three/vegetation/growth'
import { clearHeight } from '../../client/src/three/vegetation/headroom'

const leaf = leafyShape(false)
const outline = leaf.getAttribute('position')
const grove = new Grove()
const material = new T.MeshBasicMaterial()
const matrix = new T.Matrix4()
const point = new T.Vector3()

/** Every corner of the leaves of a regional tree. */
function crown(tree: Marker) {
  grove.clear()
  grow(grove, tree, true)
  const corners: { x: number; z: number; height: number; reach: number }[] = []
  const [x, z] = tree.point
  const ground = terrainHeight(x, z)
  const leaves = grove.leaves.mesh(leaf, material, grove.detail)
  for (let i = 0; i < leaves.count; i++) {
    leaves.getMatrixAt(i, matrix)
    for (let j = 0; j < outline.count; j++) {
      point.fromBufferAttribute(outline, j).applyMatrix4(matrix)
      corners.push({
        x: point.x,
        z: point.z,
        height: point.y - ground,
        reach: Math.hypot(point.x - x, point.z - z),
      })
    }
  }
  return corners
}
const tree = (
  id: number,
  height: number,
  width: number,
  genus?: string,
  at: Vec2 = [-1880, -2420]
): Marker => ({
  id: 'q' + id,
  point: at,
  tags: { height: String(height), diameter_crown: String(width), ...(genus && { genus }) },
})
const max = (values: number[]) => values.reduce((a, b) => Math.max(a, b))
const min = (values: number[]) => values.reduce((a, b) => Math.min(a, b))

test('Surveyed crowns fill their height and stay near their width', () => {
  assert.equal(clearHeight(-1880, -2420, 8), 0, 'The sample stands beside a way')
  for (const [height, width, genus] of [
    [5, 3],
    [7, 5],
    [14, 9],
    [19, 7],
    [18, 9, 'Taxus'],
    [6, 5, 'Taxus'],
    [6, 1.8, 'Carpinus'],
  ] as const) {
    const corners = crown(tree(height * 100 + width, height, width, genus))
    const top = max(corners.map((c) => c.height)),
      reach = max(corners.map((c) => c.reach))
    const label = [height, width, genus].join(' ')
    assert.ok(top > height * 0.95 && top < height * 1.25, label + ' top ' + top)
    assert.ok(reach > width * 0.35 && reach < width * 0.95, label + ' reach ' + reach)
    // A small tree away from paths is no umbrella on a pole.
    if (height < 9) assert.ok(min(corners.map((c) => c.height)) < height * 0.36, label)
  }
})

test('Branches of the planned trees leave the paths and roads clear', () => {
  let near = 0
  for (const marker of placeTrees) {
    const corners = crown(marker)
    const over = corners.filter(({ x, z }) => clearHeight(x, z))
    if (!over.length) continue
    near++
    const low = over.filter(({ x, z, height }) => {
      const level = height + terrainHeight(...marker.point) - terrainHeight(x, z)
      assert.ok(level > 1.5, marker.point + ' hangs to ' + level)
      return level < 2.5
    })
    assert.ok(low.length < corners.length * 0.03, marker.point + ' ' + low.length / corners.length)
  }
  assert.ok(near > 100)
})

test('Only surveyed trees take a form, and a tall dark evergreen is a conifer', () => {
  assert.equal(formOf({}), undefined)
  assert.equal(formOf({ genus: 'Taxus', height: '12' }), undefined)
  const form = (height: number, width: number, genus?: string) => formOf(tree(1, height, width, genus).tags)!
  assert.ok(form(19, 9, 'Taxus').pointed)
  assert.ok(!form(5, 5, 'Taxus').pointed)
  assert.ok(form(9, 9, 'Salix').weeping)
  assert.equal(form(6, 3, 'Trachycarpus').heads, 1)
  // A narrow crown needs more branches to cover its trunk.
  assert.ok(form(20, 7).branches > form(9, 8).branches)
})

test('The distant shapes keep the outline of the near ones', () => {
  for (const [near, far, least] of [
    [woodShape(true), woodShape(true, true), 7],
    [woodShape(false), woodShape(false, true), 2],
    [leafyShape(false), leafyShape(false, 2, 1), 2.9],
  ] as const) {
    assert.ok(near.index!.count / far.index!.count > least)
    near.computeBoundingBox()
    far.computeBoundingBox()
    for (const side of ['min', 'max'] as const)
      assert.ok(near.boundingBox![side].distanceTo(far.boundingBox![side]) < 0.45, side)
    for (const name of ['position', 'normal', 'uv', 'color'])
      assert.ok(far.getAttribute(name).array.every(Number.isFinite), name)
  }
})

test('Each planned tree has its own place, and the sized ones replace a mapped tree', () => {
  for (const [
    i,
    {
      point: [x, z],
    },
  ] of placeTrees.entries())
    for (const {
      point: [a, b],
    } of placeTrees.slice(i + 1))
      assert.ok(Math.hypot(a - x, b - z) > 0.5, 'Two trees at ' + [x, z])
  const mapped = region.trees.map(regionalTreePoint)
  for (const [x, z] of places.get('mappedTrees')!.trees!)
    assert.ok(
      mapped.some(([a, b]) => Math.hypot(a - x, b - z) < 1.2),
      [x, z].join()
    )
})
