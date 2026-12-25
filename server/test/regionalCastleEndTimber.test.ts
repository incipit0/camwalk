import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { nearest, streetClear } from '../../client/src/three/streetPlan'
import corner from '../../client/src/three/blocks/w137983089'
import cory from '../../client/src/three/blocks/w137983073'
import red from '../../client/src/three/blocks/w137983213'
import cream from '../../client/src/three/blocks/w137983210'
import row from '../../client/src/three/blocks/w137983075'
import eighteen from '../../client/src/three/blocks/w137983078'
import { bays, lawnFront, parapet } from '../../client/src/three/regional/malloryLawnFront'

type P = [number, number, number]
const models = [corner, cory, red, cream, row, eighteen]

// Record a model in map coordinates. Every frame here turns about Y only.
function survey(model: (typeof models)[number], scope: 'building' | 'district') {
  const site = region.buildings.find((f) => f.id === model.id)!
  const k = new Kit(scope),
    roofs: P[][] = [],
    points: { p: P; finish: string }[] = [],
    signs: string[] = []
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const place = ([x, y, z]: P): P => {
    const c = Math.cos(frame.yaw),
      s = Math.sin(frame.yaw)
    return [frame.x + x * c + z * s, frame.y + y, frame.z - x * s + z * c]
  }
  k.at = (x, y, z, yaw, paint) => {
    const parent = frame
    const [u, v, w] = place([x, y, z])
    frame = { x: u, y: v, z: w, yaw: parent.yaw + yaw }
    paint()
    frame = parent
  }
  k.tri = (a, b, c, finish) => {
    const face = [a, b, c].map((p) => place(p as P))
    for (const p of face) {
      assert.ok(p.every(Number.isFinite), `${model.id} ${finish}`)
      points.push({ p, finish })
    }
    // Slates and tiles, and the lead flat of 18A
    if (finish.startsWith('slate:') || finish === 'metal:#85888a') roofs.push(face)
  }
  k.box = (x, y, z, w, h, d, finish) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} ${finish} ${[x, y, z, w, h, d]}`)
    points.push({ p: place([x, y, z]), finish })
  }
  k.cyl = (x, y, z, _r, _b, _h, finish) => void points.push({ p: place([x, y, z]), finish })
  k.sign = (_x, _y, _z, _w, _h, text) => void signs.push(text)
  assert.equal(model.mass!(k, site), true)
  return { site, roofs, points, signs }
}
const onPlot = (x: number, z: number, ring: Vec2[]) =>
  ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !odd : odd
  }, false)
const up = ([a, b, c]: P[]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
const within = (x: number, z: number, [a, b, c]: P[]) => {
  const side = (p: P, q: P) => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0])
  const [r, s, t] = [side(a, b), side(b, c), side(c, a)]
  return (r <= 0 && s <= 0 && t <= 0) || (r >= 0 && s >= 0 && t >= 0)
}

test('Roofs at the Castle End corner face the sky and cover the houses without gaps', () => {
  // The two large outlines include open yards and a garden wall.
  const cover = new Map([
    [corner, 0.84],
    [cory, 0.985],
    [red, 0.995],
    [cream, 0.98],
    [row, 0.9],
    [eighteen, 0.9],
  ])
  for (const model of models) {
    const { site, roofs } = survey(model, 'building')
    for (const face of roofs) assert.ok(up(face) > -1e-6, `${model.id} has a tile facing down`)
    const xs = site.points.map((p) => p[0]),
      zs = site.points.map((p) => p[1])
    let inside = 0,
      covered = 0
    for (let x = Math.min(...xs) + 0.1; x < Math.max(...xs); x += 0.4)
      for (let z = Math.min(...zs) + 0.1; z < Math.max(...zs); z += 0.4) {
        if (!onPlot(x, z, site.points)) continue
        inside++
        if (roofs.some((face) => within(x, z, face))) covered++
      }
    assert.ok(covered / inside > cover.get(model)!, `${model.id} covers ${(covered / inside).toFixed(3)}`)
  }
})

test('The timber row keeps its low eaves and its walls stay on the surveyed plots', () => {
  const ridges = new Map([
    [corner, 12],
    [cory, 7.9],
    [red, 9.2],
    [cream, 8.9],
    [row, 9.3],
    [eighteen, 11.3],
  ])
  for (const model of models) {
    const { site, roofs, points } = survey(model, 'building')
    const top = Math.max(...roofs.flat().map((p) => p[1]))
    assert.ok(Math.abs(top - ridges.get(model)!) < 0.45, `${model.id} ridge ${top.toFixed(2)}`)
    for (const { p, finish } of points) {
      const [x, y, z] = p
      if (onPlot(x, z, site.points)) continue
      const out = Math.sqrt(
        Math.min(
          ...site.points.map((a, i) => nearest(x, z, a, site.points[(i + 1) % site.points.length] as Vec2))
        )
      )
      const limit = y < 2.2 ? 0.45 : 0.85
      assert.ok(
        out < limit,
        `${model.id} ${finish} stands ${out.toFixed(2)} m out at ${p.map((n) => n.toFixed(2))}`
      )
    }
  }
})

test('The service way beside Cory House stays open', () => {
  const from: Vec2 = [-195.7, -729.25],
    to: Vec2 = [-193.95, -723.95]
  for (const model of [cory, red])
    for (const { p, finish } of survey(model, 'building').points) {
      if (p[1] > 3) continue
      assert.ok(nearest(p[0], p[2], from, to) > 0.75 ** 2, `${model.id} ${finish} blocks the way`)
    }
})

test('The corner shops name no tenant and pave only the full district', () => {
  for (const model of models) {
    const [x, z] = model.view
    assert.ok(streetClear(x, z, 0.45), `${model.id} view`)
    for (const scope of ['building', 'district'] as const) {
      const { points, signs } = survey(model, scope)
      for (const text of signs) assert.match(text, /^(MAGDALENE STREET|NORTHAMPTON STREET|Cory House)$/)
      const paving = points.some(({ finish }) => /^(pavement|flags:#bdb5a8|cobble)/.test(finish))
      assert.equal(paving, scope === 'district', `${model.id} ${scope}`)
    }
  }
})

test('Both canted bays on the lawn front of 18A stand forward under centred lead hoods', () => {
  const k = new Kit('building'),
    lead: P[] = []
  k.at = (_x, _y, _z, _yaw, paint) => paint()
  k.tri = (a, b, c, finish) => {
    if (finish === '#7d858a') lead.push(a as P, b as P, c as P)
  }
  lawnFront(k, 13.5, -0.3, () => 0)
  for (const at of bays) {
    const hood = lead.filter(([x]) => Math.abs(x - at) < 1.6),
      xs = hood.map((p) => p[0] - at)
    assert.ok(hood.length >= 12, `${at} has ${hood.length} points`)
    assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 0.02, `${at}`)
    const out = Math.max(...hood.map((p) => p[2]))
    assert.ok(out > 0.4 && out < 1, `${at} stands ${out.toFixed(2)} m out`)
    assert.ok(Math.max(...hood.map((p) => p[1])) < parapet - 2)
  }
})
