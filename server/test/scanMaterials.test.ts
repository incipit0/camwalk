import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import * as T from 'three'
import { surface } from '../../client/src/three/materials'

const folder = new URL('../../client/public/materials/', import.meta.url)
const scans = readdirSync(folder).filter((file) => file.endsWith('-rough.jpg'))

test('Single-channel roughness preserves every sample used by both wear and reflections', async () => {
  assert.ok(scans.length)
  for (const file of scans) {
    const image = sharp(fileURLToPath(new URL(file, folder)))
    const { data, info } = await image.raw().toBuffer({ resolveWithObject: true })
    for (let i = 0; i < data.length && info.channels > 1; i += info.channels)
      if (data[i] !== data[i + 1]) assert.fail(file + ' has separate red and green data')
  }
})

test('Scanned surfaces and clones sample red and share only matching programs', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const surfaces = [
    ...scans.map((file) => file.replace(/-rough\.jpg$/, '')),
    'enamel',
    'portland',
    'brindle',
    'york',
    'wornFlags',
    'greenSetts',
    'graniteFan',
    'aggregate',
    'marking',
    'tactile',
    'xuGravel',
  ]
  const programs = new Map<string, string>()
  for (const name of surfaces) {
    for (const instanced of [false, true]) {
      const source = surface(name, instanced)
      for (const mat of [source, source.clone()]) {
        assert.ok(mat instanceof T.MeshStandardMaterial)
        assert.equal(mat.roughnessMap?.format, T.RedFormat, name)
        assert.equal(mat.normalMap?.format, T.RGBAFormat, name)
        const shader = { ...T.ShaderLib.standard, uniforms: {} } as T.WebGLProgramParametersWithUniforms
        mat.onBeforeCompile(shader, {} as T.WebGLRenderer)
        assert.match(shader.fragmentShader, /texelRoughness\.r|textureGrad\(roughnessMap,[^)]*\)\.r/, name)
        assert.doesNotMatch(shader.fragmentShader, /texelRoughness\.g|\(roughnessMap,[^)]*\)\.g/, name)
        const key = mat.customProgramCacheKey()
        const code = shader.vertexShader + shader.fragmentShader
        assert.equal(programs.get(key) ?? code, code, name)
        programs.set(key, code)
        mat.dispose()
      }
    }
  }
  const plain = ['cobble', 'setts', 'pavers', 'pavement', 'herringbone'].map((name) => surface(name))
  assert.equal(new Set(plain.map((m) => m.customProgramCacheKey())).size, 1)
  assert.equal(new Set(plain.map((m) => (m as T.MeshStandardMaterial).map)).size, plain.length)
  for (const mat of plain) mat.dispose()
  assert.match(T.ShaderChunk.roughnessmap_fragment, /texelRoughness\.g/)
})
