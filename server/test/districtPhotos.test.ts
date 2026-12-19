import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, type WebGLRenderer } from 'three'

test('only the last street owner pauses a photo, and a revisit resumes the same texture', async (t) => {
  const files = ['/one.jpg', '/two.jpg', '/both.jpg', '/shared.jpg', '/late.jpg']
  const urls = Object.fromEntries(files.map((file, i) => [file, '/preview-' + i + '.webp']))
  const previews: string[] = []
  const aborted: string[] = []
  const originals: AbortSignal[] = []
  let finishDecode: (() => void) | undefined
  class Thumbnail {
    onload?: () => void
    url = ''
    set src(url: string) {
      this.url = url
      previews.push(url)
      // Hold the first attempt across a departure.
      if (previews.length > 1) queueMicrotask(() => this.onload?.())
    }
    decode() {
      if (this.url === urls[files[4]] && !finishDecode)
        return new Promise<void>((resolve) => {
          finishDecode = resolve
        })
    }
    removeAttribute(key: string) {
      assert.equal(key, 'src')
      aborted.push(this.url)
    }
  }
  for (const [key, value] of Object.entries({ Image: Thumbnail, __CAMWALK_PREVIEW_URLS__: urls })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  t.mock.method(globalThis, 'fetch', async (url: string, { signal }: { signal: AbortSignal }) => {
    assert.equal(url, files[0])
    originals.push(signal)
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  })
  const { beginUploads, endUploads } = await import('../../client/src/three/firstUpload')
  const { beginTextureDetail, updateTextureDetail } = await import('../../client/src/three/textureDetail')
  const { districtPhotos, photo } = await import('../../client/src/three/materials')
  let now = 100
  t.mock.method(performance, 'now', () => now)
  const scene = new Scene()
  const camera = new PerspectiveCamera(60, 1, 0.1, 300)
  const opaque: Mesh[] = []
  const gl = {
    domElement: { width: 600, height: 600 },
    renderLists: {
      get: () => ({
        opaque: opaque.map((object) => ({ object, material: object.material, geometry: object.geometry })),
      }),
    },
  } as unknown as WebGLRenderer
  t.after(beginUploads(gl))
  t.after(beginTextureDetail())
  endUploads(gl)
  const sample = async () => {
    now += 601
    updateTextureDetail({ gl, scene, camera })
    await new Promise<void>((resolve) => setImmediate(resolve))
  }

  const a = districtPhotos()
  const b = districtPhotos()
  const map = a.get(files[0])
  const first = a.mount()
  const second = a.mount()
  first()
  assert.deepEqual(aborted, [])
  second()
  assert.deepEqual(aborted, [urls[files[0]]])
  await sample()
  assert.deepEqual(previews, [urls[files[0]]])
  assert.equal(originals.length, 0)
  assert.equal(map.image, null)

  assert.equal(a.get(files[0]), map)
  const leave = a.mount()
  await sample()
  assert.deepEqual(previews, [urls[files[0]], urls[files[0]]])
  assert.equal(map.version, 1)
  const visible = new Mesh(new PlaneGeometry(6, 6), new MeshStandardMaterial({ map }))
  visible.position.z = -4
  visible.updateMatrixWorld()
  opaque.push(visible)
  await sample()
  assert.equal(originals.length, 1)
  leave()
  assert(originals[0].aborted)
  await sample()
  assert.equal(originals.length, 1)
  const go = a.mount()
  await sample()
  assert.equal(originals.length, 2)
  assert.equal(originals[1].aborted, false)
  assert.equal(previews.length, 2)
  assert.equal(visible.material.map, map)

  // A second area and a permanent material can both claim a local map.
  // Neither may be abandoned while their first previews are still loading.
  const separate = a.get(files[1])
  const both = a.get(files[2])
  const direct = a.get(files[3])
  assert.equal(b.get(files[2]), both)
  assert.equal(photo(files[3], 'opening'), direct)
  go()
  await sample()
  assert.deepEqual(aborted, [urls[files[0]], urls[files[1]]])
  assert.equal(separate.image, null)
  assert.equal(both.version, 1)
  assert.equal(direct.version, 1)
  assert(originals[1].aborted)
  assert.equal(photo(files[1]), separate)
  await sample()
  assert.equal(separate.version, 1)
  // Strict Mode can immediately remount while a cancelled decode is
  // still finishing. Reopen the preview even before the next sample.
  const late = b.get(files[4])
  const depart = b.mount()
  await sample()
  assert(finishDecode)
  assert.equal(late.version, 0)
  depart()
  const stop = b.mount()
  updateTextureDetail({ gl, scene, camera })
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(late.version, 1)
  const image = late.image
  finishDecode()
  await sample()
  assert.equal(late.version, 1)
  assert.equal(late.image, image)
  const drops: string[] = []
  const previous = map.image
  for (const [name, photo] of Object.entries({ map, late, both, direct }))
    photo.addEventListener('dispose', () => drops.push(name))
  opaque.length = 0
  stop()
  // A fast return cancels eviction, even for a map that is no longer
  // pending. Another street can depart and release its own GPU handles.
  const stay = a.mount()
  await sample()
  assert.deepEqual(drops, [])
  now += 12000
  await sample()
  assert.deepEqual(drops, ['late'])
  assert.equal(late.image, image)
  stay()
  now += 12000
  await sample()
  assert.deepEqual(drops, ['late', 'map'])
  const returnAgain = a.mount()
  assert.equal(a.get(files[0]), map)
  assert.equal(map.image, previous)
  assert.equal(map.version, 1)
  returnAgain()
  visible.geometry.dispose()
  visible.material.dispose()
})
