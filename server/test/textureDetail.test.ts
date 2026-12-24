import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Texture,
  type WebGLRenderer,
} from 'three'
import { focusLens } from '../../client/src/three/zoom'

// Keep the initial camera and cropped-photo cases in region-loading-browser.
// Here we can control the exact drawing-buffer size, lens and travel frames.
test('zoom resolves individual surfaces, shares slots and abandons stale requests', async (t) => {
  const slateFile = '/materials/slate-diff.jpg'
  const files = ['/normal.jpg', '/rough.jpg', '/shop.jpg', '/parade-photo/4.jpg']
  const extra = Array.from({ length: 6 }, (_, i) => '/distant-' + i + '.jpg')
  const sources = [...files.slice(0, 3), ...extra, files[3]]
  const urls = Object.fromEntries(sources.map((file, i) => [file, '/preview-' + i + '.webp']))
  const previews: string[] = []
  let cancelled = false
  let live = 0
  let peak = 0
  const variables = {
    __CAMWALK_PREVIEW_URLS__: {
      ...urls,
      [slateFile]: '/slate.webp',
      '/materials/asphalt-diff.jpg': '/road.webp',
      '/sidney-south/102.jpg': '/display.webp',
      '/sidney-south/221.jpg': '/bank.webp',
    },
    Image: class {
      onload?: () => void
      fetchPriority = 'auto'
      set src(url: string) {
        previews.push(url)
        if (url === urls[files[3]]) {
          assert.equal(this.fetchPriority, 'high')
          return
        }
        queueMicrotask(() => this.onload?.())
      }
      removeAttribute(attr: string) {
        assert.equal(attr, 'src')
        cancelled = true
      }
      async decode() {
        peak = Math.max(peak, ++live)
        await new Promise<void>((resolve) => setImmediate(resolve))
        live--
      }
    },
  }
  for (const [key, value] of Object.entries(variables)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const { beginUploads, endUploads } = await import('../../client/src/three/firstUpload')
  const { beginTextureDetail, startPreview, trackReflection, updateTextureDetail } = await import(
    '../../client/src/three/textureDetail'
  )
  const { loadElevation } = await import('../../client/src/three/usePhoto')
  let now = 100
  t.mock.method(performance, 'now', () => now)
  const requests: { url: string; signal: AbortSignal }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, { signal }: { signal: AbortSignal }) => {
    requests.push({ url, signal })
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  })
  const scene = new Scene()
  const camera = new PerspectiveCamera(60, 1, 0.1, 200)
  const opaque: Mesh[] = []
  const transparent: Mesh[] = []
  const gl = {
    domElement: { width: 600, height: 600 },
    renderLists: {
      get: () => ({
        opaque: opaque.map((object) => ({ object, material: object.material, geometry: object.geometry })),
        transparent: transparent.map((object) => ({
          object,
          material: object.material,
          geometry: object.geometry,
        })),
      }),
    },
  } as unknown as WebGLRenderer
  t.after(beginUploads(gl))
  const leave = beginTextureDetail()
  t.after(leave)
  endUploads(gl)
  const [normalMap, roughnessMap, map, interior] = await Promise.all(
    sources.slice(0, -1).map(async (file) => {
      const texture = new Texture()
      assert.equal(await startPreview(texture, file), true)
      assert.equal(texture.version, 1)
      return texture
    })
  )
  assert.equal(peak, 4)
  assert.equal(live, 0)
  assert.equal(requests.length, 0)
  const material = new MeshStandardMaterial({ normalMap, roughnessMap })
  normalMap.repeat.setScalar(0.5)
  const paving = new InstancedMesh(new BoxGeometry(), material, 2)
  // One piece behind the camera, another twelve metres in front. Their
  // combined sphere encloses the camera but neither warrants full detail.
  paving.setMatrixAt(0, new Matrix4().makeTranslation(0, 0, 2))
  paving.setMatrixAt(1, new Matrix4().makeTranslation(0, 0, -12))
  paving.computeBoundingSphere()
  // The same two isolated pieces in one indexed road mesh. A broad
  // bounding sphere by itself would promote the surface at 1x. The
  // last, partial cluster is the one that should resolve at 4x.
  const road = new BufferGeometry()
  road.setAttribute(
    'position',
    new Float32BufferAttribute([-1, -1, 2, 1, -1, 2, 0, 1, 2, -1, -1, -12, 1, -1, -12, 0, 1, -12], 3)
  )
  road.setIndex([...Array.from({ length: 64 }, () => [0, 1, 2]).flat(), 3, 4, 5])
  road.computeBoundingSphere()
  const indexed = new Mesh(road, material)
  t.after(() => road.dispose())
  const shop = new Mesh(new PlaneGeometry(6, 6), new MeshStandardMaterial({ map }))
  const sample = async () => {
    now += 150
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    updateTextureDetail({ gl, scene, camera })
    await new Promise<void>((resolve) => setImmediate(resolve))
  }
  const active = () => requests.filter((r) => !r.signal.aborted).map((r) => r.url)
  // The sign fills the edge during the transition, but is beyond the
  // right edge at 4x and small enough for its preview at 1x.
  shop.position.set(5.9, 0, -16)
  shop.updateMatrixWorld()
  opaque.push(shop)
  focusLens(camera, 4, 1 / 40)
  await sample()
  focusLens(camera, 1, 1 / 60)
  await sample()
  assert.equal(requests.length, 0)
  focusLens(camera, 1, 1)
  opaque.pop()

  shop.position.set(0, 0, -45)
  shop.updateMatrixWorld()
  opaque.push(paving, indexed, shop)
  await sample()
  await sample()
  assert.equal(requests.length, 0)
  opaque.shift()
  camera.zoom = 4
  await sample()
  await sample()
  assert.deepEqual(active(), files.slice(0, 2))
  opaque.shift()
  now += 1600
  await sample()
  assert.deepEqual(active(), [files[0], files[2]])
  camera.position.x = 100
  opaque.length = 0
  await sample()
  assert.deepEqual(active(), [])
  assert.equal(normalMap.version, 1)
  camera.position.x = 0
  await sample()
  assert.deepEqual(active(), [])
  // Only the reflection is visible. A later direct view must share its request.
  const glass = new Mesh(shop.geometry, new MeshStandardMaterial({ transparent: true }))
  glass.position.z = -6
  glass.updateMatrixWorld()
  trackReflection(glass.material, map)
  transparent.push(glass)
  await sample()
  assert.deepEqual(active(), [files[2]])
  const before = requests.length
  opaque.push(shop)
  now += 600
  await sample()
  assert.equal(requests.length, before)
  assert.deepEqual(active(), [files[2]])
  transparent.length = 0
  glass.material.dispose()

  // A canceled Suspense projection must not start a full fallback on exit.
  const projection = loadElevation(files[3], files[3])
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.deepEqual(active(), [files[2]])
  assert.deepEqual(previews, Object.values(urls))
  assert.equal(cancelled, false)
  leave()
  assert.ok(cancelled)
  assert.equal((await projection).image, null)
  assert.deepEqual(active(), [])
  assert(!requests.some((r) => r.url === files[3]))

  // At the reverse Parade start the corner may be visible for three
  // seconds before Chrome reaches its image. Keep it while the preview
  // queue is moving, but bypass it if the transfer really does stall.
  const finish = beginTextureDetail()
  t.after(finish)
  cancelled = false
  const corner = new Texture()
  const stalled = startPreview(corner, files[3])
  shop.material.map = corner
  await sample()
  now += 2900
  await startPreview(new Texture(), extra[0])
  await sample()
  assert.equal(cancelled, false)
  assert.deepEqual(active(), [])
  // Both slots can be busy for many seconds on a slow connection. A
  // thumbnail may still arrive before we can even start its replacement.
  opaque.push(paving)
  now += 600
  await sample()
  assert.deepEqual(active(), files.slice(0, 2))
  now += 3000
  await sample()
  assert.equal(cancelled, false)
  assert.deepEqual(active(), files.slice(0, 2))
  opaque.pop()
  now += 1600
  await sample()
  assert(cancelled)
  await stalled
  assert.deepEqual(active(), [files[0], files[3]])

  // The fitted windows at Guest Road go away when the Mill Road pack
  // arrives. Don't upload a 3K panorama for just those temporary panes.
  const panes = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial({ map: interior }), 1)
  panes.setMatrixAt(0, new Matrix4().makeTranslation(0, 0, -5))
  panes.computeBoundingSphere()
  const tile = new Group().add(panes)
  tile.userData.fittedAt = now
  opaque.splice(0, 1, panes)
  now += 900
  await sample()
  assert(!active().includes(interior.name))
  opaque.length = 0
  now += 900
  await sample()
  assert(!active().includes(interior.name))
  // A persistent fallback must still get full detail if its pack fails.
  opaque.push(panes)
  now += 600
  await sample()
  assert(active().includes(interior.name))
  finish()

  // A jump from King's Parade to Mill Road can keep the same asphalt
  // in view. Preserve the download and start at most one more full map.
  t.after(beginUploads(gl))
  t.after(beginTextureDetail())
  const asphalt = new Texture()
  await startPreview(asphalt, '/materials/asphalt-diff.jpg')
  await new Promise<void>((resolve) => setImmediate(resolve))
  const ongoing = requests.at(-1)!
  assert.deepEqual(active(), [asphalt.name])
  endUploads(gl)
  camera.position.x = 100
  shop.material.map = asphalt
  shop.position.set(100, 0, -6)
  shop.updateMatrixWorld()
  paving.position.x = 100
  paving.updateMatrixWorld()
  opaque.splice(0, opaque.length, shop, paving)
  await sample()
  await sample()
  assert.equal(ongoing.signal.aborted, false)
  assert.deepEqual(active(), [asphalt.name, normalMap.name])

  // A direct Boots arrival must not wait for a preview of the opposite
  // bank. On the gallery turn both distant sources can start smaller.
  camera.position.set(236.74, 1.62, -191.6)
  await sample()
  const frontages = ['/sidney-south/102.jpg', '/sidney-south/221.jpg']
  for (const file of frontages) assert.equal(startPreview(new Texture(), file), undefined)
  camera.position.set(33.6, 1.62, -205.2)
  await sample()
  for (const file of frontages) assert.equal(await startPreview(new Texture(), file), true)
  assert.deepEqual(previews.slice(-2), ['/display.webp', '/bank.webp'])

  // With a two-metre repeat four metres away the camera resolves 260 px.
  // Upgrade the 256 px data independently of the 512 px colour, including
  // when the two share a mesh. A closer look must still get the full scan.
  const slate = new Texture()
  slate.repeat.copy(normalMap.repeat)
  await startPreview(slate, slateFile)
  const roof = new Mesh(shop.geometry, new MeshStandardMaterial({ map: slate, normalMap }))
  roof.geometry.computeBoundingSphere()
  roof.position.z = -4
  roof.updateMatrixWorld()
  opaque.splice(0, opaque.length, roof)
  camera.position.set(0, 0, 0)
  camera.zoom = 1
  await sample()
  await sample()
  assert.deepEqual(active(), [normalMap.name])
  focusLens(camera, 4, 1 / 60)
  await sample()
  assert.deepEqual(active(), [normalMap.name, slateFile])
})
