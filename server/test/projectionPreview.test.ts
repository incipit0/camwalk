import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, PlaneGeometry, Scene, Texture, type WebGLRenderer } from 'three'
import { BitmapDecoder } from '../../client/src/three/bitmapDecoder'

test('The Parade keeps the full wall until a smaller bitmap is ready and still wanted', async (t) => {
  const file = '/parade-photo/6.jpg'
  const preview = '/assets/preview-6.webp'
  const full = '/assets/scene-6.webp'
  const urls: string[] = []
  class Image {
    onload?: () => void
    removeAttribute() {}
    set src(url: string) {
      urls.push(url)
      queueMicrotask(() => this.onload?.())
    }
  }
  for (const [key, value] of Object.entries({
    __CAMWALK_TEXTURES__: { [file]: full },
    __CAMWALK_PREVIEW_URLS__: { [file]: preview },
    Image,
    Worker: class {},
    createImageBitmap: async () => undefined,
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  let now = 200
  let noStore = false
  let failed = false
  let hold = false
  let signal: AbortSignal | undefined
  const requests: string[] = []
  t.mock.method(performance, 'now', () => now)
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    requests.push(url)
    if (url === preview) {
      assert.equal(options.priority, 'high')
      if (failed) throw new Error('Offline')
      if (hold) {
        signal = options.signal!
        return new Promise<Response>((_, reject) =>
          signal!.addEventListener('abort', () => reject(signal!.reason), { once: true })
        )
      }
    }
    const headers = noStore && url === preview ? { 'Cache-Control': 'no-store' } : undefined
    return new Response(url, { headers })
  })
  const decodes: ((picture?: ImageBitmap) => void)[] = []
  t.mock.method(BitmapDecoder.prototype, 'decode', async (bytes: Blob, options: ImageBitmapOptions) => {
    if ((await bytes.text()) === full) return
    assert.equal(await bytes.text(), preview)
    assert.equal(options.imageOrientation, 'flipY')
    return new Promise<ImageBitmap | undefined>((done) => decodes.push(done))
  })
  const { beginUploads, endUploads, savedPreview, detailUpload } = await import(
    '../../client/src/three/firstUpload'
  )
  const { beginTextureDetail, startPreview, trackProjection, updateTextureDetail } = await import(
    '../../client/src/three/textureDetail'
  )
  const uploads: unknown[] = []
  const visible: unknown[] = []
  const gl = {
    getContext: () => ({ isContextLost: () => false }),
    initTexture: (map: Texture) => uploads.push(map.image),
    domElement: { width: 1280, height: 720 },
    renderLists: { get: () => ({ opaque: visible }) },
  } as unknown as WebGLRenderer
  const scene = new Scene()
  const camera = new PerspectiveCamera(60, 1280 / 720, 0.1, 310)
  const wall = new PlaneGeometry(8, 12)
  const settle = () => new Promise<void>((done) => setImmediate(done))
  const visit = async (z: number, dt = 130) => {
    now += dt
    camera.position.z = z
    camera.updateMatrixWorld()
    updateTextureDetail({ gl, scene, camera })
    await settle()
  }
  const walkAway = async () => {
    await visit(155)
    await visit(155, 6300)
  }
  t.after(beginTextureDetail())
  t.after(beginUploads(gl))
  const map = new Texture()
  const start = startPreview(map, file)
  assert.equal(requests.length, 0, 'let the tree image requests start first')
  await start
  await settle()
  endUploads(gl)
  const detach = trackProjection(map, wall)!
  const large = map.image
  const small = savedPreview(map)!
  assert(large && small && large !== small)
  let closed = 0
  const bitmap = () => ({ close: () => closed++ }) as unknown as ImageBitmap

  await walkAway()
  assert.equal(decodes.length, 1)
  assert.equal(map.image, large)
  await visit(10)
  decodes.shift()!(bitmap())
  await settle()
  assert.equal(closed, 1)
  assert.deepEqual(uploads, [])
  assert.equal(map.image, large)

  await walkAway()
  const frame = bitmap()
  decodes.shift()!(frame)
  await settle()
  assert.equal(map.image, large)
  await visit(155)
  assert.deepEqual(uploads, [frame])
  assert.equal(closed, 2)
  assert.equal(map.image, small, 'keep an ordinary recovery image')
  await visit(10)
  assert.notEqual(map.image, small)
  assert.deepEqual(requests, [preview, full])

  // A blocked worker falls back to the original, recoverable image.
  await walkAway()
  decodes.shift()!()
  await settle()
  await visit(155)
  assert.equal(uploads.at(-1), small)
  assert.equal(map.image, small)
  await visit(10)
  assert.notEqual(map.image, small)

  // A completed bitmap is also released if the wall detaches between samples.
  await walkAway()
  decodes.shift()!(bitmap())
  await settle()
  detach()
  assert.equal(closed, 3)

  noStore = true
  const second = new Texture()
  await startPreview(second, file)
  const leave = trackProjection(second, wall)!
  visible.push({ object: scene, material: { map: second }, geometry: wall })
  await visit(10)
  assert(savedPreview(second) && second.image !== savedPreview(second))
  visible.length = 0
  await walkAway()
  assert.equal(decodes.length, 0)
  assert.equal(second.image, savedPreview(second))
  assert.equal(uploads.at(-1), second.image)
  leave()

  noStore = false
  failed = true
  const retry = new Texture()
  retry.name = file
  await detailUpload(retry, preview, new AbortController().signal)
  assert.equal(urls.at(-1), preview, 'recover the ordinary image if fetching is blocked')

  failed = false
  hold = true
  const controller = new AbortController()
  const stale = detailUpload(retry, preview, controller.signal)
  const count = urls.length
  await settle()
  assert.equal(signal?.aborted, false)
  controller.abort()
  await assert.rejects(stale, { name: 'AbortError' })
  assert.equal(signal?.aborted, true)
  assert.equal(urls.length, count)
})
