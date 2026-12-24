import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Texture, type WebGLRenderer } from 'three'
import {
  beginUploads,
  detailUpload,
  endUploads,
  firstUpload,
  savedPreview,
} from '../../client/src/three/firstUpload'
import { preparedTextures } from '../../client/src/three/textureURL'

test('scene uploads are bounded, keep recoverable images and reuse only current scene files', async (t) => {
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
  let cacheMode: RequestCache | undefined
  let duringDecode: (() => void) | undefined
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
  provide('fetch', async (_: string, options: RequestInit) => {
    requests++
    cacheMode = options.cache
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
    duringDecode?.()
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

  await t.test('travel during a cached decode leaves the preview and cache entry intact', async () => {
    noStore = false
    const stop = start()
    endUploads(renderer)
    const map = maps[0]
    const preview = map.image
    const before = uploaded
    const trip = new AbortController()
    duringDecode = () => trip.abort()
    await assert.rejects(detailUpload(map, files[1], trip.signal), { name: 'AbortError' })
    duringDecode = undefined
    assert.equal(map.image, preview)
    assert.equal(map.version, 1)
    assert.equal(disposed, files.length)
    assert.equal(uploaded, before)
    assert.equal(closed, before + 1)
    assert.ok(stored.has(files[1]))

    const source = '/materials/brick-normal.jpg'
    assert.equal(await detailUpload(map, source, new AbortController().signal), map)
    assert.equal(cacheMode, 'default')
    assert.equal(stored.has(source), false)
    assert.ok(map.image instanceof Image)
    assert.equal(map.version, 2)
    assert.equal(disposed, files.length + 1)
    assert.equal(uploaded, before + 1)
    stop()
  })

  await t.test('only the active street uses the worker and travel closes an obsolete transfer', async () => {
    let made = 0,
      released = 0
    let interrupt: AbortController | undefined
    const old = Object.getOwnPropertyDescriptor(globalThis, 'Worker')
    class Thread {
      onmessage!: (event: { data: { id: number; bitmap: unknown } }) => void
      constructor() {
        made++
      }
      postMessage({ id, blob, options }: { id: number; blob: Blob; options: ImageBitmapOptions }) {
        assert.ok(blob.size)
        assert.deepEqual(options, {
          imageOrientation: 'flipY',
          colorSpaceConversion: 'none',
          premultiplyAlpha: 'none',
        })
        queueMicrotask(() => {
          interrupt?.abort()
          this.onmessage({ data: { id, bitmap: { close: () => released++ } } })
        })
      }
      terminate() {}
    }
    Object.defineProperty(globalThis, 'Worker', { value: Thread, configurable: true })
    const stop = start()
    try {
      await firstUpload(new Texture(), files[0])
      assert.equal(made, 0)
      endUploads(renderer)
      const map = new Texture()
      await detailUpload(map, files[1], new AbortController().signal)
      assert.equal(made, 1)
      assert.equal(released, 1)
      const image = map.image
      assert.ok(image instanceof Image)
      interrupt = new AbortController()
      await assert.rejects(detailUpload(map, files[2], interrupt.signal), { name: 'AbortError' })
      assert.equal(map.image, image)
      assert.equal(released, 2)
    } finally {
      stop()
      if (old) Object.defineProperty(globalThis, 'Worker', old)
      else Reflect.deleteProperty(globalThis, 'Worker')
    }
  })

  await t.test('late opening images run one at a time without blocking current detail', async (sub) => {
    const stop = start()
    const maps = [new Texture(), new Texture(), new Texture()]
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    let starts = 0
    provide('createImageBitmap', async () => {
      if (++starts === 1) await held
      return { close() {} }
    })
    const init = renderer.initTexture
    sub.mock.method(renderer, 'initTexture', (map: Texture) => {
      if (map === maps[0]) throw new Error('Failed opening upload')
      init.call(renderer, map)
    })
    const backlog = maps.map((map, i) => firstUpload(map, '/market-photo/test-' + i + '.webp')!)
    endUploads(renderer)
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(starts, 1)
    const current = new Texture()
    await detailUpload(current, '/trinity/9.jpg', new AbortController().signal)
    assert.equal(current.version, 1)
    assert.equal(starts, 2)
    assert.ok(maps.every((map) => !map.image))
    const failed = assert.rejects(backlog[0], /Failed opening upload/)
    release()
    await Promise.all([failed, ...backlog.slice(1)])
    assert.equal(starts, 4)
    assert.ok(maps.slice(1).every((map) => map.version === 1))
    stop()
  })

  await t.test('detail survives denied storage and an absent bitmap decoder', async () => {
    storage = false
    Reflect.deleteProperty(globalThis, 'createImageBitmap')
    const stop = start()
    endUploads(renderer)
    const before = requests
    const map = await detailUpload(new Texture(), files[1], new AbortController().signal)
    assert.equal(requests, before + 1)
    assert.equal(cacheMode, 'force-cache')
    assert.ok(map.image instanceof Image)
    assert.equal(map.version, 1)
    stop()
  })

  await t.test('shared original window photographs use the browser HTTP cache', async () => {
    const file = '/market-photo/12.webp'
    storage = bitmaps = true
    noStore = false
    provide('createImageBitmap', async () => ({ close() {} }))
    const stop = start()
    const map = await firstUpload(new Texture(), file)
    assert.ok(map?.image instanceof Image)
    assert.equal(cacheMode, 'default')
    assert.equal(stored.has(file), false)
    stop()
  })

  await t.test('Only a matching, cacheable Parade original can return to its own preview', async () => {
    const stop = start()
    const signal = new AbortController().signal
    const preview = new Image()
    async function original(file: string) {
      const map = new Texture()
      map.name = file
      map.image = preview
      await detailUpload(map, file, signal)
      assert.equal(cacheMode, 'default')
      assert.ok(!stored.has(file))
      return map
    }
    const file = '/parade-photo/9.jpg'
    const map = await original(file)
    assert.equal(savedPreview(map), preview)
    map.image = preview
    const before = requests
    await detailUpload(map, file, signal)
    assert.notEqual(map.image, preview)
    assert.equal(requests, before)
    assert.equal(savedPreview(await original('/parade-photo/13.jpg')), undefined, 'different crop')
    assert.equal(savedPreview(await original('/sidney-south/82.jpg')), undefined, 'temporary district')
    noStore = true
    assert.equal(savedPreview(await original(file)), undefined, 'each texture respects its own response')
    assert.equal(requests, before + 3)
    noStore = false
    stop()
  })

  await t.test('prepared downloads retry only a transport failure and respect travel', async () => {
    storage = false
    const stop = start()
    const attempts = files.map(() => 0)
    const trip = new AbortController()
    provide('fetch', async (url: string) => {
      const n = files.indexOf(url)
      attempts[n]++
      if (n === 0 && attempts[n] === 2) return new Response('pixels')
      if (n === 1) return new Response(null, { status: 404 })
      if (n === 3) trip.abort()
      if (n === 4) {
        if (attempts[n] === 2) return new Response('complete')
        return new Response(new ReadableStream({ start: (body) => body.error(new TypeError('Interrupted')) }))
      }
      throw new TypeError('Connection reset')
    })
    const image = await firstUpload(new Texture(), files[0])
    assert.ok(image?.image instanceof Image)
    await assert.rejects(firstUpload(new Texture(), files[1])!, /Unavailable texture/)
    await assert.rejects(firstUpload(new Texture(), files[2])!, /Connection reset/)
    await assert.rejects(detailUpload(new Texture(), files[3], trip.signal), { name: 'AbortError' })
    assert.equal((await firstUpload(new Texture(), files[4]))?.version, 1)
    assert.deepEqual(attempts.slice(0, 5), [2, 1, 2, 1, 2])
    stop()
  })
})
