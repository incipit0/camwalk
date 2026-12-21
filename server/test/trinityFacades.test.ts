import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3 } from 'three'
import { city, type Vec2 } from '../../client/src/geo'
import chambers from '../../client/src/three/blocks/w1099847936'
import { courtWindow } from '../../client/src/three/blocks/laneWindows'
import angel from '../../client/src/three/blocks/w680923107'
import { shopFacades, shopWall } from '../../client/src/three/trinityShops'
import { Kit } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { shopReveal } from '../../client/src/three/trinityReveal'
import { westShops, westShopTrim } from '../../client/src/three/trinityWest'

test('Both halves of a Great Court head face the lane and shade each reveal inward', () => {
  const k = new Kit()
  let curve = 0,
    face = 0
  k.tri = (a, b, c, tint, _uv, shade) => {
    const normal = new Vector3(...b).sub(new Vector3(...a)).cross(new Vector3(...c).sub(new Vector3(...a)))
    assert.ok(normal.lengthSq() > 1e-12, tint)
    if (!shade) {
      assert.ok(normal.z > 0)
      face++
      return
    }
    if (new Set([a[2], b[2], c[2]]).size !== 2 || Math.abs(normal.z) > 1e-8) return
    if (Math.abs(normal.x) < 1e-8) return
    assert.ok(normal.y < 0)
    const depth = [a[2], b[2], c[2]]
    for (let i = 0; i < depth.length; i++) {
      const inside = depth[i] === Math.min(...depth)
      assert.equal(shade[i] === Math.min(...shade), inside)
    }
    curve++
  }
  courtWindow(k, 0, 0, 1.804, 2, 0.545)
  assert.ok(face > 0 && curve > 0)
})

test('The side of No. 38 belongs to Angel Court and has a single street plate', () => {
  const a: Vec2 = [35.15, -254.96],
    b: Vec2 = [41.42, -253.42]
  const w = length(a, b),
    yaw = yawOf(a, b)
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  for (const id of ['w1288738587', 'w680923107']) {
    const wall = city.buildings.find((f) => f.id === id)!
    for (const p of [a, b])
      assert.ok(
        wall.points.some((q) => length(q, p) < 0.001),
        id
      )
  }
  const k = new Kit(),
    plates: string[] = []
  k.sign = (_x, _y, _z, _w, _h, text) => {
    plates.push(text)
  }
  assert.ok(shopWall('w1288738587', x, z, yaw))
  assert.ok(angel.facade(k, { a, b, w, h: 10.16, yaw, x, z }))
  assert.deepEqual(plates, ['TRINITY LANE'])
})

test('Splayed shop reveals face into the opening and the soffit faces down', () => {
  const k = new Kit()
  const counts = { left: 0, right: 0, lintel: 0 }
  k.tri = (a, b, c, tint, _uv, shade) => {
    assert.equal(tint, '#656565')
    assert.deepEqual(
      shade,
      [a, b, c].map((p) => (p[2] === 0.075 ? 0.2 : 1))
    )
    const normal = new Vector3(...b).sub(new Vector3(...a)).cross(new Vector3(...c).sub(new Vector3(...a)))
    if (normal.y) {
      assert(normal.y < 0)
      counts.lintel++
    } else {
      assert(normal.x * a[0] < 0)
      assert(normal.z > 0)
      counts[a[0] < 0 ? 'left' : 'right']++
    }
  }
  shopReveal(k, 0, [0.51, 0.075], [0.74, 0.362], 2.72, '#656565', 0.2)
  assert.deepEqual(counts, { left: 2, right: 2, lintel: 2 })
})

test('The 4–6 Trinity Street elevation has six casements per floor and three attic lights', () => {
  const k = new Kit()
  const rows = [0, 0, 0]
  k.box = (_x, y, _z, width, height, depth, finish) => {
    assert(width > 0 && height > 0 && depth > 0)
    if (y > 4 && finish.startsWith('glass:')) rows[y < 7 ? 0 : y < chambers.eaves ? 1 : 2]++
  }
  const { points } = city.buildings.find((b) => b.id === chambers.id)!
  const a = points[points.length - 1],
    b = points[0]
  assert(
    chambers.facade(k, {
      a,
      b,
      w: length(a, b),
      h: chambers.eaves,
      yaw: yawOf(a, b),
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
    })
  )
  assert.deepEqual(rows, [6, 6, 3])
})

test('The display at 38 sweeps round Trinity Lane and its recessed door stays clear of the panes', () => {
  const g = shopFacades.find((s) => s.file === '38')!.create()
  const pos = g.getAttribute('position')
  const a: Vec2 = [41.42, -253.42],
    b: Vec2 = [42.92, -259.35]
  const w = length(a, b),
    dx = (b[0] - a[0]) / w,
    dz = (b[1] - a[1]) / w
  const highlights: number[][] = []
  const entry: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - a[0],
      z = pos.getZ(i) - a[1],
      y = pos.getY(i)
    const t = (dx * x + dz * z) / w,
      depth = dx * z - dz * x
    if (Math.abs(y - 0.708) < 0.001 && t < 0.45) highlights.push([t, depth])
    if (y >= 2.31 || y < 0.07) continue
    if (t > 0.475 && t < 0.66) entry.push(depth)
    else if (t > 0.118) assert.ok(depth > 0.19)
  }
  g.dispose()
  assert.ok(entry.length > 5 && entry.every((d) => d > 0.04 && d < 0.06))
  const start = highlights[0][1]
  assert.ok(start > 0.02 && start < 0.08)
  assert.ok(highlights.at(-1)![1] - start > 0.14)
  for (const [i, [u, z]] of highlights.entries()) {
    if (i) assert.ok(u >= highlights[i - 1][0] - 1e-5 && z >= highlights[i - 1][1] - 1e-5)
  }
})

test('The curved display at 35 Trinity Street sweeps continuously onto a flat main window', () => {
  const geometry = westShops.find((shop) => shop.file === 'aesop')!.create()
  const pos = geometry.getAttribute('position')
  const a: Vec2 = [42.92, -259.35],
    b: Vec2 = [46.88, -275.33]
  const dx = (b[0] - a[0]) / length(a, b),
    dz = (b[1] - a[1]) / length(a, b)
  const stations = new Map<number, number>()
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getY(i) - 0.4) > 0.001) continue
    const x = pos.getX(i) - a[0],
      z = pos.getZ(i) - a[1]
    const along = x * dx + z * dz
    if (along > 0.8 * length(a, b)) stations.set(along, z * dx - x * dz)
  }
  geometry.dispose()
  const samples = [...stations].sort(([a], [b]) => a - b)
  assert(samples.length >= 6)
  assert(samples.at(-1)![1] - samples[0][1] > 0.2)
  let previous = Infinity
  for (let i = 1; i < samples.length; i++) {
    const slope = (samples[i][1] - samples[i - 1][1]) / (samples[i][0] - samples[i - 1][0])
    assert(slope >= -0.001 && slope <= previous + 0.001)
    previous = slope
  }
  assert(Math.abs(previous) < 0.001)
})

test('The upper sills at 35–37 meet the wall and the coat rails sit behind the glass', () => {
  const k = new Kit()
  const boxes: Parameters<Kit['box']>[] = []
  k.sign = () => {}
  k.box = (...box) => {
    boxes.push(box)
  }
  westShopTrim(k)
  // The upper photographs sit 94 mm in front of the masonry.
  const sills = boxes.filter(([, y, , w, , , finish]) => y > 4 && w < 2 && finish.startsWith('portland:'))
  assert.equal(sills.length, 14)
  for (const [, , z, , , d] of sills) assert.ok(z - d / 2 <= 0 && z + d / 2 > 0.094)

  // The hanging Aēsop sign and empty projecting brackets are fixed to
  // piers. Do not plant a support on a window or inside the iron guards.
  const arms = boxes.filter(([, y, , width, , depth]) => y > 4 && y < 6 && depth >= 1 && width < 0.1)
  assert.equal(arms.length, 5)
  for (const [x, , , width] of arms) {
    for (const [centre, , , span] of sills) assert.ok(Math.abs(x - centre) > (width + span) / 2)
  }

  const pane = boxes.find(([x, , , , , , finish]) => x > 5 && x < 6 && finish.startsWith('plateGlass:'))!
  const rails = boxes.filter(([, , , , , , finish]) => finish === 'metal:#997854')
  assert.equal(rails.length, 2)
  for (const [x, , z, w, , d] of rails) {
    assert.ok(Math.abs(x - pane[0]) + w / 2 < pane[3] / 2)
    assert.ok(z - d / 2 > 0.045 && z + d / 2 < pane[2] - pane[5] / 2)
  }
})
