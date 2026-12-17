// Check retained frames and exercise the report in a disposable browser profile.
// No real reviews are read, written or submitted.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const folder = process.argv[2]
assert(folder, 'Pass the directory containing plan.json, manifest.json and index.html')
const at = (name) => path.join(folder, name)
const readJson = async (file) => JSON.parse(await readFile(at(file), 'utf8'))
const hash = (data) => createHash('sha256').update(data).digest('hex')
const { round, ...manifest } = await readJson('manifest.json')
assert.equal(hash(JSON.stringify(manifest)), round, 'Manifest hash changed')
const { frames, unavailable = [], ...plan } = manifest
assert.deepEqual(plan, await readJson('plan.json'))
assert.equal(plan.sites.length, 100)
assert.equal(new Set(frames.map((f) => f.sha256)).size, frames.length)
assert.deepEqual(
  frames.map((f) => f.id),
  plan.sites
    .filter((s) => !unavailable.includes(s.id))
    .slice(0, frames.length)
    .map((s) => s.id)
)
for (const { id, sha256, camera } of frames) {
  assert.equal(hash(await readFile(at(id + '.webp'))), sha256, id)
  assert.ok(Math.abs(camera.fov - 75) < 0.001 && camera.eyeHeight === 1.62, id)
  assert.ok(['Optics', 'direct'].includes(camera.optics), id)
}
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 998 }, offline: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  page.on('dialog', (dialog) => dialog.accept())
  await page.goto(pathToFileURL(at('index.html')).href)
  assert.deepEqual(errors, [])
  const status = () => page.locator('#stats').innerText()
  assert.match(await status(), /100 streets unverified/)
  assert.equal(await page.locator('#list option').count(), frames.length)
  for (const [index, { id, sha256 }] of frames.entries()) {
    const site = plan.sites.find((s) => s.id === id)
    await page.selectOption('#list', { index })
    const link = new URL(await page.locator('#map').getAttribute('href'))
    assert.equal(link.searchParams.get('viewpoint'), site.lat + ',' + site.lon)
    assert.equal(link.searchParams.get('heading'), String(site.heading))
    const src = await page.locator('#photo').evaluate(async (img) => {
      await img.decode()
      if (img.naturalWidth !== 1280 || img.naturalHeight !== 720) throw Error('Bad resolution')
      return img.src.split(',')[1]
    })
    assert.equal(hash(Buffer.from(src, 'base64')), sha256, id)
  }
  await page.selectOption('#list', { index: 0 })
  if (frames.length > 1) {
    await page.locator('#list').blur()
    await page.keyboard.press('ArrowRight')
    assert.equal(new URL(page.url()).hash, '#' + frames[1].id)
    await page.reload()
    assert.equal(await page.locator('#list').evaluate((list) => list.selectedIndex), 1)
    await page.keyboard.press('ArrowLeft')
    assert.equal(new URL(page.url()).hash, '#' + frames[0].id)
  }
  for (const [width, height] of [
    [390, 844],
    [1440, 998],
  ]) {
    await page.setViewportSize({ width, height })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: at('review-' + width + '.png'), fullPage: true })
  }
  // Validation and round-trip checks use only the disposable localStorage.
  const submit = () => page.click('#review button[type=submit]')
  await page.selectOption('#street', 'match')
  await submit()
  assert.match(await page.innerText('#message'), /requires a paving match/)
  await page.selectOption('#paving', 'match')
  await submit()
  assert.match(await page.innerText('#message'), /Add the source/)
  await page.fill('#source', 'http://example.org/test')
  await page.fill('#evidence', 'Validation fixture')
  await page.fill('#notes', 'Comparison fixture')
  await submit()
  assert.match(await page.innerText('#message'), /HTTPS reference/)
  await page.fill('#source', 'https://example.org/test')
  await submit()
  assert.match(await status(), /99 streets unverified/)
  await page.reload()
  assert.equal(await page.inputValue('#notes'), 'Comparison fixture')
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export')])
  const bytes = []
  for await (const chunk of await download.createReadStream()) bytes.push(chunk)
  const data = JSON.parse(Buffer.concat(bytes))
  assert.equal(data.round, round)
  const load = (reviews) =>
    page.setInputFiles('#file', {
      name: 'test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(reviews)),
    })
  await load({ ...data, round: 'another-round' })
  await page.getByText(/belongs to a different capture round/).waitFor()
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  assert.match(await status(), /100 streets unverified/)
  await load(data)
  await page.getByText('99 streets unverified').waitFor()
  assert.equal(await page.inputValue('#evidence'), 'Validation fixture')
  assert.deepEqual(errors, [])
  console.log(
    frames.length,
    'retained views, camera geometry, hashes, offline review, grade validation and mobile layout passed.'
  )
} finally {
  await browser.close()
}
