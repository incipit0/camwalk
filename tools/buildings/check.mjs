// Run after npm run buildings:review. Browse every record offline, including
// source-only entries, nested courtyards, and the no-results state.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const output = new URL('../../test-results/', import.meta.url)
const { buildings } = JSON.parse(await readFile(new URL('buildings.json', output), 'utf8'))
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 832 }, offline: true })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('requestfailed', (r) => errors.push(r.failure()?.errorText + ' ' + r.url()))
  page.setDefaultTimeout(8000)
  const url = new URL('buildings.html', output).href
  await page.goto(url)
  assert.deepEqual(errors, [])
  const query = page.getByRole('searchbox')
  const map = page.locator('#footprints path')
  assert.equal(await map.count(), buildings.length)
  assert.equal(await page.locator('#list button').count(), buildings.length)
  const active = () => page.locator('path.active').getAttribute('data-id')
  assert.equal(await active(), 'w93900090')
  await page.screenshot({ path: 'test-results/buildings-desktop.png' })
  const original = await page.locator('svg').getAttribute('viewBox')
  await page.getByRole('button', { name: 'Zoom in' }).click()
  assert.notEqual(await page.locator('svg').getAttribute('viewBox'), original)
  await page.getByRole('button', { name: 'City centre', exact: true }).click()
  assert.equal(await page.locator('svg').getAttribute('viewBox'), original)
  await query.fill('Tindalls')
  assert.equal(await active(), 'w1037990951')
  const comparison = new URL(
    await page.getByRole('link', { name: /Compare in Street View/ }).getAttribute('href')
  )
  assert.equal(comparison.searchParams.get('map_action'), 'pano')
  assert.equal(await page.getByLabel('Preview camera').inputValue(), 'Tindalls')
  assert.match(await page.locator('#detail img').getAttribute('src'), /tindalls-art\.webp$/)
  await page.getByLabel('Preview camera').selectOption({ index: 0 })
  const overview = new URL(
    await page.getByRole('link', { name: /Compare in Street View/ }).getAttribute('href')
  )
  assert.equal(overview.searchParams.get('heading'), '29.74')
  assert.notEqual(overview.searchParams.get('viewpoint'), comparison.searchParams.get('viewpoint'))
  assert.equal(await page.locator('#camera polygon').count(), 1)
  assert.equal(
    await page
      .locator('#detail')
      .getByRole('link', { name: /Tindalls/ })
      .count(),
    1
  )
  assert.equal(
    await page.locator('#detail img').evaluate((img) => img.decode().then(() => img.naturalWidth)),
    850
  )
  for (const [name, building, image] of [
    ['Cambridge Central Post Office', 'w1039073567', 'cambridge-central-post-office'],
    ['Grand Arcade', 'w273015950', 'grand-arcade'],
    ['UNIQLO', 'w273015950', 'uniqlo'],
    ['Metro Bank', 'w4273290', 'metro-bank'],
  ]) {
    await query.fill(name)
    assert.equal(await active(), building, name)
    assert.equal(await page.getByLabel('Preview camera').inputValue(), name)
    const preview = page.locator('#detail img')
    assert.ok((await preview.getAttribute('src')).endsWith('/' + image + '.webp'))
    await preview.evaluate((img) => img.decode())
  }
  await query.fill('w5639400')
  assert.equal(await active(), 'w5639400')
  assert.match(await page.locator('#detail').innerText(), /Cambridge Railway Station/)
  const station = page.locator('#detail img')
  if (await station.count()) {
    assert.equal(await station.getAttribute('src'), 'blocks/w5639400.webp')
    await station.evaluate((img) => img.decode())
  }
  await query.fill('no such building here')
  assert.equal(await page.locator('path.active').count(), 0)
  await query.clear()
  await page.locator('#filter').selectOption('missing')
  assert.equal(
    await page.locator('#list button').count(),
    buildings.filter((b) => b.confidence.height === 'unknown').length
  )
  await page.locator('#filter').selectOption('all')
  await page.evaluate(async () => {
    for (const button of document.querySelectorAll('#list button')) {
      button.click()
      // Wait for each file before the next selection detaches its image.
      await document.querySelector('#detail img')?.decode()
      const id = document.querySelector('path.active')?.dataset.id
      if ('#' + id !== location.hash || !document.querySelector('#detail').textContent.includes(id))
        throw new Error('Desynchronised record ' + id)
    }
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url + '#w100322362')
  await page.reload()
  assert.equal(await active(), 'w100322362')
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
  await page.screenshot({ path: 'test-results/buildings-mobile.png', fullPage: true })
  assert.deepEqual(errors, [])
  console.log(buildings.length, 'records opened. Desktop, mobile, aliases, filters and preview passed.')
} finally {
  await browser.close()
}
