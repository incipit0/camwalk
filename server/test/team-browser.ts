import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, type Page } from 'playwright-core'
import { area, type Pose } from '@camwalk/shared'
import { createWorld } from '../src/world'

process.env.OPENAI_API_KEY = ''
process.env.GOOGLE_CLIENT_ID = ''
const inbox = new Map<string, string>()
const world = createWorld(':memory:', undefined, {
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
      '--use-fake-device-for-media-stream',
      '--disable-background-networking',
      '--disable-renderer-backgrounding',
    ],
  })
  .catch(async (error) => {
    await world.close()
    throw error
  })
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  permissions: ['microphone'],
})
const errors: string[] = []
const positions = new Map<Page, Pose[]>()
// Observe actual inbound media from Chrome's synthetic microphone, beyond ICE connectivity.
await context.addInitScript(() => {
  const peers = new Set<RTCPeerConnection>()
  window.RTCPeerConnection = new Proxy(window.RTCPeerConnection, {
    construct(Target, args: [RTCConfiguration?]) {
      const peer = new Target(...args)
      peers.add(peer)
      return peer
    },
  })
  Object.assign(window, {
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
})
async function walker(name: string) {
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
  await page.getByText('Find a team').waitFor()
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

async function follow(b: Page, mode: string) {
  await b.bringToFront()
  await b.keyboard.press('m')
  await b.getByRole('button', { name: 'Locate Rowan' }).click()
  await b.getByText(/X [\d.-]+ · Z [\d.-]+ m/).waitFor()
  await b.screenshot({ path: 'test-results/team-map.png' })
  await b.getByRole('button', { name: mode }).click()
  await b.getByText('Stop following Rowan').waitFor()
}

try {
  const a = await walker('Rowan')
  const b = await walker('Charlie')
  const lobby = (page: Page) => page.getByRole('main', { name: 'Team lobby' })
  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
  await button(a, 'Create invite-only team').click()
  await lobby(a).getByText('Invite only').waitFor()
  assert.equal(await a.getByLabel('Cambridge 3D world').count(), 0)
  assert.equal(await lobby(a).getByRole('listitem').count(), 6)
  await a.setViewportSize({ width: 375, height: 740 })
  await a.screenshot({ path: 'test-results/lobby-mobile.png' })
  assert(await lobby(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
  await a.setViewportSize({ width: 1280, height: 720 })
  const inviteLink = a.url()
  await b.goto(inviteLink)
  await b.fill('#name', 'Charlie')
  await button(b, 'Join team').click()
  await lobby(a).getByText('Charlie', { exact: true }).waitFor()
  await button(a, 'Leave lobby').click()
  await button(b, 'Start walk').waitFor()
  await button(b, 'Leave lobby').click()
  await a.goto(inviteLink)
  await button(a, 'Join team').click()
  await a.getByRole('alert').filter({ hasText: 'expired' }).waitFor()
  await a.getByRole('link', { name: 'Start a new session' }).click()
  for (const page of [a, b]) {
    await page.fill('#name', page === a ? 'Rowan' : 'Charlie')
    if (page === b) await page.getByTitle('Lagoon').click()
    await button(page, 'Find a team').click()
    await lobby(page).getByText('Matchmaking').waitFor()
    assert.equal(await page.getByLabel('Cambridge 3D world').count(), 0)
  }
  assert.equal(a.url(), b.url())
  await lobby(a).getByText('0 of 2 ready').waitFor()
  await b.getByLabel('Team message', { exact: true }).fill('Meet at King’s Parade?')
  await button(b, 'Send team message').click()
  await lobby(a)
    .getByText(/Meet at King’s Parade/)
    .waitFor()
  await button(a, 'Ready up').click()
  await lobby(b).getByText('1 of 2 ready').waitFor()
  assert(await button(a, 'Start walk').isDisabled())
  assert.equal(await button(b, 'Start walk').count(), 0)
  await a.screenshot({ path: 'test-results/team-lobby.png' })
  await button(b, 'Ready up').click()
  await lobby(a).getByText('2 of 2 ready').waitFor()
  assert.equal(await a.getByLabel('Cambridge 3D world').count(), 0)
  await button(b, 'Undo ready').click()
  await lobby(a).getByText('1 of 2 ready').waitFor()
  await button(b, 'Ready up').click()
  await button(a, 'Start walk').click()
  console.log('Invite lobby, leader transfer, matchmaking, team chat and ready checks passed.')
  for (const page of [a, b]) {
    await page.getByLabel('Cambridge 3D world').waitFor({ timeout: 90000 })
    await page.getByTitle('First person (V)').waitFor()
  }
  const bytes = await a.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).transferSize, 0)
  )
  console.log('Transferred through first world load:', Math.round(bytes / 1048576), 'MiB')
  assert.equal(a.url(), b.url())
  await a.getByTitle('Invite a friend').filter({ hasText: '2/6' }).waitFor()
  console.log('Two independent accounts joined the same team.')
  const friends = (page: Page) => page.getByRole('dialog', { name: 'Friends' })
  await b.getByTitle('Friends', { exact: true }).click()
  await friends(b).getByText('Rowan', { exact: true }).waitFor()
  const id = await friends(b).locator('.my-id strong').innerText()
  await friends(b).getByLabel('Close friends').click()
  await a.bringToFront()
  await a.getByTitle('Friends', { exact: true }).click()
  await friends(a).getByRole('searchbox').fill(id)
  await friends(a).getByRole('button', { name: 'Search player ID' }).click()
  await friends(a).getByText('Charlie', { exact: true }).waitFor()
  await friends(a).getByRole('button', { name: 'Add friend' }).click()
  await friends(a).getByText('Request sent to Charlie.').waitFor()
  await friends(a).getByLabel('Close friends').click()
  await b.bringToFront()
  await b.getByLabel('Incoming requests').waitFor()
  await b.getByTitle('Friends', { exact: true }).click()
  await friends(b).getByRole('button', { name: 'Accept' }).waitFor()
  await b.screenshot({ path: 'test-results/friend-request.png' })
  await friends(b).getByRole('button', { name: 'Accept' }).click()
  await friends(b).getByText('You and Rowan are now friends.').waitFor()
  console.log('Friend search, request badge and acceptance passed.')
  const dm = (page: Page) => friends(page).getByRole('textbox', { name: 'Direct message', exact: true })
  const unread = (page: Page) => page.locator('.friends-open .dm-count')
  await button(b, 'Message Rowan').click()
  await dm(b).fill('A walk along the Cam tomorrow?')
  await dm(b).press('Enter')
  await friends(b).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).filter({ hasText: '1' }).waitFor()
  await a.bringToFront()
  await a.getByTitle('Friends', { exact: true }).click()
  await friends(a).locator('.friend-unread').filter({ hasText: '1' }).waitFor()
  await button(a, 'Message Charlie').click()
  await friends(a).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).waitFor({ state: 'detached' })
  await dm(a).fill('Yes, meet me at Silver Street Bridge at 3.')
  await button(a, 'Send direct message').click()
  await friends(a).getByText('Yes, meet me at Silver Street Bridge at 3.').waitFor()
  await friends(b).getByText('Yes, meet me at Silver Street Bridge at 3.').waitFor()
  await a.screenshot({ path: 'test-results/direct-message.png' })
  await friends(a).getByLabel('Close friends').click()
  await b.bringToFront()
  await unread(b).waitFor({ state: 'detached' })
  await button(b, 'Back to friends').click()
  await friends(b).getByLabel('Close friends').click()
  console.log('Private conversation, live reply and unread badges passed.')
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
  await follow(b, 'Teleport & follow')
  await a.bringToFront()
  await a.getByTitle('Text chat').click()
  await a.getByPlaceholder('Say hello…').fill('/pip teleport me to Market Square')
  await a.getByTitle('Send', { exact: true }).click()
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
  console.log('Player marker, live coordinates, walk, takeover, mirrored teleport and stop passed.')
  for (const page of [a, b]) await page.getByTitle('Start voice chat').click()
  for (const page of [a, b]) await page.getByLabel('Connected listeners').filter({ hasText: '1' }).waitFor()
  await a.getByTitle('Text chat').click()
  await a.getByPlaceholder('Say hello…').fill('/pip teleport me to King’s Parade')
  await a.getByTitle('Send', { exact: true }).click()
  await a.getByTitle('Travel map').filter({ hasText: 'King’s Parade' }).waitFor()
  for (const page of [a, b]) {
    await page.getByLabel('Connected listeners').filter({ hasText: '1' }).waitFor()
    await page.waitForFunction(() =>
      (window as Window & typeof globalThis & { receivedAudio: () => Promise<boolean> }).receivedAudio()
    )
  }
  console.log('Both accounts received non-silent WebRTC audio.')
  for (const page of [a, b]) await page.getByRole('button', { name: 'Team', exact: true }).click()
  for (const page of [a, b]) await page.getByLabel('Connected listeners').filter({ hasText: '0' }).waitFor()
  await b.getByRole('button', { name: 'Nearby', exact: true }).click()
  await b.getByLabel('Connected listeners').filter({ hasText: '1' }).waitFor()
  await follow(b, 'Teleport & follow')
  await a.goto('about:blank')
  await b.getByText('Stop following Rowan').waitFor({ state: 'hidden' })
  await b.getByText('Rowan left the walk.').waitFor()
  await b.getByTitle('Friends', { exact: true }).click()
  await friends(b).getByRole('button', { name: 'Friends', exact: true }).click()
  await button(b, 'Message Rowan').click()
  await dm(b).fill('I’ll bring tea!')
  await dm(b).press('Enter')
  await friends(b).getByText('I’ll bring tea!').waitFor()
  await a.setViewportSize({ width: 375, height: 740 })
  await a.bringToFront()
  await a.goto(home)
  await unread(a).filter({ hasText: '1' }).waitFor()
  await a.getByTitle('Friends', { exact: true }).click()
  await button(a, 'Message Charlie').click()
  await friends(a).getByText('I’ll bring tea!').waitFor()
  await friends(a).getByText('A walk along the Cam tomorrow?').waitFor()
  await unread(a).waitFor({ state: 'detached' })
  assert(await friends(a).evaluate((el) => el.scrollWidth <= el.clientWidth))
  await a.screenshot({ path: 'test-results/direct-message-mobile.png' })
  await friends(a).getByLabel('Close friends').click()
  await friends(a).waitFor({ state: 'detached' })
  await a.getByTitle('Friends', { exact: true }).click()
  await button(a, 'Remove friend Charlie').click()
  await button(a, 'Remove').click()
  await friends(a).getByText('Friend removed.').waitFor()
  await dm(b).waitFor({ state: 'detached' })
  assert.equal(await friends(b).getByText('I’ll bring tea!').count(), 0)
  console.log('Offline delivery and conversation history on the mobile home screen passed.')
  await a.close()
  assert.deepEqual(errors, [])
  console.log('Team and nearby voice, mixed channels and departure passed.')
} catch (error) {
  for (const [i, page] of context.pages().entries())
    await page.screenshot({ path: 'test-results/team-failure-' + i + '.png', timeout: 5000 }).catch(() => {})
  console.error(errors)
  throw error
} finally {
  await browser.close()
  await world.close()
}
