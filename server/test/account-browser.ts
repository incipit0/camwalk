import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createWorld } from '../src/world'

// Exercise the production client and API without a delivery service or a real Google account.
mkdirSync('test-results', { recursive: true })
const email = 'ada+walk@example.org'
const password = 'A long test password'
let delivered = ''
const world = createWorld(':memory:', undefined, {
  sendCode: async (to, code) => {
    assert.equal(to, email)
    delivered = code
  },
  google: {
    clientId: 'test.apps.googleusercontent.com',
    verify: async (token) =>
      token === 'browser-test' ? { sub: 'test-123', email, email_verified: true } : undefined,
  },
})
world.http.listen(0, '127.0.0.1')
await once(world.http, 'listening')
const addr = world.http.address()
assert(addr && typeof addr !== 'string')
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' }).catch(async (e) => {
  await world.close()
  throw e
})
const page = await browser.newPage({ viewport: { width: 1200, height: 780 } })
page.setDefaultTimeout(9500)
const errors: string[] = []
page.on('pageerror', (error) => errors.push(error.message))
await page.route('https://accounts.google.com/gsi/client', (route) =>
  route.fulfill({
    contentType: 'text/javascript',
    body: `window.google = {accounts: {id: {
    initialize({callback}) { this.callback = callback },
    renderButton(container) {
      const button = document.createElement('button')
      button.textContent = 'Continue with Google'
      button.onclick = () => this.callback({credential: 'browser-test'})
      container.replaceChildren(button)
    }
  }}}`,
  })
)
const dialog = page.getByRole('dialog', { name: 'Team sign-in' })
const button = (name: string) => page.getByRole('button', { name, exact: true })
const input = (name: string) => dialog.getByLabel(name, { exact: true })
const signedIn = button('ada · Sign out')
async function checkHelp() {
  const repository = 'https://github.com/jizhang495/camwalk'
  const github = page.getByRole('link', { name: 'CamWalk on GitHub' })
  assert.equal(await github.getAttribute('href'), repository)
  assert.equal(await github.getAttribute('target'), '_blank')
  assert(
    await github.evaluate(
      (el) =>
        el.previousElementSibling?.getAttribute('aria-label')?.startsWith('Turn sound') &&
        el.nextElementSibling?.getAttribute('aria-label') === 'How to play'
    )
  )
  const help = page.getByRole('dialog', { name: 'Welcome to Cambridge' })
  const guide = help.getByRole('region', { name: 'How to play' })
  const source = help.getByRole('link', { name: 'github.com/jizhang495/camwalk' })
  for (const [width, height] of [
    [1280, 720],
    [375, 667],
    [667, 375],
    [320, 480],
  ]) {
    await page.setViewportSize({ width, height })
    await button('How to play').click()
    await help.getByText('CamWalk is open source.').waitFor()
    assert.equal(await source.getAttribute('href'), repository)
    assert.equal(await source.getAttribute('target'), '_blank')
    assert(
      await help.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        return rect.top >= 0 && rect.bottom <= innerHeight && el.scrollWidth <= el.clientWidth
      })
    )
    assert(
      await guide.evaluate(
        (el) => el.scrollWidth <= el.clientWidth && el.clientHeight > 0 && el.scrollTop === 0
      )
    )
    if (width === 1280) assert(await guide.evaluate((el) => el.scrollHeight <= el.clientHeight))
    await page.screenshot({ path: 'test-results/help-' + width + '.png' })
    const footer = await source.boundingBox()
    assert(footer && footer.y >= 0 && footer.y + footer.height <= height)
    assert(
      await guide.evaluate((el) => {
        el.scrollTop = el.scrollHeight
        return el.lastElementChild!.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1
      })
    )
    assert.deepEqual(await source.boundingBox(), footer)
    if (width === 375) await help.getByRole('button', { name: 'Close' }).click()
    else await page.keyboard.press('Escape')
    await help.waitFor({ state: 'hidden' })
  }
  await page.setViewportSize({ width: 1200, height: 780 })
}
try {
  await page.goto('http://127.0.0.1:' + addr.port)
  await checkHelp()
  await button('Create account').click()
  await button('Continue with Google').waitFor()
  await button('Send verification code').click()
  await dialog.getByRole('alert').filter({ hasText: 'valid email' }).waitFor()
  await input('Email address').fill(email)
  await input('CamWalk username').fill('Ada')
  await input('Password').fill(password)
  await button('Send verification code').click()
  const code = input('Verification code')
  await code.waitFor()
  assert.ok(await dialog.getByText(email, { exact: true }).isVisible())
  assert.ok(await dialog.getByRole('button', { name: /Resend in/ }).isDisabled())
  assert.equal(await signedIn.count(), 0)
  await page.setViewportSize({ width: 375, height: 667 })
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await page.screenshot({ path: 'test-results/account-code.png' })
  await code.fill(delivered === '000000' ? '111111' : '000000')
  await button('Verify and create account').click()
  await dialog.getByRole('alert').filter({ hasText: 'Incorrect' }).waitFor()
  await code.fill(delivered)
  await code.press('Enter')
  await signedIn.waitFor()
  await signedIn.click()
  for (const login of ['ADA', email.toUpperCase()]) {
    await button('Sign in for team play').click()
    await input('Username or email').fill(login)
    await input('Password').fill(password)
    await button('Sign in').click()
    await signedIn.click()
  }
  await button('Sign in for team play').click()
  await button('Continue with Google').click()
  await button('Connect and sign in').waitFor()
  await input('Password').fill(password)
  await button('Connect and sign in').click()
  await signedIn.click()
  await button('Sign in for team play').click()
  await button('Continue with Google').click()
  await signedIn.click()
  await button('Create account').click()
  await input('Email address').waitFor()
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await page.screenshot({ path: 'test-results/account-signup-mobile.png' })
  assert.deepEqual(errors, [])
  console.log(
    'Verified registration, invalid code, username and email sign-in, Google linking and repeat sign-in passed.'
  )
} catch (error) {
  await page.screenshot({ path: 'test-results/account-failure.png' }).catch(() => {})
  throw error
} finally {
  await browser.close()
  await world.close()
}
