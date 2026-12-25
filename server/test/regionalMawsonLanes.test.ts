import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import blockViews from '../../client/src/geo/regionalBlockViews.json'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit, rigid } from '../../client/src/three/kit'
import {
  alleyYards,
  citadelPosts,
  cornerEast,
  feltonNorth,
  feltonSouth,
  feltonStreet,
  mawsonEast,
  mawsonStreet,
  mawsonWest,
  type Row,
} from '../../client/src/three/regional/mawsonLanes'
import { roadSection } from '../../client/src/three/regional/roadSection'
import { nearest, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const way = (id: string) => region.roads.find((f) => f.id === id)!
const site = region.buildings.find((b) => b.id === 'w134707622')!
const at = (rows: Row[], s: number, column: 1 | 2) => {
  const i = rows.findIndex(([t]) => t >= s),
    [a, b] = [rows[Math.max(0, i - 1)], rows[i]]
  return a === b ? a[column] : a[column] + ((s - a[0]) / (b[0] - a[0])) * (b[column] - a[column])
}

test('Narrow pavements reach the mapped fronts and leave a lane for traffic', () => {
  for (const [id, left, right] of [
    ['w143954796', mawsonWest, mawsonEast],
    ['w4235420', feltonNorth, feltonSouth],
  ] as const) {
    const { point, d } = roadSection(way(id), 0)
    const low = Math.max(left[0][0], right[0][0]) + 1.5,
      high = Math.min(left.at(-1)![0], right.at(-1)![0]) - 1.5
    for (let s = low; s < high; s += 0.5) {
      const kerbs = at(left, s, 1) + at(right, s, 1)
      assert.ok(kerbs > 2.5 && kerbs < 5.7, `${id} at ${s}: ${kerbs}`)
      for (const [side, rows] of [
        [-1, left],
        [1, right],
      ] as const) {
        const kerb = at(rows, s, 1),
          back = at(rows, s, 2)
        assert.ok(back - kerb > 0.17, `${id} at ${s}`)
        const [x, , z] = point(s / d, side * (kerb + 0.1), 0)
        assert.ok(streetClear(x, z, 0.08), `${id} kerb runs into a wall at ${s}`)
      }
    }
  }
  assert.equal(mawsonEast.at(-1)![1], cornerEast[0][1])
})

function solids(paint: (k: Kit) => void) {
  const k = new Kit(),
    signs: string[] = []
  k.sign = (_x, _y, _z, _w, _h, text) => {
    signs.push(text)
  }
  paint(k)
  const ground: Vec2[] = [],
    standing: Vec2[] = []
  const v = new T.Vector3(),
    m = new T.Matrix4()
  for (const mesh of k.finish().children) {
    if (!(mesh instanceof T.Mesh)) continue
    const position = mesh.geometry.getAttribute('position'),
      normal = mesh.geometry.getAttribute('normal')
    for (let n = 0; n < (mesh instanceof T.InstancedMesh ? mesh.count : 1); n++) {
      if (mesh instanceof T.InstancedMesh) mesh.getMatrixAt(n, m)
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i)
        if (mesh instanceof T.InstancedMesh) v.applyMatrix4(m)
        // The tallest pieces are the chimney pots of the range behind 40 Tenison Road.
        const rise = v.y - walkHeight(v.x, v.z)
        assert.ok(Number.isFinite(rise) && rise > -0.6 && rise < 7.4, `${v.x}, ${v.z}: ${rise}`)
        if (rise > 0.12) standing.push([v.x, v.z])
        // Upright faces have their feet below ground, so test level ones alone.
        else if (!(mesh instanceof T.InstancedMesh) && normal.getY(i) > 0.7) {
          assert.ok(rise > -0.12 && rise < 0.06, `paving at ${v.x}, ${v.z}: ${rise}`)
          ground.push([v.x, v.z])
        }
      }
    }
  }
  return { ground, standing, signs }
}

test('Garden walls, posts and the road sign stay behind the kerbs and off every arrival point', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const felton = solids((k) => rigid(k, foundationLevel(site), () => feltonStreet(k, site)))
  const mawson = solids(mawsonStreet)
  const yards = solids(alleyYards)
  const posts = solids(citadelPosts)
  assert.deepEqual(yards.standing, [])
  assert.deepEqual(mawson.signs, ['Except', 'cycles'])
  assert.ok(felton.ground.length > 500 && mawson.ground.length > 500)

  const lane = roadSection(way('w4235420'), 0)
  const axis = lane.point(0, 0, 0),
    end = lane.point(1, 0, 0)
  const dx = (end[0] - axis[0]) / lane.d,
    dz = (end[2] - axis[2]) / lane.d
  for (const [x, z] of felton.standing) {
    const s = (x - axis[0]) * dx + (z - axis[2]) * dz,
      r = (z - axis[2]) * dx - (x - axis[0]) * dz
    if (s < feltonNorth[0][0] || s > 60) continue
    const kerb = at(r < 0 ? feltonNorth : feltonSouth, s, 1)
    assert.ok(Math.abs(r) > kerb + 0.02, `${x}, ${z} stands in the carriageway`)
  }
  for (const road of ['w143954794', 'w143954797', 'w25729786', 'w135028981'])
    for (const [x, z] of [...felton.standing, ...posts.standing, ...mawson.standing])
      way(road)
        .points.slice(1)
        .forEach((b, i) => {
          assert.ok(nearest(x, z, way(road).points[i], b) > 1.1 ** 2, `${road} at ${x}, ${z}`)
        })
  // Arrivals are where the walker stands, not what the camera looks at.
  for (const { id, pos } of blockViews as { id: string; pos: number[] }[])
    for (const [x, z] of [...felton.standing, ...posts.standing, ...mawson.standing])
      assert.ok(Math.hypot(x - pos[0], z - pos[1]) > 0.7, `${id} arrives at ${x}, ${z}`)
})

test('A detached building leaves the street furniture behind', () => {
  const k = new Kit('building')
  mawsonStreet(k)
  feltonStreet(k, site)
  alleyYards(k)
  citadelPosts(k)
  assert.equal(k.finish().children.length, 0)
})
