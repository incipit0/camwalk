import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { type BufferGeometry, Texture, TextureLoader, Vector2 } from 'three'
import { chapelSurvey } from '../../client/src/three/ChapelPhoto'
import { clockGeometry } from '../../client/src/three/CorpusClock'
import { Kit } from '../../client/src/three/kit'
import { configurePhoto } from '../../client/src/three/materials'
import { hitchamTablet, memorialModels } from '../../client/src/three/Memorials'
import { northSidneyGeometry, northSidneyPlates } from '../../client/src/three/NorthSidney'
import { paradeGeometry, paradePhotos } from '../../client/src/three/ParadePhoto'
import { queensElevations } from '../../client/src/three/QueensPhoto'
import { sidneyCollegeImages } from '../../client/src/three/SidneyCollege'
import { applyPhotoCrop, photoCrops, textureURL } from '../../client/src/three/textureURL'
import { carvings, eastGate, sideRanges } from '../../client/src/three/TrinityPhoto'
import { shopFacades } from '../../client/src/three/trinityShops'
import { loadElevation } from '../../client/src/three/usePhoto'

test('Sidney College survey UVs retain the exact original aspect ratio through upgrades', async () => {
  for (const [name, , , height] of sidneyCollegeImages) {
    const file = new URL('../../client/public/sidney-college/' + name + '.jpg', import.meta.url)
    const source = await sharp(fileURLToPath(file)).metadata()
    assert.equal(height * source.width, 960 * source.height, name)
  }
})

test('Projected photographs keep every source texel and a gutter at each trimmed edge', () => {
  const checked = new Set<string>()
  const point = new Vector2()
  function samples(file: string, uv: ArrayLike<number>) {
    const crop = photoCrops[file]
    if (!crop) return
    const { sourceWidth, sourceHeight, rect } = crop
    const { left, top, width, height } = rect
    const map = new Texture()
    applyPhotoCrop(map, crop)
    map.updateMatrix()
    for (let i = 0; i < uv.length; i += 2) {
      point.set(uv[i], uv[i + 1]).applyMatrix3(map.matrix)
      const x = point.x * width
      const y = (1 - point.y) * height
      assert.ok(Math.abs(left + x - uv[i] * sourceWidth) < 0.001, file)
      assert.ok(Math.abs(top + y - (1 - uv[i + 1]) * sourceHeight) < 0.001, file)
      assert.ok(!left || x >= 64, file)
      assert.ok(!top || y >= 64, file)
      assert.ok(left + width === sourceWidth || width - x >= 64, file)
      assert.ok(top + height === sourceHeight || height - y >= 64, file)
    }
    if (uv.length) checked.add(file)
    map.dispose()
  }
  function mesh(file: string, geometry: BufferGeometry) {
    samples(file, geometry.attributes.uv.array)
    geometry.dispose()
  }
  for (const [name, make] of chapelSurvey) mesh('/chapel/' + name + '.jpg', make())
  for (const [name, make] of queensElevations) mesh('/queens/' + name + '.jpg', make())
  for (const photo of paradePhotos) mesh('/parade-photo/' + photo.no + '.jpg', paradeGeometry(photo))
  for (const plate of northSidneyPlates)
    mesh('/sidney-north/' + plate.file + '.jpg', northSidneyGeometry(plate))
  for (const shop of shopFacades) mesh('/trinity/' + shop.file + '.jpg', shop.create())
  mesh('/market-photo/clock.jpg', clockGeometry())
  mesh('/trinity/gate.jpg', eastGate())
  mesh('/trinity/gate.jpg', sideRanges())
  mesh('/trinity/pier.jpg', carvings())

  // Memorials project onto individually traced triangles, including the
  // window behind Pitt. Collect them without creating any canvas signs.
  const kit = new Kit()
  const triangles = new Map<string, number[]>()
  kit.sign = () => {}
  kit.tri = (_a, _b, _c, tint, coords) => {
    const file = '/memorials/' + tint.split(':')[0] + '.jpg'
    if (!photoCrops[file]) return
    assert.ok(coords)
    if (!triangles.has(file)) triangles.set(file, [])
    triangles.get(file)!.push(...coords.flat())
  }
  for (const model of memorialModels) model.paint(kit)
  for (let i = 0; i < 3; i++) hitchamTablet(kit, i)
  for (const [file, uv] of triangles) samples(file, uv)
  assert.deepEqual(checked, new Set(Object.keys(photoCrops)))
})

test('Standalone scene tools use the full photograph and unmodified UVs', () => {
  for (const file of Object.keys(photoCrops)) {
    assert.equal(textureURL(file), file)
    const map = configurePhoto(new Texture(), file)
    assert.deepEqual(map.repeat.toArray(), [1, 1])
    assert.deepEqual(map.offset.toArray(), [0, 0])
    map.dispose()
  }
})

test('A missing projection falls back to original pixels without cropping or blocking the street', async (t) => {
  const file = '/queens/lodge.jpg'
  const requests: string[] = []
  let offline = false
  t.mock.method(TextureLoader.prototype, 'loadAsync', async (url: string) => {
    requests.push(url)
    if (offline || url === '/missing.webp') throw new Error('Missing asset')
    const map = new Texture()
    map.image = { decode: async () => {} }
    return map
  })
  const cropped = await loadElevation(file, '/prepared.webp')
  assert.ok(cropped.repeat.x > 1)
  const original = await loadElevation(file, '/missing.webp')
  assert.ok(original.image)
  assert.deepEqual(original.repeat.toArray(), [1, 1])
  assert.deepEqual(original.offset.toArray(), [0, 0])
  offline = true
  const missing = await loadElevation(file, file)
  assert.equal(missing.image, null)
  assert.deepEqual(requests, ['/prepared.webp', '/missing.webp', file, file])
})
