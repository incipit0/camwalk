import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, PlaneGeometry, Scene, Texture, type WebGLRenderer } from 'three'

test('A distant opening photo keeps its crop, zooms and returns without a second download', async (t) => {
  const file = '/parade-photo/4.jpg'
  const photo = '/assets/scene-shop-72ed.webp'
  const thumbnail = '/assets/preview-shop-c24d.webp'
  const chapel = '/chapel/porters.jpg'
  const gate = '/assets/scene-gate-9c7f.webp'
  const requests: string[] = []
  class Image {
    onload?: () => void
    width = 256
    height = 384
    set src(url: string) {
      if (url !== thumbnail) {
        this.width = 1868
        this.height = 2296
      }
      queueMicrotask(() => this.onload?.())
    }
  }
  for (const [key, value] of Object.entries({
    __CAMWALK_TEXTURES__: { [file]: photo, [chapel]: gate },
    __CAMWALK_PREVIEW_URLS__: { [file]: thumbnail, [chapel]: thumbnail },
    Image,
  })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  let time = 200
  t.mock.method(performance, 'now', () => time)
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    requests.push(url)
    return new Response('pixels')
  })
  const { beginUploads, endUploads, detailUpload } = await import('../../client/src/three/firstUpload')
  const { beginTextureDetail, startPreview, updateTextureDetail, trackProjection } = await import(
    '../../client/src/three/textureDetail'
  )
  const preparedWidths: number[] = []
  let lost = false
  const gl = {
    getContext: () => ({ isContextLost: () => lost }),
    initTexture: (texture: Texture) => preparedWidths.push((texture.image as { width: number }).width),
    domElement: { width: 1280, height: 720 },
    renderLists: { get: () => ({ opaque: [] }) },
  } as unknown as WebGLRenderer
  const scene = new Scene()
  const camera = new PerspectiveCamera(60, 1280 / 720, 0.1, 310)
  t.after(beginTextureDetail())
  t.after(beginUploads(gl))
  const map = new Texture()
  const wall = new PlaneGeometry(12, 15)
  const settle = () => new Promise<void>((resolve) => setImmediate(resolve))
  map.offset.set(0.1, 0.2)
  map.repeat.set(1.18, 1.2)
  await startPreview(map, file)
  t.after(trackProjection(map, wall)!)
  const second = new Texture()
  await startPreview(second, chapel)
  t.after(trackProjection(second, wall)!)
  await settle()
  endUploads(gl)
  assert.equal(map.image.width, 1868)
  assert.equal(second.image.width, 1868)
  assert.deepEqual(requests, [photo, gate])
  const sample = async (z: number, dt: number, zoom = 1, target?: { x: number; z: number }) => {
    time += dt
    camera.position.set(0, 0, z)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    updateTextureDetail({ gl, scene, camera }, target)
    await settle()
    return map.image.width
  }
  let freed = 0
  map.addEventListener('dispose', () => freed++)
  assert.equal(await sample(140, 200), 1868)
  assert.equal(await sample(140, 5900), 1868)
  assert.equal(await sample(140, 500, 4), 1868, 'the zoom still resolves the full elevation')
  assert.equal(await sample(140, 7000, 4), 1868)
  assert.equal(await sample(140, 300), 1868)
  assert.equal(await sample(140, 6100), 256)
  assert.equal(freed, 1)
  assert.deepEqual(preparedWidths, [256], 'upload the small preview at release without waiting for a turn')
  assert.equal(second.image.width, 1868, 'only one preview should transfer during a sample')
  await sample(140, 125)
  assert.equal(second.image.width, 256)
  assert.deepEqual(preparedWidths, [256, 256])
  assert.equal(await sample(80, 500), 256, 'moving along the threshold cannot churn the texture')
  assert.equal(await sample(180, 500), 256)
  assert.equal(await sample(180, 18, 1, { x: 0, z: 76 }), 1868, 'the lift can prepare the full view')
  assert.equal(await sample(185, 200), 1868)
  lost = true
  assert.equal(await sample(185, 7100), 256)
  assert.deepEqual(preparedWidths, [256, 256], 'leave a lost context for the renderer to restore')
  lost = false
  assert.equal(await sample(16, 200), 1868)
  assert.deepEqual(map.offset.toArray(), [0.1, 0.2])
  assert.deepEqual(map.repeat.toArray(), [1.18, 1.2])
  assert.deepEqual(requests, [photo, gate])

  // Shared window maps also appear on remote buildings, outside the
  // measured wall. A trip must never shrink them behind those users.
  for (const file of ['/market-photo/guildhall.webp', '/market-photo/12.webp', '/sidney-south/1020.jpg']) {
    const shared = new Texture()
    shared.name = file
    assert.equal(trackProjection(shared, wall), undefined)
  }

  const restored = [photo, gate]
  for (const file of ['/parade-photo/9.jpg', '/market-hill/82.jpg', '/market-photo/1-3.webp']) {
    const extra = new Texture()
    extra.name = file
    extra.userData.prepared = false
    extra.image = new Image()
    const preview = extra.image
    await detailUpload(extra, extra.name, new AbortController().signal)
    const full = extra.image
    assert.notEqual(full, preview)
    const release = trackProjection(extra, wall)
    assert.ok(release)
    const stationary = () => sample(145, 200)
    await stationary()
    await sample(145, 6300)
    await stationary()
    await stationary()
    assert.equal(extra.image, preview)
    await sample(10, 200)
    await sample(10, 200)
    assert.equal(extra.image.width, full.width)
    restored.push(file)
    assert.deepEqual(requests, restored)
    release()
  }
})
