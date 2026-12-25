import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import church from '../../client/src/three/blocks/w127761106'
import cottage from '../../client/src/three/blocks/w146626433'
import rear from '../../client/src/three/blocks/w146626434'
import castle from '../../client/src/three/blocks/w146626435'
import museum from '../../client/src/three/blocks/w146626437'
import house from '../../client/src/three/blocks/w146626438'
import wing from '../../client/src/three/blocks/w146626441'
import galleries from '../../client/src/three/blocks/w146626443'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { pale, slate } from '../../client/src/three/regional/museumWing'
import { arc } from '../../client/src/three/regional/stGilesMasonry'
import { surveyFrame } from '../../client/src/three/regional/surveyFrame'
import { occupies, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const models = [church, castle, galleries, house, cottage, wing, rear]
const siteOf = (m: BuildingDetail) => region.buildings.find((b) => b.id === m.id)!
type P = [number, number, number]

// A kit that keeps world positions instead of building meshes.
function recorder(scope: 'building' | 'district') {
  const k = new Kit(scope)
  let x = 0,
    y = 0,
    z = 0,
    yaw = 0
  const world = ([u, v, r]: P): P => [
    x + u * Math.cos(yaw) + r * Math.sin(yaw),
    y + v,
    z + r * Math.cos(yaw) - u * Math.sin(yaw),
  ]
  const out = {
    k,
    world,
    boxes: [] as { at: P; size: P; tint: string }[],
    tris: [] as { points: [P, P, P]; tint: string }[],
    signs: [] as string[],
    count: 0,
  }
  k.at = (a, b, c, turn, paint) => {
    const from = [x, y, z, yaw]
    ;[x, y, z] = world([a, b, c])
    yaw += turn
    paint()
    ;[x, y, z, yaw] = from
  }
  k.box = (a, b, c, w, h, d, tint) => {
    out.boxes.push({ at: world([a, b, c]), size: [w, h, d], tint })
    out.count += 12
  }
  k.tri = (a, b, c, tint) => {
    out.tris.push({ points: [world(a), world(b), world(c)], tint })
    out.count++
  }
  k.cyl = (_x, _y, _z, _r, _b, h, _tint, sides = 12) => {
    assert.ok(h > 0)
    out.count += 4 * sides
  }
  k.rod = () => {
    out.count += 32
  }
  k.ball = () => {
    out.count += 80
  }
  k.sign = (_x, _y, _z, w, h, text) => {
    assert.ok(w > 0 && h > 0)
    out.signs.push(text)
  }
  return out
}
const draw = (m: BuildingDetail, scope: 'building' | 'district') => {
  const r = recorder(scope)
  assert.equal(m.mass!(r.k, siteOf(m)), true, m.name)
  return r
}
const rise = ([a, b, c]: P[]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

test('Kettle’s Yard and the Museum each keep one public arrival with clear cameras', () => {
  assert.equal(castle.partOf, undefined)
  assert.equal(church.partOf, undefined)
  for (const m of [galleries, house, cottage]) assert.equal(m.partOf, castle.id)
  for (const m of [wing, rear]) assert.equal(m.partOf, museum.id)
  for (const m of models) {
    const [x, z, u, v] = m.view
    assert.ok(streetClear(x, z, 0.45), m.name)
    assert.ok(occupies(u, v, siteOf(m), 1.6), m.name)
  }
})

test('A surveyed frame puts depth behind the edge and faces each wall outwards', () => {
  for (const [m, edge] of [
    [castle, 4],
    [galleries, 1],
    [house, 11],
    [cottage, 7],
    [wing, 0],
    [rear, 0],
  ] as const) {
    const site = siteOf(m),
      a = site.points[edge],
      b = site.points[(edge + 1) % site.points.length]
    const { k, world } = recorder('building')
    surveyFrame(k, site, edge, (put) =>
      put([0, 0], [Math.hypot(b[0] - a[0], b[1] - a[1]), 0], (w) => {
        const [l, r, front, back] = (
          [
            [-w / 2, 0, 0],
            [w / 2, 0, 0],
            [0, 0, 0.25],
            [0, 0, -0.25],
          ] as P[]
        ).map(world)
        assert.ok(Math.hypot(l[0] - a[0], l[2] - a[1]) < 1e-6, m.name)
        assert.ok(Math.hypot(r[0] - b[0], r[2] - b[1]) < 1e-6, m.name)
        assert.ok(!occupies(front[0], front[2], site), m.name)
        assert.ok(occupies(back[0], back[2], site), m.name)
      })
    )
    // Thresholds read the ground at the same place as the wall above them.
    const street = recorder('district')
    surveyFrame(street.k, site, edge, (_put, ground) => {
      for (const [u, d] of [
        [1, -0.4],
        [3, 5],
      ]) {
        const [x, , z] = street.world([u, 0, -d])
        assert.ok(Math.abs(ground(u, d) - walkHeight(x, z) + foundationLevel(site)) < 1e-6, m.name)
      }
    })
  }
})

test('Each model stays on its plot, near its surveyed height and within budget', () => {
  for (const m of models) {
    const site = siteOf(m),
      { ridge } = regionalHeight(m.id)!
    for (const scope of ['building', 'district'] as const) {
      const { boxes, tris, count } = draw(m, scope)
      assert.ok(count < (m === church ? 60000 : 25000), m.name + ' ' + count)
      for (const { at, size, tint } of boxes)
        assert.ok(Math.min(...size) > 0 && at.every(Number.isFinite), m.name + ' ' + tint)
      for (const { points, tint } of tris) assert.ok(points.flat().every(Number.isFinite), m.name + ' ' + tint)
      if (scope === 'district') continue
      const roof = boxes.filter((b) => b.tint.startsWith('slate:') && Math.min(b.size[0], b.size[2]) > 1)
      const top = Math.max(...roof.map((b) => b.at[1]), ...tris.flatMap((t) => t.points.map((p) => p[1])))
      assert.ok(Math.abs(top - ridge) < 1.6, m.name + ' ' + top.toFixed(2) + ' ' + ridge)
      for (const { at, tint } of boxes)
        assert.ok(occupies(at[0], at[2], site, 2.6), m.name + ' ' + tint + ' ' + at)
    }
  }
})

test('The Museum clerestory roof has upward slates over a separate oak soffit', () => {
  const { tris } = draw(wing, 'building')
  const up = tris.filter((t) => t.tint === slate),
    down = tris.filter((t) => t.tint === pale)
  assert.ok(up.length >= 11)
  assert.equal(up.length, down.length)
  for (const { points } of up) assert.ok(rise(points) > 0)
  for (const { points } of down) assert.ok(rise(points) < 0)
})

test('The yard, garden and churchyard are drawn only with the district', () => {
  const paved = (m: BuildingDetail, scope: 'building' | 'district') =>
    draw(m, scope).tris.filter((t) => t.tint.startsWith('herringbone:'))
  assert.equal(paved(galleries, 'building').length, 0)
  const yard = paved(galleries, 'district')
  assert.ok(yard.length > 0)
  for (const { points } of yard) assert.ok(rise(points) > 0)
  for (const m of [church, galleries, house, wing])
    assert.ok(draw(m, 'district').count > draw(m, 'building').count, m.name)
})

test('The turnpike stones keep their wording and pointed lights close at the apex', () => {
  const { signs } = draw(castle, 'building')
  assert.equal(signs.filter((s) => s === 'KETTLE’S YARD').length, 2)
  for (const s of ['TURNPIKE ROAD ENDS', 'To the Horse-shoe Corner', '14 Miles 4 Furlongs'])
    assert.ok(signs.includes(s), s)
  for (const [r, h] of [
    [0.4, 0.7],
    [0.75, 1.3],
  ]) {
    const points = arc(r, h)
    assert.ok(Math.abs(points[0][0] + r) < 1e-9 && Math.abs(points[0][1]) < 1e-9)
    assert.ok(Math.abs(points.at(-1)![0] - r) < 1e-9 && Math.abs(points.at(-1)![1]) < 1e-9)
    assert.deepEqual(points[(points.length - 1) / 2], [0, h])
    for (let i = 1; i < points.length; i++) assert.ok(points[i][0] > points[i - 1][0])
  }
})

test('The flat roof of the brick box stops at the skewed wall beside the passage', () => {
  const flat = draw(castle, 'building').tris.filter(({ points }) =>
    points.every(([, y]) => Math.abs(y - 6) < 0.02)
  )
  assert.ok(flat.length > 1)
  for (const { points } of flat)
    for (const [x, , z] of points)
      assert.ok(occupies(x, z, siteOf(castle), 0.1), `${x.toFixed(2)}, ${z.toFixed(2)}`)
})
