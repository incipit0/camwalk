import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, Texture, TextureLoader } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { chapelSurvey } from '../../client/src/three/ChapelPhoto'
import { buildingLevel } from '../../client/src/three/foundations'
import { build, disposeGroup, terrain } from '../../client/src/three/kit'
import { paradePhotos } from '../../client/src/three/ParadePhoto'
import { paradeForecourt } from '../../client/src/three/ParadeWall'

test('The porters photograph spans the chapel buttresses and the lower gate pier on separate foundations', () => {
  const chapel = buildingLevel('w164848633')
  const lodge = buildingLevel('w164708972')
  const geometry = chapelSurvey.find(([name]) => name === 'porters')![1]()
  try {
    const p = geometry.getAttribute('position')
    let buttress = false,
      pier = false
    for (let i = 0; i < p.count; i++) {
      if (p.getZ(i) < -60 && Math.abs(p.getY(i) - chapel - 8.771) < 0.00001) buttress = true
      if (p.getZ(i) > -60 && Math.abs(p.getY(i) - lodge) < 0.00001) pier = true
    }
    assert.ok(buttress && pier, 'Projected masonry must follow each building’s own stone courses')
  } finally {
    geometry.dispose()
  }
})

test('The gate forecourt follows the survey through the passage without a second lift from the lodge', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const court = build((k) => terrain(k, () => paradeForecourt(k)))
  try {
    let faces = 0
    for (const mesh of court.children) {
      assert.ok(mesh instanceof Mesh)
      const p = mesh.geometry.getAttribute('position')
      const index = mesh.geometry.index
      for (let i = 0; i < (index?.count ?? p.count); i += 3) {
        const a = index?.getX(i) ?? i,
          b = index?.getX(i + 1) ?? i + 1,
          c = index?.getX(i + 2) ?? i + 2
        const x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3
        const y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3
        const z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3
        assert.ok(Math.abs(y - terrainHeight(x, z) + 0.012) < 0.0001, `Paving lost contact at ${x}, ${z}`)
        faces++
      }
    }
    assert.ok(faces > 0)
  } finally {
    disposeGroup(court)
  }
})

test('King’s Parade shop thresholds sit within a step of the adjoining street', () => {
  for (const {
    site,
    wall: [a, b],
  } of paradePhotos) {
    const floor = buildingLevel(site)
    for (let i = 0; i <= 20; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / 20
      const z = a[1] + ((b[1] - a[1]) * i) / 20
      assert.ok(Math.abs(floor - terrainHeight(x, z)) < 0.16, `${site} threshold at ${x}, ${z}`)
    }
  }
})
