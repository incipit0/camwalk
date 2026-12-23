import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import Database from 'better-sqlite3'
import { io, type Socket } from 'socket.io-client'
import { coats, poseVersion, type ClientEvents, type ServerEvents } from '@camwalk/shared'
import { createWorld } from '../src/world'
import { makeFriends, sendInvite, social, testAccount } from './teamFixtures'

type Tab = Socket<ServerEvents, ClientEvents>
const changed = (tab: Tab) => new Promise<void>((resolve) => tab.once('friendsChanged', resolve))

async function setup(t: TestContext, file = ':memory:') {
  const world = createWorld(file, undefined, {
    google: {
      clientId: 'visibility-test',
      verify: async (sub) => ({ sub, email: sub + '@example.org', email_verified: true }),
    },
  })
  const tabs: Tab[] = []
  t.after(async () => {
    for (const tab of tabs) tab.disconnect()
    await world.close()
  })
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port

  async function connect(session: string) {
    const tab: Tab = io(url, {
      auth: { session, poseVersion },
      transports: ['websocket'],
      reconnection: false,
      ackTimeout: 3000,
    })
    tabs.push(tab)
    await new Promise<void>((resolve) => tab.once('connect', resolve))
    return tab
  }
  async function visibility(token: string, body?: object, status = 200) {
    const response = await fetch(url + '/api/friends/visibility', {
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      method: body ? 'POST' : 'GET',
      body: body && JSON.stringify(body),
    })
    assert.equal(response.status, status)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    return response.json()
  }
  return { url, connect, visibility }
}

test(
  'Invisible applies to every session without blocking messages or invitations',
  { timeout: 10000 },
  async (t) => {
    const { url, connect, visibility } = await setup(t)
    const ada = await testAccount(url, 'ada')
    const other = await testAccount(url, 'ada')
    const lin = await testAccount(url, 'lin')
    await makeFriends(url, ada, lin)
    const listing = async () => (await social(url, lin.token)).data[0]
    const watcher = await connect(lin.token)
    const offline = await listing()
    assert.equal(offline.online, false)
    const first = await connect(ada.token)
    const second = await connect(other.token)
    assert.equal((await listing()).online, true)
    await visibility('invalid', undefined, 401)
    await visibility('invalid', { invisible: true }, 401)
    await visibility(ada.token, { invisible: 'true' }, 400)
    assert.deepEqual(await visibility(ada.token), { invisible: false })

    const updates = Promise.all([watcher, first, second].map(changed))
    assert.deepEqual(await visibility(ada.token, { invisible: true, playerId: lin.playerId }), {
      invisible: true,
    })
    await updates
    assert.deepEqual(await visibility(other.token), { invisible: true })
    assert.deepEqual(await visibility(lin.token), { invisible: false })
    assert.deepEqual(await listing(), offline)
    const host = await watcher.emitWithAck('join', { name: 'Lin', coat: coats.Moss, team: 'solo' })
    if ('error' in host) assert.fail(host.error)
    const ping = changed(second)
    const invite = await sendInvite(url, lin, ada, host.room.code)
    await ping
    assert.equal((await social(url, other.token)).data[0].invitation.id, invite)
    const message = await fetch(url + '/api/friends/' + ada.playerId + '/messages', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + lin.token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'A walk?' }),
    })
    assert.equal(message.status, 201)
    assert.equal((await social(url, ada.token)).data[0].unread, 1)
    assert.equal((await listing()).online, false)
    await visibility(other.token, { invisible: false })
    assert.equal((await listing()).online, true)
  }
)

test('legacy accounts default to Online and keep Invisible across restarts', { timeout: 10000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'camwalk-visibility-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'world.db')
  const legacy = new Database(file)
  legacy.exec(`
    CREATE TABLE walkers(subject TEXT PRIMARY KEY, playerId TEXT UNIQUE NOT NULL, name TEXT NOT NULL, coat TEXT);
    INSERT INTO walkers VALUES('google:ada','AAAA-AAAA','Ada',NULL);
  `)
  legacy.close()
  await t.test('upgrade preserves the profile', async (t) => {
    const { url, visibility } = await setup(t, file)
    const ada = await testAccount(url, 'ada')
    assert.equal(ada.playerId, 'AAAA-AAAA')
    assert.deepEqual(await visibility(ada.token), { invisible: false })
    await visibility(ada.token, { invisible: true })
  })
  await t.test('no visible flash when an invisible player comes back', async (t) => {
    const { url, connect, visibility } = await setup(t, file)
    const ada = await testAccount(url, 'ada')
    const lin = await testAccount(url, 'lin')
    await makeFriends(url, ada, lin)
    const watcher = await connect(lin.token)
    await watcher.emitWithAck('join', { name: 'Lin', coat: coats.Moss, team: 'solo' })
    let updates = 0
    watcher.on('friendsChanged', () => updates++)
    const player = await connect(ada.token)
    assert.deepEqual(await visibility(ada.token), { invisible: true })
    assert('room' in (await player.emitWithAck('join', { name: 'Ada', coat: coats.Rose, team: 'invite' })))
    await watcher.emitWithAck('follow', 'nobody')
    assert.equal(updates, 0)
    assert.equal((await social(url, lin.token)).data[0].online, false)
  })
})
