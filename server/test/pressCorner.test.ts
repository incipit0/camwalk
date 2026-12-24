import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, MeshStandardMaterial } from 'three'
import { city } from '../../client/src/geo'
import { streetPreview, streetViews } from '../../client/src/geo/previews'
import { physicalPosition, publicApproach, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import two from '../../client/src/three/blocks/w1099847937'
import three from '../../client/src/three/blocks/w1099847938'
import press from '../../client/src/three/blocks/w1099847939'
import pair from '../../client/src/three/blocks/w1099847940'
import { slate } from '../../client/src/three/blocks/botolphMasonry'
import { foundationLevel, roofProfiles } from '../../client/src/three/foundations'
import { disposeGroup } from '../../client/src/three/kit'
import { occupies } from '../../client/src/three/streetPlan'
import { survey } from './frontageSurvey'

test('The four addresses keep distinct approaches without claiming either street', () => {
  const buildings: BuildingDetail[] = [two, three, press, pair]
  for (const building of buildings) {
    const pos = building.view.slice(0, 2)
    assert.equal(streetViews.filter((s) => s.name === building.name).length, 1)
    assert.equal(streetPreview(building.name)?.subject, building.name)
    for (const address of [building.name, ...(building.aliases ?? [])]) {
      const place = resolveWaypoint(address)!
      assert.deepEqual(place, { name: building.name, pos })
      assert.deepEqual(publicApproach(physicalPosition(place)), pos)
    }
  }
  const pin = city.pois.find((p) => p.id === 'n1762331504')!
  assert.deepEqual(publicApproach(pin.point), [29.7, -164.1])
  assert.equal(resolveWaypoint('St Mary’s Street')?.name, "St Mary's Street")
  assert.equal(resolveWaypoint('Market Hill')?.name, 'Market Hill')
})

test('All six steps touch the street across the width of their doorways', () => {
  for (const scope of ['building', 'district'] as const)
    for (const model of [two, three, press, pair]) {
      const site = city.buildings.find((b) => b.id === model.id)!
      const { k, above } = survey(foundationLevel(site), scope)
      let count = 0
      k.box = (x, y, z, w, h, d, tint) => {
        const lip = z + d / 2
        if (!tint.startsWith('stone:') || lip <= 0 || y + h / 2 > 0.3) return
        assert.ok(lip < 0.2)
        for (let i = 0; i <= 8; i++) {
          const u = x + w * (i / 8 - 0.5)
          const rise = above(u, y + h / 2, lip)
          assert.ok(rise > 0.035 && rise < 0.115, model.id + ' rise ' + rise)
          assert.ok(above(u, y - h / 2, lip) <= 0.0001, model.id + ' unsupported step')
        }
        count++
      }
      try {
        assert.ok(model.mass(k, site))
        assert.equal(count, model === pair ? 3 : 1)
      } finally {
        roofProfiles.delete(site)
      }
    }
})

test('The stepped ranges cover each footprint from the narrow western break to the rear roofs', () => {
  for (const model of [two, three, press, pair]) {
    const site = city.buildings.find((b) => b.id === model.id)!
    const level = foundationLevel(site)
    const { k } = survey(level)
    const p = site.points
    const footprint =
      Math.abs(
        p.reduce((area, [x, z], i) => {
          const [u, v] = p[(i + 1) % p.length]
          return area + x * v - z * u
        }, 0)
      ) / 2
    let projected = 0
    k.tri = (a, b, c, tint) => {
      if (tint === slate)
        projected += Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) / 2
    }
    try {
      assert.ok(model.mass(survey(level, 'building').k, site))
      assert.equal(roofProfiles.has(site), false)
      assert.ok(model.mass(k, site))
      assert.ok(
        Math.abs(projected - footprint) < 0.0001,
        model.id + ' projected area ' + projected + ' / ' + footprint
      )
      const roof = roofProfiles.get(site)!
      const xs = p.map((q) => q[0]),
        zs = p.map((q) => q[1])
      const east = Math.max(...xs),
        south = Math.max(...zs)
      for (let x = Math.min(...xs); x < east; x += 0.25)
        for (let z = Math.min(...zs); z < south; z += 0.25) {
          if (!occupies(x, z, site, 0)) continue
          const h = roof(x, z)! - level
          assert.ok(h > 8.8 && h <= model.eaves + model.roofRise + 0.03, [model.id, x, z, h].join(' '))
        }
      if (model === press) assert.ok(roof(34.42, -176.5))
      if (model === pair) assert.ok(roof(57.42, -180.06)! - roof(49.96, -180.06)! > 2)
    } finally {
      roofProfiles.delete(site)
    }
  }
})

test('Five faces of the bookshop share a single lazy print sheet within the district', () => {
  const { k } = survey(0)
  const sheets: Mesh[] = []
  const mount = k.mountSign.bind(k)
  k.mountSign = (mesh) => {
    sheets.push(mesh)
    mount(mesh)
  }
  for (const building of [press, two, pair]) {
    const site = city.buildings.find((b) => b.id === building.id)!
    try {
      k.place(foundationLevel(site), () => assert.ok(building.mass(k, site)))
    } finally {
      roofProfiles.delete(site)
    }
  }
  assert.equal(sheets.length, 5)
  const material = sheets[0].material
  assert.ok(material instanceof MeshStandardMaterial)
  const map = material.map!
  assert.equal(map.image, null)
  let disposed = 0
  map.addEventListener('dispose', () => disposed++)
  for (const mesh of sheets) {
    assert.equal(mesh.material, material)
    assert.equal(mesh.userData.sign, true)
    assert.ok(mesh.position.y > 4)
    const { uv } = mesh.geometry.attributes
    for (const n of uv.array) assert.ok(n >= 0 && n <= 1)
  }
  disposeGroup(sheets[0].parent!)
  assert.equal(disposed, 1)
})
