import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { probeScale, surface } from '../../client/src/three/materials'
import { loadOutdoorMap } from '../../client/src/three/Sky'
import { outdoor } from '../../client/src/three/textureURL'
import { optionalMap } from '../../client/src/three/usePhoto'

test('A stalled decorative texture releases the walk once and ignores late responses', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let finish!: (map: T.Texture) => void
  const stalled = new Promise<T.Texture | null>((resolve) => {
    finish = resolve
  })
  const fallback = t.mock.fn(() => null)
  const chosen = optionalMap(stalled, fallback)
  t.mock.timers.tick(15000)
  assert.equal(await chosen, null)
  finish(new T.Texture())
  const image = new T.Texture()
  assert.equal(await optionalMap(Promise.resolve(image), fallback), image)
  t.mock.timers.tick(15000)
  assert.equal(fallback.mock.callCount(), 1)
})

test('A failed sky WebP falls back to linear HDR without reloading the working environment', async (t) => {
  const header = Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 1 +X 2\n')
  const original = Uint8Array.from([...header, 255, 0, 0, 128, 0, 255, 0, 130])
  const webp = t.mock.method(T.TextureLoader.prototype, 'loadAsync', async (url: string) => {
    if (url === '/sky.webp') throw new Error('Missing asset')
    return new T.Texture()
  })
  const hdr = t.mock.method(T.FileLoader.prototype, 'loadAsync', async () => original.buffer)
  const [light, sky] = await Promise.all([
    loadOutdoorMap(outdoor.environment, '/light.webp'),
    loadOutdoorMap(outdoor.sky, '/sky.webp'),
  ])
  assert.ok(light.texture && light.prepared)
  assert.equal(light.texture.colorSpace, T.SRGBColorSpace)
  assert.equal(light.texture.generateMipmaps, false)
  assert.ok(sky.texture && !sky.prepared)
  assert.equal(sky.texture.colorSpace, T.LinearSRGBColorSpace)
  assert.equal(sky.texture.type, T.HalfFloatType)
  assert.equal(sky.texture.flipY, true)
  assert.equal(sky.texture.minFilter, T.LinearFilter)
  assert.deepEqual(
    hdr.mock.calls.map((call) => call.arguments[0]),
    [outdoor.sky]
  )

  // Standalone surveys use the original directly.
  const survey = await loadOutdoorMap(outdoor.environment, outdoor.environment)
  assert.ok(survey.texture && !survey.prepared)
  assert.equal(webp.mock.callCount(), 2)
})

test('Unavailable or HTML lighting responses select the neutral fallback', async (t) => {
  t.mock.method(T.TextureLoader.prototype, 'loadAsync', async () => {
    throw new Error('Missing asset')
  })
  t.mock.method(T.FileLoader.prototype, 'loadAsync', async (url: string) => {
    if (url === outdoor.environment) throw new Error('Offline')
    return new TextEncoder().encode('<html>CamWalk</html>').buffer
  })
  for (const source of [outdoor.environment, outdoor.sky]) {
    assert.deepEqual(await loadOutdoorMap(source, '/missing.webp'), { texture: null, prepared: false })
  }
})

test('Window glass decodes the probe reflection without amplifying the blinds', () => {
  const glass = surface('glass')
  const shader = { ...T.ShaderLib.standard, uniforms: {} } as T.WebGLProgramParametersWithUniforms
  glass.onBeforeCompile(shader, {} as T.WebGLRenderer)
  assert.equal(shader.uniforms.probeScale, probeScale)
  assert.match(shader.fragmentShader, /textureCubeUV\(envMap,.*\.rgb\*envMapIntensity;/)
  assert.match(shader.fragmentShader, /curtain\*.*envMapIntensity\/probeScale/)
  glass.dispose()
})
