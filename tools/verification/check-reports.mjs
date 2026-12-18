// Run after verify:destinations and verify:baseline. The browser stays
// offline, including when inspecting links to the original photographs.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const file = (name) => new URL('../../test-results/' + name, import.meta.url)
const read = (name) => JSON.parse(readFileSync(file(name + '.json'), 'utf8'))
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const desktop = { width: 1270, height: 850 },
    mobile = { width: 375, height: 812 }
  const page = await browser.newPage({ viewport: desktop, offline: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  async function checkWidth(size) {
    await page.setViewportSize(size)
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Horizontal overflow at ' + size.width
    )
  }
  const { reviews } = read('baseline')
  assert.equal(Object.keys(reviews).length, 100)
  if (existsSync(file('baseline.html'))) {
    await page.goto(file('baseline.html').href)
    await checkWidth(desktop)
    assert.equal(await page.locator('#list option').count(), 100)
    for (const id of Object.keys(reviews)) {
      await page.selectOption('#list', id)
      assert.equal(new URL(page.url()).hash, '#' + id)
      for (const key of ['street', 'paving', 'source', 'evidence', 'notes']) {
        assert.equal(await page.inputValue('#' + key), reviews[id][key], id)
      }
      assert.equal(await page.getAttribute('#reference', 'href'), reviews[id].source, id)
      assert.equal(
        await page.locator('#photo').evaluate(async (img) => {
          await img.decode()
          return img.naturalWidth
        }),
        1280,
        id
      )
    }
    await checkWidth(mobile)
    console.log('All 100 archived frames, grades and reference links passed')
  } else console.log('No archived images in this checkout. Skipped the visual report.')
  const audit = read('destinations')
  await page.goto(file('destinations.html').href)
  await checkWidth(mobile)
  const rows = page.locator('#rows tr')
  assert.equal(await rows.count(), audit.total)
  await page.check('#memorials')
  assert.equal(await rows.count(), audit.memorials)
  await page.fill('#query', 'Zhimo')
  assert.equal(await rows.count(), 1)
  assert.match(await rows.innerText(), /Xu Zhimo memorial/)
  await page.click('button[type=reset]')
  await page.fill('#query', 'Parker Library')
  assert.match(await rows.innerText(), /Via Corpus Christi College/)
  assert.match(
    await rows.getByText('Entrance', { exact: true }).getAttribute('href'),
    /corpus-christi-college\.webp$/
  )
  await page.click('button[type=reset]')
  await page.fill('#query', 'Trinity Great Gate')
  await page.selectOption('#flag', 'No route from Parade')
  assert.equal(await rows.count(), 2)
  for (const subject of ['Trinity College Chapel', 'Nevile’s Court']) {
    const choice = rows.filter({ hasText: subject })
    assert.match(await choice.innerText(), /Walk to Trinity Great Gate instead/)
  }
  await page.click('button[type=reset]')
  for (const [flag, count] of Object.entries(audit.counts)) {
    await page.selectOption('#flag', flag)
    assert.equal(await rows.count(), count, flag)
  }
  await checkWidth(desktop)
  await page.click('button[type=reset]')
  const links = await page
    .locator('#rows a')
    .evaluateAll((as) => as.filter((a) => a.protocol === 'file:').map((a) => a.href))
  assert.equal(links.length, audit.previews + audit.entrancePreviews)
  for (const url of links) assert(existsSync(new URL(url)), url)
  for (const [name, ids] of [
    ['green-street', ['h-e01', 'h-e02', 'h-e03', 'h-e04']],
    ['saint-andrew-s-street', ['h-e11', 'h-e12']],
  ]) {
    const comparison = file('compare-' + name + '.html')
    if (!existsSync(comparison)) continue
    await page.goto(comparison.href + '#' + ids.at(-2))
    await checkWidth(desktop)
    assert.equal(
      await page.locator('button[aria-current=true]').innerText(),
      String(ids.length - 1).padStart(2, '0')
    )
    await page.click('#next')
    assert.equal(new URL(page.url()).hash, '#' + ids.at(-1))
    assert(await page.isDisabled('#next'))
    await checkWidth(mobile)
    for (let i = ids.length - 1; i >= 0; i--) {
      const id = ids[i]
      assert.equal(new URL(page.url()).hash, '#' + id)
      assert.equal(await page.getAttribute('#source', 'href'), reviews[id].source)
      assert.equal(new URL(await page.getAttribute('#street', 'href')).searchParams.get('map_action'), 'pano')
      const archived = await page.isVisible('#before')
      assert.equal(await page.isVisible('#slider'), archived)
      for (const img of archived ? ['#before', '#after'] : ['#after']) {
        const width = await page.locator(img).evaluate(async (image) => {
          await image.decode()
          return image.naturalWidth
        })
        assert.equal(width, 1280, id)
      }
      if (archived) {
        for (const [button, percent] of [
          ['old', '100'],
          ['new', '0'],
          ['reset', '50'],
        ]) {
          await page.click('#' + button)
          assert.equal(await page.inputValue('#slider'), percent)
          assert.equal(
            await page.locator('#stage').evaluate((el) => el.style.getPropertyValue('--split')),
            percent + '%'
          )
        }
        await page.press('#slider', 'ArrowRight')
        assert.equal(await page.inputValue('#slider'), '51')
      }
      if (i > 0) await page.click('#previous')
    }
    assert(await page.isDisabled('#previous'))
    console.log('All ' + ids.length + ' ' + name + ' comparison views passed')
  }
  assert.deepEqual(errors, [])
  console.log(
    'Destination report passed on desktop and mobile widths',
    audit.total,
    'destinations',
    links.length,
    'preview links'
  )
} finally {
  await browser.close()
}
