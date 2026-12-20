import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { foundationLevel, wallProfile } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { paintCivic } from '../../client/src/three/regional/civic'
import { groundFloor } from '../../client/src/three/regional/groundFloor'
import { paintInstitution } from '../../client/src/three/regional/institutions'
import { buildingLayout } from '../../client/src/three/regional/layout'
import { paintStructure } from '../../client/src/three/regional/structures'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

function elevation(id: string, i: number) {
  const site = region.buildings.find((b) => b.id === id)!
  const p = site.points
  let a = p[i],
    b = p[(i + 1) % p.length]
  if (p.reduce((s, [x, z], i) => s + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0) > 0)
    [a, b] = [b, a]
  const level = foundationLevel(site)
  const layout = buildingLayout(site, new WeakSet(), p[i])
  const face = {
    a,
    b,
    w: length(a, b),
    h: layout.h,
    yaw: yawOf(a, b),
    x: (a[0] + b[0]) / 2,
    z: (a[1] + b[1]) / 2,
  }
  const ground = groundFloor(face, level, wallProfile(a, b, level, -0.12))
  const { yaw, x, z } = face
  const at = (u: number, v: number): [number, number] => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return { face: { ...face, ground }, layout, level, at }
}

test('Castlebrae keeps the window heads level and the sills clear on both uphill walls', () => {
  for (const i of [12, 14]) {
    const { face, layout, level, at } = elevation('w137995633', i)
    const k = new Kit()
    const lights: { head: number; clearance: number }[] = []
    k.box = (x, y, z, width, height, depth, tint) => {
      if (!tint.startsWith('lattice:')) return
      const ground = [x - width / 2, x, x + width / 2].map((u) => terrainHeight(...at(u, z + depth / 2)))
      lights.push({ head: y + height / 2, clearance: level + y - height / 2 - Math.max(...ground) })
    }
    paintCivic(k, layout.civic!, face, false)
    const sloping = lights.splice(0)
    paintCivic(k, layout.civic!, { ...face, ground: undefined }, false)
    assert.ok(lights.some((light) => light.clearance < 0))
    assert.equal(sloping.length, lights.length)
    for (const [j, light] of sloping.entries()) {
      assert.ok(light.clearance > 0.3)
      assert.ok(Math.abs(light.head - lights[j].head) < 1e-6)
    }
  }
})

test('Castle House door reaches the lower path and the small annex trims reach the soil', () => {
  const { face, layout, level, at } = elevation('w127761112', 5)
  const k = new Kit()
  let step = 0,
    thresholds = 0
  k.at = (_x, y, _z, _yaw, paint) => {
    step += y
    paint()
    step -= y
  }
  k.box = (x, y, _z, _w, h, d) => {
    if (d !== 0.33 || h !== 0.112) return
    assert.ok(step < -1)
    assert.ok(Math.abs(level + step + y - h / 2 - walkHeight(...at(x, 0.25))) < 1e-6)
    thresholds++
  }
  paintInstitution(k, layout.institution!, face, true)
  assert.equal(thresholds, 1)

  const annex = elevation('w139269917', 5)
  let bases = 0
  k.box = (x, y, z, w, h, d, tint) => {
    if (tint !== 'stone:#948978') return
    for (let i = 0; i <= 20; i++)
      assert.ok(annex.level + y - h / 2 < terrainHeight(...annex.at(x + w * (i / 20 - 0.5), z + d / 2)) - 0.1)
    bases++
  }
  paintStructure(k, annex.layout.structure!, annex.face, false, 1)
  assert.equal(bases, 1)
})

test('Ordinary grades preserve the authored front', () => {
  const { face, level } = elevation('w137995633', 0)
  assert.equal(groundFloor(face, level, wallProfile(face.a, face.b, level, -0.12)), undefined)
})
