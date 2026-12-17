// Bake the optional overhead map from the local 3D city. Run from the repo
// root with "node tools/atlas/render.mjs". This does not join a room.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
const review = process.argv.includes('--blocks')
const survey = process.argv.includes('--survey')
const weather = review ? ['night', 'rain'].filter((key) => process.argv.includes('--' + key)) : []
const street = review || survey || process.argv.includes('--street')
const folder = survey
  ? 'test-results/streets'
  : review
    ? 'test-results/blocks' + weather.map((w) => '-' + w).join('')
    : street
      ? 'client/public/atlas/views'
      : 'client/public/atlas'
await mkdir(folder, { recursive: true })
const app = await createServer({
  root: path.resolve('client'),
  server: { port: 5188, strictPort: false, hmr: false, watch: null, open: false, host: '127.0.0.1' },
})
try {
  await app.listen()
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({
      viewport: review
        ? { width: 1100, height: 650 }
        : street
          ? { width: 850, height: 450 }
          : { width: 1260, height: 1260 },
    })
    page.setDefaultTimeout(90000)
    const failed = new Promise((_, reject) => {
      page.once('pageerror', reject)
      page.on('console', (message) => {
        if (message.type() !== 'error') return
        if (/Shader Error|WebGLProgram|context lost/i.test(message.text())) reject(new Error(message.text()))
        else console.log(message.text())
      })
    })
    // The page renders asynchronously after its outer HTML has loaded.
    // Surface renderer exceptions immediately with the source stack.
    const render = async () => {
      const query = survey
        ? '?survey'
        : review
          ? '?' + ['blocks', ...weather].join('&')
          : street
            ? '?street'
            : ''
      await page.goto(app.resolvedUrls.local[0] + 'aerial.html' + query, {
        waitUntil: 'networkidle',
        timeout: 60000,
      })
      // Network idle can precede evaluation of the deferred building packs.
      await page.waitForFunction(() => Array.isArray(window.framesToRender))
      const frames = await page.evaluate(() => window.framesToRender)
      const order = process.argv
        .slice(2)
        .filter((arg) => !arg.startsWith('--'))
        .flatMap((arg) => {
          if (survey && /^[nesmw]$/.test(arg))
            return frames.flatMap((f, i) => (path.basename(f).startsWith(arg) ? [i] : []))
          return review || survey ? frames.findIndex((f) => path.basename(f, '.webp') === arg) : Number(arg)
        })
      if (!frames.length || order.some((i) => !frames[i]))
        throw new Error('Check the requested views against ' + frames.join(', '))
      for (const i of order.length ? order : frames.keys()) {
        await page.waitForFunction(() => typeof window.setTile === 'function')
        await page.evaluate((tile) => window.setTile(tile), i)
        await page.waitForFunction((tile) => window.drawnTile === tile, i)
        await page.waitForLoadState('networkidle')
        await page.waitForTimeout(400)
        const url = await page
          .locator('canvas')
          .first()
          .evaluate((c) => c.toDataURL('image/webp', 0.91))
        if (!url.startsWith('data:image/webp;base64,') || url.length < 5000) throw Error('Missing render ' + i)
        await writeFile(path.join(folder, path.basename(frames[i])), Buffer.from(url.split(',')[1], 'base64'))
        console.log(i, path.basename(frames[i]), Math.round((url.length * 0.75) / 1024), 'KiB')
      }
    }
    await Promise.race([failed, render()])
  } finally {
    await browser.close()
  }
} finally {
  await app.close()
}
