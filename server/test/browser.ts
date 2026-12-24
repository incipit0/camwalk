import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, type Page } from 'playwright-core'
import { spawn, type Pose, type Item, type RizzKey } from '@camwalk/shared'
import { createWorld } from '../src/world'
import { walkHeight } from '../../client/src/three/walkHeight'
import { makeFriends, mapTravel, testAccount } from './teamFixtures'
import { outdoor, photoCrops, photoSizes, roomExposures } from '../../client/src/three/textureURL'

// Exercise the local guide even when the developer has configured a live API key.
process.env.OPENAI_API_KEY = ''
process.env.CAMWALK_PIP_DAILY_LIMIT = '10'
const world = createWorld(':memory:', undefined, {
  google: {
    clientId: 'browser-test',
    verify: async (name) => ({
      sub: name,
      given_name: name,
      email: name.toLowerCase() + '@example.org',
      email_verified: true,
    }),
  },
})
world.http.listen(0, '127.0.0.1')
await once(world.http, 'listening')
const addr = world.http.address()
assert(addr && typeof addr !== 'string')
const home = 'http://127.0.0.1:' + addr.port
const errors: string[] = []

const browser = await chromium
  .launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-gpu', '--use-fake-device-for-media-stream', '--disable-background-networking'],
  })
  .catch(async (error) => {
    await world.close()
    throw error
  })

const viewport = { width: 1280, height: 720 }
const frames = new Map<Page, Pose[]>()
const aboveGround = (p: Pose) => p.y - walkHeight(p.x, p.z)

type Drop = { id: string; item: Item; pos: Pose }
const drops = new Map<Page, Drop[]>()
const sips = new Map<Page, number>()
const warps: Pose[] = []

async function waitUntil(check: () => boolean, failure: string) {
  const end = Date.now() + 6500
  while (!check()) {
    if (Date.now() >= end) assert.fail(failure)
    await new Promise((resolve) => setTimeout(resolve, 45))
  }
}

async function player(name: string, token: string) {
  const page = await browser.newPage({ viewport })
  const received: Pose[] = []
  frames.set(page, received)
  const items: Drop[] = []
  drops.set(page, items)
  page.on('websocket', (ws) =>
    ws.on('framereceived', ({ payload }) => {
      if (typeof payload !== 'string' || !payload.startsWith('42[')) return
      const [event, id, item, pos] = JSON.parse(payload.slice(2))
      if (event === 'moved') received.push(item)
      if (event === 'dropped') items.push({ id, item, pos })
      if (event === 'effect' && item === 'sip') sips.set(page, (sips.get(page) ?? 0) + 1)
      if (event === 'warp') warps.push(id)
    })
  )
  page.setDefaultTimeout(18000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.addInitScript((value) => sessionStorage.setItem('camwalk-session', value), token)
  await page.goto(home)
  assert.match(await page.title(), /^CamWalk\b/)
  await page.getByRole('img', { name: 'CamWalk', exact: true }).waitFor()
  await page.fill('#name', name)
  if (name === 'Charlie') await page.getByTitle('Lagoon').click()
  await page.getByRole('button', { name: 'Create a walk', exact: true }).waitFor()
  return page
}

function waitForZoom(page: Page, zoom: number) {
  return page.locator('canvas[aria-description="Camera zoom ' + zoom.toFixed(1) + '×"]').waitFor()
}

// Press the key as Chrome releases the cursor, before the controller handles
// the event. A late reset would swallow the new movement or cast.
async function unlockWithKey(page: Page, key: string) {
  await page.evaluate((key) => {
    document.addEventListener(
      'pointerlockchange',
      () => window.dispatchEvent(new KeyboardEvent('keydown', { key, code: 'Key' + key.toUpperCase() })),
      { capture: true, once: true }
    )
  }, key)
  await page.mouse.down({ button: 'right' })
  await page.mouse.up({ button: 'right' })
  await page.locator('.reticle').waitFor({ state: 'detached' })
}

async function walkAndLook(page: Page, observer: Page, key: string, slot: 0 | 1, release: 'Tab' | 'Escape') {
  await page.bringToFront()
  const canvas = page.getByLabel('Cambridge 3D world')
  await page.locator('.view-tools').waitFor()
  // Count lock transitions as well as checking the final state, so a release and recapture cannot pass.
  const changes = await canvas.evaluateHandle((el) => {
    const events: boolean[] = []
    document.addEventListener('pointerlockchange', () => events.push(document.pointerLockElement === el))
    return events
  })
  await canvas.click()
  await page.waitForFunction(() => document.pointerLockElement !== null)
  await page.locator('.reticle').waitFor()
  for (let i = 0; i < 2; i++) {
    await page.mouse.down()
    await page.mouse.up()
  }
  assert.equal(await page.locator('.view-tools button').count(), 1)
  const unused = await page.evaluate(() =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', code: 'KeyV', cancelable: true }))
  )
  assert(unused, 'V should be free for browser or player shortcuts')
  if (slot === 0) {
    await page.mouse.wheel(0, -300)
    await waitForZoom(page, 2)
    await page.getByText('Esc or right-click for cursor', { exact: true }).waitFor()
    await page.mouse.wheel(0, 300)
    await waitForZoom(page, 1)
  }
  const poses = frames.get(observer)!
  if (slot === 0) {
    await page.keyboard.press('h')
    await page.locator('.reticle').waitFor({ state: 'hidden' })
    assert(await canvas.evaluate((el) => document.pointerLockElement === el))
    assert(await observer.getByTitle('Travel map').isVisible())
  }
  const initial = spawn('parade', slot)
  assert(
    poses.every((p) => aboveGround(p) >= -0.04),
    'A player fell through the pavement on spawn'
  )
  poses.length = 0
  await page.mouse.move(755, 290, { steps: 4 })
  await waitUntil(
    () => poses.some((p) => Math.abs(p.yaw - initial.yaw) > 0.04),
    'Camera orbit did not reach the second tab'
  )
  const orbit = poses.at(-1)!
  assert(
    orbit.bodyYaw !== undefined && Math.cos(orbit.bodyYaw - (initial.bodyYaw ?? initial.yaw)) > 0.9999,
    'Orbiting while stationary turned the avatar'
  )
  await page.keyboard.down(key)
  await waitUntil(
    () => poses.length >= 3 && poses.some((p) => Math.hypot(p.x - orbit.x, p.z - orbit.z) > 0.45),
    'No synchronized walking'
  )
  await page.keyboard.up(key)
  const strafe = poses.at(-1)!
  const heading = Math.atan2(orbit.x - strafe.x, orbit.z - strafe.z)
  assert(
    strafe.bodyYaw !== undefined &&
      Math.cos(strafe.bodyYaw - heading) > 0.98 &&
      Math.abs(Math.cos(strafe.yaw - heading)) < 0.1,
    'The other tab should see the avatar face sideways along its path while the view stays independent'
  )
  await page.keyboard.press('Space')
  try {
    await waitUntil(() => poses.some((p) => aboveGround(p) > 0.18), 'No synchronized jump')
  } catch (error) {
    console.error('Jump trace', {
      slot,
      frames: poses.length,
      last: poses.at(-1),
      heights: poses.slice(-12).map(aboveGround),
      errors,
    })
    throw error
  }
  await waitUntil(() => aboveGround(poses.at(-1)!) < 0.14, 'The player did not land after jumping')
  if (slot === 0) {
    await page.keyboard.press('h')
    await page.locator('.reticle').waitFor()
  }
  await page.keyboard.press(release)
  await page.waitForFunction(() => !document.pointerLockElement)
  await page.locator('.reticle').waitFor({ state: 'detached' })
  assert.equal(await page.getByText(/Left-click to look/).count(), 0)
  assert.deepEqual(await changes.jsonValue(), [true, false])
  if (slot === 0) {
    await canvas.click()
    // Chrome can set pointerLockElement before it delivers the lock event.
    await page.locator('.reticle').waitFor()
    assert.equal(await page.locator('.mouse-hint').count(), 0, 'Tab already released the cursor')
    const start = poses.at(-1)!
    await unlockWithKey(page, 'w')
    try {
      await waitUntil(
        () => Math.hypot(poses.at(-1)!.x - start.x, poses.at(-1)!.z - start.z) > 0.45,
        'Unlock cleared the new movement key'
      )
    } finally {
      await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW' })))
    }
    assert.deepEqual(await changes.jsonValue(), [true, false, true, false])
    assert.equal(await page.locator('.reticle, .city-stop').count(), 0, 'Unlocking must not start a walk')
    await page.keyboard.down('Shift')
    assert.equal(await page.locator('.reticle').count(), 0, 'A free cursor stays clear while moving')
    await page.keyboard.up('Shift')
    // Zoom works over the unlocked canvas, including the drag-look fallback.
    await canvas.hover()
    await page.mouse.wheel(0, -1200)
    await waitForZoom(page, 4)
    assert.equal(await page.locator('.reticle').count(), 0)
    await page.keyboard.press('0')
    await waitForZoom(page, 1)
    assert.equal(await page.locator('.reticle').count(), 0)
  }
  await changes.dispose()
  assert(poses.length >= 3, 'The second tab should receive multiple 3D frames')
  const start = poses[0]
  assert(poses.some((p) => Math.hypot(p.x - start.x, p.z - start.z) > 0.15))
  assert(
    poses.every((p) => aboveGround(p) >= -0.04),
    'A player fell through the pavement while walking or jumping'
  )
  assert(
    poses.some((p) => Math.abs(p.pitch - initial.pitch) > 0.04 && Math.abs(p.yaw - initial.yaw) > 0.04),
    'Look direction did not synchronize'
  )
  await observer.bringToFront()
  await observer.waitForTimeout(350)
  await observer.screenshot({ path: 'test-results/' + key + '-observer.png' })
}

async function touchZoom(page: Page) {
  await page.bringToFront()
  const session = await page.context().newCDPSession(page)
  const { width, height } = page.viewportSize()!
  const fingers = (span: number) =>
    [-1, 1].map((side, id) => ({ id, x: (width + side * span) / 2, y: height / 2 }))
  try {
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 })
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(100) })
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(200) })
    await waitForZoom(page, 2)
    await page.locator('.reticle').waitFor()
    assert.equal(await page.evaluate(() => window.visualViewport?.scale), 1)
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(100) })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await waitForZoom(page, 1)
  } finally {
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: false })
    await session.detach()
  }
}

async function cameraSettings(page: Page, observer: Page) {
  const settings = page.getByRole('dialog', { name: 'Camera and audio settings' })
  const slider = settings.getByRole('slider', { name: 'Look sensitivity' })
  await page.getByTitle('Camera and audio settings').click()
  await settings.waitFor()
  assert.equal(await settings.getByRole('switch').count(), 1)
  const comfort = settings.getByRole('switch', { name: 'Comfort Mode' })
  assert.equal(await comfort.getAttribute('aria-checked'), 'false')
  assert.equal(await settings.getByRole('slider').count(), 4)
  assert.equal(await settings.getByRole('slider', { name: 'Walking speed' }).inputValue(), '4')
  assert.equal(await slider.getAttribute('min'), '10')
  assert.equal(await slider.getAttribute('max'), '200')
  assert.equal(await slider.inputValue(), '100')
  await slider.press('ArrowRight')
  assert.equal(await slider.inputValue(), '105')
  await slider.press('ArrowLeft')
  assert.equal(await slider.inputValue(), '100')
  await page.screenshot({ path: 'test-results/camera-settings.png' })
  // Observe the exact DOM transition. Waiting another frame can hide a
  // lost keydown while the canvas still thinks the dialog is open.
  const input = await page.evaluateHandle(() => {
    const key = { key: 'w', code: 'KeyW', cancelable: true }
    const accepted = [!window.dispatchEvent(new KeyboardEvent('keydown', key))]
    window.dispatchEvent(new KeyboardEvent('keyup', key))
    const observer = new MutationObserver(() => {
      if (document.querySelector('.camera-menu') || !document.querySelector('.view-tools')) return
      observer.disconnect()
      accepted.push(!window.dispatchEvent(new KeyboardEvent('keydown', key)))
      window.dispatchEvent(new KeyboardEvent('keyup', key))
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return accepted
  })
  await page.keyboard.press('Escape')
  await settings.waitFor({ state: 'hidden' })
  await page.getByTitle('Camera and audio settings').waitFor()
  assert.deepEqual(await input.jsonValue(), [false, true], 'Movement must resume as the dialog closes')
  await input.dispose()
  const poses = frames.get(observer)!
  const start = poses.at(-1)!
  const delta = () => Math.hypot(start.x - poses.at(-1)!.x, start.z - poses.at(-1)!.z)
  await page.keyboard.down('w')
  await waitUntil(() => delta() > 0.42, 'Forward motion did not reach the second tab')
  await page.keyboard.up('w')
  const end = poses.at(-1)!
  const heading = Math.atan2(start.x - end.x, start.z - end.z)
  assert.ok(Math.cos(heading - start.yaw) > 0.999, 'W should follow the view heading')
  await page.screenshot({ path: 'test-results/centred-camera.png' })
}

async function cityMap(page: Page) {
  const radar = page.getByRole('button', { name: 'Open city map' })
  const dialog = page.getByRole('dialog', { name: 'City map' })
  const marker = dialog.getByRole('button', { name: 'Set waypoint at Market Square' })
  const position = () =>
    marker.evaluate((el) => {
      const { left, top } = el.getBoundingClientRect()
      return { left, top }
    })
  const clear = dialog.getByRole('button', { name: 'Clear waypoint' })
  await page.keyboard.press('m')
  await dialog.waitFor()
  await dialog.getByLabel('Map of central Cambridge').waitFor()
  const search = dialog.getByRole('searchbox')
  await search.fill('Sydney Street')
  await search.press('Enter')
  await dialog.getByText('Sidney Street', { exact: true }).first().waitFor()
  const preview = dialog.getByRole('button', { name: 'Toggle street preview' })
  await preview.click()
  const street = dialog.getByRole('button', { name: 'Close street preview' })
  await street.locator('img').evaluate((img: HTMLImageElement) => img.decode())
  await street.click()
  await dialog.getByRole('button', { name: 'Show aerial map' }).click()
  await dialog.getByText('3D reconstruction').waitFor()
  await dialog.getByRole('button', { name: 'Shops', exact: true }).click()
  await dialog.getByRole('button', { name: 'Route to Waterstones' }).waitFor()
  await dialog.getByRole('button', { name: 'Shops', exact: true }).click()
  await dialog.getByRole('button', { name: 'Show street map' }).click()
  await clear.click()
  await dialog.getByRole('button', { name: 'Full map', exact: true }).click()
  const wide = await position()
  await page.screenshot({ path: 'test-results/full-region-map.png' })
  // The streets beyond the northeast edge are visible for orientation.
  // Tapping them must keep the pin tool active without setting a route.
  const surface = dialog.getByLabel('Map of central Cambridge')
  const bounds = await surface.boundingBox()
  assert(bounds)
  const drop = dialog.getByRole('button', { name: 'Drop pin', exact: true })
  await drop.click()
  await surface.click({ position: { x: bounds.width * 0.81, y: bounds.height * 0.24 } })
  await dialog.getByText('Outside the walking area').waitFor()
  assert.equal(await clear.count(), 0)
  assert.equal(await drop.getAttribute('aria-pressed'), 'true')
  await drop.click()
  await dialog.getByRole('button', { name: 'City centre', exact: true }).click()
  const centre = await position()
  assert(Math.hypot(centre.left - wide.left, centre.top - wide.top) > 100, 'City centre did not zoom in')
  await dialog.getByRole('button', { name: 'Map overview' }).click()
  const before = await position()
  assert.deepEqual(before, wide, 'Both overview controls should show the entire playable region')
  await dialog.getByRole('button', { name: 'Zoom in' }).click()
  const after = await position()
  assert(Math.hypot(after.left - before.left, after.top - before.top) > 5, 'Zoom did not move the marker')
  await page.keyboard.press('ArrowLeft')
  assert(Math.abs((await position()).left - after.left) > 5, 'Arrow key did not pan the city map')
  await dialog.getByRole('button', { name: 'Map overview' }).click()
  await dialog.getByRole('button', { name: 'Route to Pembroke College Old Court' }).click()
  await clear.waitFor()
  await dialog
    .locator('.city-selection')
    .getByText(/Walking distance · \d+ m/)
    .waitFor()
  await page.screenshot({ path: 'test-results/continuous-map.png' })
  await dialog.getByRole('button', { name: 'Close city map' }).click()
  await radar.waitFor()
  assert.equal(await radar.locator('.city-direction').count(), 0, 'Walking badge on minimap')
  await radar.click()
  await clear.click()
  await clear.waitFor({ state: 'detached' })
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  await page.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
}

async function travel(page: Page, observer: Page) {
  const poses = frames.get(observer)!
  const map = page.getByRole('dialog', { name: 'City map' })
  const stopped = page.getByRole('button', { name: 'Stop walking' })
  const speed = page.getByRole('slider', { name: 'Walking speed' })
  await page.getByTitle('Camera and audio settings').click()
  assert.equal(await speed.inputValue(), '4')
  await speed.press('End')
  await page.keyboard.press('Escape')
  await page.getByTitle('Camera and audio settings').click()
  assert.equal(await speed.inputValue(), '8')
  await page.keyboard.press('Escape')

  // A plain pin is unrestricted by the named destination directory. Use a
  // clear pavement on the west side of the Guildhall and observe from tab B.
  await page.keyboard.press('h')
  await page.keyboard.press('t')
  await map.waitFor()
  await page.keyboard.press('t')
  assert(await map.isVisible(), 'T needs a selected pin')
  await page.keyboard.press('Escape')
  await map.waitFor({ state: 'hidden' })
  assert.equal(await page.getByTitle('Travel map').isVisible(), false)
  await page.keyboard.press('m')
  const surface = map.getByLabel('Map of central Cambridge')
  const box = await surface.boundingBox()
  assert(box)
  const scale = (box.height - 93) / 480
  poses.length = 0
  // At overview scale the long Cambridge Satchel label can cover the
  // pavement. Target the coordinates independently of the label layout.
  const pin = map.getByRole('button', { name: 'Drop pin', exact: true })
  await pin.click()
  assert.equal(await pin.getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('Escape')
  assert.equal(await pin.getAttribute('aria-pressed'), 'false')
  await pin.click()
  await surface.click({
    position: {
      x: box.width / 2 + (88 + 43) * scale,
      y: box.height / 2 + (-115 - 26) * scale,
    },
  })
  const choice = map.locator('.city-selection')
  await choice.getByText('Dropped pin', { exact: true }).waitFor()
  assert.equal(await pin.getAttribute('aria-pressed'), 'false')
  const teleport = map.getByRole('button', { name: 'Teleport', exact: true })
  assert.equal(await teleport.getAttribute('aria-keyshortcuts'), 'T')
  assert.equal(await teleport.locator('kbd[aria-hidden="true"]').innerText(), 'T')
  await map.getByRole('button', { name: 'Close city map' }).click()
  await map.waitFor({ state: 'hidden' })
  const jump = await page.locator('.travel-fade').evaluateHandle((fade) => {
    const events: boolean[] = []
    const observer = new MutationObserver((records) => {
      for (const record of records) events.push(record.oldValue === null)
      if (events.length >= 2) observer.disconnect()
    })
    observer.observe(fade, { attributes: true, attributeFilter: ['data-active'], attributeOldValue: true })
    return events
  })
  // Opening the map with T must not fire a teleport, even on key repeat.
  await page.keyboard.down('t')
  await choice.getByText('Dropped pin', { exact: true }).waitFor()
  await page.keyboard.down('t')
  await page.keyboard.up('t')
  assert(await map.isVisible(), 'Holding T must not teleport')
  assert.deepEqual(await jump.jsonValue(), [], 'Opening the map with T teleported')
  await page.keyboard.press('t')
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 88, p.z + 115) < 1.2 && Math.abs(aboveGround(p)) < 0.05),
    'Pin teleport not visible to partner'
  )
  await page.locator('.travel-fade:not([data-active])').waitFor({ state: 'attached' })
  assert.deepEqual(await jump.jsonValue(), [true, false])
  assert.equal(await page.getByTitle('Travel map').isVisible(), false)
  await page.keyboard.press('h')

  await page.keyboard.press('m')
  await choice.getByText('Set a waypoint', { exact: true }).waitFor()
  const search = map.getByRole('searchbox')
  poses.length = 0
  for (const phrase of ['Walk me to Market Square', 'Teleport me to King’s Parade']) {
    await search.fill(phrase)
    await search.press('Enter')
    await map.getByText(/No match/).waitFor()
    assert.equal(await search.inputValue(), phrase)
    assert.equal(await stopped.count(), 0)
  }
  await search.fill('Market Square')
  await search.press('Enter')
  await choice.getByText('Market Square', { exact: true }).waitFor()
  assert.equal(await stopped.count(), 0)
  await map.getByRole('button', { name: 'Walk here' }).click()
  await stopped.waitFor()
  await waitUntil(() => poses.some((p) => p.z < -118 && p.x > 77), 'No automatic movement')
  await page.keyboard.press('s')
  await stopped.waitFor({ state: 'hidden' })
  await page.keyboard.press('m')
  await choice.getByText('Market Square', { exact: true }).waitFor()
  await page.keyboard.press('Escape')
  await map.waitFor({ state: 'hidden' })

  // Selecting an inaccessible destination must not silently teleport.
  // The street gate is a separate, explicit destination.
  poses.length = 0
  await page.keyboard.press('m')
  await search.fill('Trinity Chapel')
  await search.press('Enter')
  const gate = map.getByRole('button', { name: 'Walk to gate' })
  await gate.waitFor()
  assert.match(await choice.innerText(), /Trinity College Chapel/)
  assert.match(await choice.innerText(), /No walking route here · Walk to Trinity Great Gate instead/)
  assert.ok(!poses.some((p) => p.z < -300), 'An inaccessible walk teleported the player')
  await page.screenshot({ path: 'test-results/college-gate-choice.png' })
  await gate.click()
  await stopped.waitFor()
  await page.getByText('Walking to Trinity Great Gate · WASD to stop').waitFor()
  await stopped.click()
  await stopped.waitFor({ state: 'hidden' })

  await page.keyboard.press('m')
  await search.press('t')
  assert.equal(await search.inputValue(), 't')
  await search.fill('St Catharine’s Main Court')
  await search.press('Enter')
  await gate.waitFor()
  assert.equal(await search.inputValue(), '')
  assert.match(await choice.innerText(), /St Catharine’s Main Court/)
  poses.length = 0
  await page.keyboard.press('t')
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x + 51, p.z - 117) < 0.2),
    'Explicit teleport did not preserve the selected court'
  )
  // Once inside, two viewpoints in the same court are connected on foot.
  poses.length = 0
  await mapTravel(page, 'Catz Chapel', 'Walk here')
  await stopped.waitFor()
  await stopped.waitFor({ state: 'hidden' })
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x + 31.1, p.z - 119.4) < 1.5),
    'Partner did not see the walk inside St Catharine’s'
  )
  assert.ok(
    poses.some((p) => p.x > -47 && p.x < -36),
    'The court walk skipped its intermediate positions'
  )

  poses.length = 0
  await mapTravel(page, 'Caius Chapel')
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 39.8, p.z + 209.5) < 0.2),
    'Caius Chapel did not use the street lodge'
  )
  await page.getByText('Arrived at Gonville & Caius · Trinity Street Lodge · Exterior only').waitFor()
  console.log('Court alternatives, a local chapel walk and exterior-only arrivals passed in two tabs.')

  poses.length = 0
  await page.keyboard.press('h')
  // The sax is outside the opening map's safe margin. The HUD stays
  // hidden while travelling, so the minimap cannot refresh our position.
  await mapTravel(page, 'Street saxophonist')
  await waitUntil(() => poses.some((p) => Math.hypot(p.x - 210.6, p.z + 239.4) < 2), 'Sax teleport failed')
  await page.keyboard.press('m')
  // The completed trip no longer leaves a marker. A fresh pin in the
  // centre of this view should land right at the player's feet.
  await choice.getByText('Set a waypoint', { exact: true }).waitFor()
  await pin.click()
  await surface.click({ position: { x: box.width / 2, y: box.height / 2 } })
  await choice.getByText('Arrived', { exact: true }).waitFor()
  await page.keyboard.press('Escape')
  await map.waitFor({ state: 'hidden' })
  poses.length = 0
  await mapTravel(page, 'King’s Parade')
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 5.45, p.z + 10) < 0.12),
    'King’s Parade teleport failed'
  )
  assert.equal(await page.getByTitle('Travel map').isVisible(), false)
  assert.equal(await page.locator('.reticle').isVisible(), false)
  await page.keyboard.press('h')
  const view = poses.at(-1)!
  poses.length = 0
  await mapTravel(page, 'Cambridge Wine Merchants', 'Walk here')
  await stopped.waitFor()
  await stopped.waitFor({ state: 'hidden' })
  const last = poses.at(-1)
  assert(
    last && poses.length >= 3 && Math.hypot(last.x - 2.4, last.z - 3.6) < 1.7,
    'Auto-walk did not reach number 2 King’s Parade'
  )
  assert(
    poses.every((p) => aboveGround(p) >= -0.04 && aboveGround(p) < 0.3),
    'Unexpected ground height while auto-walking'
  )
  assert(
    poses.every((p) => Math.cos(p.yaw - view.yaw) > 0.99999 && Math.abs(p.pitch - view.pitch) < 0.001),
    'Auto-walk took over the camera'
  )
  await page.screenshot({ path: 'test-results/walk-arrival.png' })
  console.log(
    'Walking speed, arbitrary pin teleport, auto-walk, manual takeover and map travel passed in two tabs.'
  )
}

async function dropItems(a: Page, b: Page) {
  const button = (page: Page) => page.getByRole('button', { name: 'Drop item', exact: true })
  for (const [index, p] of [a, b].entries()) {
    await p.bringToFront()
    await button(p).waitFor()
    if (index === 0) await p.keyboard.press('g')
    else await button(p).click()
    await button(p).waitFor({ state: 'detached' })
    await waitUntil(
      () => [a, b].every((tab) => drops.get(tab)!.length > index),
      'Missing synchronized item drop'
    )
    const event = drops.get(p)![index]
    assert(event.id && event.item.itemName && Number.isFinite(event.pos.x) && Number.isFinite(event.pos.z))
    assert.deepEqual(drops.get(a)![index], drops.get(b)![index])
  }
  assert.notEqual(drops.get(a)![0].id, drops.get(b)![1].id)
}

async function walkChat(a: Page, b: Page, pipReplies: string[]) {
  await a.keyboard.press('Enter')
  await b.getByTitle('Text chat').click()
  const sender = a.getByRole('dialog', { name: 'Chat', exact: true })
  const reader = b.getByRole('dialog', { name: 'Chat', exact: true })
  const channel = (dialog: typeof sender, name: 'Global' | 'Team') =>
    dialog.getByRole('button', { name, exact: true })
  const global = sender.getByPlaceholder('Say hello…')
  const team = sender.getByPlaceholder('Message team…')
  const send = sender.getByTitle('Send', { exact: true })
  // Travel requests belong to the selected chat channel and must leave the sender in place.
  const poses = frames.get(b)!
  const before = poses.at(-1)!
  const request = 'Walk me to Market Square'
  const plan = 'Teleport me to Trinity Great Gate'
  // Switching the recipient must never carry a private draft into Global.
  await global.fill(request)
  await channel(sender, 'Team').click()
  assert.equal(await team.inputValue(), '')
  await team.fill(plan)
  await channel(sender, 'Global').click()
  assert.equal(await global.inputValue(), request)
  await send.click()
  await channel(sender, 'Team').click()
  assert.equal(await team.inputValue(), plan)
  await send.click()
  await channel(sender, 'Global').click()

  const rows = reader.locator('.messages p')
  const publicRow = rows.filter({ hasText: request })
  const teamRow = rows.filter({ hasText: plan })
  const replies = rows.filter({ hasText: '(Rowan)' })
  assert.equal(await channel(reader, 'Global').getAttribute('aria-pressed'), 'true')
  assert.doesNotMatch(await publicRow.innerText(), /\[Team\]/)
  assert.match(await teamRow.innerText(), /\[Team\]/)
  for (const text of pipReplies) await replies.filter({ hasText: text }).waitFor()
  assert.equal(await replies.filter({ hasText: '[Team]' }).count(), pipReplies.length)
  const box = await reader.boundingBox()
  assert(box && Math.abs(box.x + box.width / 2 - b.viewportSize()!.width / 2) < 2, 'Chat is off centre')
  await b.screenshot({ path: 'test-results/commons-chat.png' })
  await channel(reader, 'Team').click()
  assert.equal(await channel(reader, 'Team').getAttribute('aria-pressed'), 'true')
  assert.equal(await publicRow.count(), 0)
  assert(await teamRow.isVisible())
  assert.equal(await replies.count(), pipReplies.length)
  await channel(reader, 'Global').click()
  await publicRow.waitFor()
  for (const text of ['/pip walk me to Market Square', 'Pip!', 'Hey Pip, which chapel?']) {
    await global.fill(text)
    await global.press('Enter')
    await reader.getByText(text, { exact: true }).waitFor()
  }
  for (const page of [a, b]) {
    assert.equal(
      await page.getByRole('button', { name: 'Pip', exact: true }).getAttribute('aria-expanded'),
      'false'
    )
  }
  const latest = 'Stop walking!'
  await global.fill(latest)
  await global.press('Enter')
  await rows.filter({ hasText: latest }).waitFor()
  await b.keyboard.press('Enter')
  await reader.waitFor({ state: 'hidden' })
  await a.keyboard.press('Escape')
  await sender.waitFor({ state: 'hidden' })
  for (const page of [a, b])
    await page.getByRole('log', { name: 'Recent messages' }).getByText(latest).waitFor()
  await a.keyboard.press('Shift+Enter')
  await team.waitFor()
  assert.equal(await channel(sender, 'Team').getAttribute('aria-pressed'), 'true')
  await team.fill('By the gate now')
  await team.press('Enter')
  const captions = b.locator('.chat-caption p')
  await captions.filter({ hasText: '[Team] Rowan By the gate now' }).waitFor()
  await team.fill('Look left')
  await team.press('Enter')
  await captions.filter({ hasText: '[Team] Rowan Look left' }).waitFor()
  const visible = await captions.allTextContents()
  assert.ok(visible.length <= 3)
  assert.deepEqual(visible.slice(-2), ['[Team] Rowan By the gate now', '[Team] Rowan Look left'])
  await team.press('Enter')
  await sender.waitFor({ state: 'hidden' })
  await a.keyboard.press('Shift+Enter')
  await team.fill('Unsent team draft')
  await a.keyboard.press('Escape')
  await sender.waitFor({ state: 'hidden' })
  await a.keyboard.press('Enter')
  assert.equal(await global.inputValue(), '')
  await global.press('Shift+Enter')
  assert.equal(await team.inputValue(), 'Unsent team draft')
  await team.fill('')
  await channel(sender, 'Global').click()
  await global.fill('  ')
  await global.press('Enter')
  await sender.waitFor({ state: 'hidden' })
  await captions.first().waitFor({ state: 'detached' })
  await b.keyboard.press('Enter')
  await rows.filter({ hasText: latest }).waitFor()
  await b.keyboard.press('Escape')
  await reader.waitFor({ state: 'hidden' })
  assert.equal(await captions.count(), 0, 'Reopening chat must not revive expired captions')
  const after = poses.at(-1)!
  assert(Math.hypot(after.x - before.x, after.z - before.z) < 0.1, 'A chat message moved the sender')
}

async function buyBun(page: Page, observer: Page) {
  await page.bringToFront()
  const poses = frames.get(observer)!
  poses.length = 0
  await mapTravel(page, 'Market Square')
  await waitUntil(() => poses.some((p) => Math.hypot(p.x - 95, p.z + 146) < 2), 'Market teleport failed')
  // The observer can receive the pose before the shopper renders the market.
  await page.locator('.travel-fade:not([data-active])').waitFor({ state: 'attached' })
  // The arrival faces the fountain. Turn right to face the bakery counter.
  await page.getByLabel('Cambridge 3D world').click()
  await page.locator('.reticle').waitFor()
  assert.equal(await page.locator('.mouse-hint').count(), 0, 'Already learned to release the cursor')
  await page.mouse.move(viewport.width / 2 + 155, viewport.height / 2)
  await waitUntil(() => Math.abs(poses.at(-1)!.yaw + 1.44) < 0.04, 'The shopper did not face the bakery')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.pointerLockElement)
  // The unlock event resets held keys. Wait for the game to handle it before pressing W.
  await page.locator('.reticle').waitFor({ state: 'detached' })
  // At low frame rates the walk can pass the counter in one Playwright
  // round trip. Release W in the page as soon as the order prompt appears.
  const order = 'Order · Market Bakery'
  await page.evaluate((label) => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector('.prompt')?.textContent?.includes(label)) return
      observer.disconnect()
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW' }))
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
  }, order)
  await page.keyboard.down('w')
  try {
    await page.locator('.prompt').filter({ hasText: order }).waitFor({ timeout: 5500 })
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('e')
  await page.getByRole('button', { name: /Chelsea bun/ }).click()
  await page.getByText('Eat · 3').waitFor()
}

type MicWindow = typeof window & {
  mic: { requests: number; tracks: MediaStreamTrack[]; live(): boolean }
  approve(): void
}

function observeMics() {
  const devices = navigator.mediaDevices
  const capture = devices.getUserMedia.bind(devices)
  const tracks: MediaStreamTrack[] = []
  const state = {
    requests: 0,
    tracks,
    live() {
      return tracks.some((t) => t.readyState === 'live')
    },
  }
  Object.assign(window, { mic: state })
  devices.getUserMedia = async (constraints) => {
    state.requests++
    const stream = await capture(constraints)
    tracks.push(...stream.getAudioTracks())
    return stream
  }
}

function micState(page: Page) {
  return page.evaluate(() => {
    const { mic } = window as MicWindow
    return { requests: mic.requests, live: mic.live() }
  })
}

async function walkHelp(page: Page, mobile: boolean) {
  const button = page.getByRole('button', { name: 'How to play' })
  assert.equal(await page.getByRole('link', { name: 'CamWalk on GitHub' }).count(), 0)
  const controls = page.locator(
    '.utilities.tools :is(.key, .tool), .view-tools .tool, .location .key, .pip-launcher button'
  )
  const pip = page.getByRole('button', { name: 'Pip', exact: true })
  assert.equal(await pip.getAttribute('aria-keyshortcuts'), 'P')
  assert.equal(await pip.locator('kbd[aria-hidden="true"]').innerText(), 'P')
  const bell = await pip.boundingBox()
  const blink = page.getByRole('button', { name: 'Blink', exact: true })
  assert.equal(await blink.getAttribute('aria-keyshortcuts'), 'B')
  assert.equal(await blink.getAttribute('title'), 'Blink up to 10 m')
  const circle = await blink.boundingBox()
  assert(circle && bell && circle.x + circle.width < bell.x && Math.abs(circle.y - bell.y) < 5)
  const size = page.viewportSize()!
  assert(bell && size.width - bell.x - bell.width <= 28 && size.height - bell.y - bell.height <= 30)
  assert(
    await controls.evaluateAll((buttons) =>
      buttons.every((button) => {
        const box = button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
      })
    ),
    'A HUD button is obscured'
  )
  await page.screenshot({ path: 'test-results/walk-tools-' + (mobile ? 'mobile' : 'desktop') + '.png' })
  await button.click()
  const help = page.getByRole('dialog', { name: 'How to play' })
  await help.getByRole('region', { name: 'How to play' }).waitFor()
  await help.getByText(/Right-click open ground to walk there/).waitFor()
  await help.getByText(/Scroll the mouse wheel to zoom/).waitFor()
  await help.getByRole('heading', { name: 'Shortcuts', exact: true }).waitFor()
  await help.getByRole('heading', { name: 'Pip', exact: true }).waitFor()
  for (const key of ['M', 'E', 'T', 'B']) await help.getByRole('list').getByText(key, { exact: true }).waitFor()
  await help
    .getByRole('list')
    .getByText(/Blink up to 10 m$/)
    .waitFor()
  await help
    .getByRole('listitem')
    .filter({ hasText: /^Z\/X\/C\s*Rizz$/ })
    .waitFor()
  assert.equal(await page.getByRole('button', { name: /rizz/i, includeHidden: true }).count(), 0)
  const github = help.getByRole('link', { name: 'github.com/jizhang495/camwalk' })
  assert.equal(await github.getAttribute('href'), 'https://github.com/jizhang495/camwalk')
  assert.equal(await github.getAttribute('target'), '_blank')
  assert.equal(await page.locator('.reticle').count(), 0)
  await page.keyboard.press('m')
  assert(await help.isVisible())
  if (mobile) await help.getByRole('button', { name: 'Close' }).click()
  else await page.keyboard.press('Escape')
  await help.waitFor({ state: 'hidden' })
  await page.locator('.view-tools').waitFor()
}

async function groundControls(page: Page, poses: Pose[], casts: { key: RizzKey }[]) {
  const canvas = page.getByLabel('Cambridge 3D world')
  const stop = page.getByRole('button', { name: 'Stop walking' })
  const aim = page.locator('.reticle')
  const right = (x: number, y: number) => page.mouse.click(x, y, { button: 'right' })
  assert.equal(await aim.count(), 0)
  assert.equal(await canvas.evaluate((el) => getComputedStyle(el).cursor), 'default')
  const menus = await canvas.evaluateHandle((el) => {
    const events: boolean[] = []
    el.addEventListener('contextmenu', (event) => events.push(event.defaultPrevented))
    return events
  })
  const hint = page.locator('.mouse-hint')
  const both = 'Left-click to look · Right-click to walk'
  assert.equal(await hint.innerText(), both)
  await right(240, 130)
  await page.getByText('Choose open ground to walk there.').waitFor()
  assert.equal(await hint.innerText(), both, 'Blocked ground must not teach walking')
  assert.equal(await stop.count(), 0)
  assert.deepEqual(await menus.jsonValue(), [true])
  await menus.dispose()

  // Pick clear pavement to the right of the centred avatar, then turn further right.
  await right(700, 440)
  await stop.waitFor()
  assert.equal(await hint.innerText(), 'Left-click to look')
  assert.equal(await page.getByText('Choose open ground to walk there.').count(), 0)
  await waitUntil(() => poses.some((p) => p.z < -10.35), 'Right-click did not start a walk')
  await page.screenshot({ path: 'test-results/ground-walk.png' })
  // A cast cancels the destination, and an old held key cannot restart
  // the walker when the wind-up ends. A fresh input should work normally.
  async function castAndStop(key: RizzKey) {
    await page.keyboard.press(key)
    await waitUntil(() => casts.at(-1)?.key === key, 'Missing cast while walking')
    const from = poses.at(-1)!
    await stop.waitFor({ state: 'hidden' })
    await page.waitForTimeout(600)
    const to = poses.at(-1)!
    assert(Math.hypot(to.x - from.x, to.z - from.z) < 0.02, 'Rizz should stop movement')
  }
  await castAndStop('z')
  const start = poses.at(-1)!
  await page.keyboard.down('w')
  await waitUntil(() => poses.at(-1)!.z < start.z - 0.15, 'Fresh W did not move after Rizz')
  await castAndStop('x')
  await page.keyboard.up('w')
  await right(700, 440)
  await stop.waitFor()
  await right(860, 495)
  await stop.waitFor({ state: 'hidden' })
  await waitUntil(() => poses.some((p) => p.x > 7), 'Second right-click did not redirect the walk')
  assert.equal(await page.evaluate(() => document.pointerLockElement), null)
  await right(700, 440)
  await stop.click()
  await stop.waitFor({ state: 'hidden' })
  await right(700, 440)
  await stop.waitFor()
  await page.keyboard.press('w')
  await stop.waitFor({ state: 'hidden' })
  assert.equal(await aim.count(), 0, 'Walking with the cursor free must not restore the reticle')
  const yaw = poses.at(-1)!.yaw
  await page.keyboard.down('ArrowRight')
  await waitUntil(() => Math.abs(poses.at(-1)!.yaw - yaw) > 0.05, 'Arrow key did not turn the camera')
  assert.equal(await aim.count(), 0, 'Turning with the cursor free must not restore the reticle')
  await page.keyboard.up('ArrowRight')
  await hint.waitFor({ state: 'detached', timeout: 14000 })
  console.log('Right-click walking, redirection, stop, keyboard takeover and mouse hints passed.')
}

async function publicVoice(listener: Page, poses: Pose[]) {
  const population = listener.locator('.online-count')
  const panel = listener.getByRole('dialog', { name: 'Walkers nearby' })
  await listener.getByRole('button', { name: '0 online, 0 nearby' }).click()
  await panel.getByRole('heading', { name: 'Walkers nearby (0/0)' }).waitFor()
  await panel.getByText('No one else is within 25 metres.').waitFor()
  const speaker = await browser.newPage({ viewport, permissions: ['microphone'] })
  await speaker.addInitScript(observeMics)
  await speaker.goto(home)
  await speaker.fill('#name', 'Alex')
  await speaker.getByRole('button', { name: 'Explore as guest' }).click()
  await speaker.getByTitle('Camera and audio settings').waitFor({ timeout: 90000 })
  for (const page of [listener, speaker]) {
    await page.getByTitle('Voice settings').filter({ hasText: 'Nearby' }).waitFor()
    const online = page.locator('.online-count')
    await online.locator('small').filter({ hasText: /^1$/ }).waitFor()
    assert.equal(await online.getAttribute('aria-label'), '1 online, 1 nearby')
    assert.doesNotMatch(await online.innerText(), /nearby/i)
    assert.equal(await page.locator('.voice-channel small').count(), 0)
    assert.deepEqual(await micState(page), { requests: 0, live: false })
  }
  await panel.getByRole('heading', { name: 'Walkers nearby (1/1)' }).waitFor()
  await panel.getByLabel('Mute Alex for me').waitFor()
  assert.equal(await panel.getByLabel('Speaking').count(), 0)
  assert.equal(await panel.getByText('Add friend').count(), 0)
  await listener.keyboard.press('Escape')
  await speaker.getByTitle('Enable microphone').click()
  await speaker.getByTitle('Mute microphone').waitFor()
  await speaker.getByText('Live · Public').waitFor()
  await speaker.mouse.move(500, 420)
  const speakingRing = '.mic[data-speaking] .mic-level circle:last-child'
  const ring = speaker.locator(speakingRing)
  await ring.waitFor()
  // Speech can end between two Playwright calls. Check the activity
  // flag and a real meter sample together, during the same syllable.
  await speaker.waitForFunction((selector) => {
    const arc = document.querySelector<SVGCircleElement>(selector)
    return Number(arc?.style.strokeDashoffset || 1) < 1
  }, speakingRing)
  const micButton = speaker.getByTitle('Mute microphone')
  const edge = await micButton.boundingBox()
  assert.ok(edge && edge.width === edge.height)
  assert.deepEqual(await micButton.locator('.mic-level').boundingBox(), edge)
  assert.equal(await micButton.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(255, 210, 138)')
  await speaker.screenshot({ path: 'test-results/mic-speaking.png' })
  await speaker.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await ring.evaluate((el) => getComputedStyle(el).strokeDasharray), 'none')
  await speaker.emulateMedia({ reducedMotion: 'no-preference' })
  // This tab has a synthetic live mic. Speaking alone elicits the temporary reply.
  await speaker.keyboard.press('p')
  const localPip = speaker.getByRole('dialog', { name: 'Pip', exact: true })
  await localPip.getByText('My API is broken now. Ask your own ChatGPT:)', { exact: true }).waitFor()
  assert.equal(await localPip.getByRole('button', { name: 'Let Pip listen' }).count(), 0)
  assert.equal(await listener.getByRole('dialog', { name: 'Pip', exact: true }).count(), 0)
  await speaker.keyboard.press('p')
  await localPip.waitFor({ state: 'detached' })
  await listener.bringToFront()
  await population.click()
  // The speaking meter needs non-silent incoming audio, not just a connected socket.
  await panel.getByLabel('Speaking').waitFor()
  assert.deepEqual(await micState(listener), { requests: 0, live: false })
  await listener.screenshot({ path: 'test-results/walkers-speaking.png' })
  assert.equal(await panel.getByRole('status').count(), 0)
  await panel.getByLabel('Mute Alex for me').click()
  const toast = listener.locator('.toast[role="status"]')
  await toast.filter({ hasText: 'Muted Alex’s voice and chat messages.' }).waitFor()
  assert.equal(await panel.locator('.paper [role="status"]').count(), 0)
  await panel.getByLabel('Speaking').waitFor({ state: 'detached' })
  await listener.keyboard.press('Escape')
  await speaker.getByTitle('Text chat').click()
  const sender = speaker.getByRole('dialog', { name: 'Chat', exact: true })
  const send = async (text: string) => {
    await sender.getByPlaceholder('Say hello…').fill(text)
    await sender.getByTitle('Send', { exact: true }).click()
    await sender.locator('.messages').getByText(text).waitFor()
  }
  await send('A muted message')
  await listener.keyboard.press('Shift+Enter')
  await listener.getByText('Sign in to use Team chat.').waitFor()
  assert.equal(await listener.getByRole('dialog', { name: 'Chat', exact: true }).count(), 0)
  await listener.getByTitle('Text chat').click()
  const chat = listener.getByRole('dialog', { name: 'Chat', exact: true })
  await chat.getByLabel('Unmute Alex for me').click()
  await toast.filter({ hasText: 'Unmuted Alex’s voice and chat messages.' }).waitFor()
  assert.equal(await chat.getByRole('button', { name: 'Team', exact: true }).count(), 0)
  await send('Hello again')
  await chat.getByText('Hello again').waitFor()
  assert.equal(await listener.getByText('A muted message').count(), 0)
  // The nearby guest heard Alex speak, but Alex's Pip reply was private.
  assert.equal(await chat.getByText(/\(Alex\)|My API is broken now/).count(), 0)
  await listener.keyboard.press('Escape')
  await listener.getByTitle('Voice settings').click()
  const settings = listener.getByRole('dialog', { name: 'Voice settings' })
  const audio = settings.getByRole('switch', { name: 'Voice audio' })
  await settings.getByText(/within 25 metres/).waitFor()
  assert.equal(await settings.getByText(/Alex|Walkers in voice/).count(), 0)
  await listener.screenshot({ path: 'test-results/voice-settings.png' })
  await audio.click()
  await settings.getByText(/Voice and microphone are off/).waitFor()
  await listener.keyboard.press('Escape')
  await population.click()
  await panel.getByLabel('Mute Alex for me').waitFor()
  assert.equal(await panel.getByLabel('Speaking').count(), 0)
  assert.equal(await speaker.locator('.online-count').getAttribute('aria-label'), '1 online, 1 nearby')
  // A text-only mute must also apply to a later voice connection.
  await listener.keyboard.press('Escape')
  await listener.getByTitle('Text chat').click()
  await chat.getByLabel('Mute Alex for me', { exact: true }).click()
  await chat.getByText('Hello again').waitFor({ state: 'detached' })
  await listener.keyboard.press('Escape')
  await speaker.keyboard.press('Escape')
  await listener.getByTitle('Voice settings').click()
  await audio.click()
  await listener.keyboard.press('Escape')
  await population.click()
  await panel.getByLabel('Unmute Alex for me').click()
  await panel.getByLabel('Speaking').waitFor()
  await listener.keyboard.press('Escape')
  await listener.setViewportSize({ width: 375, height: 730 })
  await listener.screenshot({ path: 'test-results/voice-mobile.png' })
  await listener.getByTitle('Enable microphone').click()
  await listener.getByText(/Microphone unavailable/).waitFor()
  await population.click()
  await panel.getByLabel('Speaking').waitFor()
  await listener.screenshot({ path: 'test-results/walkers-mobile.png' })
  assert.deepEqual(await micState(listener), { requests: 1, live: false })
  await speaker.getByTitle('Mute microphone').click()
  await speaker.locator('.mic-level').waitFor({ state: 'detached' })
  assert.deepEqual(await micState(speaker), { requests: 1, live: false })
  await panel.getByLabel('Speaking').waitFor({ state: 'detached' })
  await panel.getByLabel('Mute Alex for me').waitFor()
  assert.equal(await population.getAttribute('aria-label'), '1 online, 1 nearby')
  // A public mic remains visible and usable with the rest of the HUD hidden.
  await speaker.getByTitle('Enable microphone').click()
  await speaker.getByTitle('Mute microphone').waitFor()
  await speaker.keyboard.press('h')
  await speaker.getByTitle('Voice settings').waitFor({ state: 'hidden' })
  await speaker.getByText('Live · Public').waitFor()
  await speaker.getByTitle('Mute microphone').click()
  assert.deepEqual(await micState(speaker), { requests: 2, live: false })
  assert.equal(await speaker.getByTitle('Enable microphone').isVisible(), false)
  await speaker.keyboard.press('h')
  // Simulate granting a browser prompt after the player cancelled their request.
  await speaker.evaluate(() => {
    const devices = navigator.mediaDevices
    const capture = devices.getUserMedia.bind(devices)
    devices.getUserMedia = (args) =>
      new Promise((resolve) => {
        Object.assign(window, {
          approve() {
            resolve(capture(args))
          },
        })
      })
  })
  await speaker.getByTitle('Enable microphone').click()
  await speaker.keyboard.press('h')
  await speaker.getByTitle('Text chat').waitFor({ state: 'hidden' })
  await speaker.getByTitle('Cancel microphone').click()
  await speaker.evaluate(() => (window as MicWindow).approve())
  await speaker.waitForFunction(() => {
    const { mic } = window as MicWindow
    return mic.tracks.length === 3 && !mic.live()
  })
  await speaker.keyboard.press('h')
  await speaker.getByTitle('Enable microphone').waitFor()
  await speaker.getByTitle('Camera and audio settings').click()
  await speaker.getByRole('link', { name: 'Leave this walk' }).click()
  await speaker.getByRole('button', { name: 'Explore as guest' }).waitFor()
  await panel.getByRole('heading', { name: 'Walkers nearby (0/0)' }).waitFor()
  assert.equal(await panel.getByText('Alex').count(), 0)
  await speaker.close()
  await listener.keyboard.press('Escape')
  await listener.getByTitle('Voice settings').click()
  await audio.click()
  await listener.reload()
  poses.length = 0
  assert.equal(await listener.locator('#name').inputValue(), 'Visitor')
  assert.equal(await listener.getByTitle('Honey').getAttribute('aria-pressed'), 'true')
  await listener.getByRole('button', { name: 'Explore as guest' }).click()
  await listener.getByTitle('Voice settings').filter({ hasText: 'Voice off' }).waitFor()
  assert.deepEqual(await micState(listener), { requests: 0, live: false })
  console.log('Public listening, voice and chat mute, voice opt-out, permission denial and mic release passed.')
}

try {
  const guest = await browser.newPage({ viewport, permissions: [] })
  await guest.addInitScript(observeMics)
  const guestPoses: Pose[] = []
  const blinks: Pose[] = []
  const phases: string[] = []
  const casts: { key: RizzKey; x: number; z: number }[] = []
  guest.on('websocket', (ws) => {
    ws.on('framereceived', ({ payload }) => {
      if (typeof payload !== 'string' || !payload.startsWith('42[')) return
      const [event, , kind] = JSON.parse(payload.slice(2))
      if (event === 'effect' && kind === 'rizz') phases.push('wind-up')
      if (event === 'rizz') phases.push('impact')
    })
    ws.on('framesent', ({ payload }) => {
      if (typeof payload !== 'string' || !payload.startsWith('42[')) return
      const [event, value, flag] = JSON.parse(payload.slice(2))
      if (event === 'rizz') casts.push({ key: value, x: flag.x, z: flag.z })
      if (event === 'move') {
        guestPoses.push(value)
        if (flag === 'blink') blinks.push(value)
      }
    })
  })
  const landing = new Set<string>()
  guest.on('request', (r) => landing.add(new URL(r.url()).pathname))
  await guest.goto(home)
  await guest.fill('#name', 'Visitor')
  await guest.getByTitle('Honey').click()
  assert.equal(await guest.getByText(/Hear other walkers/).count(), 0)
  assert(!landing.has('/panoramas/cambridge.jpg'), 'Landing requested the full 8K panorama')
  assert.equal(
    [...landing].filter((p) => p.startsWith('/assets/welcome-cambridge-')).length,
    1,
    'The landing page should only request one courtyard size'
  )
  const courtyardWidth = () =>
    guest.locator('.backdrop').evaluate(async (el) => {
      const url = getComputedStyle(el).backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
      if (!url) throw new Error('Missing courtyard backdrop')
      const image = new Image()
      image.src = url
      await image.decode()
      return image.naturalWidth
    })
  assert.equal(await courtyardWidth(), 2496)
  await guest.setViewportSize({ width: 2560, height: 1440 })
  assert.equal(await courtyardWidth(), 4992)
  await guest.setViewportSize(viewport)
  for (const p of landing)
    assert(!/^\/assets\/(three-core|webgl|render-runtime|rapier-physics|Walk)-/.test(p), 'Premature load ' + p)
  const downloads = new Set<string>()
  const treeImages = [
    '/vegetation/bark_willow_diff_1k.jpg',
    '/vegetation/bark_willow_nor_gl_1k.jpg',
    '/vegetation/vegetation_tree_branch_30.png',
  ]
  const trees: string[] = []
  guest.on('response', (r) => {
    if (!r.ok()) return
    const path = new URL(r.url()).pathname
    downloads.add(path)
    if (treeImages.includes(path)) trees.push(path)
  })
  await guest.getByRole('button', { name: 'Explore as guest' }).click()
  await guest.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
  await guest.getByTitle('Camera and audio settings').waitFor()
  assert.deepEqual(trees.sort(), treeImages, 'The street should load each tree image once')
  assert.equal(await guest.locator('link[rel="preload"][href^="/vegetation/"]').count(), 0)
  // The landing panorama is separate. In the walk the light, sky, shop
  // windows and projected elevations each use their own prepared textures.
  for (const source of [
    ...Object.keys(photoSizes),
    ...Object.keys(photoCrops),
    ...Object.keys(roomExposures),
    outdoor.environment,
    outdoor.sky,
  ])
    assert(!downloads.has(source), 'Walk downloaded the full source ' + source)
  // Controls can be ready on the opening previews. Full-size foreground
  // responses must still arrive before we start moving.
  for (const name of [
    'gear_store',
    'warm_restaurant',
    'brick-diff',
    'outdoor-cambridge',
    'outdoor-sky',
    'screen',
    '5',
  ])
    await waitUntil(
      () =>
        [...downloads].some((url) => url.startsWith('/assets/scene-' + name + '-') && url.endsWith('.webp')),
      'Missing prepared texture ' + name
    )
  // The far court and streets have smaller, correctly framed projections.
  // region-loading-browser checks the full maps on approach and fallback.
  for (const name of [
    '4',
    'hitcham',
    'eagle',
    'comfy_cafe',
    'decor_shop',
    'phone_shop',
    'setts-normal',
    'setts-rough',
  ]) {
    assert(
      [...downloads].some((path) => path.startsWith('/assets/preview-' + name + '-')),
      'Missing preview ' + name
    )
  }
  assert(![...downloads].some((path) => path.startsWith('/assets/standby-')), 'Unexpected room fallback')
  assert(!downloads.has('/materials/setts-normal.jpg'))
  assert(!downloads.has('/materials/setts-rough.jpg'))
  assert(
    ![...downloads].some((path) => /^\/assets\/scene-(hitcham|eagle|cambridge)-/.test(path)),
    'Premature detail'
  )
  assert.equal(await guest.getByTitle('Invite friends').count(), 0)
  assert.equal(await guest.getByTitle('Friends', { exact: true }).count(), 0)
  assert.equal(new URL(guest.url()).search, '')
  await walkHelp(guest, false)
  await groundControls(guest, guestPoses, casts)
  casts.length = 0
  await guest.setViewportSize({ width: 375, height: 667 })
  await guest.getByTitle('Camera and audio settings').click()
  const panel = guest.getByRole('dialog', { name: 'Camera and audio settings' }).locator('.panel')
  await panel.waitFor()
  assert.equal(await panel.getByRole('slider').count(), 4)
  const sensitivity = panel.getByRole('slider', { name: 'Look sensitivity' })
  const speed = panel.getByRole('slider', { name: 'Walking speed' })
  const gameVolume = panel.getByRole('slider', { name: 'Game volume' })
  const voiceVolume = panel.getByRole('slider', { name: 'Voice volume' })
  assert.equal(await gameVolume.inputValue(), '100')
  assert.equal(await voiceVolume.inputValue(), '100')
  await gameVolume.press('Home')
  assert.equal(await voiceVolume.inputValue(), '100')
  await voiceVolume.fill('65')
  const comfort = panel.getByRole('switch', { name: 'Comfort Mode' })
  await sensitivity.press('Home')
  await speed.press('ArrowRight')
  assert.equal(await sensitivity.inputValue(), '10')
  await comfort.click()
  assert.equal(await sensitivity.inputValue(), '40')
  assert.equal(await speed.inputValue(), '2')
  assert.deepEqual(await panel.locator('output').allTextContents(), ['40%', '2.0 m/s', '0%', '65%'])
  await panel.getByRole('link', { name: 'Leave this walk' }).waitFor()
  assert.ok(await panel.evaluate((el) => el.scrollHeight <= el.clientHeight), 'Settings should fit on mobile')
  await guest.screenshot({ path: 'test-results/camera-settings-mobile.png' })
  await sensitivity.press('ArrowRight')
  await speed.press('ArrowRight')
  await guest.keyboard.press('Escape')
  await guest.setViewportSize(viewport)
  await publicVoice(guest, guestPoses)
  // The voice setting is visible before the reloaded guest can steer.
  // Start the orbit and Blink checks from this session's first position.
  await guest.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
  await waitUntil(() => guestPoses.length > 0, 'Missing first position after reloading the guest')
  await guest.getByTitle('Camera and audio settings').click()
  assert.equal(await comfort.getAttribute('aria-checked'), 'true')
  assert.equal(await sensitivity.inputValue(), '45')
  assert.equal(await speed.inputValue(), '2.5')
  await comfort.click()
  assert.equal(await comfort.getAttribute('aria-checked'), 'false')
  assert.equal(await sensitivity.inputValue(), '10')
  assert.equal(await speed.inputValue(), '4.5')
  assert.equal(await gameVolume.inputValue(), '0')
  assert.equal(await voiceVolume.inputValue(), '65')
  assert.equal(await voiceVolume.getAttribute('aria-valuetext'), 'Off · 65%')
  await gameVolume.press('End')
  await voiceVolume.press('End')
  await guest.keyboard.press('Escape')
  await panel.waitFor({ state: 'hidden' })
  await guest.getByTitle('Voice settings').filter({ hasText: 'Voice off' }).waitFor()
  assert.deepEqual(await micState(guest), { requests: 0, live: false })
  // Only walking was learned before the reload. The faded look hint should return.
  await guest.setViewportSize(viewport)
  assert.equal(await guest.locator('.mouse-hint').innerText(), 'Left-click to look')
  const blink = guest.getByRole('button', { name: 'Blink', exact: true })
  const origin = guestPoses.at(-1)!
  function checkFacing(from: Pose, to: Pose) {
    const facing = from.bodyYaw ?? from.yaw
    const travel = Math.atan2(from.x - to.x, from.z - to.z)
    assert(Math.cos(facing - to.yaw) < 0.99, 'Camera should be looking away from the walker’s heading')
    assert(Math.cos(travel - facing) > 0.999, 'Blink followed the camera instead of the walker')
  }
  await guest.keyboard.down('ArrowRight')
  await waitUntil(() => guestPoses.at(-1)!.yaw < origin.yaw - 0.2, 'Camera did not orbit the walker')
  await guest.keyboard.up('ArrowRight')
  // With a free pointer and an orbiting camera, all three ranges still
  // follow the avatar. A second Z during cooldown has no effect.
  await guest.getByLabel('Cambridge 3D world').click()
  await guest.getByText('Esc or right-click for cursor', { exact: true }).waitFor()
  phases.length = 0
  await unlockWithKey(guest, 'z')
  await waitUntil(() => phases.length > 0, 'Missing first wind-up')
  await guest.mouse.move(850, 510)
  for (const key of ['z', 'x', 'c']) await guest.keyboard.press(key)
  await waitUntil(() => phases.length >= 6, 'Missing queued Rizz impacts')
  assert.deepEqual(phases, ['wind-up', 'impact', 'wind-up', 'impact', 'wind-up', 'impact'])
  assert.deepEqual(
    casts.map((cast) => cast.key),
    ['z', 'x', 'c']
  )
  const heading = origin.bodyYaw ?? origin.yaw
  for (const [i, at] of casts.entries()) {
    const distance = [2, 5, 8][i]
    assert(Math.abs(at.x - origin.x + distance * Math.sin(heading)) < 0.05)
    assert(Math.abs(at.z - origin.z + distance * Math.cos(heading)) < 0.05)
  }
  await blink.click()
  await waitUntil(() => blinks.length === 1, 'Blink button did not move the walker')
  assert.ok(Math.abs(Math.hypot(blinks[0].x - origin.x, blinks[0].z - origin.z) - 10) < 0.05)
  checkFacing(origin, blinks[0])
  await guest.keyboard.press('b')
  await guest.locator('.blink:disabled').waitFor()
  await guest.locator('.blink:enabled').waitFor()
  assert.equal(blinks.length, 1, 'B bypassed the button cooldown')
  await guest.mouse.move(850, 510)
  await guest.keyboard.press('b')
  await waitUntil(() => blinks.length === 2, 'B did not blink to the free cursor')
  assert(blinks[1].x > blinks[0].x + 1)
  // Cursor targeting turned the walker towards the landing while the
  // camera stayed put. Mouse-look B should continue on that heading.
  await guest.getByLabel('Cambridge 3D world').click()
  await guest.waitForFunction(() => document.pointerLockElement !== null)
  await guest.locator('.reticle').waitFor()
  assert.equal(await guest.locator('.mouse-hint').count(), 0, 'Right-click already released the cursor')
  await guest.locator('.blink:enabled').waitFor()
  await guest.keyboard.press('b')
  await waitUntil(() => blinks.length === 3, 'Mouse-look B did not move the walker')
  checkFacing(blinks[1], blinks[2])
  console.log('Blink targeting and shared cooldown passed.')
  await guest.close()
  const rowan = await testAccount(home, 'Rowan')
  const charlie = await testAccount(home, 'Charlie')
  await makeFriends(home, rowan, charlie)
  const a = await player('Rowan', rowan.token)
  const b = await player('Charlie', charlie.token)
  await a.getByRole('button', { name: 'Create a walk' }).click()
  await a.getByRole('button', { name: 'Invite a friend · open seat 2' }).click()
  // Charlie has not joined a walk yet, so the account still has its default public name.
  await a.getByTitle('Invite to your walk', { exact: true }).click()
  await a.getByLabel('Close friends').click()
  await b.getByRole('button', { name: 'Join team', exact: true }).click()
  await a.getByRole('main', { name: 'Team lobby' }).getByText('Charlie', { exact: true }).waitFor()
  await a.getByRole('button', { name: 'Start walk', exact: true }).click()
  for (const page of [a, b]) {
    await page.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
    await page.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
    await page.getByTitle('Camera and audio settings').waitFor()
  }
  await a.getByTitle('Friends', { exact: true }).filter({ hasText: '2/6' }).waitFor()
  await a.setViewportSize({ width: 375, height: 667 })
  await walkHelp(a, true)
  await touchZoom(a)
  await a.getByTitle('Voice settings').filter({ hasText: 'Team' }).waitFor()
  await a.getByRole('button', { name: '1 online, 1 nearby' }).waitFor()
  await a.setViewportSize(viewport)
  await walkAndLook(a, b, 'd', 0, 'Tab')
  await walkAndLook(b, a, 'a', 1, 'Escape')
  await cameraSettings(a, b)
  console.log('Walking, jump, yaw, pitch and camera controls passed in both tabs.')
  await a.bringToFront()
  await a.keyboard.press('p')
  const pip = a.getByRole('dialog', { name: 'Pip', exact: true })
  const teammatePip = b.getByRole('dialog', { name: 'Pip', exact: true })
  const hello = "What's up, Rowan? I'm all ears."
  const greeting = pip.getByText(hello, { exact: true })
  const teamGreeting = teammatePip.getByText(hello, { exact: true })
  const view = pip.getByRole('button', { name: 'What am I looking at?' })
  const story = pip.getByRole('button', { name: 'Short story' })
  await greeting.waitFor()
  await teamGreeting.waitFor()
  assert.equal(await pip.getByText('Pip', { exact: true }).count(), 0)
  assert.equal((await teammatePip.innerText()).trim(), hello)
  assert.equal(await teammatePip.getByRole('button').count(), 1)
  assert.equal(await teammatePip.getByRole('textbox').count(), 0)
  const offlineReply = pip.getByText('My API is broken now. Ask your own ChatGPT:)', { exact: true })
  await view.click()
  const fallback = await offlineReply.innerText()
  await teammatePip.getByText('(Rowan) ' + fallback, { exact: true }).waitFor()
  await a.keyboard.press('1')
  const localStory = await pip.getByText(/King’s College Chapel/).innerText()
  assert(!localStory.startsWith('(Rowan)'))
  await teammatePip.getByText('(Rowan) ' + localStory, { exact: true }).waitFor()
  assert.equal(await teammatePip.getByRole('textbox').count(), 0)
  await a.screenshot({ path: 'test-results/pip-story.png' })
  await a.keyboard.press('p')
  assert.equal(await pip.count(), 0, 'P should dismiss Pip immediately')
  await teammatePip.waitFor({ state: 'hidden' })
  await walkChat(a, b, [fallback, localStory])
  // Each new visit opens for Charlie, who can dismiss it without ending Rowan's visit.
  for (const control of ['bell', 'keyboard']) {
    if (control === 'bell') await a.getByRole('button', { name: 'Pip', exact: true }).click()
    else await a.keyboard.press('p')
    await greeting.waitFor()
    await teamGreeting.waitFor()
    if (control === 'bell') await teammatePip.getByRole('button', { name: 'Close Pip' }).click()
    else await b.keyboard.press('Escape')
    await teammatePip.waitFor({ state: 'hidden' })
    await story.click()
    await pip.getByText(/King’s College Chapel/).waitFor()
    assert.equal(await teammatePip.count(), 0)
    await a.keyboard.press('Escape')
    await pip.waitFor({ state: 'hidden' })
  }

  // Exercise the real controls and Socket.IO server, with only the provider stubbed.
  const localFetch = globalThis.fetch
  const questions: string[] = []
  globalThis.fetch = async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses')
    assert.equal(typeof init?.body, 'string')
    const input = JSON.parse(JSON.parse(String(init!.body)).input)
    questions.push(input.asker.name)
    if (questions.length === 2) assert.equal(input.conversation.at(-1).question, 'Which chapel?')
    const text = 'Team reply ' + questions.length
    return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text }] }] })
  }
  process.env.OPENAI_API_KEY = 'browser-test-only'
  try {
    await a.keyboard.press('p')
    const ask = pip.getByRole('textbox', { name: 'Ask Pip' })
    const teammateAsk = teammatePip.getByRole('textbox', { name: 'Ask Pip' })
    await teammateAsk.fill('Which chapel?')
    await teammateAsk.press('Enter')
    await pip.getByText('(Charlie) Team reply 1', { exact: true }).waitFor()
    await teammatePip.getByText('Team reply 1', { exact: true }).waitFor()
    await ask.fill('When was it built?')
    await ask.press('Enter')
    await teammatePip.getByText('(Rowan) Team reply 2', { exact: true }).waitFor()
    assert.deepEqual(questions, ['Charlie', 'Rowan'])
    await teammatePip.getByRole('button', { name: 'Close Pip' }).click()
    await pip.getByRole('button', { name: 'Close Pip' }).click()
    console.log('Team Pip answered both askers and retained their conversation across panels.')
  } finally {
    process.env.OPENAI_API_KEY = ''
    globalThis.fetch = localFetch
  }
  assert.equal(await a.getByRole('button', { name: 'Drop item' }).count(), 0)
  assert.equal(await b.getByRole('button', { name: 'Drop item' }).count(), 0)
  assert.equal(await a.getByRole('button', { name: 'Stop walking' }).count(), 0)
  await buyBun(b, a)
  await buyBun(a, b)
  await a.keyboard.down('f')
  await a.keyboard.down('f')
  await a.keyboard.up('f')
  await waitUntil(() => sips.get(b) === 1, 'The other player did not see the bite')
  assert.equal(await a.getByTitle(/Polaroid|scrapbook/i).count(), 0)
  const hud = [
    a.getByTitle('Travel map'),
    a.getByRole('button', { name: 'Pip', exact: true }),
    a.getByRole('button', { name: 'Blink', exact: true }),
    a.getByTitle('How to play'),
    a.getByTitle('Text chat'),
    a.getByLabel('Open city map'),
    a.getByTitle('Camera and audio settings'),
    a.getByText('Eat · 2'),
  ]
  for (const element of hud) await element.waitFor()
  await a.keyboard.press('h')
  for (const element of hud) await element.waitFor({ state: 'hidden' })
  await a.getByLabel('Cambridge 3D world').waitFor()
  // Nameplates render in WebGL. Let the 3D scene present its new frame after the DOM controls vanish.
  await a.evaluate(async () => {
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame)
  })
  const screenshot = await a.screenshot({ path: 'test-results/hidden-hud.png' })
  assert(screenshot.length > 30000, 'Empty screenshot')
  await a.keyboard.press('h')
  for (const element of hud) await element.waitFor()
  assert.equal(await a.locator('.reticle').count(), 0, 'Restoring the HUD must respect the free cursor')
  await a.getByTitle('Text chat').click()
  const chat = a.getByPlaceholder('Say hello…')
  await chat.pressSequentially('hfpgtbzxc')
  assert.equal(await chat.inputValue(), 'hfpgtbzxc')
  assert.equal(sips.get(b), 1)
  await a.keyboard.press('Escape')
  await a.keyboard.press('h')
  await a.getByTitle('Travel map').waitFor({ state: 'hidden' })
  await a.keyboard.press('Escape')
  await a.getByTitle('Travel map').waitFor()
  await a.getByRole('button', { name: 'Pip', exact: true }).click()
  await greeting.waitFor()
  await a.keyboard.press('2')
  await offlineReply.waitFor()
  await story.click()
  await pip.getByText(/Cambridge Market/).waitFor()
  await pip.getByRole('button', { name: 'Close Pip' }).click()
  assert.equal(await pip.count(), 0, 'Close should dismiss Pip immediately')
  await a.getByText('Eat · 2').click()
  await waitUntil(() => sips.get(b) === 2, 'The item button did not trigger a second bite')
  console.log('Guest entry, team play, Pip, item shortcuts and local HUD toggling passed.')
  await dropItems(a, b)
  for (const page of [b, a]) {
    await mapTravel(page, 'King’s Parade')
    await page.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
  }
  await cityMap(a)
  await travel(a, b)
  console.log('Both item drops, map pan, zoom, waypoint selection and minimap guidance passed.')
  await a.keyboard.press('m')
  const city = a.getByRole('dialog', { name: 'City map' })
  await city.waitFor()
  const field = city.getByRole('searchbox')
  for (const name of ['The Lantern Pub', 'Cavendish Discovery Hall', 'Rooftop Observatory']) {
    await field.fill(name)
    await city.getByText(/No match/).waitFor()
  }
  await field.fill('Cavendish')
  await field.press('Enter')
  await city.getByRole('button', { name: 'Clear waypoint' }).waitFor()
  await city.getByText('Old Cavendish Laboratory', { exact: true }).first().waitFor()
  for (const [address, preview] of [
    ['11 King Street', 'king-street-post-office'],
    ['20 King Street', 'morresi'],
    ['Tindalls', 'tindalls-art'],
    ['Xu Zhimo', 'xu-zhimo-memorial'],
    ['徐志摩', 'xu-zhimo-memorial'],
    ['Xu Zhimo garden', 'xu-zhimo-memorial-garden'],
    ['Alan Turing', 'scott-s-building-alan-turing-plaque'],
    ['DNA', 'dna-double-helix-1953'],
    ['Hitcham Cloister', 'pembroke-college-s-war-memorial'],
    ['William Pitt', 'william-pitt-the-younger'],
    ['Marlowe', 'christopher-marlowe-john-fletcher'],
    ['Green Street', 'green-street'],
    ['10 Green Street', 'cambridge-gin-laboratory'],
    ['TK Maxx Green Street', 'tk-maxx-green-street-entrance'],
    ['Bill’s', 'bill-s'],
    ['White Stuff', 'white-stuff'],
    ['Saint Andrews Street', 'st-andrew-s-street'],
    ['60 St Andrew’s Street', 'santander'],
    ['Grand Arcade', 'grand-arcade'],
    ['Uniqlo', 'uniqlo'],
    ['Department of Social Anthropology', 'social-anthropology'],
    ['St Catharines College', 'st-catharine-s-college'],
    ['13 Sidney Street', 'next'],
    ['5A Rose Crescent', 'la-raza'],
    ['31 Trinity Street', 'sagebrown'],
    ['Anchor Pub', 'the-anchor'],
    ['Caius Porters’ Lodge', 'gonville-caius-trinity-street-lodge'],
    ['21 Hobson Street', 'central-cinema'],
    ['71 Bridge Street', 'lilac-rose'],
    ['Premier Inn', 'premier-inn-cambridge-city-centre'],
    ['75 Trumpington Street', 'pembroke-college-mill-lane-gatehouse'],
    ['Herschel Court', 'hershel-court'],
    ['Halfmoon Steps', 'half-moon-steps'],
    ['Fen Causeway', 'the-fen-causeway'],
  ]) {
    await field.fill(address)
    await field.press('Enter')
    const shot = city.locator('img[src="/atlas/views/' + preview + '.webp"]').first()
    await shot.waitFor()
    await shot.evaluate((img: HTMLImageElement) => img.decode())
  }
  for (const [name, entrance] of [
    ['Fen Causeway', 'Lammas Land footway'],
    ['High Court', 'Robinson College · Herschel Road · Exterior only'],
    ['West Court', 'Old Schools · Trinity Lane · Exterior only'],
    ['The Cloisters', 'Trinity Great Gate · Trinity Street · Exterior only'],
    ["Christ's College", 'Great Gate · St Andrew’s Street'],
    ['Upper Hall', 'Christ’s College · Great Gate · Exterior only'],
    ['Whale Cafe', 'Museum of Zoology · Pembroke Arch · Exterior only'],
    ['Parker Library', 'Corpus Christi · Main Gate · Exterior only'],
    ['Psychology Library', 'Downing Site · Downing Street · Exterior only'],
    ['Tapi Cambridge', 'John Lewis · 10 Downing Street · Exterior only'],
    ['Winstanley', 'Trinity College · Whewell’s Court · Exterior only'],
  ]) {
    await field.fill(name)
    await field.press('Enter')
    await city.locator('.city-selection').getByText(entrance, { exact: true }).waitFor()
  }
  await city.getByRole('button', { name: 'Toggle street preview' }).click()
  const entranceView = city.getByRole('button', { name: 'Close street preview' })
  await entranceView.getByText('Whewell’s Court, Trinity College · Entrance preview').waitFor()
  await entranceView.locator('img').evaluate((img: HTMLImageElement) => img.decode())
  await entranceView.click()
  await a.keyboard.press('Escape')
  await city.waitFor({ state: 'detached' })
  assert.deepEqual(warps, [], 'Browsing the map moved a player')
  console.log('Real Cambridge destinations and removal of fictional venues passed.')
  // Add the second mic to an existing listen-only connection, then mute each in turn.
  for (const page of [a, b]) {
    await page.context().grantPermissions(['microphone'])
    await page.getByTitle('Enable microphone').click()
    await page.getByTitle('Mute microphone').waitFor()
    const listener = page === a ? b : a
    await listener.locator('.online-count').click()
    await listener.getByLabel('Speaking').waitFor({ timeout: 15000 })
    await listener.keyboard.press('Escape')
  }
  await a.getByText('Live · Team').waitFor()
  await a.keyboard.press('h')
  await a.getByTitle('Mute microphone').waitFor({ state: 'hidden' })
  await a.keyboard.press('h')
  await a.getByTitle('Mute microphone').click()
  await a.locator('.online-count').click()
  await a.getByLabel('Speaking').waitFor()
  await b.getByTitle('Mute microphone').click()
  await a.getByLabel('Speaking').waitFor({ state: 'detached' })
  await a.keyboard.press('Escape')
  console.log('Muting the mic kept team audio playing until the last speaker muted.')

  await a.bringToFront()
  await a.keyboard.press('Escape')
  const poses = frames.get(b)!
  // These shops have no atlas preview. Typing the address must still select
  // the correct frontage, with both visits visible to the other player.
  poses.length = 0
  await a.keyboard.press('m')
  await field.fill('52 Sydney St')
  await field.press('Enter')
  await city.locator('.city-selection').filter({ hasText: 'Lakeland' }).getByText('52 Sidney Street').waitFor()
  const teleport = city.getByRole('button', { name: 'Teleport', exact: true })
  await teleport.click()
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 193.17, p.z + 303.47) < 0.2),
    'Partner did not see the arrival outside Lakeland'
  )
  poses.length = 0
  await a.keyboard.press('m')
  await field.fill('53 Sidney Street')
  await field.press('Enter')
  await city.locator('.city-selection').getByText('Ryman').waitFor()
  await city.getByRole('button', { name: 'Walk here' }).click()
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 198.96, p.z + 293.16) < 1.5),
    'Partner did not see the walk from Lakeland to Ryman'
  )
  await a.getByRole('button', { name: 'Stop walking' }).waitFor({ state: 'hidden' })
  console.log('Sidney Street address search, teleport and shop-to-shop walk passed in both tabs.')
  poses.length = 0
  await a.keyboard.press('m')
  await field.fill('Grand Arcade')
  await field.press('Enter')
  await teleport.click()
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x - 366.45, p.z + 28.58) < 0.14),
    'Partner did not see the arrival at the main Grand Arcade entrance'
  )
  console.log('Both tabs reached the new street extension without clipping the position.')
  for (const [name, x, z] of [
    ['Eddington', -2086.2, -1586.9],
    ['Cambridge Central Mosque', 2369, 801],
    ['Cambridge Junction', 1280, 1492.8],
    ['Homerton College', 1420.3, 2073.1],
  ] as const) {
    poses.length = 0
    await a.keyboard.press('m')
    await field.fill(name)
    await field.press('Enter')
    await teleport.click()
    await waitUntil(
      () => poses.some((p) => Math.hypot(p.x - x, p.z - z) < 0.2 && Math.abs(aboveGround(p)) < 0.15),
      'Missing regional arrival at ' + name
    )
  }
  console.log('West, southeast and Homerton arrivals reached both tabs.')
  poses.length = 0
  const inscription = a.waitForResponse((r) => /\/scene-stone-[a-f0-9]{16}\.webp$/.test(r.url()))
  await a.keyboard.press('m')
  await field.fill('徐志摩')
  await field.press('Enter')
  await teleport.click()
  await a.getByTitle('Travel map').filter({ hasText: 'Xu Zhimo memorial' }).waitFor()
  await waitUntil(
    () => poses.some((p) => Math.hypot(p.x + 252.14, p.z - 32.72) < 0.14 && p.pitch < -0.25),
    'Partner did not see the arrival facing the memorial'
  )
  const photo = await inscription
  assert.ok(photo.ok(), 'Missing inscription photograph')
  assert.equal(await photo.finished(), null)
  await a.evaluate(async () => {
    for (let frame = 0; frame < 5; frame++) await new Promise(requestAnimationFrame)
  })
  await a.screenshot({ path: 'test-results/xu-live.png' })
  console.log('Xu Zhimo search, inscription photo and arrival in two tabs passed.')
  assert.deepEqual(errors, [])
  console.log('No browser console or page errors.')
} finally {
  await browser.close()
  await world.close()
}
