import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { chromium, type Page } from 'playwright-core'
import { coats } from '@camwalk/shared'
import { createWorld } from '../src/world'

// Exercise the production client and API without a delivery service or a real Google account.
mkdirSync('test-results', { recursive: true })
const email = 'ada+walk@example.org'
const password = 'A long test password'
let expectedEmail = email
let delivered = ''
const world = createWorld(':memory:', undefined, {
  sendCode: async (to, code) => {
    assert.equal(to, expectedEmail)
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
const home = 'http://127.0.0.1:' + addr.port
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' }).catch(async (e) => {
  await world.close()
  throw e
})
const errors: string[] = []
async function newDevice() {
  const context = await browser.newContext({ viewport: { width: 1200, height: 780 } })
  const page = await context.newPage()
  page.setDefaultTimeout(9500)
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
  return page
}
const page = await newDevice()
const dialog = page.getByRole('dialog', { name: 'Team sign-in' })
const button = (name: string, target = page) => target.getByRole('button', { name, exact: true })
const input = (name: string) => dialog.getByLabel(name, { exact: true })
const signedIn = button('ada · Sign out')
async function checkProfile(target: Page, name: string, coat: keyof typeof coats) {
  assert.equal(await target.getByLabel('Display name').inputValue(), name)
  assert.equal(await button(coat + ' coat', target).getAttribute('aria-pressed'), 'true')
}
async function checkVisibility(target: Page, name: string, expected: 'online' | 'invisible', hide = false) {
  await button('Friends', target).click()
  const panel = target.getByRole('dialog', { name: 'Friends' })
  await panel.getByRole('heading', { name, exact: true }).waitFor()
  const status = panel.getByRole('combobox', { name: 'Online status' }).and(panel.locator('select:enabled'))
  assert.equal(await status.inputValue(), expected)
  if (hide) {
    const saved = target.waitForResponse(
      (r) => r.url().endsWith('/api/friends/visibility') && r.request().method() === 'POST'
    )
    await status.selectOption('invisible')
    assert.ok((await saved).ok())
    assert.equal(await status.inputValue(), 'invisible')
    await target.screenshot({ path: 'test-results/friends-invisible-mobile.png' })
  }
  assert(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await button('Close friends', target).click()
}

async function visitLobby(target: Page, name: string) {
  await button('Create a walk', target).click()
  await target.getByRole('main', { name: 'Team lobby' }).getByText(name, { exact: true }).waitFor()
  await button('Leave lobby', target).click()
  await button('Explore solo', target).waitFor()
}
async function editOnAnotherDevice() {
  const other = await newDevice()
  try {
    // A previous version stored both guests and account holders in these keys.
    await other.addInitScript(() => {
      localStorage.setItem('cc-name', 'Previous walker')
      localStorage.setItem('cc-coat', '#E5A339')
    })
    await other.goto(home)
    await checkProfile(other, '', 'Rose')
    await button('Sign in for team play', other).click()
    await other.getByLabel('Username or email', { exact: true }).fill('ada')
    await other.getByLabel('Password', { exact: true }).fill(password)
    await button('Sign in', other).click()
    await button('Explore solo', other).waitFor()
    await checkProfile(other, 'Countess', 'Lilac')
    await checkVisibility(other, 'Countess', 'invisible')
    await other.fill('#name', 'River guide')
    await button('Lagoon coat', other).click()
    await visitLobby(other, 'River guide')
    await checkProfile(other, 'River guide', 'Lagoon')
    await button('ada · Sign out', other).click()
    await checkProfile(other, '', 'Rose')
  } finally {
    await other.context().close()
  }
}
async function resetPassword() {
  const other = await newDevice()
  await other.goto(home)
  await button('Sign in for team play', other).click()
  await button('Continue with Google', other).click()
  await button('Create a walk', other).click()
  const lobby = other.getByRole('main', { name: 'Team lobby' })
  await lobby.waitFor()

  // A home tab without a live socket has to notice the reset on its next refresh.
  const offline = await newDevice()
  await offline.route('**/socket.io/**', (route) => route.abort())
  await offline.goto(home)
  await button('Sign in for team play', offline).click()
  await button('Continue with Google', offline).click()
  await button('ada · Sign out', offline).waitFor()
  await offline.context().setOffline(true)

  const replacement = 'A different test password'
  await button('Sign in for team play').click()
  await button('Forgot password?').waitFor()
  await page.screenshot({ path: 'test-results/account-login-mobile.png' })
  await input('Username or email').fill(email)
  await button('Forgot password?').click()
  assert.equal(await input('Email address').inputValue(), email)
  delivered = ''
  await button('Send reset code').click()
  const code = input('Verification code')
  await code.waitFor()
  assert.match(delivered, /^\d{6}$/)
  assert.ok(await dialog.getByRole('button', { name: /Resend in/ }).isDisabled())
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await page.screenshot({ path: 'test-results/account-reset-mobile.png' })
  await code.fill(delivered === '000000' ? '111111' : '000000')
  await input('New password').fill(replacement)
  await button('Reset password').click()
  await dialog.getByRole('alert').filter({ hasText: 'Incorrect' }).waitFor()
  assert.ok(await lobby.isVisible())
  await code.fill(delivered)
  await button('Reset password').click()
  await dialog.getByRole('status').filter({ hasText: 'Sign in with your new password' }).waitFor()
  await button('Sign in for team play', other).waitFor()
  assert.equal(await other.evaluate(() => sessionStorage.getItem('camwalk-session')), null)
  await other.context().close()
  await offline.context().setOffline(false)
  await offline.evaluate(() => window.dispatchEvent(new Event('focus')))
  await button('Sign in for team play', offline).waitFor()
  assert.equal(await offline.evaluate(() => sessionStorage.getItem('camwalk-session')), null)
  await offline.context().close()

  assert.equal(await input('Username or email').inputValue(), email)
  assert.equal(await input('Password').inputValue(), '')
  await input('Password').fill(password)
  await button('Sign in').click()
  await dialog.getByRole('alert').filter({ hasText: 'Incorrect' }).waitFor()
  await input('Password').fill(replacement)
  await button('Sign in').click()
  await signedIn.waitFor()
  await checkProfile(page, 'River guide', 'Lagoon')
  await signedIn.click()
}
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
  const help = page.getByRole('dialog', { name: 'How to play' })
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
  await page.goto(home)
  await checkHelp()
  // Seed a returning guest without starting the 3D renderer.
  await page.evaluate((coat) => {
    localStorage.setItem('camwalk-guest-name', 'Local guest')
    localStorage.setItem('camwalk-guest-coat', coat)
  }, coats.Moss)
  await page.reload()
  await checkProfile(page, 'Local guest', 'Moss')
  await page.fill('#name', 'Countess')
  await button('Lilac coat').click()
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
  await checkProfile(page, 'Countess', 'Lilac')
  await checkVisibility(page, 'Countess', 'online', true)
  await visitLobby(page, 'Countess')
  await checkProfile(page, 'Countess', 'Lilac')
  await signedIn.click()
  await checkProfile(page, 'Local guest', 'Moss')
  await editOnAnotherDevice()
  for (const login of ['ADA', email.toUpperCase()]) {
    await button('Sign in for team play').click()
    await input('Username or email').fill(login)
    await input('Password').fill(password)
    await button('Sign in').click()
    await signedIn.waitFor()
    await checkProfile(page, 'River guide', 'Lagoon')
    await signedIn.click()
  }
  await button('Sign in for team play').click()
  await button('Continue with Google').click()
  await button('Connect and sign in').waitFor()
  await input('Password').fill(password)
  await button('Connect and sign in').click()
  await signedIn.waitFor()
  await checkProfile(page, 'River guide', 'Lagoon')
  await signedIn.click()
  await resetPassword()
  await button('Sign in for team play').click()
  await button('Continue with Google').click()
  await signedIn.waitFor()
  await checkProfile(page, 'River guide', 'Lagoon')
  await signedIn.click()
  await checkProfile(page, 'Local guest', 'Moss')
  await button('Create account').click()
  await input('Email address').waitFor()
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await page.screenshot({ path: 'test-results/account-signup-mobile.png' })
  // A second user on the same browser starts with a blank profile.
  expectedEmail = 'grace@example.org'
  await input('Email address').fill(expectedEmail)
  await input('CamWalk username').fill('Grace')
  await input('Password').fill(password)
  await button('Send verification code').click()
  await code.waitFor()
  await code.fill(delivered)
  await code.press('Enter')
  await button('grace · Sign out').waitFor()
  await checkProfile(page, '', 'Rose')
  await checkVisibility(page, 'CamWalk player', 'online')
  await page.fill('#name', 'Harbour')
  await button('Sky coat').click()
  await visitLobby(page, 'Harbour')
  await checkProfile(page, 'Harbour', 'Sky')
  await button('grace · Sign out').click()
  await checkProfile(page, 'Local guest', 'Moss')
  await button('Sign in for team play').click()
  await button('Continue with Google').click()
  await signedIn.waitFor()
  await checkProfile(page, 'River guide', 'Lagoon')
  await page.reload()
  await signedIn.waitFor()
  await checkProfile(page, 'River guide', 'Lagoon')
  await checkVisibility(page, 'River guide', 'invisible')
  console.log('Profile restore, account visibility across devices and shared-browser separation passed.')
  assert.deepEqual(errors, [])
  console.log(
    'Registration, invalid code, username and email sign-in, Google linking and password reset passed.'
  )
} catch (error) {
  await page.screenshot({ path: 'test-results/account-failure.png' }).catch(() => {})
  throw error
} finally {
  await browser.close()
  await world.close()
}
