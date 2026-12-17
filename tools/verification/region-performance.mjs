// Run after npm run build.
// node --import tsx tools/verification/region-performance.mjs baseline client/dist
// Use the same machine, browser and viewport for comparisons. The server
// serves production files over unthrottled loopback, without gzip.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { createWorld } from '../../server/src/world.ts'
import { regionView } from '../../client/src/geo/mapView.ts'

const [name = 'current', dist = 'client/dist'] = process.argv.slice(2)
assert(/^[\w-]+$/.test(name), 'Use a simple report name')
assert(existsSync(path.join(dist, 'index.html')), 'Build the client first')
assert(!existsSync(path.join(dist, 'models/cambridge.glb')), 'Expected the procedural city')
const folder = 'test-results/region-bench'
await mkdir(folder, { recursive: true })
const file = path.join(folder, name + '.json')
const viewport = { width: 1100, height: 650 }
const world = createWorld(':memory:', { current: path.resolve(dist) })
world.http.listen(0, '127.0.0.1')
await once(world.http, 'listening')
const home = 'http://127.0.0.1:' + world.http.address().port
const errors = []

// Install observers in this browser context only. No telemetry in the game.
function observe() {
  performance.setResourceTimingBufferSize(3000)
  const stats = (window.bench = { peakHeapBytes: 0, frames: [] })
  const sample = () => {
    if (stats.start) stats.peakHeapBytes = Math.max(stats.peakHeapBytes, performance.memory.usedJSHeapSize)
  }
  setInterval(sample, 100)
  // Mirror the camera threshold in Neighbourhood to estimate the frame
  // intervals around tile changes. These include CPU and browser scheduling.
  let x = 8,
    z = -13
  window.__THREE_DEVTOOLS__ = new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail: scene }) => {
    if (!scene.isScene) return
    const render = scene.onAfterRender
    scene.onAfterRender = function (renderer, scene, camera, ...args) {
      render.call(this, renderer, scene, camera, ...args)
      // Pilot sets the canvas label when it binds the controls, after the
      // Rapier foundation is ready. Only sample the main PlayScene camera.
      if (!camera.isPerspectiveCamera || camera.far !== 310 || !renderer.domElement.hasAttribute('aria-label'))
        return
      const time = performance.now()
      sample()
      if (!stats.ready) {
        stats.ready = time
        stats.entryPeak = stats.peakHeapBytes
        const gl = renderer.getContext()
        const debug = gl.getExtension('WEBGL_debug_renderer_info')
        stats.gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
      }
      const pos = camera.position
      const change = Math.abs(x - pos.x) > 45 || Math.abs(z - pos.z) > 45
      if (change) {
        x = pos.x
        z = pos.z
      }
      stats.memory = renderer.info.memory
      if (document.querySelector('.city-stop')) stats.frames.push({ time, change, x: pos.x, z: pos.z })
    }
  })
}

function times(intervals) {
  const sorted = intervals.map((ms) => Math.round(ms * 10) / 10).sort((a, b) => a - b)
  return { count: sorted.length, p95: sorted[Math.ceil(sorted.length * 0.95) - 1], worst: sorted.at(-1) }
}

async function enter(page) {
  await page.goto(home)
  await page.fill('#name', 'Riley')
  await page.evaluate(() => {
    document.addEventListener(
      'click',
      () => {
        window.bench.start = performance.now()
      },
      { once: true, capture: true }
    )
  })
  await page.getByRole('button', { name: 'Explore as guest' }).click()
  await page.waitForFunction(() => window.bench.ready, null, { timeout: 90000 })
  return page.evaluate(() => {
    const { ready, start, entryPeak } = window.bench
    // Resource Timing reports complete HTTP resources, excludes Socket.IO frames.
    const resources = performance
      .getEntriesByType('resource')
      .filter((r) => r.startTime >= start && r.responseEnd <= ready)
    const byType = {}
    const images = []
    for (const r of resources) {
      const path = new URL(r.name).pathname
      const ext = path.match(/\.([a-z\d]+)$/i)?.[1] || 'other'
      byType[ext] = (byType[ext] ?? 0) + r.transferSize
      if (['jpg', 'webp', 'png', 'hdr', 'avif'].includes(ext)) images.push({ path, bytes: r.transferSize })
    }
    return {
      gpu: window.bench.gpu,
      joinToControlMs: Math.round(ready - start),
      transferBytes: resources.reduce((sum, r) => sum + r.transferSize, 0),
      byType,
      images: images.sort((a, b) => b.bytes - a.bytes),
      peakHeapBytes: entryPeak,
      scripts: resources
        .filter((r) => new URL(r.name).pathname.endsWith('.js'))
        .map((r) => new URL(r.name).pathname),
    }
  })
}

// Drop exact pins at both ends of the stretch on w1530338643, and at
// station/Co-op approaches. Works even before a shop enters the directory.
async function pin(page, [x, z], action) {
  await page.keyboard.press('m')
  const map = page.getByRole('dialog', { name: 'City map' })
  await map.getByRole('button', { name: 'Full map' }).click()
  await map.getByRole('button', { name: 'Drop pin', exact: true }).click()
  const box = await map.getByLabel('Map of central Cambridge').boundingBox()
  const v = regionView(box.width, box.height)
  await page.mouse.click(
    box.x + box.width / 2 + (x - v.x) * v.scale,
    box.y + box.height / 2 + (z - v.z) * v.scale
  )
  await map.getByRole('button', { name: action }).click()
}

async function visit(page, pose) {
  const cdp = await page.context().newCDPSession(page)
  function arrived([x, z]) {
    const last = pose()
    assert(last && Math.hypot(last.x - x, last.z - z) < 1.5, 'Unexpected arrival ' + JSON.stringify(last))
  }
  async function teleport(pos) {
    await pin(page, pos, 'Teleport here')
    await page.evaluate(async () => {
      for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame)
    })
    arrived(pos)
  }
  async function walk(pos) {
    await page.evaluate(() => {
      window.bench.frames = []
    })
    await pin(page, pos, 'Walk here')
    const stop = page.getByRole('button', { name: 'Stop walking' })
    await stop.waitFor()
    await stop.waitFor({ state: 'detached', timeout: 90000 })
    arrived(pos)
    const frames = await page.evaluate(() => window.bench.frames)
    const intervals = frames.slice(1).map((frame, i) => frame.time - frames[i].time)
    const changes = frames.flatMap((f, i) => (f.change ? [i] : []))
    assert(changes.length && intervals.length, 'Expected a neighbourhood crossing')
    const worst = intervals.indexOf(Math.max(...intervals))
    const { x, z, time } = frames[worst]
    return {
      allMs: times(intervals),
      worstAt: { x, z, frame: worst, elapsedMs: Math.round(time - frames[0].time) },
      changeCount: changes.length,
      // The crossing interval and 23 following frames allow for a delayed rebuild.
      changeMs: times(changes.flatMap((i) => intervals.slice(Math.max(0, i - 1), i + 23))),
    }
  }
  const guest = [1128.6, 299],
    emery = [1227.8, 361.8]
  await teleport(guest)
  const walks = [await walk(emery), await walk(guest)]
  console.log('Mill Road out and back', JSON.stringify(walks))
  const stops = []
  const station = [1334, 1076],
    coop = [1195.63, 334.83]
  for (const pos of [station, coop, station, coop, station]) {
    await teleport(pos)
    await cdp.send('HeapProfiler.collectGarbage')
    const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
    const memory = await page.evaluate(() => ({ ...window.bench.memory }))
    stops.push({
      stop: pos === station ? 'station' : 'coop',
      ...memory,
      heapBytes: usedSize,
      backingStorageSize,
    })
  }
  console.table(stops)
  return { walks, stops, peakHeapBytes: await page.evaluate(() => window.bench.peakHeapBytes) }
}

let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--disable-background-networking', '--enable-precise-memory-info'],
  })
  const context = await browser.newContext({ viewport })
  await context.addInitScript(observe)
  const report = { browser: browser.version(), viewport, dist, errors }
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  let last
  page.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      if (typeof payload === 'string' && payload.startsWith('42["move",'))
        last = JSON.parse(payload.slice(2))[1]
    })
  )
  const scripts = []
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(new URL(r.url()).pathname)
  })
  // The repeat visit uses the same tab with ordinary HTTP revalidation.
  // Its sampled peak can include the previous scene until garbage collection.
  for (const phase of ['cold', 'warm']) {
    scripts.length = 0
    const entry = await enter(page)
    report[phase] = { ...entry, startScripts: scripts.slice() }
    console.log(phase, { ...entry, images: entry.images.length })
    await writeFile(file, JSON.stringify(report, null, 2))
    if (phase === 'warm') {
      await page.getByTitle('Camera settings').click()
      await page.getByRole('slider', { name: 'Walking speed' }).press('End')
      await page.keyboard.press('Escape')
      report.travel = {
        ...(await visit(page, () => last)),
        scripts: scripts.slice(report.warm.startScripts.length),
      }
    }
  }
  await writeFile(file, JSON.stringify(report, null, 2))
  assert.deepEqual(errors, [])
  console.log('Saved', file)
} finally {
  await browser?.close()
  await world.close()
}
