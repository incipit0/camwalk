import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'

test('prepared HDR rooms load a standby on the same texture only after a WebP miss', async (t) => {
  const shop = '/materials/gear_store.hdr'
  const dining = '/materials/warm_restaurant.hdr'
  const variables = {
    __CAMWALK_TEXTURES__: { [shop]: '/shop.webp', [dining]: '/dining.webp' },
    __CAMWALK_PREVIEW_URLS__: { [shop]: '/shop.jpg', [dining]: '/dining.jpg' },
  }
  for (const [key, value] of Object.entries(variables)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const { photo, surface } = await import('../../client/src/three/materials')
  const { beginTextureDetail } = await import('../../client/src/three/textureDetail')
  t.after(beginTextureDetail())
  const calls: string[] = []
  t.mock.method(T.ImageLoader.prototype, 'load', (...args: Parameters<T.ImageLoader['load']>) => {
    const [url, loaded, , failed] = args
    calls.push(url)
    const image = { src: url } as HTMLImageElement
    queueMicrotask(() => {
      if (url === '/shop.webp') failed?.(new Error('Missing room'))
      else loaded?.(image)
    })
    return image
  })
  const display = surface('retailWindow')
  const tables = surface('restaurantWindow')
  assert.ok(display instanceof T.MeshStandardMaterial && tables instanceof T.MeshStandardMaterial)
  assert.ok(display.map && tables.map)
  assert.deepEqual(calls, ['/shop.webp', '/dining.webp'])
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.deepEqual(calls, ['/shop.webp', '/dining.webp', '/shop.jpg'])
  assert.equal(tables.map.image.src, '/dining.webp')
  assert.equal(display.map.image.src, '/shop.jpg')
  assert.equal(display.map, photo(shop))
  assert.equal(display.map.wrapS, T.RepeatWrapping)
  assert.equal(display.map.colorSpace, T.SRGBColorSpace)
  assert.ok(display.map.version > 0)
  display.dispose()
  tables.dispose()
})
