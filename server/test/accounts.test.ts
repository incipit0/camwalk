import assert from 'node:assert/strict'
import { scryptSync } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test, type TestContext } from 'node:test'
import { setImmediate as nextTurn } from 'node:timers/promises'
import Database from 'better-sqlite3'
import { io, type Socket } from 'socket.io-client'
import { coats, poseVersion, type ClientEvents, type ServerEvents } from '@camwalk/shared'
import { createWorld } from '../src/world'
import { emailSender, normalizeEmail } from '../src/verification'
import type { AuthServices } from '../src/accounts'
import { makeFriends, social } from './teamFixtures'

const password = 'verified test password'
const email = 'ada+walk@example.org'
const signup = { create: true, email: ' Ada+Walk@Example.org ', username: 'Ada', password }
const google = {
  clientId: 'example.apps.googleusercontent.com',
  async verify(token: string) {
    if (token === 'invalid') throw new Error('bad signature')
    return {
      sub: token === 'renamed' ? '123' : token,
      given_name: 'Ada G',
      email: token === 'renamed' ? 'renamed@example.com' : email,
      email_verified: token !== 'unverified',
    }
  },
}

// Remove the files only after all per-test server and SQLite handles have closed.
const root = mkdtempSync(join(tmpdir(), 'camwalk-accounts-'))
after(() => rmSync(root, { recursive: true, force: true }))
function fixture() {
  return join(mkdtempSync(join(root, 'db-')), 'camwalk.db')
}

async function server(t: TestContext, file = ':memory:', options: AuthServices = {}) {
  let time = Date.now()
  const mail: { to: string; code: string; purpose: string }[] = []
  const world = createWorld(file, undefined, {
    now: () => time,
    sendCode: async (to, code, purpose) => {
      mail.push({ to, code, purpose })
    },
    google,
    ...options,
  })
  t.after(world.close)
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert.ok(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port + '/api/session'
  async function post(input: object, expected: number) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const body = await response.json()
    assert.equal(response.status, expected, body.error)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    if (expected !== 200) {
      assert.equal(body.token, undefined)
      assert.equal(body.playerId, undefined)
      assert.equal(body.profile, undefined)
    }
    return body
  }
  return {
    post,
    mail,
    url,
    advance(ms: number) {
      time += ms
    },
  }
}

function connect(t: TestContext, url: string, session: string) {
  const socket: Socket<ServerEvents, ClientEvents> = io(new URL(url).origin, {
    auth: { session, poseVersion },
    transports: ['websocket'],
    reconnection: false,
    ackTimeout: 3000,
  })
  t.after(() => {
    socket.disconnect()
  })
  return socket
}

async function profile(url: string, token: string) {
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token } })
  assert.equal(response.headers.get('cache-control'), 'no-store')
  return (await response.json()).profile
}

test('a password registration creates no account, session or walker until its code is consumed', async (t) => {
  const file = fixture()
  const { post, mail, url } = await server(t, file)
  await post({ create: true, username: 'ada', password }, 400)
  await post({ ...signup, email: 'no domain' }, 400)
  await post({ ...signup, password: 'short' }, 400)
  const pending = await post(signup, 202)
  assert.deepEqual(Object.keys(pending).sort(), ['challenge', 'resendSeconds'])
  assert.equal(mail.length, 1)
  const { code, to } = mail[0]
  assert.equal(to, email)
  assert.match(code, /^\d{6}$/)
  const db = new Database(file, { readonly: true })
  t.after(() => db.close())
  for (const table of ['accounts', 'identities', 'walkers'])
    assert.equal(
      db
        .prepare('SELECT count(*) FROM ' + table)
        .pluck()
        .get(),
      0
    )
  await post({ username: 'ada', password }, 401)
  await post({ username: email, password }, 401)
  await post({ challenge: 'nonexistent', code }, 410)
  const verified = await post({ ...pending, code, username: 'wrong', email: 'wrong@example.org' }, 200)
  assert.equal(verified.handle, 'ada')
  assert.ok(verified.token && verified.playerId)
  assert.equal(verified.profile, undefined)
  await post({ ...pending, code }, 410)
  for (const username of ['ADA', '  ADA+WALK@EXAMPLE.ORG  ']) {
    const signedIn = await post({ username, password }, 200)
    assert.equal(signedIn.playerId, verified.playerId)
    assert.equal(signedIn.handle, 'ada')
    assert.notEqual(signedIn.token, verified.token)
    const session = await fetch(url, { headers: { Authorization: 'Bearer ' + signedIn.token } })
    assert.equal((await session.json()).email, undefined)
  }
  await post({ username: email, password: 'another password' }, 401)
  assert.equal((await post({ email, password }, 200)).playerId, verified.playerId)
  assert.equal(db.prepare('SELECT email FROM identities').pluck().get(), email)
  assert.deepEqual(db.prepare('SELECT length(salt), length(hash) FROM accounts').raw().get(), [16, 64])
})

test('resend waits a minute, replaces the challenge, and the last code expires in ten minutes', async (t) => {
  const { post, mail, advance } = await server(t)
  const old = await post(signup, 202)
  await post({ ...old, resend: true }, 429)
  assert.equal(mail.length, 1)
  advance(60_001)
  const next = await post({ ...old, resend: true }, 202)
  assert.notEqual(next.challenge, old.challenge)
  assert.equal(mail.length, 2)
  await post({ ...old, code: mail[0].code }, 410)
  advance(600_000)
  await post({ ...next, code: mail[1].code }, 410)
  await post({ username: email, password }, 401)
})

test('five incorrect guesses invalidate a challenge, including for the right code', async (t) => {
  const { post, mail } = await server(t)
  const pending = await post(signup, 202)
  const correct = mail[0].code
  const code = correct === '000000' ? '123456' : '000000'
  for (let i = 1; i <= 5; i++) await post({ ...pending, code }, i === 5 ? 410 : 400)
  await post({ ...pending, code: correct }, 410)
})

test('racing signups cannot claim the same handle or overwrite a verified email', async (t) => {
  const { post, mail, advance } = await server(t)
  const a = await post(signup, 202)
  const b = await post({ ...signup, email: 'other@example.org' }, 202)
  const verified = await post({ ...a, code: mail[0].code }, 200)
  await post({ ...b, code: mail[1].code }, 409)
  advance(65_000)
  const c = await post({ ...signup, username: 'other' }, 202)
  await post({ ...c, code: mail[2].code }, 409)
  await post({ username: 'other', password }, 401)
  assert.equal((await post({ username: email, password }, 200)).playerId, verified.playerId)
})

test('missing or failed mail delivery cannot create users, failed resend preserves the first code', async (t) => {
  const off = await server(t, ':memory:', { sendCode: undefined, google: undefined })
  await off.post(signup, 503)
  await off.post({ reset: true, email }, 503)
  await off.post({ credential: '123' }, 400)
  assert.equal((await (await fetch(off.url)).json()).emailSignup, false)
  let code = ''
  const { post, advance } = await server(t, ':memory:', {
    sendCode: async (_, sent) => {
      if (code) throw new Error('provider diagnostic must stay private')
      code = sent
    },
  })
  const a = await post(signup, 202)
  advance(60_000)
  const failed = await post({ ...a, resend: true }, 503)
  assert.doesNotMatch(failed.error, /provider diagnostic/)
  await post({ ...a, code }, 200)
})

test('reset preserves identity and ends all player sessions', { timeout: 30_000 }, async (t) => {
  const { url, post, mail } = await server(t)
  const base = new URL(url).origin
  const pending = await post(signup, 202)
  await post({ ...pending, code: mail[0].code, reset: true, password }, 410)
  const owner = await post({ ...pending, code: mail[0].code }, 200)
  const linked = await post({ credential: '123', password }, 200)
  const other = { username: 'lin', email: 'lin@example.org' }
  const invitation = await post({ ...signup, ...other }, 202)
  const friend = await post({ ...invitation, code: mail[1].code }, 200)
  await makeFriends(base, owner, friend)

  const home = connect(t, url, owner.token)
  await new Promise<void>((resolve) => home.once('connect', resolve))
  const walk = connect(t, url, linked.token)
  const lobby = { name: 'Ada', coat: coats.Moss, team: 'invite' as const }
  assert('room' in (await walk.emitWithAck('join', lobby)))
  assert.ok(await walk.emitWithAck('startExclusiveWalk'))
  const reset = await post({ reset: true, email: signup.email }, 202)
  assert.deepEqual(Object.keys(reset).sort(), ['challenge', 'resendSeconds'])
  await nextTurn()
  const { code, to, purpose } = mail[2]
  assert.equal(purpose, 'reset')
  assert.equal(to, email)
  assert.match(code, /^\d{6}$/)
  await post({ ...reset, code }, 410)
  await post({ ...reset, resend: true }, 410)
  const change = { ...reset, ...other, reset: true, code, password: 'a new password' }
  await post({ ...change, password: 'short' }, 400)
  await post({ ...change, password: 'a'.repeat(129) }, 400)
  assert.equal((await social(base, owner.token)).status, 200)
  assert.ok(home.connected && walk.connected)

  const disconnected = Promise.all(
    [home, walk].map((s) => new Promise<string>((resolve) => s.once('disconnect', resolve)))
  )
  assert.deepEqual(await post(change, 200), { passwordReset: true })
  assert.deepEqual(await disconnected, ['io server disconnect', 'io server disconnect'])
  for (const { token } of [owner, linked]) assert.equal((await social(base, token)).status, 401)
  assert.equal((await social(base, friend.token)).status, 200)
  await post(change, 410)
  await post({ username: 'ada', password }, 401)
  assert.equal((await post({ ...other, password }, 200)).playerId, friend.playerId)
  const fresh = await post({ username: email, password: change.password }, 200)
  assert.equal(fresh.playerId, owner.playerId)
  assert.equal((await post({ credential: '123' }, 200)).playerId, owner.playerId)
  const [contact] = (await social(base, fresh.token)).data
  assert.equal(contact.playerId, friend.playerId)
  assert.equal(contact.state, 'friends')
  const resumed = connect(t, url, fresh.token)
  assert('room' in (await resumed.emitWithAck('join', lobby)))
  assert.ok(await resumed.emitWithAck('startExclusiveWalk'))
})

test('password reset enforces resend, expiry, and guess limits independently of signup', async (t) => {
  const { post, mail, advance } = await server(t)
  const pending = await post(signup, 202)
  await post({ ...pending, code: mail[0].code }, 200)
  const first = await post({ reset: true, email }, 202)
  await post({ ...first, reset: true, resend: true }, 429)
  advance(60_000)
  const second = await post({ ...first, reset: true, resend: true }, 202)
  assert.notEqual(first.challenge, second.challenge)
  await post({ ...first, reset: true, password, code: mail[1].code }, 410)
  advance(600_000)
  await post({ ...second, reset: true, password, code: mail[2].code }, 410)
  const third = await post({ reset: true, email }, 202)
  await nextTurn()
  const correct = mail[3].code
  const code = correct === '000000' ? '123456' : '000000'
  for (let i = 1; i <= 5; i++) await post({ ...third, reset: true, password, code }, i === 5 ? 410 : 400)
  await post({ ...third, reset: true, password, code: correct }, 410)
  await post({ username: email, password }, 200)
})

test('unknown addresses and Google-only accounts receive the same reset response without mail', async (t) => {
  const { post, mail, advance } = await server(t)
  await post({ credential: '123' }, 200)
  await post({ reset: true, email: 'invalid' }, 400)
  for (const address of [email, 'nobody@example.org']) {
    const first = await post({ reset: true, email: address }, 202)
    assert.deepEqual(Object.keys(first).sort(), ['challenge', 'resendSeconds'])
    assert.equal(first.resendSeconds, 60)
    await post({ ...first, reset: true, resend: true }, 429)
    advance(60_000)
    const second = await post({ ...first, reset: true, resend: true }, 202)
    await post({ ...second, reset: true, code: '111111', password }, 400)
  }
  assert.equal(mail.length, 0)
  await post({ username: email, password }, 401)
})

test('failed reset delivery cannot authorize a password change or expose provider details', async (t) => {
  let code = ''
  const { post } = await server(t, ':memory:', {
    sendCode: async (_, sent, purpose) => {
      code = sent
      if (purpose === 'reset') throw new Error('provider diagnostic')
    },
  })
  const pending = await post(signup, 202)
  await post({ ...pending, code }, 200)
  code = ''
  const reset = await post({ reset: true, email }, 202)
  await nextTurn()
  assert.match(code, /^\d{6}$/)
  assert.deepEqual(Object.keys(reset).sort(), ['challenge', 'resendSeconds'])
  await post({ ...reset, reset: true, code, password: 'another password' }, 400)
  await post({ username: email, password }, 200)
})

test('Google registration rejects invalid credentials and follows a stable subject if the email changes', async (t) => {
  const { post, mail } = await server(t)
  await post({ credential: 'invalid' }, 401)
  await post({ credential: 'unverified' }, 401)
  const a = await post({ credential: '123' }, 200)
  assert.equal(a.handle, 'Ada G')
  assert.equal((await post({ credential: 'renamed' }, 200)).playerId, a.playerId)
  await post({ credential: 'second' }, 409)
  assert.equal(mail.length, 0)
})

test('connecting Google requires the matching local password once and survives a restart', async (t) => {
  const file = fixture()
  let playerId: string
  await t.test('explicit proof before linking', async (t) => {
    const { post, mail } = await server(t, file)
    const pending = await post(signup, 202)
    playerId = (await post({ ...pending, code: mail[0].code }, 200)).playerId
    assert.equal((await post({ credential: '123' }, 409)).linkRequired, true)
    await post({ credential: '123', password: 'wrong password' }, 401)
    assert.equal((await post({ credential: '123', password }, 200)).playerId, playerId)
  })
  const { post } = await server(t, file)
  assert.equal((await post({ credential: '123' }, 200)).playerId, playerId!)
  assert.equal((await post({ username: email, password }, 200)).playerId, playerId!)
  await post({ credential: '456' }, 409)
})

test('only a successful signed-in walk saves a public name and a private coat preference', async (t) => {
  const { url, post, mail } = await server(t)
  const signupCode = await post(signup, 202)
  const owner = await post({ ...signupCode, code: mail[0].code }, 200)
  const socket = connect(t, url, owner.token)
  const solo = { name: '  River  ', coat: coats.Moss, team: 'solo' as const }
  assert('error' in (await socket.emitWithAck('join', { ...solo, name: ' ' })))
  assert.equal(await profile(url, owner.token), undefined)
  assert('room' in (await socket.emitWithAck('join', solo)))
  const saved = { name: 'River', coat: coats.Moss }
  assert.deepEqual(await profile(url, owner.token), saved)
  assert.equal(await profile(url, 'invalid'), undefined)

  const fresh = await post({ username: email, password }, 200)
  assert.deepEqual(fresh.profile, saved)
  const another = connect(t, url, fresh.token)
  const edits = { name: 'Different', coat: coats.Lilac }
  assert('error' in (await another.emitWithAck('join', { ...edits, team: 'invite' })))
  assert('room' in (await another.emitWithAck('join', edits)))
  assert.deepEqual(await profile(url, fresh.token), saved)
})

test('pre-upgrade walkers retain their IDs and names, then persist coats across restarts', async (t) => {
  const file = fixture()
  const db = new Database(file)
  db.exec(`
    CREATE TABLE accounts(handle TEXT PRIMARY KEY, salt BLOB NOT NULL, hash BLOB NOT NULL);
    CREATE TABLE walkers(subject TEXT PRIMARY KEY, playerId TEXT UNIQUE NOT NULL, name TEXT NOT NULL);
    INSERT INTO walkers VALUES('local:ada','AAAA-AAAA','Ada'), ('google:123','BBBB-BBBB','Lin');
  `)
  const salt = Buffer.alloc(16)
  const hash = scryptSync(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
  db.prepare('INSERT INTO accounts VALUES(?,?,?)').run('ada', salt, hash)
  db.close()
  await t.test('legacy names prefill before a coat is chosen', async (t) => {
    const { post, url } = await server(t, file)
    const local = await post({ username: 'Ada', password }, 200)
    assert.equal(local.playerId, 'AAAA-AAAA')
    assert.deepEqual(local.profile, { name: 'Ada' })
    const linked = await post({ credential: '123' }, 200)
    assert.equal(linked.playerId, 'BBBB-BBBB')
    assert.deepEqual(linked.profile, { name: 'Lin' })
    const walker = connect(t, url, linked.token)
    assert('room' in (await walker.emitWithAck('join', { name: 'Lin', coat: coats.Lagoon, team: 'invite' })))
    const lookup = await fetch(new URL('/api/friends/BBBB-BBBB', url), {
      headers: { Authorization: 'Bearer ' + local.token },
    })
    assert.deepEqual(await lookup.json(), { playerId: 'BBBB-BBBB', name: 'Lin' })
  })
  const { post, url } = await server(t, file)
  const restored = await post({ credential: '123' }, 200)
  assert.deepEqual(restored.profile, { name: 'Lin', coat: coats.Lagoon })
  assert.deepEqual(await profile(url, restored.token), restored.profile)
  const walker = connect(t, url, restored.token)
  assert(
    'room' in
      (await walker.emitWithAck('join', {
        name: 'CamWalk player',
        coat: 'unknown',
        team: 'invite',
      }))
  )
  assert.deepEqual(await profile(url, restored.token), { name: 'CamWalk player', coat: coats.Rose })
})

test('delivery sends one plain text email via Resend without exposing the key to the client', async (t) => {
  for (const bad of [
    'a@localhost',
    '.bad@example.com',
    'bad..name@example.com',
    'a@-bad.test',
    'one@example.com,two@example.com',
    'name@host.org\r\nBcc: x@host.org',
    'a@b@c.test',
  ])
    assert.equal(normalizeEmail(bad), undefined)
  const saved = { ...process.env }
  t.after(() => {
    process.env = saved
  })
  process.env.RESEND_API_KEY = 'test-only'
  process.env.CAMWALK_EMAIL_FROM = 'CamWalk <no-reply@example.org>'
  const sent: { subject: string; text: string }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const message = JSON.parse(String(init.body))
    sent.push(message)
    assert.deepEqual(message.to, [email])
    assert.match(message.text, /012345/)
    assert.equal(message.from, process.env.CAMWALK_EMAIL_FROM)
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer test-only')
    return Response.json({ id: 'mail-id' })
  })
  const send = emailSender()!
  await send(email, '012345', 'signup')
  await send(email, '012345', 'reset')
  assert.match(sent[0].text, /sign-up/)
  assert.match(sent[1].subject, /Reset your CamWalk password/)
  assert.match(sent[1].text, /password reset/)
  assert.doesNotMatch(sent[1].text, /sign-up/)
})
