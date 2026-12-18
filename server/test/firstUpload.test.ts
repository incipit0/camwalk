import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Texture, type WebGLRenderer } from 'three'
import { beginUploads, endUploads, firstUpload } from '../../client/src/three/firstUpload'
import { preparedTextures } from '../../client/src/three/textureURL'

test('opening uploads are bounded, keep recoverable images and reuse only current scene files', async (t) => {
  const files = Array.from({ length: 9 }, (_, i) => '/assets/scene-' + i + '.webp')
  const stale = '/assets/scene-previous.webp'
  const stored = new Map([[stale, new Response('old')]])
  for (const file of files) preparedTextures.add(file)
  t.after(() => files.forEach((file) => preparedTextures.delete(file)))
  let requests = 0,
    live = 0,
    peak = 0,
    closed = 0,
    uploaded = 0,
    disposed = 0
  let storage = true
  let bitmaps = true
  let noStore = false
  class Image {
    onload?: () => void
    set src(url: string) {
      assert.match(url, /^blob:/)
      queueMicrotask(() => this.onload?.())
    }
  }
  function provide(key: string, value: unknown) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  provide('Image', Image)
  provide('fetch', async () => {
    requests++
    return new Response('pixels', { headers: noStore ? { 'Cache-Control': 'no-store' } : {} })
  })
  const cache = {
    keys: async () => [...stored.keys()].map((url) => new Request(new URL(url, 'https://camwalk.test'))),
    delete: async (key: Request | string) =>
      stored.delete(typeof key === 'string' ? key : new URL(key.url).pathname),
    put: async (key: string, value: Response) => {
      stored.set(key, value)
    },
    match: async (key: string) => stored.get(key)?.clone(),
  }
  provide('caches', {
    async open() {
      if (!storage) throw new Error('Storage disabled')
      return cache
    },
  })
  provide('createImageBitmap', async (_: Blob, options: ImageBitmapOptions) => {
    if (!bitmaps) throw new Error('Unsupported decoder')
    assert.equal(options.imageOrientation, 'flipY')
    peak = Math.max(peak, ++live)
    await new Promise<void>((resolve) => setImmediate(resolve))
    return {
      close() {
        closed++
        live--
      },
    }
  })
  const renderer = {
    initTexture(map: Texture) {
      assert.equal(typeof map.image.close, 'function')
      uploaded++
    },
  } as WebGLRenderer
  const start = () => {
    const close = beginUploads(renderer)
    t.after(close)
    return close
  }
  const close = start()
  assert.equal(firstUpload(new Texture(), '/materials/brick-normal.jpg'), undefined)
  const maps = files.map(() => new Texture())
  await Promise.all(
    maps.map(async (map, i) => {
      map.addEventListener('dispose', () => disposed++)
      assert.equal(await firstUpload(map, files[i], true), map)
      assert.ok(map.image instanceof Image)
      assert.equal(map.version, 1)
    })
  )
  assert.equal(stored.has(stale), false)
  assert.equal(requests, files.length)
  assert.equal(peak, 4)
  assert.equal(live, 0)
  assert.equal(uploaded, files.length)
  assert.equal(closed, uploaded)
  assert.equal(disposed, uploaded)
  endUploads(renderer)
  assert.equal(firstUpload(new Texture(), files[0]), undefined)
  close()
  const stop = start()
  const texture = new Texture()
  const reload = firstUpload(texture, files[0])
  stop()
  await reload
  assert.equal(requests, files.length)
  assert.equal(uploaded, files.length)
  assert.ok(texture.image instanceof Image)

  // A rejected bitmap must still leave a usable ordinary image on a
  // private or insecure origin. Neither fallback needs a second request.
  storage = bitmaps = false
  const stopFallback = start()
  const fallback = new Texture()
  await firstUpload(fallback, files[0])
  stopFallback()
  assert.ok(fallback.image instanceof Image)
  assert.equal(fallback.version, 1)
  assert.equal(requests, files.length + 1)
  assert.equal(uploaded, files.length)

  storage = bitmaps = noStore = true
  stored.delete(files[0])
  const stopPrivate = start()
  await firstUpload(new Texture(), files[0])
  stopPrivate()
  assert.equal(stored.has(files[0]), false)
  assert.equal(uploaded, files.length + 1)
  assert.equal(closed, uploaded)
})
