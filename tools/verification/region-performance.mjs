// Run after npm run build.
// node --import tsx tools/verification/region-performance.mjs baseline client/dist
// Add --entry-only for just the cold and warm joins, --profile for their timelines.
// Use the same machine, browser and viewport for comparisons. The server
// serves production files without gzip. Use --settle to include late images
// and frame gaps, or --throttle to do the same on a slower connection.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { createWorld } from '../../server/src/world.ts'
import { regionView } from '../../client/src/geo/mapView.ts'

const { positionals, values } = parseArgs({
  options: {
    'entry-only': { type: 'boolean' },
    pilots: { type: 'boolean' },
    profile: { type: 'boolean' },
    throttle: { type: 'boolean' },
    settle: { type: 'boolean' },
  },
  allowPositionals: true,
})
if (values.throttle) values.settle = true
assert(!values.pilots || !values['entry-only'], '--pilots needs the travel pass')
const pilots = []
if (values.pilots) {
  // Match the two street-end views of each fixed development walk. Load
  // the camera catalogue before the browser starts measuring.
  const { pilotWays, waySites } = await import('./region.mts')
  for (const id of pilotWays) {
    const [a, b] = waySites([id])
    pilots.push({ name: a.name, id, from: a.pos, to: b.pos })
  }
}
const [name = 'current', dist = 'client/dist'] = positionals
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
const imagePath = /\.(webp|jpg|png|hdr|avif)$/i
const errors = []

// Install observers in this browser context only. No telemetry in the game.
function observe({ profile: profiling, settle, imagePattern }) {
  performance.setResourceTimingBufferSize(3000)
  const stats = (window.bench = { peakHeapBytes: 0, frames: [], entryFrames: [] })
  stats.imagePath = new RegExp(imagePattern, 'i')
  if (settle) stats.settling = []
  const profile = profiling && (stats.profile = { longTasks: [], resources: {} })
  const restore = []
  if (profile) {
    window.__CAMWALK_PROFILE__ = true
    // Time synchronous JS waits in a few expensive WebGL paths. The driver
    // can finish earlier work during these calls. They are not GPU timers.
    profile.webgl = {}
    const gl = WebGL2RenderingContext.prototype
    for (const key of ['texSubImage2D', 'bufferData', 'getProgramInfoLog', 'getProgramParameter']) {
      const original = gl[key]
      const timing = (profile.webgl[key] = { calls: 0, durationMs: 0, worstMs: 0 })
      gl[key] = function (...args) {
        const start = performance.now()
        const result = original.apply(this, args)
        const duration = performance.now() - start
        timing.calls++
        timing.durationMs += duration
        timing.worstMs = Math.max(timing.worstMs, duration)
        return result
      }
      restore.push(() => {
        gl[key] = original
        timing.durationMs = Math.round(timing.durationMs)
        timing.worstMs = Math.round(timing.worstMs)
      })
    }
    // Clip long tasks to click → first control frame. Their elapsed time
    // includes renderer waits and overlaps the marks and main passes below.
    new PerformanceObserver((list, observer) => {
      if (!stats.start) return
      for (const task of list.getEntries()) {
        const from = Math.max(stats.start, task.startTime)
        const to = Math.min(stats.ready ?? Infinity, task.startTime + task.duration)
        if (from < to)
          profile.longTasks.push({ atMs: Math.round(from - stats.start), durationMs: Math.round(to - from) })
      }
      if (stats.ready) observer.disconnect()
    }).observe({ type: 'longtask' })
  }
  const snapshot = ({ info }) => ({
    calls: info.render.calls,
    triangles: info.render.triangles,
    programs: info.programs.length,
    ...info.memory,
  })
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
    let passStart
    if (profile) {
      const before = scene.onBeforeRender
      scene.onBeforeRender = function (renderer, scene, camera, ...args) {
        if (camera.isPerspectiveCamera && camera.far === 310) passStart = performance.now()
        before.call(this, renderer, scene, camera, ...args)
      }
    }
    const render = scene.onAfterRender
    scene.onAfterRender = function (renderer, scene, camera, ...args) {
      render.call(this, renderer, scene, camera, ...args)
      // Pilot sets the canvas label when it binds the controls, after the
      // Rapier foundation is ready. Only sample the main PlayScene camera.
      if (!camera.isPerspectiveCamera || camera.far !== 310 || !stats.start) return
      const controls = renderer.domElement.hasAttribute('aria-label')
      const time = performance.now()
      if (profile && !stats.ready) {
        // Three's main pass excludes Optics compilation and post-processing.
        // These timestamps describe JS callbacks, not GPU presentation.
        const pass = {
          atMs: Math.round(passStart - stats.start),
          durationMs: Math.round(time - passStart),
          ...snapshot(renderer),
        }
        profile.firstPass ??= pass
        if (pass.calls) profile.firstDraw ??= pass
        if (controls) {
          profile.controlPass = pass
          for (const reset of restore) reset()
          window.__CAMWALK_PROFILE__ = false
        }
      }
      if (!controls) return
      stats.settling?.push(time)
      sample()
      if (!stats.ready) {
        stats.ready = time
        stats.entryPeak = stats.peakHeapBytes
        stats.firstPrograms = renderer.info.programs.length
        const gl = renderer.getContext()
        const debug = gl.getExtension('WEBGL_debug_renderer_info')
        stats.gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
      }
      // Late lighting or photo uploads can stall a walk after controls
      // appear. Record the next 120 frame gaps separately from entry time.
      if (stats.entryFrames.length <= 120) {
        stats.entryFrames.push(time)
        if (stats.entryFrames.length === 121) {
          stats.street = snapshot(renderer)
          stats.peakHeapBytes120 = stats.peakHeapBytes
        }
      }
      const pos = camera.position
      // Allow for the third-person camera arm. The emitted player position
      // is checked separately to within 1.5 m of the pin.
      const trip = stats.teleport
      if (trip?.clicked && trip.frames.length <= 60) {
        if (trip.frames.length || Math.hypot(pos.x - trip.x, pos.z - trip.z) < 8) trip.frames.push(time)
      }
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
  return {
    count: sorted.length,
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
    worst: sorted.at(-1),
    over50: sorted.filter((ms) => ms > 50).length,
    over100: sorted.filter((ms) => ms > 100).length,
  }
}

async function slowerConnection(page, report) {
  const cdp = await page.context().newCDPSession(page)
  const settings = { latency: 50, downloadThroughput: 25e6 / 8, uploadThroughput: 5e6 / 8 }
  report.network = settings
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { ...settings, offline: false })
}

// Watch actual image requests across both visits. The landing page already
// emitted networkidle before the click, and the walk can queue more work.
function watchImages(page) {
  const pending = new Set()
  const failed = []
  let lastActivity = 0
  page.on('request', (r) => {
    if (r.url().startsWith(home + '/') && imagePath.test(new URL(r.url()).pathname)) pending.add(r)
  })
  const finished = (r) => {
    if (pending.delete(r)) lastActivity = Date.now()
  }
  page.on('requestfinished', finished)
  page.on('requestfailed', (r) => {
    if (pending.has(r)) failed.push({ path: new URL(r.url()).pathname, error: r.failure()?.errorText })
    finished(r)
  })
  return async () => {
    const start = Date.now()
    // Allow for delayed retries and uploads, even on a fully cached visit.
    while (pending.size || Date.now() - Math.max(start, lastActivity) < 3000) {
      assert(Date.now() - start < 90000, 'Street image downloads did not settle')
      await delay(100)
    }
    const { frames, ...summary } = await page.evaluate(() => {
      const { settling: frames, start, ready, entryFrames, peakHeapBytes, imagePath } = window.bench
      window.bench.settling = undefined
      const at120 = entryFrames.at(-1)
      const images = performance
        .getEntriesByType('resource')
        .filter((r) => r.startTime >= start && imagePath.test(new URL(r.name).pathname))
        .map((r) => ({
          path: new URL(r.name).pathname,
          bytes: r.transferSize,
          startMs: r.startTime - start,
          endMs: r.responseEnd - start,
          phase: r.responseEnd <= ready ? 'entry' : r.responseEnd <= at120 ? 'postControl' : 'late',
        }))
      const late = images.filter((r) => r.phase === 'late')
      return {
        frames,
        elapsedMs: Math.round(performance.now() - start),
        peakHeapBytes,
        lastImageMs: Math.round(images.reduce((end, r) => Math.max(end, r.endMs), 0)),
        imageBytes: images.reduce((sum, r) => sum + r.bytes, 0),
        imagesAfter120: late.length,
        imageBytesAfter120: late.reduce((sum, r) => sum + r.bytes, 0),
        images: images.sort((a, b) => b.bytes - a.bytes),
      }
    })
    const gaps = frames.slice(1).map((t, i) => t - frames[i])
    return {
      ...summary,
      failedRequests: failed.splice(0),
      frameGapsMs: times(gaps),
      after120FrameGapsMs: times(gaps.slice(120)),
    }
  }
}

async function enter(page) {
  // Chrome occasionally omits the CSS background from Resource Timing, even
  // after a successful multi-megabyte transfer. Capture actual network bytes
  // for the landing page, then detach before timing the game.
  const cdp = await page.context().newCDPSession(page)
  const paths = new Map()
  let landingTransferBytes = 0
  let landingScriptBytes = 0
  let landingImageBytes = 0
  await cdp.send('Network.enable')
  cdp.on('Network.requestWillBeSent', ({ requestId, type, request }) => {
    if (type !== 'Document' && request.url.startsWith(home + '/'))
      paths.set(requestId, new URL(request.url).pathname)
  })
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    const path = paths.get(requestId)
    if (!path) return
    landingTransferBytes += encodedDataLength
    if (path.endsWith('.js')) landingScriptBytes += encodedDataLength
    if (imagePath.test(path)) landingImageBytes += encodedDataLength
  })
  await page.goto(home)
  await page.fill('#name', 'Riley')
  await page.waitForLoadState('networkidle')
  await cdp.detach()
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
  await page.waitForFunction(() => window.bench.street, null, { timeout: 90000 })
  const { entryFrames, ...entry } = await page.evaluate(() => {
    const { ready, start, entryPeak, firstPrograms, entryFrames, street, profile, imagePath } = window.bench
    // Resource Timing reports complete HTTP resources, excludes Socket.IO frames.
    const observed = performance.getEntriesByType('resource').filter((r) => r.responseEnd <= entryFrames.at(-1))
    const completed = observed.filter((r) => r.startTime >= start)
    const resources = completed.filter((r) => r.responseEnd <= ready)
    const postControl = completed.filter((r) => r.responseEnd > ready)
    const postControlImages = postControl.filter((r) => imagePath.test(new URL(r.name).pathname))
    const byType = {}
    const images = []
    for (const r of resources) {
      const path = new URL(r.name).pathname
      const ext = path.match(/\.([a-z\d]+)$/i)?.[1] || 'other'
      byType[ext] = (byType[ext] ?? 0) + r.transferSize
      if (imagePath.test(path)) images.push({ path, bytes: r.transferSize })
      if (profile) {
        // Resource entries are sorted by start, not completion.
        const group = (profile.resources[ext] ??= {
          count: 0,
          firstStartMs: Math.round(r.startTime - start),
          lastEndMs: 0,
        })
        group.count++
        group.lastEndMs = Math.max(group.lastEndMs, Math.round(r.responseEnd - start))
      }
    }
    if (profile) {
      profile.longTaskTotalMs = profile.longTasks.reduce((sum, task) => sum + task.durationMs, 0)
      const builds = performance
        .getEntriesByName('camwalk:geometry', 'measure')
        .filter((m) => m.startTime >= start && m.startTime <= ready)
      profile.geometry = {
        groups: builds.length,
        durationMs: Math.round(builds.reduce((total, m) => total + m.duration, 0)),
        worstMs: Math.round(builds.reduce((max, m) => Math.max(max, m.duration), 0)),
      }
      profile.marks = performance
        .getEntriesByType('mark')
        .filter(
          (m) => m.name.startsWith('camwalk:') && m.startTime >= start && m.startTime <= entryFrames.at(-1)
        )
        .map((m) => ({ name: m.name, atMs: Math.round(m.startTime - start) }))
    }
    return {
      profile,
      gpu: window.bench.gpu,
      joinToControlMs: Math.round(ready - start),
      frame120Ms: Math.round(entryFrames.at(-1) - start),
      entryFrames,
      firstPrograms,
      street,
      transferBytes: resources.reduce((sum, r) => sum + r.transferSize, 0),
      postControlTransferBytes: postControl.reduce((sum, r) => sum + r.transferSize, 0),
      imageBytes: images.reduce((sum, r) => sum + r.bytes, 0),
      postControlImageBytes: postControlImages.reduce((sum, r) => sum + r.transferSize, 0),
      postControlImageCount: postControlImages.length,
      byType,
      images: images.sort((a, b) => b.bytes - a.bytes),
      peakHeapBytes: entryPeak,
      peakHeapBytes120: window.bench.peakHeapBytes120,
      scripts: resources
        .filter((r) => new URL(r.name).pathname.endsWith('.js'))
        .map((r) => new URL(r.name).pathname),
    }
  })
  return {
    ...entry,
    landingTransferBytes,
    landingScriptBytes,
    landingImageBytes,
    entryFrameGapsMs: times(entryFrames.slice(1).map((t, i) => t - entryFrames[i])),
  }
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

// Run inside the page. Start each clock in the capture phase so Playwright's
// waits for actionability and gaps between gestures do not count as UI work.
function armTeleport([x, z]) {
  const trip = (window.bench.teleport = { x, z, frames: [], mapOpenMs: null, fullMapMs: null, pinMs: null })
  const controller = new AbortController()
  const options = { capture: true, signal: controller.signal }
  function untilFrame(key, ready) {
    const start = performance.now()
    requestAnimationFrame(function check() {
      if (ready()) trip[key] = Math.round(performance.now() - start)
      else if (!trip.clicked) requestAnimationFrame(check)
    })
  }
  window.addEventListener(
    'keydown',
    () => untilFrame('mapOpenMs', () => document.querySelector('.city-atlas[open]')),
    { ...options, once: true }
  )
  window.addEventListener(
    'pointerup',
    (e) => {
      if (e.target.matches('.city-stage[data-placing-pin="true"] canvas'))
        untilFrame('pinMs', () => document.querySelector('.city-stage[data-placing-pin="false"] .city-pin'))
    },
    options
  )
  window.addEventListener(
    'click',
    (e) => {
      const button = e.target.closest('button')
      if (button?.matches('.city-region'))
        untilFrame('fullMapMs', () => button.textContent.trim() === 'City centre')
      if (button?.closest('.city-travel')) {
        trip.clicked = performance.now()
        controller.abort()
      }
    },
    options
  )
}

async function visit(page, pose) {
  const cdp = await page.context().newCDPSession(page)
  const teleports = []
  function arrived([x, z]) {
    const last = pose()
    assert(last && Math.hypot(last.x - x, last.z - z) < 1.5, 'Unexpected arrival ' + JSON.stringify(last))
  }
  async function teleport(stop, pos) {
    await page.evaluate(armTeleport, pos)
    await pin(page, pos, 'Teleport')
    await page.waitForFunction(() => window.bench.teleport.frames.length === 61, null, {
      polling: 100,
      timeout: 60000,
    })
    const { mapOpenMs, fullMapMs, pinMs, clicked, frames } = await page.evaluate(() => {
      const trip = window.bench.teleport
      window.bench.teleport = null
      return trip
    })
    arrived(pos)
    teleports.push({
      stop,
      mapOpenMs,
      fullMapMs,
      pinMs,
      clickToArrivalMs: Math.round(frames[0] - clicked),
      arrivalFrameGapsMs: times(frames.slice(1).map((time, i) => time - frames[i])),
    })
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
  const walks = [],
    stops = []
  async function sample(stop) {
    await cdp.send('HeapProfiler.collectGarbage')
    const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
    const memory = await page.evaluate(() => ({ ...window.bench.memory }))
    stops.push({
      stop,
      ...memory,
      heapBytes: usedSize,
      backingStorageSize,
    })
  }
  if (values.pilots) {
    for (const { id, name, from, to } of pilots) {
      await teleport(name, from)
      for (const [a, b] of [
        [from, to],
        [to, from],
      ]) {
        const result = { id, name, from: a, to: b, ...(await walk(b)) }
        walks.push(result)
        console.log(name, JSON.stringify(result))
      }
      await sample(name)
    }
    // Compare the same position and collection point on return.
    for (const { name, from } of pilots) {
      await teleport(name, from)
      await sample(name)
    }
  } else {
    const guest = [1128.6, 299],
      emery = [1227.8, 361.8]
    await teleport('guest', guest)
    walks.push(await walk(emery), await walk(guest))
    console.log('Mill Road out and back', JSON.stringify(walks))
    const station = [1334, 1076],
      coop = [1195.63, 334.83]
    for (const pos of [station, coop, station, coop, station]) {
      const stop = pos === station ? 'station' : 'coop'
      await teleport(stop, pos)
      await sample(stop)
    }
  }
  console.table(stops)
  console.log('Map and arrival times', JSON.stringify(teleports))
  return { walks, stops, teleports, peakHeapBytes: await page.evaluate(() => window.bench.peakHeapBytes) }
}

let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--disable-background-networking', '--enable-precise-memory-info'],
  })
  const context = await browser.newContext({ viewport })
  await context.addInitScript(observe, { ...values, imagePattern: imagePath.source })
  const report = { browser: browser.version(), viewport, dist, errors }
  const page = await context.newPage()
  if (values.throttle) await slowerConnection(page, report)
  const settle = values.settle && watchImages(page)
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
    if (settle) entry.settled = await settle()
    report[phase] = { ...entry, startScripts: scripts.slice() }
    const { settled, ...summary } = entry
    if (settled) summary.settled = { ...settled, images: settled.images.length }
    console.log(phase, { ...summary, images: entry.images.length })
    await writeFile(file, JSON.stringify(report, null, 2))
    if (phase === 'warm' && !values['entry-only']) {
      await page.getByTitle('Camera and audio settings').click()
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
