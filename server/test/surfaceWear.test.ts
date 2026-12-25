import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { terrainGrids, terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { releaseSharedTextures, surface } from '../../client/src/three/materials'
import { makeShelter, shelter, useStreetLevel } from '../../client/src/three/surfaceWear'

type Edge = [Vec2, Vec2, number, number]

test('Changing renderer releases both street uniforms without repainting them', (t) => {
  const survey = () => {
    const shader = { ...T.ShaderLib.standard, uniforms: {} } as T.WebGLProgramParametersWithUniforms
    useStreetLevel(shader)
    return shader.uniforms.streetLevels.value as T.DataTexture
  }
  makeShelter(() => {})
  const maps = [survey(), shelter.value!]
  const images = maps.map((map) => map.image)
  const disposals = maps.map((map) => {
    const release = t.mock.fn()
    map.addEventListener('dispose', release)
    t.after(() => map.removeEventListener('dispose', release))
    return release
  })
  t.after(() => {
    shelter.value = null
  })
  for (let i = 1; i <= 3; i++) {
    releaseSharedTextures()
    makeShelter(() => assert.fail('Shelter data should survive a context change'))
    assert.equal(survey(), maps[0])
    assert.equal(shelter.value, maps[1])
    maps.forEach((map, index) => {
      assert.equal(map.image, images[index])
      assert.equal(disposals[index].mock.callCount(), i)
    })
  }
})

test('Sheltered edges match overlapping half-pixel stamps, including endpoints and clipped rows', (t) => {
  const n = 2048,
    pixels = n / 840
  const edges: Edge[] = [
    [[12, 6], [12, 6], 0.12, 173],
    [[-20, 6], [-19.94, 6.08], 1.06, 242],
    [[-14, -17.8], [31, -17.8], 0.72, 138],
    [[-3, 10], [-3, -20], 0.95, 174],
    [[-12.5, -8.7], [42.7, 35.6], 2.85, 95],
    [[42.7, 35.6], [-12.5, -8.7], 1.06, 242],
    [[-380, 56.9], [-256, 57.001], 0.67, 189],
    [[-460, -434], [-420, -456], 1.06, 242],
    [[408, 342], [349, 398], 2.85, 95],
    [[-450.1, 62], [-450.1, 62], 1.1, 173],
    [[400, -23], [395, 47], 0.95, 174],
  ]
  // Reference implementation stamps every sample, including those that
  // overlap earlier samples of the same line.
  const expected = new Uint8Array(n * n)
  for (const [[x, z], [u, v], radius, weight] of edges) {
    const dx = (u - x) * pixels,
      dz = (v - z) * pixels
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) * 2))
    const r = Math.max(1.32, radius * pixels)
    const scale = 1 / (r * r)
    for (let i = 0; i <= steps; i++) {
      const a = (x + 450) * pixels - 0.5 + (dx * i) / steps
      const b = (z + 450) * pixels - 0.5 + (dz * i) / steps
      for (let j = Math.max(0, Math.ceil(b - r)); j < n && j <= b + r; j++)
        for (let h = Math.max(0, Math.ceil(a - r)); h < n && h <= a + r; h++) {
          const d2 = ((a - h) ** 2 + (b - j) ** 2) * scale
          const k = j * n + h
          if (d2 < 1) expected[k] = Math.max(expected[k], weight * (1 - d2) ** 3)
        }
    }
  }
  t.after(() => {
    shelter.value?.dispose()
    shelter.value = null
  })
  makeShelter((line) => {
    for (const edge of edges) line(...edge)
  })
  const image = shelter.value!.image
  assert.deepEqual([image.width, image.height], [n, n])
  assert.deepEqual(image.data, expected)
  makeShelter(() => assert.fail('Repainted the cached shelter map'))
})

test('Raised roads, masonry and windows share one survey while draped streets skip the lookup', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const compile = (name: string, draped = false) => {
    const material = surface(name, name === 'brick')
    material.userData.draped = draped
    const shader = { ...T.ShaderLib.standard, uniforms: {} } as T.WebGLProgramParametersWithUniforms
    material.onBeforeCompile(shader, {} as T.WebGLRenderer)
    material.dispose()
    return shader
  }
  const road = compile('asphalt', true)
  assert.equal(road.uniforms.draped.value, true)
  assert.match(road.vertexShader, /draped \? 0\. : site\.y-levelAt/)
  assert.match(road.fragmentShader, /abs\(aboveStreet\)/)
  const levels = road.uniforms.streetLevels.value
  assert.ok(levels instanceof T.DataTexture && levels.format === T.RedFormat)
  const data = levels.image.data
  assert.ok(data instanceof Uint8Array && data.byteLength < 270000)
  assert.equal(levels.minFilter, T.LinearFilter)
  const [region] = terrainGrids
  let next = 0
  // Small insets outside the centre keep the outer level.
  for (const grid of terrainGrids.filter((g, i) => g.parent === i - 1)) {
    // The inner surveys occupy distinct columns in the same row of sheets.
    const outer = grid === region
    const left = outer ? 0 : next,
      top = outer ? 0 : region.height,
      range = outer ? 32 : 8
    if (!outer) next += grid.width
    assert.ok(left + grid.width <= levels.image.width && top + grid.height <= levels.image.height)
    const offset = `vec2(${left + 0.5 - grid.x / grid.step},${top + 0.5 - grid.z / grid.step})`
    assert.ok(road.vertexShader.includes(offset), `Overlapping or missing ${grid.step} m sheet`)
    for (let j = 0; j < grid.height; j += 7) {
      for (let i = 0; i < grid.width; i += 5) {
        const y = terrainHeight(grid.x + i * grid.step, grid.z + j * grid.step)
        const pixel = data[(top + j) * levels.image.width + left + i]
        assert.ok(Math.abs((pixel * range) / 255 - y) <= range / 510 + 1e-6)
      }
    }
  }
  for (const name of ['asphalt', 'flags', 'york', 'brick', 'glass', 'sash', 'leaded', 'shopWindow']) {
    const shader = compile(name)
    assert.equal(shader.uniforms.streetLevels.value, levels)
    assert.equal(shader.uniforms.draped.value, false)
    assert.doesNotMatch(shader.fragmentShader, /texture2D\(streetLevels/)
  }
  for (const name of ['light', 'plateGlass', 'water', 'metal']) {
    assert.equal(compile(name).uniforms.streetLevels, undefined)
  }
})
