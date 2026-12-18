// Run after npm run build with npx tsx server/test/region-loading-browser.ts.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, type Browser } from 'playwright-core'
import type { MeshStandardMaterial, Scene } from 'three'
import sites from '../../client/src/geo/regionalBlockViews.json'
import { shopApproaches } from '../../client/src/geo/shopApproaches'
import { createWorld } from '../src/world'

const shop = sites.find((site) => site.id === 'w134951136')!
const station = sites.find((site) => site.id === 'w5639400')!
const lakeland = shopApproaches.find((site) => site.name === 'Lakeland')!
const millRoad = /region-2-1-[\w-]+\.js(?:\?.*)?$/

declare global {
  interface Window {
    __THREE_DEVTOOLS__: EventTarget
    streetFrame: { n: number; x: number; z: number; shop: number; station: number }
    sidneyPlates: { src: string; geometryDisposed: boolean; materialDisposed: boolean }[]
    paving: { preview: boolean; original: boolean }
  }
}

// Count signed meshes submitted for this frame. A network success, or a
// texture built but never attached to the scene, should not pass this check.
function observeStreet() {
  const signs = new WeakMap<HTMLCanvasElement, string>()
  const watched = new WeakSet<object>()
  const previews = new WeakSet<object>()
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
      const frame = { n: (window.streetFrame?.n ?? 0) + 1, x, z, shop: 0, station: 0 }
      for (const { geometry, material } of renderer.renderLists.get(scene, 0).opaque) {
        const map = (material as MeshStandardMaterial).map
        const image = map?.image
        if (map && !window.paving.original) {
          if (image instanceof ImageData && image.width === 16 && !previews.has(map)) {
            if (image.data.some((value, i) => i % 4 !== 3 && value > 0)) {
              previews.add(map)
              window.paving.preview = true
            }
          } else if (
            previews.has(map) &&
            image instanceof HTMLImageElement &&
            image.src.endsWith('/materials/asphalt-diff.jpg') &&
            image.naturalWidth > 16
          ) {
            window.paving.original = true
          }
        }
        const text = signs.get(image)
        if (text === 'Co-op Food') frame.shop++
        if (text === 'Cambridge') frame.station++
        // The photo is shared. Only the individual plate's geometry and material
        // belong to this mount. Keep the observations independent of the scene.
        if (!geometry || watched.has(material) || !(image instanceof HTMLImageElement)) continue
        if (!image.src.includes('/sidney-north/')) continue
        watched.add(material)
        const plate = { src: image.src, geometryDisposed: false, materialDisposed: false }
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
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1100, height: 650 } })
  page.setDefaultTimeout(60000)
  const errors: string[] = []
  const requests: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (/WebGL.*(INVALID_|context lost)/i.test(message.text())) errors.push(message.text())
  })
  await page.addInitScript(observeStreet)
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
    await map.getByRole('button', { name: 'Teleport here' }).click()
    await page.waitForFunction(
      ([x, z]) => Math.hypot(window.streetFrame.x - x, window.streetFrame.z - z) < 8,
      site.pos
    )
  }

  await page.goto('http://127.0.0.1:' + addr.port)
  await page.fill('#name', 'Riley')
  await page.getByRole('button', { name: 'Explore as guest' }).click()
  await page.waitForFunction(() => window.streetFrame?.n >= 8)
  assert.ok(await page.evaluate(() => window.paving.preview), 'No street scan preview during delayed download')
  releasePaving()
  await page.waitForFunction(() => window.paving.original)
  assert.equal(attempts, 2, 'Expected one retry of the original asphalt scan')
  console.log('Paving rendered a preview and recovered after a missing WebP and a transient JPEG failure.')
  assert.deepEqual(requests, [], 'Mill Road detail was requested at King’s Parade')
  console.log('Reached King’s Parade without a Mill Road request.')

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
  assert.deepEqual(errors, [])
  console.log('Mill Road deferred at spawn, recovered from 503, rendered once and reused after station visit.')
} finally {
  releasePaving()
  failFirst()
  await browser?.close()
  await world.close()
}
