// Run after npm run build with npx tsx server/test/region-loading-browser.ts.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, type Browser } from 'playwright-core'
import type { MeshStandardMaterial, Scene } from 'three'
import { greenShops } from '../../client/src/geo/greenStreet'
import { landmarkSites } from '../../client/src/geo/landmarkSites'
import sites from '../../client/src/geo/regionalBlockViews.json'
import { shopApproaches } from '../../client/src/geo/shopApproaches'
import { createWorld } from '../src/world'

const shop = sites.find((site) => site.id === 'w134951136')!
const station = sites.find((site) => site.id === 'w5639400')!
const lakeland = shopApproaches.find((site) => site.name === 'Lakeland')!
const gallery = shopApproaches.find((site) => site.name === 'Cambridge Contemporary Art')!
const green = greenShops.find((site) => site.name === 'Cambridge Gin Laboratory')!
const hitcham = landmarkSites.find((site) => site.id === 'n4648698354')!
const millRoad = /region-2-1-[\w-]+\.js(?:\?.*)?$/
const tablet = /\/assets\/scene-hitcham-[\w-]+\.webp$/

declare global {
  interface Window {
    __THREE_DEVTOOLS__: EventTarget
    streetFrame: {
      n: number
      x: number
      z: number
      shop: number
      station: number
      interior?: { texture: number; width: number }
      lakelandWidth?: number
      setts?: { normal: number; rough: number; width: number; roughWidth: number }
      tablet?: { texture: number; material: number; version: number; width: number; uv: number[] }
    }
    sidneyPlates: { src: string; geometryDisposed: boolean; materialDisposed: boolean }[]
    paving: { seed?: number; preview: boolean; original: boolean }
  }
}

// Count signed meshes submitted for this frame. A network success, or a
// texture built but never attached to the scene, should not pass this check.
function observeStreet() {
  const signs = new WeakMap<HTMLCanvasElement, string>()
  const watched = new WeakSet<object>()
  window.paving = { preview: false, original: false }
  window.sidneyPlates = []
  const draw = CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
    if (text === 'Co-op Food' || text === 'Cambridge') signs.set(this.canvas, text)
    draw.call(this, text, ...args)
  }
  window.__THREE_DEVTOOLS__ = new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe', (event) => {
    const scene = (event as CustomEvent<Scene>).detail
    if (!scene.isScene) return
    const after = scene.onAfterRender
    scene.onAfterRender = function (renderer, scene, camera, ...args) {
      after.call(this, renderer, scene, camera, ...args)
      if (renderer.domElement.getAttribute('aria-label') !== 'Cambridge 3D world') return
      const { x, z } = camera.position
      const frame: Window['streetFrame'] = { n: (window.streetFrame?.n ?? 0) + 1, x, z, shop: 0, station: 0 }
      for (const { geometry, material } of renderer.renderLists.get(scene, 0).opaque) {
        const { map, normalMap, roughnessMap } = material as MeshStandardMaterial
        const image = map?.image
        if (map?.name === '/materials/decor_shop.jpg') frame.interior = { texture: map.id, width: image?.width }
        if (map?.name === '/sidney-north/lakeland.jpg') frame.lakelandWidth = image?.width
        if (normalMap?.name === '/materials/setts-normal.jpg' && roughnessMap) {
          frame.setts = {
            normal: normalMap.id,
            rough: roughnessMap.id,
            width: normalMap.image?.width,
            roughWidth: roughnessMap.image?.width,
          }
        }
        if (map?.name === '/memorials/hitcham.jpg') {
          frame.tablet = {
            texture: map.id,
            material: material.id,
            version: map.version,
            width: image?.width,
            uv: [...map.repeat.toArray(), ...map.offset.toArray()],
          }
        }
        if (map?.name === '/materials/asphalt-diff.jpg' && !window.paving.original) {
          if (image instanceof ImageData && image.width === 16) {
            if (image.data.some((value, i) => i % 4 !== 3 && value > 0)) {
              window.paving.seed = map.id
            }
          } else if (map.id === window.paving.seed && image instanceof HTMLImageElement) {
            if (image.naturalWidth === 512) window.paving.preview = true
            if (image.naturalWidth === 2048) window.paving.original = true
          }
        }
        const text = signs.get(image)
        if (text === 'Co-op Food') frame.shop++
        if (text === 'Cambridge') frame.station++
        // The photo is shared. Only the individual plate's geometry and material
        // belong to this mount. Keep the observations independent of the scene.
        if (!geometry || watched.has(material) || !(image instanceof HTMLImageElement)) continue
        const src = map?.name || image.src
        if (!src.includes('/sidney-north/')) continue
        watched.add(material)
        const plate = { src, geometryDisposed: false, materialDisposed: false }
        window.sidneyPlates.push(plate)
        geometry.addEventListener('dispose', () => (plate.geometryDisposed = true))
        material.addEventListener('dispose', () => (plate.materialDisposed = true))
      }
      window.streetFrame = frame
    }
  })
}

const world = createWorld(':memory:')
world.http.listen(0, '127.0.0.1')
await once(world.http, 'listening')
const addr = world.http.address()
assert(addr && typeof addr !== 'string')
let browser: Browser | undefined
let failFirst!: () => void
const delay = new Promise<void>((resolve) => (failFirst = resolve))
let releasePaving!: () => void
const pavingDelay = new Promise<void>((resolve) => (releasePaving = resolve))
let releasePreview!: () => void
const previewDelay = new Promise<void>((resolve) => (releasePreview = resolve))
let failTablet!: () => void
const tabletDelay = new Promise<void>((resolve) => (failTablet = resolve))
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1100, height: 650 } })
  page.setDefaultTimeout(60000)
  const errors: string[] = []
  const requests: string[] = []
  let restoring = false
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (restoring && /WebGLRenderer: Context Lost/i.test(message.text())) return
    if (/WebGL.*(INVALID_|context lost)/i.test(message.text())) errors.push(message.text())
  })
  await page.addInitScript(observeStreet)
  const originals = ['/materials/setts-normal.jpg', '/materials/setts-rough.jpg', '/memorials/hitcham.jpg']
  const downloads: string[] = []
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (originals.includes(path)) downloads.push(path)
  })
  let tabletRequests = 0
  let previewAttempts = 0
  await page.route('**/assets/preview-setts-normal-*.webp', (route) => {
    if (++previewAttempts === 1) return route.abort('connectionreset')
    return route.continue()
  })
  await page.route(tablet, async (route) => {
    tabletRequests++
    await tabletDelay
    await route.fulfill({ status: 503, body: 'Missing cropped tablet' })
  })
  await page.route('**/assets/preview-asphalt-diff-*.webp', async (route) => {
    await previewDelay
    await route.continue()
  })
  await page.route('**/assets/scene-asphalt-diff-*.webp', async (route) => {
    await pavingDelay
    await route.fulfill({ status: 503, body: 'Missing prepared scan' })
  })
  let attempts = 0
  await page.route('**/materials/asphalt-diff.jpg', async (route) => {
    if (++attempts === 1) return route.fulfill({ status: 503, body: 'Temporary outage' })
    await route.continue()
  })
  await page.route(millRoad, async (route) => {
    requests.push(route.request().url())
    if (requests.length > 1) return route.continue()
    await delay
    await route.fulfill({ status: 503, contentType: 'text/plain', body: 'Temporary outage' })
  })

  const map = page.getByRole('dialog', { name: 'City map' })
  const search = map.getByRole('searchbox')
  const result = (name: string) => map.getByRole('button', { name: 'Route to ' + name, exact: true })
  async function teleport(site: Pick<typeof shop, 'name' | 'pos'>, query = site.name) {
    if (!(await map.isVisible())) await page.keyboard.press('m')
    await search.fill(query)
    await result(site.name).waitFor()
    await search.press('Enter')
    await map.getByRole('button', { name: 'Teleport', exact: true }).click()
    await page.waitForFunction(
      ([x, z]) => Math.hypot(window.streetFrame.x - x, window.streetFrame.z - z) < 8,
      site.pos
    )
  }

  await page.goto('http://127.0.0.1:' + addr.port)
  await page.fill('#name', 'Riley')
  await page.getByRole('button', { name: 'Explore as guest' }).click()
  await page.waitForFunction(() => window.paving.seed !== undefined)
  releasePreview()
  await page.waitForFunction(() => window.paving.preview)
  releasePaving()
  await page.waitForFunction(() => window.paving.original)
  assert.equal(attempts, 2, 'Expected one retry of the original asphalt scan')
  console.log('Paving rendered a preview and recovered after a missing WebP and a transient JPEG failure.')
  assert.deepEqual(requests, [], 'Mill Road detail was requested at King’s Parade')
  console.log('Reached King’s Parade without a Mill Road request.')
  await page.waitForFunction(() => window.streetFrame.interior?.width === 768)
  const interior = await page.evaluate(() => window.streetFrame.interior!.texture)

  // Distant setts share one pair of textures with the nearby Green Street paving.
  async function setts(width: number) {
    await page.waitForFunction((size) => {
      const scan = window.streetFrame.setts
      return scan?.width === size && scan.roughWidth === size
    }, width)
    return page.evaluate(() => window.streetFrame.setts!)
  }
  const distant = await setts(256)
  assert.equal(previewAttempts, 2, 'Expected one retry of the interrupted distant scan')
  assert.deepEqual(downloads, [], 'Full detail requested at King’s Parade')
  assert.equal(tabletRequests, 0)
  await teleport(green, '10 Green Street')
  const near = await setts(1024)
  assert.equal(near.normal, distant.normal)
  assert.equal(near.rough, distant.rough)

  // Exercise a subsequent district disposal as well as the first restored
  // render. Releasing handles from the old context must not issue GL errors.
  restoring = true
  await page.getByLabel('Cambridge 3D world').evaluate((canvas) => {
    const gl = (canvas as HTMLCanvasElement).getContext('webgl2')!
    const extension = gl.getExtension('WEBGL_lose_context')!
    canvas.addEventListener('webglcontextlost', () => setTimeout(() => extension.restoreContext(), 250), {
      once: true,
    })
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('WebGL context did not recover')), 15000)
      canvas.addEventListener(
        'webglcontextrestored',
        () => {
          clearTimeout(timeout)
          resolve()
        },
        { once: true }
      )
      extension.loseContext()
    })
  })
  restoring = false
  const restored = await page.evaluate(() => window.streetFrame.n)
  await page.waitForFunction((n) => window.streetFrame.n > n + 4, restored)
  assert.deepEqual(await setts(1024), near)

  // A shop interior occupies just part of a repeated panorama. Check a
  // close instance of this shared map, not its batch's aggregate bounds.
  await teleport(gallery, gallery.address)
  await page.waitForFunction(() => window.streetFrame.interior?.width === 3072)
  assert.equal(await page.evaluate(() => window.streetFrame.interior!.texture), interior)

  // Hold the cropped WebP until its preview is actually drawn. A failed
  // promotion must restore the original photograph's UVs on the same mesh.
  assert.equal(tabletRequests, 0)
  await Promise.all([page.waitForRequest(tablet), teleport(hitcham, 'Hitcham Cloister')])
  await page.waitForFunction(() => window.streetFrame.tablet?.width === 384)
  const preview = await page.evaluate(() => window.streetFrame.tablet!)
  assert(preview.uv[0] > 1 && preview.uv[2] < 0)
  failTablet()
  await page.waitForFunction(() => window.streetFrame.tablet?.width === 2816)
  const original = await page.evaluate(() => window.streetFrame.tablet!)
  assert.equal(original.texture, preview.texture)
  assert.equal(original.material, preview.material)
  assert(original.version > preview.version)
  assert.deepEqual(original.uv, [1, 1, 0, 0])
  console.log('Green Street upgraded both scans and Hitcham restored original UVs after a failed crop.')

  // The map must know both branches even before Mill Road geometry loads.
  await page.keyboard.press('m')
  await search.fill("Marvin's Sandwiches")
  await result("Marvin's Sandwiches").waitFor()
  await result("Marvin's Sandwiches, Mill Road").waitFor()
  assert.deepEqual(requests, [], 'Searching the directory loaded Mill Road detail')
  await Promise.all([page.waitForRequest(millRoad), teleport(shop, '44A Mill Road')])
  const arrival = await page.evaluate(() => window.streetFrame.n)
  await page.waitForFunction((n) => window.streetFrame.n >= n + 4, arrival)
  assert.equal(await page.evaluate(() => window.streetFrame.shop), 0)
  await page.screenshot({ path: 'test-results/region-fitted.png' })
  assert.equal(requests.length, 1, 'Overlapping Mill Road downloads')
  const retry = page.waitForResponse((response) => millRoad.test(response.url()) && response.ok(), {
    timeout: 15000,
  })
  failFirst()
  await retry
  await page.waitForFunction(() => window.streetFrame.shop === 1)
  await page.screenshot({ path: 'test-results/region-loaded.png' })
  console.log('44A Mill Road rendered a single Co-op Food sign after the retry.')

  await teleport(lakeland, lakeland.address)
  await page.waitForFunction(() => window.streetFrame.lakelandWidth === 960)
  await page.waitForFunction(() =>
    window.sidneyPlates.some(
      (p) => p.src.endsWith('/sidney-north/lakeland.jpg') && !p.geometryDisposed && !p.materialDisposed
    )
  )
  await teleport(station)
  await page.waitForFunction(() => window.streetFrame.station > 0 && window.streetFrame.shop === 0)
  // The cleanup runs in passive effects, possibly just after the first station frame.
  await page.waitForFunction(
    () => window.sidneyPlates.every((p) => p.geometryDisposed && p.materialDisposed),
    undefined,
    { timeout: 5000 }
  )
  console.log(
    'Sidney Street released the rendered facade geometries and materials after travelling to the station.'
  )
  await teleport(shop)
  await page.waitForFunction(() => window.streetFrame.shop === 1 && window.streetFrame.station === 0)
  assert.equal(requests.length, 2, 'Expected one failed load and one successful retry across both visits')
  await teleport(hitcham, 'Hitcham Cloister')
  await page.waitForFunction(() => window.streetFrame.tablet?.width === 2816)
  assert.equal(await page.evaluate(() => window.streetFrame.tablet?.texture), original.texture)
  assert.equal(tabletRequests, 1)
  assert.deepEqual(downloads.sort(), originals, 'Expected a single download per shared original')
  assert.deepEqual(errors, [])
  console.log('Mill Road deferred at spawn, recovered from 503, rendered once and reused after station visit.')
} finally {
  failTablet()
  releasePreview()
  releasePaving()
  failFirst()
  await browser?.close()
  await world.close()
}
