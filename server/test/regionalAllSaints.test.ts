import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import {
  archRing,
  archTop,
  decorated,
  plate,
  windowHole,
  type Arch,
  type Pt,
} from '../../client/src/three/regional/bodleyMasonry'
import flats, { bays, profile, rooflights } from '../../client/src/three/blocks/w172315107'
import { flatsGarden as garden } from '../../client/src/three/regional/jesusLanePlan'
import church, {
  axis,
  boundary,
  corner,
  eastWindow,
  lucarnes,
  naveWindows,
  spireAt,
  stair,
  tower,
} from '../../client/src/three/blocks/w93900071'
import { length, nearest, occupies, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const area = (ring: Pt[]) =>
  Math.abs(
    ring.reduce((sum, [x, y], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      return sum + x * v - y * u
    }, 0) / 2
  )

type Face = { points: Vector3[]; normal: Vector3; finish: string }
function capture(model: typeof church, scope: 'building' | 'district') {
  const k = new Kit(scope)
  const base = () => (k as unknown as { base: Matrix4 }).base
  const faces: Face[] = [],
    boxes: { point: Vector3; size: number; finish: string }[] = []
  let triangles = 0,
    ground = false
  k.place = (level, paint) => {
    const before = ground
    ground = level === true
    paint()
    ground = before
  }
  k.tri = (a, b, c, finish, uv) => {
    triangles++
    for (const v of [a, b, c, ...(uv ?? [])]) assert.ok(v.every(Number.isFinite))
    if (ground) return
    const points = [a, b, c].map((v) => new Vector3(...v).applyMatrix4(base()))
    const normal = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]))
    assert.ok(normal.length() > 1e-9, finish)
    faces.push({ points, normal: normal.normalize(), finish })
  }
  k.box = (x, y, z, w, h, d, finish) => {
    triangles += 12
    assert.ok(Math.min(w, h, d) > 0, finish)
    assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
    if (!ground)
      boxes.push({ point: new Vector3(x, y, z).applyMatrix4(base()), size: Math.max(w, h, d), finish })
  }
  k.cyl = (_x, _y, _z, a, b, h, _finish, sides = 12) => {
    triangles += sides * 4
    assert.ok(Math.max(a, b) > 0 && h > 0)
  }
  k.rod = (_x, _y, _z, _u, _v, _w, _r, _finish, sides = 8) => {
    triangles += sides * 4
  }
  k.ball = () => {
    triangles += 80
  }
  k.sign = () => assert.fail('No lettering has been verified here')
  assert.equal(model.mass!(k, site(model.id)), true)
  return { faces, boxes, triangles }
}

test('Pointed openings leave exactly the stone around them and keep their tracery under the arch', () => {
  const all: [Arch, Pt[][]][] = naveWindows.map(({ arch, lights }) => [arch, decorated(arch, lights)])
  for (const [arch, holes] of all) {
    const k = new Kit('building')
    let total = 0
    k.tri = (a, b, c) => {
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
      assert.ok(cross > 0)
      total += cross / 2
    }
    const ring = archRing(arch)
    plate(k, ring, holes, 0, 'portland:#ffffff')
    const open = holes.reduce((sum, h) => sum + area(h), 0)
    assert.ok(Math.abs(total + open - area(ring)) < 1e-6)
    assert.ok(open > area(ring) * 0.62 && open < area(ring) * 0.9)
    for (const [x, y] of holes.flat()) {
      assert.ok(Math.abs(x - arch.x) < arch.w / 2)
      assert.ok(y >= arch.sill - 1e-9 && y < archTop(arch, x) - 0.02)
    }
  }
  // The nave wall keeps a pier between neighbouring openings and stone up
  // to its eaves. Windows grow wider towards the porch.
  const spans = naveWindows.map(({ arch }) => {
    const xs = windowHole(arch).map(([x]) => x)
    assert.ok(Math.max(...windowHole(arch).map(([, y]) => y)) < 8.3)
    return [Math.min(...xs), Math.max(...xs)]
  })
  for (let i = 1; i < spans.length; i++) {
    assert.ok(spans[i - 1][0] - spans[i][1] > 1.9)
    assert.ok(naveWindows[i].arch.w > naveWindows[i - 1].arch.w)
  }
  assert.ok(eastWindow.w > 3.8 && eastWindow.apex < 11.2)
})

test('The spire tapers to 175 feet with alternating lucarnes and a single stair at the north-east', () => {
  const { faces, triangles } = capture(church, 'district')
  assert.ok(triangles < 60000, String(triangles))
  const stone = faces.filter((f) => f.finish.startsWith('portland:'))
  const top = Math.max(...stone.flatMap((f) => f.points.map((p) => p.y)))
  assert.ok(top > 52.5 && top < 53.6)
  for (let y = 23; y < 53; y++) assert.ok(spireAt(y) > spireAt(y + 1))
  lucarnes.forEach((tier, i) => {
    assert.equal(tier.yaw, i % 2)
    assert.ok(tier.top > tier.y && tier.w / 2 < spireAt(tier.y) * Math.tan(Math.PI / 8))
    if (i) assert.ok(tier.y > lucarnes[i - 1].top && tier.w < lucarnes[i - 1].w)
  })
  // Map x runs east and z south. Only one spirelet clears the parapet.
  const c = Math.cos(axis),
    s = Math.sin(axis)
  const local = (p: Vector3) => {
    const x = p.x - corner[0],
      z = p.z - corner[1]
    return [x * c - z * s, x * s + z * c]
  }
  let spirelets = 0
  for (const f of stone)
    for (const p of f.points) {
      const [x, z] = local(p)
      if (p.y < 27 || Math.hypot(x - tower.x, z - tower.z) < 3.75) continue
      assert.ok(x > tower.x && z < tower.z, 'spirelet at the north-east')
      assert.ok(Math.hypot(x - stair.x, z - stair.z) < 1.3)
      spirelets++
    }
  assert.ok(spirelets > 20)
})

test('Church roofs face the sky, the shell meets the ground and stays within reach of the outline', () => {
  const b = site(church.id)
  for (const scope of ['building', 'district'] as const) {
    const { faces } = capture(church, scope)
    const tiles = faces.filter((f) => f.finish.startsWith('slate:'))
    assert.ok(tiles.length > 20)
    let covered = 0
    for (const { points: p, normal } of tiles) {
      assert.ok(normal.y > 0.4)
      covered += Math.abs((p[1].x - p[0].x) * (p[2].z - p[0].z) - (p[1].z - p[0].z) * (p[2].x - p[0].x)) / 2
    }
    // Two long ranges, sanctuary, porch and vestry, seen in plan.
    assert.ok(covered > 470 && covered < 580, String(covered))
    const low = Math.min(...faces.flatMap((f) => f.points.map((p) => p.y)))
    assert.ok(scope === 'building' ? low >= -0.36 : low < -0.45)
    for (const f of faces.filter((f) => !f.finish.startsWith('slate:#d98765')))
      for (const p of f.points) {
        if (p.y < 6.1) continue
        assert.ok(occupies(p.x, p.z, b, 0.95), `${p.x} ${p.y} ${p.z}`)
      }
  }
})

test('Unmapped church and garden walls keep clear of roads, paths and the raised pavement', () => {
  const clear = (u: number, v: number) => {
    assert.ok(walkHeight(u, v) - terrainHeight(u, v) < 0.01, `on the pavement at ${u}, ${v}`)
    for (const way of region.roads)
      for (let j = 1; j < way.points.length; j++)
        assert.ok(nearest(u, v, way.points[j - 1], way.points[j]) > (roadWidth(way) / 2 + 0.3) ** 2, way.id)
  }
  const c = Math.cos(axis),
    s = Math.sin(axis)
  for (const line of [boundary.lane, boundary.curve])
    for (let i = 1; i < line.length; i++)
      for (let t = 0; t <= 1; t += 0.1) {
        const x = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
          z = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t
        clear(corner[0] + x * c + z * s, corner[1] - x * s + z * c)
      }
  const [a, b] = site(flats.id).points
  const w = length(a, b),
    dx = (b[0] - a[0]) / w,
    dz = (b[1] - a[1]) / w
  for (let x = garden.from; x <= garden.to; x += 0.5)
    clear((a[0] + b[0]) / 2 + x * dx - garden.out * dz, (a[1] + b[1]) / 2 + x * dz + garden.out * dx)
})

test('The flats keep a low street eaves under one long slope, with lights between the brick strips', () => {
  const { faces, boxes, triangles } = capture(flats, 'district')
  assert.ok(triangles < 12000)
  assert.ok(streetClear(flats.view[0], flats.view[1], 0.45))
  assert.ok(streetClear(church.view[0], church.view[1], 0.45))
  const [street, ridge, valley, court] = profile
  assert.ok(ridge[1] - street[1] > 5.5 && court[1] - street[1] > 2 && valley[1] > court[1])
  bays.forEach((b, i) => {
    assert.ok(b.window[0] >= b.from && b.window[1] <= b.to)
    if (i) assert.ok(b.from - bays[i - 1].to > 0.4)
  })
  assert.equal(rooflights.length, 7)
  for (const [i, [x, w]] of rooflights.entries()) {
    assert.ok(x - w / 2 > 0.5 && x + w / 2 < 23.3)
    if (i) assert.ok(x - w / 2 > rooflights[i - 1][0] + rooflights[i - 1][1] / 2 + 0.4)
  }
  const tiles = faces.filter((f) => f.finish.startsWith('slate:'))
  assert.ok(tiles.every((f) => f.normal.y > 0.5))
  // Each pane sits just proud of the tiles it is set in.
  const panes = boxes.filter((b) => b.finish === 'glass:#8fa0ab')
  assert.equal(panes.length, 7)
  for (const { point } of panes) {
    const over = tiles.some(({ points: [a, b, c], normal }) => {
      const away = point.clone().sub(a).dot(normal)
      if (away < 0.05 || away > 0.14) return false
      const p = point.clone().addScaledVector(normal, -away)
      return [
        [a, b],
        [b, c],
        [c, a],
      ].every(([u, v]) => v.clone().sub(u).cross(p.clone().sub(u)).dot(normal) >= -1e-6)
    })
    assert.ok(over)
  }
})

test('Side walls stop beneath the tiles that cover them', () => {
  const { faces } = capture(church, 'district')
  const tiles = faces.filter((f) => f.finish.startsWith('slate:'))
  // Look down on the middle of each wall top along the eaves.
  const c = Math.cos(axis),
    s = Math.sin(axis)
  const up = (x: number, z: number) => {
    let highest = -Infinity
    const u = corner[0] + x * c + z * s,
      v = corner[1] - x * s + z * c
    for (const {
      points: [a, b, d],
      normal,
    } of tiles) {
      const y = a.y - ((u - a.x) * normal.x + (v - a.z) * normal.z) / normal.y
      const p = new Vector3(u, y, v)
      const inside = [
        [a, b],
        [b, d],
        [d, a],
      ].every(([q, r]) => r.clone().sub(q).cross(p.clone().sub(q)).dot(normal) >= -1e-6)
      if (inside) highest = Math.max(highest, y)
    }
    return highest
  }
  for (const [x, z, top] of [
    [12, 0.45, 8.63],
    [36, 0.7, 8.96],
    [36, 9.3, 8.96],
    [16, 15.6, 9.1],
    [1, -1, 2.35],
    [5.38, -1, 2.35],
  ]) {
    const y = up(x, z)
    assert.ok(y >= top - 1e-3 && y - top < 0.04, `${x}, ${z}: ${y}`)
  }
})
