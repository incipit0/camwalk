import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, type Page } from 'playwright-core'
import { area, spawn, type Pose } from '@camwalk/shared'
import { createWorld } from '../src/world'
import { mapTravel } from './teamFixtures'

process.env.GOOGLE_CLIENT_ID = ''
process.env.OPENAI_API_KEY = ''
process.env.CAMWALK_PIP_DAILY_LIMIT = '10'
const inbox = new Map<string, string>()
let clockOffset = 0
const world = createWorld(':memory:', undefined, {
  now: () => Date.now() + clockOffset,
  sendCode: async (email, code) => {
    inbox.set(email, code)
  },
})
world.http.listen(0, '127.0.0.1')
await once(world.http, 'listening')
const addr = world.http.address()
assert(addr && typeof addr !== 'string')
const home = 'http://127.0.0.1:' + addr.port
const browser = await chromium
  .launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: [
      '--enable-gpu',
      '--use-fake-device-for-media-stream',
      '--disable-background-networking',
      '--disable-renderer-backgrounding',
    ],
  })
  .catch(async (error) => {
    await world.close()
    throw error
  })
const errors: string[] = []
const positions = new Map<Page, Pose[]>()
const lobby = (page: Page) => page.getByRole('main', { name: 'Team lobby' })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const friends = (page: Page) => page.getByRole('dialog', { name: 'Friends' })
const visibility = (page: Page) => friends(page).getByRole('combobox', { name: 'Online status' })
const friendStatus = (page: Page, status: 'Online' | 'Offline') =>
  friends(page).locator('li .friend-status').filter({ hasText: status })

async function checkHostControls(page: Page) {
  assert.equal(await lobby(page).getByRole('button', { name: /ready/i }).count(), 0)
  assert(await button(page, 'Start walk').isEnabled())
  assert(await button(page, 'Start exclusive walk').isEnabled())
}

type AudioWindow = typeof window & {
  microphones: MediaStreamTrack[]
  hasVoicePeer(): boolean
  receivedAudio(): Promise<boolean>
}

function microphoneStates(page: Page) {
  return page.evaluate(() => (window as AudioWindow).microphones.map((track) => track.readyState))
}

// Observe actual inbound media from Chrome's synthetic microphone, beyond ICE connectivity.
function observeAudio() {
  const microphones: MediaStreamTrack[] = []
  const devices = navigator.mediaDevices
  if (devices) {
    const capture = devices.getUserMedia.bind(devices)
    devices.getUserMedia = async (constraints) => {
      const stream = await capture(constraints)
      microphones.push(...stream.getAudioTracks())
      return stream
    }
  }
  const peers = new Set<RTCPeerConnection>()
  window.RTCPeerConnection = new Proxy(window.RTCPeerConnection, {
    construct(Target, args: [RTCConfiguration?]) {
      const peer = new Target(...args)
      peers.add(peer)
      return peer
    },
  })
  Object.assign(window, {
    microphones,
    hasVoicePeer() {
      return [...peers].some((peer) => peer.signalingState !== 'closed')
    },
    async receivedAudio() {
      for (const peer of peers) {
        if (peer.connectionState !== 'connected') continue
        const stats = await peer.getStats()
        let heard = false
        stats.forEach((entry) => {
          if (
            entry.type === 'inbound-rtp' &&
            entry.kind === 'audio' &&
            entry.packetsReceived > 0 &&
            entry.totalAudioEnergy > 0
          )
            heard = true
        })
        if (heard) return true
      }
      return false
    },
  })
}
async function walker(name: string) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    permissions: ['microphone'],
  })
  await context.addInitScript(observeAudio)
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => errors.push(e.message))
  const moves: Pose[] = []
  positions.set(page, moves)
  page.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      if (typeof payload === 'string' && payload.startsWith('42["move",'))
        moves.push(JSON.parse(payload.slice(2))[1])
    })
  )
  await page.goto(home)
  await page.fill('#name', name)
  assert.equal(await button(page, 'Create a walk').count(), 0)
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  const email = name.toLowerCase() + '@example.org'
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('CamWalk username').fill(name)
  const form = page.getByRole('dialog', { name: 'Team sign-in' })
  const create = form.getByRole('button', { name: 'Send verification code', exact: true })
  await form.getByLabel('Password', { exact: true }).fill('short')
  await create.click()
  await form.getByRole('alert').filter({ hasText: '12–128' }).waitFor()
  await form.getByLabel('Password', { exact: true }).fill('Only for this isolated test')
  await create.click()
  const code = form.getByLabel('Verification code', { exact: true })
  await code.waitFor()
  await code.fill(inbox.get(email)!)
  await form.getByRole('button', { name: 'Verify and create account' }).click()
  await button(page, 'Create a walk').waitFor()
  assert.equal(await page.locator('.welcome .action.primary').innerText(), 'Create a walk')
  await button(page, 'Explore solo').waitFor()
  assert.equal(await page.locator('.welcome .action').count(), 2)
  await page.screenshot({ path: 'test-results/team-landing.png' })
  return page
}

async function until(check: () => boolean, message: string) {
  const end = Date.now() + 22000
  while (!check()) {
    if (Date.now() > end)
      assert.fail(message + ' ' + JSON.stringify([...positions.values()].map((p) => p.at(-1))))
    await new Promise((r) => setTimeout(r, 100))
  }
}

async function checkTeamDistance(page: Page) {
  const map = page.getByRole('dialog', { name: 'City map' })
  const teammate = map.getByRole('navigation', { name: 'Walking group' }).getByRole('button', { name: /Rowan/ })
  await teammate.getByText(/^\d+(?:\.\d+)? k?m$/).waitFor()
  assert.doesNotMatch(await map.innerText(), /\b[ZX] -?\d/)
}

async function follow(b: Page, mode: string, pending = false) {
  await b.bringToFront()
  await b.keyboard.press('m')
  if (mode === 'Teleport & follow' && !pending) {
    await b.locator('.team-toggle').click()
    await b.locator('.team-roster').getByRole('button', { name: /Rowan/ }).click()
  } else await b.getByRole('button', { name: 'Locate Rowan' }).click()
  await checkTeamDistance(b)
  if (!pending) await b.screenshot({ path: 'test-results/team-map.png' })
  const action = b.getByRole('button', { name: mode, exact: true })
  if (mode === 'Teleport & follow' && !pending) {
    assert.equal(await action.getAttribute('aria-keyshortcuts'), 'T')
    await b.keyboard.press('t')
  } else await action.click()
  if (!pending) await b.getByText('Stop following Rowan').waitFor()
}

async function checkTeamPings(a: Page, b: Page) {
  const map = (page: Page) => page.locator('.city-stage canvas[aria-label]')
  await a.bringToFront()
  await a.keyboard.press('m')
  const ping = button(a, 'Ping')
  await ping.waitFor()
  assert.match((await ping.getAttribute('title')) ?? '', /Alt \+ click/)
  assert.equal(await a.getByText('Alt + click to ping', { exact: true }).count(), 0)
  const mapPanel = a.locator('.city-stage')
  assert.equal(await mapPanel.getByText(/^(You|\d+ walking with you|Tap the map to .+)$/).count(), 0)
  const pinHint = mapPanel.getByText('Tap the map to drop a pin', { exact: true })
  await a.getByRole('button', { name: 'Drop pin' }).click()
  await pinHint.waitFor()
  await map(a).click({ position: { x: 205, y: 305 } })
  await pinHint.waitFor({ state: 'hidden' })
  const pin = await a.locator('.city-pin').boundingBox()
  assert.ok(pin)
  // Pick uncovered map pixels so this exercises the canvas gesture,
  // independently of which labels or symbols the projection displays.
  const point = await map(a).evaluate((canvas) => {
    const { left, top } = canvas.getBoundingClientRect()
    for (let x = 390; x < 480; x += 20) {
      if (document.elementFromPoint(left + x, top + 210) === canvas) return { x, y: 210 }
    }
    throw new Error('No clear point for Alt + click')
  })
  await map(a).click({ modifiers: ['Alt'], position: point })
  await a.getByRole('button', { name: 'Show your ping' }).waitFor()
  const sent = await a.locator('.city-ping').boundingBox()
  assert.deepEqual(await a.locator('.city-pin').boundingBox(), pin)
  assert.ok(sent)
  await a.screenshot({ path: 'test-results/team-ping.png' })
  await a.getByRole('button', { name: 'Clear waypoint' }).click()
  await a.keyboard.press('Escape')
  await b.bringToFront()
  await b.locator('.city-ping-alert').waitFor()
  await b.keyboard.press('m')
  const show = b.getByRole('button', { name: 'Show ping from Rowan' })
  await show.waitFor()
  assert.deepEqual(await b.locator('.city-ping').boundingBox(), sent)
  await b.setViewportSize({ width: 375, height: 667 })
  await show.click()
  const stage = await map(b).boundingBox()
  const focused = await b.locator('.city-ping').boundingBox()
  assert.ok(stage && focused)
  assert.ok(Math.abs(focused.x + focused.width / 2 - stage.x - stage.width / 2) < 1)
  assert.ok(Math.abs(focused.y + focused.height / 2 - stage.y - stage.height / 2) < 1)
  const pingTool = b.getByRole('button', { name: 'Ping', exact: true })
  const pingHint = b.getByText('Tap the map to ping your team', { exact: true })
  await pingTool.click()
  await pingHint.waitFor()
  await b.keyboard.press('Escape')
  await pingHint.waitFor({ state: 'hidden' })
  assert.equal(await pingTool.getAttribute('aria-pressed'), 'false')
  await pingTool.click()
  await pingHint.waitFor()
  await map(b).click({ position: { x: 95, y: 129 } })
  await pingHint.waitFor({ state: 'hidden' })
  await b.getByRole('button', { name: 'Show your ping' }).waitFor()
  await b.screenshot({ path: 'test-results/team-ping-mobile.png' })
  await b.locator('.team-toggle').click()
  await checkTeamDistance(b)
  await b.screenshot({ path: 'test-results/team-distance-mobile.png' })
  await b.locator('.team-toggle').click()
  // The sidebar takes different amounts of space in portrait and landscape.
  // Switching to the full map also changes the width of the first button.
  const tools = b.locator('.city-filters')
  for (const [width, height] of [
    [375, 667],
    [320, 568],
    [568, 320],
    [768, 1024],
  ]) {
    await b.setViewportSize({ width, height })
    for (const name of ['Full map', 'City centre']) {
      assert.ok(await tools.evaluate((bar) => bar.scrollWidth <= bar.clientWidth), name + ' at ' + width)
      await tools.getByRole('button', { name, exact: true }).click()
    }
  }
  await b.keyboard.press('Escape')
  await b.setViewportSize({ width: 920, height: 580 })
  await a.locator('.city-ping-alert').waitFor()
  console.log('Alt + click kept the active pin. The other map opened with the ping and sent a reply.')
}

async function joinMovingPunt(a: Page, b: Page) {
  const driver = () => positions.get(a)!.at(-1)?.punt
  const passenger = () => positions.get(b)!.at(-1)
  await mapTravel(a, 'Mill Lane self-hire punts')
  await until(() => (positions.get(a)!.at(-1)?.z ?? 0) > 260, 'Missed Mill Lane')
  await a.keyboard.down('w')
  try {
    await until(() => {
      const p = positions.get(a)!.at(-1)
      const boat = p?.punt
      return !!p && !!boat && (p.x - boat.x) * Math.sin(boat.yaw) + (p.z - boat.z) * Math.cos(boat.yaw) > 2.3
    }, 'Could not board the punt')
  } finally {
    await a.keyboard.up('w')
  }
  await a.keyboard.press('e')
  await until(() => !!driver()?.control, 'Could not take the pole')
  await a.keyboard.down('s')
  try {
    await until(() => (driver()?.speed ?? 0) < -0.5, 'Could not leave the berth')
    await follow(b, 'Teleport & follow')
    await until(() => passenger()?.punt?.id === 0, 'T did not place the passenger aboard')
  } finally {
    await a.keyboard.up('s')
  }
  assert.equal(passenger()?.punt?.control, false)
  assert.equal(passenger()?.seated, false)
  assert.equal(driver()?.control, true)
  const first = passenger()!
  await until(() => {
    const p = passenger()
    return p?.punt?.id === 0 && Math.hypot(p.x - first.x, p.z - first.z) > 0.2
  }, 'The passenger was left behind')
  await b.locator('.travel-fade:not([data-active])').waitFor({ state: 'attached' })
  await b.screenshot({ path: 'test-results/team-punt.png' })
  await mapTravel(a, 'Market Square')
  await until(() => {
    const p = passenger()
    return !!p && !p.punt && area(p.x, p.z) === 'market' && !driver()
  }, 'Passenger did not mirror the return to shore')
  await b.bringToFront()
  await b.getByText('Stop following Rowan').click()
  console.log('T joined a moving punt as a passenger and followed its driver back ashore.')
}

async function exclusiveSolo(page: Page) {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.screenshot({ path: 'test-results/create-walk-mobile.png' })
  await button(page, 'Create a walk').click()
  await lobby(page).waitFor()
  await checkHostControls(page)
  await button(page, 'Start exclusive walk').click()
  await page.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
  await page.getByTitle('Camera and audio settings').waitFor()
  await page.getByText('Exclusive walk', { exact: true }).waitFor()
  await button(page, 'Friends').filter({ hasText: '1/6' }).waitFor()
  assert.equal(await page.locator('.online-count, .invite-toast').count(), 0)
  await page.getByTitle('Voice settings').filter({ hasText: 'Team' }).waitFor()
  await page.getByTitle('Enable microphone').waitFor()
  await page.getByTitle('Text chat').waitFor()
  await page.screenshot({ path: 'test-results/exclusive-solo-mobile.png' })
  await page.setViewportSize({ width: 920, height: 580 })
  await page.screenshot({ path: 'test-results/exclusive-solo.png' })
  const input = page.getByLabel('Message team', { exact: true })
  for (const key of ['Enter', 'Shift+Enter']) {
    await page.keyboard.press(key)
    await input.waitFor()
    assert.equal(await button(page, 'Global').count(), 0)
    if (key === 'Enter') {
      await input.fill('Walking on my own')
      await input.press('Enter')
    }
    await page.getByRole('log', { name: 'Team messages' }).getByText('Walking on my own').waitFor()
    await page.keyboard.press('Escape')
    await input.waitFor({ state: 'hidden' })
  }
  await page.getByTitle('Voice settings').click()
  await page.getByRole('dialog', { name: 'Voice settings' }).waitFor()
  assert.equal(await button(page, 'Nearby').count(), 0)
  await page.keyboard.press('Escape')

  // Exercise the real opt-in handshake with a synthetic mic and no provider traffic.
  const localFetch = globalThis.fetch
  globalThis.fetch = async (url) => {
    if (String(url).endsWith('/audio/transcriptions')) return Response.json({ text: 'Which chapel?' })
    return Response.json({
      output: [{ type: 'message', content: [{ type: 'output_text', text: 'King’s College Chapel' }] }],
    })
  }
  process.env.OPENAI_API_KEY = 'browser-test-only'
  try {
    const pip = page.getByRole('dialog', { name: 'Pip', exact: true })
    await page.keyboard.press('p')
    await pip.getByRole('button', { name: 'Short story' }).click()
    await pip.getByText(/King’s College Chapel/).waitFor()
    await pip.getByText(/Turn on your mic to talk to Pip/).waitFor()
    assert.deepEqual(await microphoneStates(page), [])
    await pip.getByLabel('Close Pip').click()
    await page.getByTitle('Enable microphone').click()
    await page.getByTitle('Mute microphone').filter({ hasText: 'Live · Team' }).waitFor()
    await page.keyboard.press('p')
    const listen = pip.getByRole('button', { name: 'Let Pip listen' })
    await listen.click()
    await pip.getByRole('button', { name: 'Stop listening' }).click()
    await listen.waitFor()
    assert.deepEqual(await microphoneStates(page), ['live'])
    assert.equal(await page.evaluate(() => (window as AudioWindow).hasVoicePeer()), false)
    await pip.getByLabel('Close Pip').click()
    await page.getByTitle('Mute microphone').click()
    await page.getByTitle('Enable microphone').waitFor()
    assert.deepEqual(await microphoneStates(page), ['ended'])
  } finally {
    process.env.OPENAI_API_KEY = ''
    globalThis.fetch = localFetch
  }
  await button(page, 'Friends').click()
  await friends(page).getByRole('heading', { name: 'Rowan', exact: true }).waitFor()
  assert(await button(page, 'Invite Charlie').isEnabled())
  await friends(page).getByLabel('Close friends').click()
  await page.keyboard.press('m')
  await page.getByRole('link', { name: 'Leave this walk' }).click()
  await button(page, 'Create a walk').waitFor()
  await page.setViewportSize({ width: 375, height: 740 })
}

// Hold only follow messages, preserving the order the server receives.
// A late cancellation can silently defeat the server's cycle guard.
async function retryFollow(b: Page) {
  const queue = await b.evaluateHandle(() => {
    const send = WebSocket.prototype.send
    const held: (() => void)[] = []
    const commands: string[] = []
    let waiting = true
    WebSocket.prototype.send = function (data) {
      if (typeof data === 'string' && /^42\d*\["follow",/.test(data)) {
        commands.push(data.endsWith(',null]') ? 'stop' : 'follow')
        if (waiting) return void held.push(() => send.call(this, data))
      }
      send.call(this, data)
    }
    return {
      release() {
        waiting = false
        held.forEach((send) => send())
      },
      finish() {
        WebSocket.prototype.send = send
        return commands
      },
    }
  })
  await follow(b, 'Teleport & follow', true)
  await b.keyboard.press('w')
  await b.locator('.travel-fade:not([data-active])').waitFor({ state: 'attached' })
  await follow(b, 'Follow on foot', true)
  await follow(b, 'Teleport & follow', true)
  await queue.evaluate((q) => q.release())
  await b.getByText('Stop following Rowan').waitFor()
  const commands = await queue.evaluate((q) => q.finish())
  assert.deepEqual(commands, ['follow', 'stop', 'follow', 'stop', 'follow'])
}

try {
  const a = await walker('Rowan')
  const b = await walker('Charlie')
  await button(a, 'Create a walk').click()
  await lobby(a)
    .getByRole('heading', { name: /Team lobby/ })
    .waitFor()
  assert.equal(await a.getByLabel('Cambridge 3D world').count(), 0)
  assert.equal(await lobby(a).getByRole('listitem').count(), 6)
  assert.equal(
    await lobby(a)
      .getByText(/Friends only|Matchmaking|Searching/i)
      .count(),
    0
  )
  assert.equal(await lobby(a).getByText('Open seat', { exact: true }).count(), 5)
  for (const width of [320, 375]) {
    await a.setViewportSize({ width, height: 740 })
    const hint = await lobby(a).getByText('Choose an open seat to invite a friend.').boundingBox()
    const control = await button(a, 'Friends').boundingBox()
    assert(hint && control && hint.y >= control.y + control.height)
    assert(await lobby(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
    await a.screenshot({
      path: width === 375 ? 'test-results/lobby-mobile.png' : 'test-results/lobby-small.png',
    })
  }
  await a.setViewportSize({ width: 1280, height: 720 })
  assert.equal(new URL(a.url()).search, '')
  assert.equal(await button(a, 'Copy invite link').count(), 0)
  assert.equal(await button(a, 'Invite friends').count(), 0)
  assert.equal(await button(a, 'Friends').count(), 1)
  await a.screenshot({ path: 'test-results/invite-lobby.png' })
  // A fresh tab has no login. Simulate duplicating the tab, including its session storage.
  const duplicate = await a.context().newPage()
  await duplicate.goto(home)
  await button(duplicate, 'Sign in for team play').waitFor()
  const token = await a.evaluate(() => sessionStorage.getItem('camwalk-session'))
  assert(token)
  await duplicate.evaluate((value) => sessionStorage.setItem('camwalk-session', value), token)
  await duplicate.reload()
  await button(duplicate, 'Create a walk').click()
  await duplicate.getByRole('alert').filter({ hasText: 'already have a walk open' }).waitFor()
  await duplicate.close()
  await button(b, 'Create a walk').click()
  await lobby(b)
    .getByRole('heading', { name: /Team lobby/ })
    .waitFor()
  for (const page of [a, b]) await checkHostControls(page)
  await button(b, 'Leave lobby').click()
  await button(b, 'Create a walk').waitFor()
  await button(b, 'Friends').click()
  const charlie = await friends(b).locator('.my-id strong').innerText()
  await friends(b).getByLabel('Close friends').click()
  await button(a, 'Invite a friend · open seat 2').click()
  await friends(a).getByRole('searchbox').fill(charlie)
  await button(a, 'Search player ID').click()
  await button(a, 'Add friend').click()
  await friends(a).getByText('Request sent to Charlie.').waitFor()
  assert.equal(await friends(a).locator('li .friend-status').count(), 0)
  assert.equal(await button(a, 'Invite Charlie').count(), 0)
  await friends(a).getByLabel('Close friends').click()
  await b.getByLabel('Incoming requests').waitFor()
  await button(b, 'Friends').click()
  await button(b, 'Accept').click()
  await friends(b).getByText('You and Rowan are now friends.').waitFor()
  await friends(b).getByLabel('Close friends').click()
  await button(a, 'Friends').click()
  await friends(a).getByRole('heading', { name: 'Rowan', exact: true }).waitFor()
  assert.equal(
    await friends(a)
      .getByText(/Invites last|Add friends by player ID below/)
      .count(),
    0
  )
  await button(a, 'Invite Charlie').waitFor()
  await friendStatus(a, 'Online').waitFor()
  await a.screenshot({ path: 'test-results/invite-friends.png' })
  await a.setViewportSize({ width: 375, height: 740 })
  assert(await friends(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
  await a.screenshot({ path: 'test-results/invite-friends-mobile.png' })
  await button(a, 'Invite Charlie').click()
  await button(a, 'Cancel invite to Charlie').waitFor()
  await a.setViewportSize({ width: 1280, height: 720 })
  await b.getByText('Rowan invited you').waitFor()
  await b.screenshot({ path: 'test-results/invite-received.png' })
  await button(b, 'Hide invitations for now').click()
  await b.getByText('Rowan invited you').waitFor({ state: 'hidden' })
  await button(b, 'Friends').click()
  await button(b, 'Join team').click()
  await friends(a).getByText('In team').waitFor()
  await friends(a).getByLabel('Close friends').click()
  await lobby(a).getByText('Charlie', { exact: true }).waitFor()
  await button(a, 'Leave lobby').click()
  await button(b, 'Start walk').waitFor()
  await checkHostControls(b)
  // Switching teams must be explicit, even if the recipient is alone in a lobby.
  await button(a, 'Create a walk').click()
  await lobby(a)
    .getByRole('heading', { name: /Team lobby/ })
    .waitFor()
  await button(b, 'Friends').click()
  await button(b, 'Invite Rowan').click()
  await button(b, 'Cancel invite to Rowan').waitFor()
  await friends(b).getByLabel('Close friends').click()
  await button(a, 'View invite').click()
  await button(a, 'Leave & join').click()
  await lobby(a).getByText('Charlie', { exact: true }).waitFor()
  await button(a, 'Leave lobby').click()
  await button(b, 'Leave lobby').click()
  await button(b, 'Create a walk').waitFor()
  await b.getByTitle('Lagoon').click()
  await a.goto(home + '/?room=ABCD')
  await a.getByText(/Room links no longer work/).waitFor()
  await button(a, 'Create a walk').waitFor()
  assert.equal(new URL(a.url()).search, '')
  clockOffset += 31_000
  await button(a, 'Friends').click()
  await button(a, 'Message Charlie').waitFor()
  await button(a, 'Invite Charlie').waitFor()
  await a.screenshot({ path: 'test-results/home-friends.png' })
  await a.setViewportSize({ width: 375, height: 740 })
  assert(await friends(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
  await a.screenshot({ path: 'test-results/home-friends-mobile.png' })
  await button(a, 'Invite Charlie').click()
  await lobby(a).getByText('Invitation sent to Charlie.').waitFor()
  await lobby(a)
    .getByRole('heading', { name: /Team lobby/ })
    .waitFor()
  await a.setViewportSize({ width: 1280, height: 720 })
  await b.getByText('Rowan invited you').waitFor()
  await button(b, 'Join team').click()
  await lobby(a).getByText('Charlie', { exact: true }).waitFor()
  console.log('Home Friends invitation created a lobby and brought both players together.')
  await button(a, 'Friends').click()
  await button(a, 'Remove friend Charlie').click()
  await button(a, 'Remove').click()
  await friends(a).getByText('Friend removed.').waitFor()
  await friends(a).getByLabel('Close friends').click()
  await lobby(a).getByText('Charlie', { exact: true }).waitFor()
  for (const page of [a, b]) assert.equal(await page.getByLabel('Cambridge 3D world').count(), 0)
  assert.equal(a.url(), b.url())
  await b.getByLabel('Team message', { exact: true }).fill('Meet at King’s Parade?')
  await button(b, 'Send team message').click()
  await lobby(a)
    .getByText(/Meet at King’s Parade/)
    .waitFor()
  await checkHostControls(a)
  assert.equal(await button(b, 'Start walk').count(), 0)
  assert.equal(await button(b, 'Start exclusive walk').count(), 0)
  await a.screenshot({ path: 'test-results/team-lobby.png' })
  // Keep the two simultaneous WebGL views small on memory-constrained test machines.
  for (const page of [a, b]) await page.setViewportSize({ width: 920, height: 580 })
  await button(a, 'Start walk').click()
  console.log('Separate lobbies, invitations, leader transfer, team chat and immediate host start passed.')
  for (const page of [a, b]) {
    await page.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
    await page.getByTitle('Camera and audio settings').waitFor()
  }
  const bytes = await a.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).transferSize, 0)
  )
  console.log('Transferred through first world load:', Math.round(bytes / 1048576), 'MiB')
  assert.equal(a.url(), b.url())
  await button(a, 'Friends').filter({ hasText: '2/6' }).waitFor()
  assert.equal(await button(a, 'Invite friends').count(), 0)
  console.log('Two independent accounts joined the same team.')
  await button(b, 'Friends').click()
  await button(b, 'In this walk').click()
  await friends(b).getByText('Rowan', { exact: true }).waitFor()
  const id = await friends(b).locator('.my-id strong').innerText()
  await friends(b).getByLabel('Close friends').click()
  await a.bringToFront()
  await button(a, 'Friends').click()
  await friends(a).getByRole('searchbox').fill(id)
  await friends(a).getByRole('button', { name: 'Search player ID' }).click()
  await friends(a).getByText('Charlie', { exact: true }).waitFor()
  await friends(a).getByRole('button', { name: 'Add friend' }).click()
  await friends(a).getByText('Request sent to Charlie.').waitFor()
  await friends(a).getByLabel('Close friends').click()
  await b.bringToFront()
  await b.getByLabel('Incoming requests').waitFor()
  await button(b, 'Friends').click()
  await friends(b).getByRole('button', { name: 'Accept' }).waitFor()
  await b.screenshot({ path: 'test-results/friend-request.png' })
  await friends(b).getByRole('button', { name: 'Accept' }).click()
  await friends(b).getByText('You and Rowan are now friends.').waitFor()
  await friendStatus(b, 'Online').waitFor()
  console.log('Friend search, request badge and acceptance passed.')
  const dm = (page: Page) => friends(page).getByRole('textbox', { name: 'Direct message', exact: true })
  const unread = (page: Page) => page.locator('.friends-open .dm-count')
  await button(b, 'Message Rowan').click()
  await dm(b).fill('A walk along the Cam tomorrow?')
  await dm(b).press('Enter')
  await friends(b).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).filter({ hasText: '1' }).waitFor()
  await a.bringToFront()
  await button(a, 'Friends').click()
  await friends(a).locator('.friend-unread').filter({ hasText: '1' }).waitFor()
  await button(a, 'Message Charlie').click()
  await friends(a).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).waitFor({ state: 'detached' })
  await dm(a).fill('Yes, meet me at Silver Street Bridge at 3.')
  await button(a, 'Send direct message').click()
  await friends(a).getByText('Yes, meet me at Silver Street Bridge at 3.').waitFor()
  await friends(b).getByText('Yes, meet me at Silver Street Bridge at 3.').waitFor()
  await a.screenshot({ path: 'test-results/direct-message.png' })
  await button(a, 'Back to friends').click()
  await visibility(a).selectOption('invisible')
  await friends(b).locator('.dm .friend-status').filter({ hasText: 'Offline' }).waitFor()
  await a.screenshot({ path: 'test-results/friends-invisible.png' })
  await friends(a).getByLabel('Close friends').click()
  await b.bringToFront()
  await unread(b).waitFor({ state: 'detached' })
  await button(b, 'Back to friends').click()
  await friends(b).getByLabel('Close friends').click()
  console.log('Private conversation, live reply and unread badges passed.')
  await checkTeamPings(a, b)
  const moves = positions.get(b)!
  await follow(b, 'Follow on foot')
  await until(() => moves.some((p) => Math.hypot(p.x - 5.45, p.z + 10) < 2), 'Follower never reached leader')
  await a.bringToFront()
  await a.keyboard.down('w')
  try {
    await until(() => positions.get(a)!.some((p) => p.z < -16), 'Leader did not walk')
  } finally {
    await a.keyboard.up('w')
  }
  await b.bringToFront()
  await until(() => moves.some((p) => p.z < -14), 'Follower did not resume after the leader moved')
  await b.keyboard.press('s')
  await b.getByText('Stop following Rowan').waitFor({ state: 'hidden' })
  await retryFollow(b)
  await mapTravel(a, 'Market Square')
  await until(() => {
    const leader = positions.get(a)!.at(-1)
    const follower = moves.at(-1)
    return (
      !!leader &&
      !!follower &&
      area(leader.x, leader.z) === 'market' &&
      Math.hypot(leader.x - follower.x, leader.z - follower.z) < 3
    )
  }, 'Follower missed Market Square')
  await b.bringToFront()
  await b.getByText('Stop following Rowan').click()
  console.log('Player marker, teammate distance, walk, takeover, mirrored teleport and stop passed.')
  await joinMovingPunt(a, b)
  async function changeChannel(page: Page, channel: 'Team' | 'Nearby', live: boolean) {
    await page.getByTitle('Voice settings').click()
    const panel = page.getByRole('dialog', { name: 'Voice settings' })
    await panel.getByRole('button', { name: channel, exact: true }).click()
    await page.keyboard.press('Escape')
    await page.getByTitle('Voice settings').filter({ hasText: channel }).waitFor()
    if (live) {
      const mic = page.getByTitle('Mute microphone')
      await mic.waitFor()
      assert.equal(await mic.textContent(), channel === 'Team' ? 'Live · Team' : 'Live · Public')
    } else await page.getByTitle('Enable microphone').waitFor()
    assert.deepEqual(await microphoneStates(page), live ? ['live'] : [])
  }
  await changeChannel(a, 'Nearby', false)
  await changeChannel(a, 'Team', false)
  for (const page of [a, b]) await page.getByTitle('Enable microphone').click()
  for (const page of [a, b]) {
    await page.getByRole('button', { name: '1 online, 1 nearby' }).waitFor()
    await page.waitForFunction(() => (window as AudioWindow).receivedAudio())
  }
  await mapTravel(a, 'King’s Parade')
  await a.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
  for (const page of [a, b]) {
    await page.getByRole('button', { name: '1 online, 0 nearby' }).waitFor()
    await page.waitForFunction(() => (window as AudioWindow).receivedAudio())
  }
  console.log('Both accounts received non-silent WebRTC audio.')
  for (const page of [a, b]) await changeChannel(page, 'Nearby', true)
  for (const page of [a, b]) {
    await page.getByRole('button', { name: '1 online, 0 nearby' }).waitFor()
    // The old Team connection must close before checking the new stream's audio energy.
    await page.waitForFunction(() => !(window as AudioWindow).hasVoicePeer())
  }
  await changeChannel(b, 'Team', true)
  await b.waitForFunction(() => (window as AudioWindow).hasVoicePeer())
  // Rowan hears the distant teammate but cannot reach them on Nearby.
  await a.waitForFunction(() => (window as AudioWindow).receivedAudio())
  assert.equal(await b.evaluate(() => (window as AudioWindow).receivedAudio()), false)
  await button(a, '1 online, 0 nearby').click()
  const walkers = (page: Page) => page.getByRole('dialog', { name: 'Walkers nearby' })
  await walkers(a).getByRole('heading', { name: 'Walkers nearby (0/1)' }).waitFor()
  const distant = walkers(a).getByRole('list', { name: 'Teammates farther away' })
  await distant.getByLabel('Mute Charlie for me').waitFor()
  await distant.getByLabel('Speaking').waitFor()
  await a.keyboard.press('Escape')
  await follow(b, 'Teleport & follow')
  await a.goto('about:blank')
  await b.getByText('Stop following Rowan').waitFor({ state: 'hidden' })
  await b.getByText('Rowan left the walk.').waitFor()
  await button(b, 'Friends').filter({ hasText: '1/6' }).waitFor()
  // Advance past the per-friend cooldown on fast machines.
  clockOffset += 31_000
  await button(b, 'Friends').click()
  await friends(b).getByRole('heading', { name: 'Charlie', exact: true }).waitFor()
  assert.equal(
    await friends(b)
      .getByText(/Invites last|Add friends by player ID below/)
      .count(),
    0
  )
  await friendStatus(b, 'Offline').waitFor()
  await b.screenshot({ path: 'test-results/friends-team-panel.png' })
  await button(b, 'Invite Rowan').click()
  await button(b, 'Cancel invite to Rowan').waitFor()
  await button(b, 'Message Rowan').click()
  await friends(b).getByText('Offline', { exact: true }).waitFor()
  await dm(b).fill('I’ll bring tea!')
  await dm(b).press('Enter')
  await friends(b).getByText('I’ll bring tea!').waitFor()
  // Watch the friend's open conversation across home, private play and return.
  // A final Offline label alone would miss a brief presence flash at sign-in.
  const watch = await b.evaluateHandle(() => {
    let seen = false
    const observer = new MutationObserver(() => {
      const status = document.querySelector('.friend-status')?.textContent
      const count = document.querySelector('.online-count')?.getAttribute('aria-label')
      if (status === 'Online' || count !== '0 online, 0 nearby') seen = true
    })
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-label', 'data-online'],
    })
    return () => {
      observer.disconnect()
      return seen
    }
  })
  await a.setViewportSize({ width: 375, height: 740 })
  await a.bringToFront()
  await a.goto(home)
  await unread(a).filter({ hasText: '1' }).waitFor()
  await friends(b).getByText('Offline', { exact: true }).waitFor()
  const invitation = a.getByRole('region', { name: 'Team invitation from Charlie' })
  await invitation.getByText(/Walk in progress/).waitFor()
  assert(
    await a
      .locator('.invite-toast')
      .evaluate(
        (el) =>
          el.getBoundingClientRect().bottom <= document.querySelector('.welcome')!.getBoundingClientRect().top
      )
  )
  await a.screenshot({ path: 'test-results/invite-live-mobile.png' })
  await invitation.getByRole('button', { name: 'Decline' }).click()
  await invitation.waitFor({ state: 'detached' })
  await a.getByTitle('Friends', { exact: true }).click()
  await button(a, 'Message Charlie').click()
  await friends(a).getByText('I’ll bring tea!').waitFor()
  await friends(a).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).waitFor({ state: 'detached' })
  assert(await friends(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
  await a.screenshot({ path: 'test-results/direct-message-mobile.png' })
  await friends(a).getByLabel('Close friends').click()
  await friends(a).waitFor({ state: 'detached' })
  await exclusiveSolo(a)
  assert.equal(
    await watch.evaluate((finish) => finish()),
    false,
    'An invisible walker appeared online or entered the public city'
  )
  await watch.dispose()
  await friends(b).getByText('Offline', { exact: true }).waitFor()
  assert.equal(await b.locator('.online-count').getAttribute('aria-label'), '0 online, 0 nearby')
  console.log('Invisible status persisted during home, lobby and the exclusive solo walk.')
  await a.getByTitle('Friends', { exact: true }).click()
  await visibility(a).selectOption('online')
  await friends(b).locator('.dm .friend-status').filter({ hasText: 'Online' }).waitFor()
  await button(a, 'Remove friend Charlie').click()
  await button(a, 'Remove').click()
  await friends(a).getByText('Friend removed.').waitFor()
  await dm(b).waitFor({ state: 'detached' })
  assert.equal(await friends(b).getByText('I’ll bring tea!').count(), 0)
  console.log('Offline delivery and conversation history on the mobile home screen passed.')
  await friends(a).getByLabel('Close friends').click()
  await b.goto(home)
  for (const page of [a, b]) {
    await page.bringToFront()
    await button(page, 'Explore solo').waitFor()
    assert.equal(await page.locator('#name').inputValue(), page === a ? 'Rowan' : 'Charlie')
    assert.equal(await page.getByTitle(page === a ? 'Rose' : 'Lagoon').getAttribute('aria-pressed'), 'true')
    assert.equal(await button(page, 'Explore as guest').count(), 0)
    positions.get(page)!.length = 0
    await button(page, 'Explore solo').click()
    await page.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
    await button(page, 'Friends').filter({ hasText: '1/6' }).waitFor()
    assert.equal(await lobby(page).count(), 0)
    await page.getByTitle('Voice settings').filter({ hasText: 'Nearby' }).waitFor()
  }
  await a.bringToFront()
  await a.screenshot({ path: 'test-results/solo-friends-mobile.png' })
  await button(a, 'Friends').click()
  await button(a, 'In this walk').click()
  await friends(a).getByText('Charlie', { exact: true }).waitFor()
  await friends(a).getByLabel('Close friends').click()
  await button(a, '1 online, 1 nearby').click()
  await walkers(a).getByLabel('Mute Charlie for me').waitFor()
  assert.equal(await walkers(a).getByLabel('Speaking').count(), 0)
  await a.screenshot({ path: 'test-results/walkers-add-mobile.png' })
  await button(a, 'Add Charlie as a friend').click()
  await walkers(a).getByText('Request sent', { exact: true }).waitFor()
  assert.equal(await walkers(a).getByText('Request sent to Charlie.').count(), 0)
  await b.getByLabel('Incoming requests').waitFor()
  await button(b, '1 online, 1 nearby').click()
  await button(b, 'Accept friend request from Rowan').click()
  for (const page of [a, b]) {
    await walkers(page).getByText('Friend', { exact: true }).waitFor()
    assert.equal(await walkers(page).getByText('Add friend').count(), 0)
    await walkers(page).getByLabel('Close walkers').click()
  }
  await button(b, 'Friends').click()
  await button(b, 'Message Rowan').click()
  await dm(b).fill('Where shall we meet?')
  await dm(b).press('Enter')
  await unread(a).filter({ hasText: '1' }).waitFor()
  await friends(b).getByLabel('Close friends').click()
  await button(a, 'Friends').click()
  await button(a, 'Message Charlie').click()
  await friends(a).getByText('Where shall we meet?').waitFor()
  await friends(a).getByText('Online', { exact: true }).waitFor()
  await friends(a).getByLabel('Close friends').click()
  await mapTravel(a, 'Market Square')
  await a.getByTitle('Travel map').filter({ hasText: 'Market Square' }).waitFor()
  await until(() => {
    const pose = positions.get(a)!.at(-1)
    return !!pose && area(pose.x, pose.z) === 'market'
  }, 'The solo host did not reach Market Square')
  const host = positions.get(a)!.at(-1)!
  await a.getByTitle('Enable microphone').click()
  await a.getByTitle('Mute microphone').waitFor()
  await changeChannel(a, 'Team', true)
  await changeChannel(a, 'Nearby', true)
  await b.getByTitle('Enable microphone').click()
  await b.getByTitle('Mute microphone').waitFor()
  const scene = await b.getByLabel('Cambridge 3D world').elementHandle()
  const sameScene = () =>
    scene.evaluate(
      (el) => el.isConnected && el === document.querySelector('canvas[aria-label="Cambridge 3D world"]')
    )
  let extraConnections = 0
  b.on('websocket', () => extraConnections++)
  let modelProbes = 0
  b.on('request', (request) => {
    if (request.url().endsWith('/models/cambridge.glb')) modelProbes++
  })
  clockOffset += 31_000
  await button(a, 'Friends').click()
  await button(a, 'Invite Charlie').click()
  await button(a, 'Cancel invite to Charlie').waitFor()
  await friends(a).getByLabel('Close friends').click()
  await button(a, 'Friends').filter({ hasText: '1/6' }).waitFor()
  await a.getByTitle('Mute microphone').filter({ hasText: 'Live · Public' }).waitFor()
  await button(b, 'View invite').click()
  await button(b, 'Leave & join').click()
  await a.locator('.toast').filter({ hasText: 'Charlie joined. Switched to Team voice.' }).waitFor()
  await a.screenshot({ path: 'test-results/first-friend-voice.png' })
  for (const page of [a, b]) {
    await button(page, 'Friends').filter({ hasText: '2/6' }).waitFor()
    await page.locator('.team-count').waitFor()
    await page.getByTitle('Voice settings').filter({ hasText: 'Team' }).waitFor()
    assert.equal(await lobby(page).count(), 0)
  }
  await a.getByTitle('Mute microphone').filter({ hasText: 'Live · Team' }).waitFor()
  assert.deepEqual(await microphoneStates(a), ['live'], 'The host should keep the original mic')
  await b.getByTitle('Enable microphone').waitFor()
  assert.deepEqual(await microphoneStates(b), ['ended'], 'Changing walks must release the old mic')
  await b.waitForFunction(() => (window as AudioWindow).receivedAudio())
  await b.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
  await until(() => {
    const visitor = positions.get(b)!.at(-1)
    return !!visitor && Math.hypot(visitor.x - host.x, visitor.z - host.z) < 4
  }, 'The invited walker did not arrive by the solo host')
  const after = positions.get(a)!.at(-1)!
  assert(Math.hypot(after.x - host.x, after.z - host.z) < 0.2)
  assert(await sameScene())
  await b.getByTitle('Camera and audio settings').waitFor()
  assert(
    await a.locator('.team-count').evaluate((el) => {
      const toast = document.querySelector('.toast')
      return !toast || toast.getBoundingClientRect().top > el.getBoundingClientRect().bottom
    })
  )
  await a.screenshot({ path: 'test-results/friends-count-mobile.png' })
  console.log('Solo friends, messages, live invitations, team voice and arrival by the host passed.')
  // Existing walkers retain the map through a waiting lobby too. Fresh
  // visitors entering directly into a lobby still defer loading the map.
  await a.goto(home)
  await button(b, 'Friends').filter({ hasText: '1/6' }).waitFor()
  clockOffset += 31_000
  await button(a, 'Friends').click()
  await button(a, 'Invite Charlie').click()
  await lobby(a).waitFor()
  await button(b, 'View invite').click()
  await button(b, 'Leave & join').click()
  await lobby(b).waitFor()
  assert(await sameScene())
  assert(await b.getByLabel('Cambridge 3D world').isHidden())
  await button(a, 'Start exclusive walk').click()
  await b.getByTitle('Camera and audio settings').waitFor()
  await b.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
  await b.getByTitle('Voice settings').filter({ hasText: 'Team' }).waitFor()
  await b.getByTitle('Enable microphone').waitFor()
  for (const page of [a, b]) {
    await page.getByText('Exclusive walk', { exact: true }).waitFor({ timeout: 90000 })
    assert.equal(await page.locator('.online-count').count(), 0)
    await page.getByTitle('Voice settings').click()
    await page.getByRole('dialog', { name: 'Voice settings' }).waitFor()
    assert.equal(await button(page, 'Nearby').count(), 0)
    await page.keyboard.press('Escape')
    if (page === b) {
      await page.getByTitle('Enable microphone').click()
      await page.getByTitle('Mute microphone').filter({ hasText: 'Live · Team' }).waitFor()
    }
    await page.getByTitle('Text chat').click()
    await page.getByLabel('Message team', { exact: true }).waitFor()
    assert.equal(await button(page, 'Global').count(), 0)
  }
  await a.getByLabel('Message team', { exact: true }).fill('Just the two of us.')
  await a.getByTitle('Send', { exact: true }).click()
  await b.getByRole('log', { name: 'Team messages' }).getByText('Just the two of us.').waitFor()
  await b.screenshot({ path: 'test-results/exclusive-team-chat.png' })
  await a.close()
  await button(b, 'Friends').filter({ hasText: '1/6' }).waitFor()
  await b.getByTitle('Mute microphone').filter({ hasText: 'Live · Team' }).waitFor()
  assert.deepEqual(await microphoneStates(b), ['ended', 'live'])
  await b.waitForFunction(() => !(window as AudioWindow).hasVoicePeer())
  const remaining = b.getByLabel('Message team', { exact: true })
  await remaining.fill('Still here')
  await remaining.press('Enter')
  await b.getByRole('log', { name: 'Team messages' }).getByText('Still here').waitFor()
  await b.keyboard.press('Escape')
  assert(await sameScene())
  assert.equal(extraConnections, 0)
  assert.equal(modelProbes, 0)
  await b.bringToFront()
  await b.getByLabel('Cambridge 3D world').click()
  await b.waitForFunction(() => document.pointerLockElement !== null)
  positions.get(b)!.length = 0
  const start = spawn('parade', 1)
  await b.keyboard.down('w')
  await until(() => {
    const pose = positions.get(b)!.at(-1)
    return !!pose && area(pose.x, pose.z) === 'parade' && Math.hypot(pose.x - start.x, pose.z - start.z) > 0.4
  }, 'Walking did not resume after the lobby')
  await b.keyboard.up('w')
  console.log('Live and waiting teams preserved the same canvas and socket.')
  assert.deepEqual(errors, [])
  console.log('Team and nearby voice, mixed channels and departure passed.')
} catch (error) {
  for (const [i, page] of browser
    .contexts()
    .flatMap((context) => context.pages())
    .entries())
    await page.screenshot({ path: 'test-results/team-failure-' + i + '.png', timeout: 5000 }).catch(() => {})
  console.error(errors)
  throw error
} finally {
  await browser.close()
  await world.close()
}
