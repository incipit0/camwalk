import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { Kit } from '../../client/src/three/kit'
import { preloadSurfaceColours } from '../../client/src/three/materials'
import { branchCard, clump, foliage, leafyShrub } from '../../client/src/three/plants'
import { hedge, pantileUV } from '../../client/src/three/regional/placeParts'
import { thicket } from '../../client/src/three/regional/ruralParts'
import { slopeLength, tiled } from '../../client/src/three/regional/wellbrookParts'

type P3 = [number, number, number]
type Face = { at: P3[]; finish: string; uv?: Vec2[] }

/** Records the triangles that a painter hands to the Kit. */
class Faces extends Kit {
  seen: Face[] = []
  override tri(...args: Parameters<Kit['tri']>) {
    const [a, b, c, finish, uv] = args
    assert.ok([a, b, c, uv ?? []].flat(2).every(Number.isFinite), finish)
    this.seen.push({ at: [a, b, c] as P3[], finish, uv: uv as Vec2[] | undefined })
    return super.tri(...args)
  }
  of(finish: string) {
    return this.seen.filter((f) => f.finish.startsWith(finish + ':'))
  }
}
const painted = (paint: (k: Faces) => void) => {
  const k = new Faces()
  paint(k)
  return k
}

test('One triangle holds a leafy branch and keeps the picture in place', () => {
  const [face, ...more] = painted((k) => branchCard(k, (x, y) => [x, y, 0], '#fff')).seen
  assert.equal(more.length, 0)
  // Each corner takes the picture at its own place, so the branch does not shift or stretch.
  face.at.forEach(([x, y], i) => {
    assert.ok(Math.abs(face.uv![i][0] - x) < 1e-9 && Math.abs(face.uv![i][1] - y) < 1e-9)
  })
})

test('Shrubs and grass clumps stay cheap, on the ground and within their size', () => {
  const shrub = painted((k) =>
    leafyShrub(k, [4, 2, -3], 1.2, 0.95, foliage('#5f7b3c'), { cards: 35, sides: 5 })
  )
  assert.equal(shrub.of('foliage').length, 15)
  assert.equal(shrub.of('xuLeaves').length, 35)
  const grass = painted((k) => clump(k, [4, 2, -3], 0.7, 0.6, '#d9c79d', { cards: 16 }))
  assert.equal(grass.of('blades').length, 16)
  for (const { at } of [...shrub.of('foliage'), ...grass.seen])
    for (const [x, y, z] of at) {
      assert.ok(Math.hypot(x - 4, z + 3) < 0.8, 'spread ' + [x, z])
      assert.ok(y > 1.9 && y < 3, 'height ' + y)
    }
})

test('A shared hedge has a leafy core and leafy ends', () => {
  const line: Vec2[] = [
      [-1900, -1000],
      [-1888, -1000],
    ],
    hedge = painted((k) => thicket(k, line, 1.2, 1.8))
  assert.ok(hedge.of('foliage').length > 0)
  assert.equal(hedge.of('grass').length, 0)
  const cards = hedge.of('xuLeaves')
  for (const [x, way] of [
    [-1900, -1],
    [-1888, 1],
  ]) {
    const beyond = cards.filter(({ at }) => at.some((p) => (p[0] - x) * way > 0.3))
    assert.ok(beyond.length >= 6, `${beyond.length} sprays at ${x}`)
  }
  // Metric coordinates keep the leaves one size along the whole core.
  for (const { at, uv } of hedge.of('foliage').slice(0, 40)) {
    const long = Math.hypot(...at[0].map((v, i) => v - at[1][i])),
      flat = Math.hypot(uv![0][0] - uv![1][0], uv![0][1] - uv![1][1])
    assert.ok(flat > long * 0.5 && flat < long * 2, `${flat} for ${long} m`)
  }
})

// Loose lengths show dark joints and steps in a clipped hedge.
test('A clipped hedge is one closed piece round its bends', () => {
  const height = 1.2,
    depth = 0.6
  const k = painted((k) =>
    hedge(
      k,
      [
        [0, 0],
        [6, 0],
        [6, 5],
      ],
      height,
      depth
    )
  )
  const open = new Set<string>()
  for (const { at } of k.of('foliage')) {
    const [a, b, c] = at.map((p) => new T.Vector3(...p))
    const up = new T.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).y
    const y = (x: number, z: number, v: number) => v - k.ground(x, z)
    if (at.every(([x, v, z]) => y(x, z, v) > height * 0.93)) assert.ok(up > 0, 'The top faces up')
    for (const [x, v, z] of at) {
      assert.ok(y(x, z, v) < height + 0.01, 'height ' + y(x, z, v))
      assert.ok(x > -0.01 && x < 6 + depth && z > -depth && z < 5.01, 'spread ' + [x, z])
    }
    // Neighbours run along a shared edge in opposite directions.
    at.forEach((p, i) => {
      const q = at[(i + 1) % 3]
      if (!open.delete(q + ' ' + p)) open.add(p + ' ' + q)
    })
  }
  const foot = ([x, v, z]: number[]) => v < k.ground(x, z) - 0.1
  assert.ok(open.size > 0)
  for (const edge of open)
    assert.ok(
      edge.split(' ').every((p) => foot(p.split(',').map(Number))),
      'gap ' + edge
    )
})

test('Tiles stay upright and match when a slope starts at its ridge', () => {
  const gutter: P3[] = [
      [0, 5, 3],
      [6, 5, 3],
      [6, 8, 0],
      [0, 8, 0],
    ],
    ridge: P3[] = [gutter[2], gutter[3], gutter[0], gutter[1]]
  const heights = (corners: P3[], full?: number) => {
    const found = new Map<number, number>()
    for (const { at, uv } of painted((k) => tiled(k, corners, undefined, full)).seen)
      at.forEach(([, y], i) => found.set(y, uv![i][1]))
    return found
  }
  const up = heights(gutter),
    down = heights(ridge)
  assert.ok(up.get(8)! > up.get(5)!)
  for (const y of [5, 8]) assert.ok(Math.abs(up.get(y)! - down.get(y)!) < 1e-9)
  // A short valley slope takes its courses from the long slope beside it.
  const full = slopeLength(3, 3, 0),
    short = heights(
      [
        [6, 8, 0],
        [0, 8, 0],
        [3, 6.5, 1.5],
      ],
      full
    )
  assert.ok(Math.abs(short.get(8)! - up.get(8)!) < 1e-9)
  assert.ok(Math.abs(short.get(6.5)! - (up.get(5)! + up.get(8)!) / 2) < 1e-9)
})

test('One roll of a pantiled roof takes one column of the scan', () => {
  const [u, v] = pantileUV(0, 0)
  assert.ok(Math.abs(pantileUV(11, 0)[0] - u - 3.2) < 1e-9)
  assert.equal(pantileUV(3, 0)[1], v)
  assert.ok(pantileUV(0, 1)[1] > v)
})

test('Leaves and pantiles are not part of the opening download', (t) => {
  const files: string[] = []
  t.mock.method(T.TextureLoader.prototype, 'load', (url: string) => {
    files.push(url)
    return new T.Texture()
  })
  preloadSurfaceColours()
  assert.ok(files.some((file) => file.includes('slate-diff')))
  assert.deepEqual(
    files.filter((file) => /foliage|pantile/.test(file)),
    []
  )
  const shipped = readdirSync(new URL('../../client/public/materials/', import.meta.url))
  for (const name of ['foliage', 'pantile'])
    for (const kind of ['diff', 'normal', 'rough']) assert.ok(shipped.includes(`${name}-${kind}.jpg`))
})
