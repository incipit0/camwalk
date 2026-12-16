import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const url = pathToFileURL('test-results/streets/index.html')
url.hash = 'n12'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('unexpected request ' + r.url())
  })
  await page.goto(url.href)
  assert.deepEqual(errors, [])
  const count = () => page.locator('#plan circle').count()
  assert.equal(await count(), 100)
  assert.equal(await page.locator('#plan image').count(), 16)
  assert.equal(await page.locator('#list button').count(), 100)
  assert.match(await page.locator('#id').innerText(), /^N12/)
  await page.locator('#photo').evaluate((img) => img.decode())
  assert.equal(await page.locator('#photo').evaluate((img) => img.naturalWidth), 850)
  if (await page.locator('#chapel').isVisible()) {
    const disclosure = page.locator('#chapel summary')
    await disclosure.click()
    for (const image of await page.locator('#chapel img:visible').all()) {
      await image.evaluate((img) => img.decode())
      assert.equal(await image.evaluate((img) => img.naturalWidth), 1100)
    }
    await disclosure.click()
  }
  let leg
  if (await page.locator('#walk').isVisible()) {
    await page.locator('#walk').check()
    assert.ok(await page.locator('#leg').isVisible())
    leg = await page.locator('#leg').getAttribute('points')
    assert.match(await page.locator('#arrival').innerText(), /Walk stop/)
    await page.locator('#walk').blur()
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'test-results/streets/review.png', fullPage: true })
  await page.keyboard.press('ArrowRight')
  assert.match(page.url(), /#n13$/)
  if (leg) {
    assert.notEqual(await page.locator('#leg').getAttribute('points'), leg)
    await page.locator('#walk').uncheck()
    assert.ok(await page.locator('#leg').isHidden())
  }
  await page.locator('#area').selectOption('w')
  assert.equal(await count(), 20)
  await page.locator('#scale').selectOption('paving')
  await page.locator('#grade').selectOption('match')
  assert.ok((await count()) > 0)
  assert.equal(await count(), await page.locator('circle.match').count())
  await page.locator('#reset').click()
  await page.locator('#kind').selectOption('g')
  assert.ok((await count()) > 0 && (await count()) < 100)
  await page.locator('#reset').click()
  await page.locator('#search').fill('XYZ123')
  assert.equal(await count(), 0)
  assert.equal(await page.locator('article').isVisible(), false)
  await page.locator('#search').fill('Trinity Street')
  assert.ok((await count()) > 0)
  await page.locator('#next').click()
  assert.ok((await page.locator('#map').getAttribute('href')).startsWith('https://www.google.com/maps/'))
  await page.locator('#reset').click()
  await page.locator('#search').fill('e11')
  assert.equal(await count(), 1)
  assert.match(await page.locator('#more a').first().getAttribute('href'), /^https:\/\/camra\.org\.uk\//)
  await page.locator('#reset').click()
  await page.locator('#search').fill('n18')
  if (await page.locator('#detail').isVisible()) {
    await page.locator('#detail summary').click()
    const closeup = page.locator('#panels img').first()
    await closeup.evaluate((img) => img.decode())
    assert.equal(await closeup.evaluate((img) => img.naturalWidth), 1100)
  }
  await page.locator('#reset').click()
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await count(), 100)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.locator('#directory summary').click()
  await page.locator('#list button').last().click()
  assert.match(page.url(), /#w20$/)
  assert.deepEqual(errors, [])
  console.log('100 survey views, map, filters, keyboard, deep links and mobile layout passed.')
} finally {
  await browser.close()
}
