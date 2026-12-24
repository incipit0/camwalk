import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { pipIdleMs, pipUnavailable, spawn, type Chat, type PipGaze, type PipUpdate } from '@camwalk/shared'
import { pipWav } from '../../client/src/audio/pipSpeech'
import type { PipContext } from '../src/pipAI'
import { createWorld } from '../src/world'
import { joinWalker } from './teamFixtures'

type Walker = Awaited<ReturnType<typeof joinWalker>>['socket']
const view: PipGaze = {
  ...spawn('parade', 0),
  zoom: 2,
  target: 'King’s College Chapel',
  nearby: ['Senate House'],
}
const flush = (socket: Walker) => socket.emitWithAck('follow', 'not-a-member')
const speech = async () => new Uint8Array(await pipWav(new Int16Array(4000).fill(500)).arrayBuffer())

function update(socket: Walker, id: string, kind: PipUpdate['kind']) {
  return new Promise<PipUpdate>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Missing Pip update ' + kind)), 3000)
    function receive(visit: string, event: PipUpdate) {
      if (visit !== id || event.kind !== kind) return
      clearTimeout(timer)
      socket.off('pipUpdate', receive)
      resolve(event)
    }
    socket.on('pipUpdate', receive)
  })
}

async function visit(
  t: TestContext,
  group: 'solo' | 'team' | 'trio' | 'exclusive',
  provider: 'offline' | 'limited' | number = 200,
  beforeReply?: (signal: AbortSignal) => Promise<void>
) {
  for (const env of ['OPENAI_API_KEY', 'CAMWALK_PIP_DAILY_LIMIT']) {
    const original = process.env[env]
    t.after(() => {
      if (original === undefined) delete process.env[env]
      else process.env[env] = original
    })
  }
  process.env.OPENAI_API_KEY = provider === 'offline' ? '' : 'test-key'
  process.env.CAMWALK_PIP_DAILY_LIMIT = provider === 'limited' ? '0' : '10'
  const world = createWorld(':memory:', undefined, {
    google: {
      clientId: 'pip-test',
      verify: async (sub) => ({ sub, email: sub + '@example.org', email_verified: true }),
    },
  })
  t.after(() => world.close())
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  const host = await joinWalker(url, 'Ada', group === 'solo' ? undefined : 'host')
  const owner = host.socket
  const { socket: peer } = await joinWalker(url, 'Jo', group === 'team' || group === 'trio' ? host : undefined)
  const { socket: other } = await joinWalker(url, 'Lin', group === 'trio' ? host : undefined)
  if (group === 'exclusive') assert.ok(await owner.emitWithAck('startExclusiveWalk'))
  else if (group !== 'solo') assert.ok(await owner.emitWithAck('startWalk'))

  const uploads: FormData[] = []
  const prompts: (PipContext & { question: string })[] = []
  const localFetch = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async (endpoint: string, init: RequestInit) => {
    if (endpoint.startsWith(url + '/')) return localFetch(endpoint, init)
    if (endpoint === 'https://api.openai.com/v1/audio/transcriptions') {
      assert(init.body instanceof FormData)
      uploads.push(init.body)
      return Response.json({ text: 'How tall is it?' })
    }
    assert.equal(endpoint, 'https://api.openai.com/v1/responses')
    assert(typeof init.body === 'string')
    const body = JSON.parse(init.body)
    prompts.push(JSON.parse(body.input))
    if (beforeReply) await beforeReply(init.signal!)
    if (typeof provider === 'number' && provider !== 200) return new Response('private', { status: provider })
    const answer = 'Answer ' + prompts.length
    const text = body.text ? JSON.stringify({ answer, summary: 'Private walk summary' }) : answer
    return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text }] }] })
  })
  const seen: boolean[] = []
  const chat: Chat[] = []
  peer.on('chat', (line) => chat.push(line))
  peer.on('pipVisit', (id, active) => {
    if (id === owner.id) seen.push(active)
  })
  // Listen before opening. A bystander must not learn about Pip through
  // a shared player snapshot, even if they never receive a direct event.
  const overheard: string[] = []
  if (group !== 'trio') {
    for (const event of ['pipVisit', 'pipInvite', 'pipUpdate', 'chat'] as const)
      other.on(event, () => overheard.push(event))
    other.on('effect', (_, kind) => {
      if (kind === 'bell') overheard.push(kind)
    })
    other.on('nearby', (players) => {
      if (players.some((p) => p.id === owner.id && p.pip)) overheard.push('nearby')
    })
  }
  const opened = await owner.emitWithAck('pipOpen')
  assert.ok(opened)
  assert.equal(opened.ai, typeof provider === 'number')
  const { id } = opened
  const share = (socket: Walker, muted: string[] = []) => socket.emitWithAck('pipShare', id, true, muted)
  return { owner, peer, other, id, share, seen, prompts, uploads, chat, overheard, url, host }
}

test('An exhausted provider account shares the temporary reply with the team without retrying', async (t) => {
  const { owner, peer, other, id, prompts, chat, overheard } = await visit(t, 'team', 429)
  const offline = update(owner, id, 'offline')
  for (let i = 0; i < 2; i++) {
    const answer = update(owner, id, 'answer')
    owner.emit('pipTurn', id, { kind: 'view', view })
    const event = await answer
    assert.deepEqual(event, { kind: 'answer', text: 'My API is broken now. Ask your own ChatGPT:)' })
  }
  await offline
  await Promise.all([flush(peer), flush(other)])
  assert.equal(prompts.length, 1)
  assert.deepEqual(
    chat.map((m) => m.text),
    [pipUnavailable, pipUnavailable]
  )
  assert.deepEqual(overheard, [])
})

test('A team shares one ordered conversation across panels, recording the asker’s pose before queueing', async (t) => {
  let release!: () => void
  const wait = new Promise<void>((resolve) => {
    release = resolve
  })
  const { owner, peer, other, id, prompts, chat, overheard } = await visit(t, 'team', 200, () => wait)
  const second = await peer.emitWithAck('pipOpen')
  assert.ok(second)
  const a = update(owner, id, 'answer')
  const b = update(peer, second.id, 'answer')
  owner.emit('pipTurn', id, { kind: 'question', text: 'Which chapel?', view })
  await flush(owner)
  const market = { ...spawn('market', 0), yaw: Math.PI / 2 }
  peer.emit('move', market, true)
  peer.emit('pipTurn', second.id, { kind: 'question', text: 'How far from me?', view })
  peer.emit('move', spawn('parade', 0), true)
  await flush(peer)
  assert.equal(prompts.length, 1)
  release()
  await Promise.all([a, b])
  assert.equal(prompts[1].asker.name, 'Jo')
  assert.equal(prompts[1].heading, 270)
  assert.equal(prompts[1].view.x, market.x)
  assert.equal(prompts[1].conversation[0].asker.name, 'Ada')
  assert.equal(prompts[1].conversation[0].question, 'Which chapel?')
  assert.equal(prompts[1].conversation[0].answer, 'Answer 1')
  assert.equal(JSON.stringify(prompts).includes(owner.id!), false)
  owner.emit('pipClose', id)
  peer.emit('pipClose', second.id)
  await flush(peer)
  const again = await owner.emitWithAck('pipOpen')
  assert.ok(again)
  const followup = update(owner, again.id, 'answer')
  owner.emit('pipTurn', again.id, { kind: 'question', text: 'What was Jo looking at?' })
  await followup
  assert.equal(prompts[2].conversation[1].view.x, market.x)
  assert.equal(prompts[2].conversation[1].asker.name, 'Jo')
  await Promise.all([flush(peer), flush(other)])
  assert.deepEqual(
    chat.map((line) => line.name),
    ['Ada', 'Jo', 'Ada']
  )
  assert.deepEqual(overheard, [])
})

test('Joining after all visits close clears both the summary and recent team memory', async (t) => {
  const { owner, peer, id, prompts, chat, url, host } = await visit(t, 'team')
  for (let i = 0; i < 9; i++) {
    const answer = update(owner, id, 'answer')
    owner.emit('pipTurn', id, { kind: 'question', text: 'Team question ' + i })
    await answer
  }
  owner.emit('pipClose', id)
  await Promise.all([flush(owner), flush(peer)])
  assert.equal(prompts[8].earlier?.length, 5)
  assert.equal(chat.at(-1)?.text, 'Answer 9')
  assert.equal(JSON.stringify(chat).includes('Private walk summary'), false)
  const newcomer = await joinWalker(url, 'Bob', host)
  assert.equal(JSON.stringify(newcomer.room).includes('Team question'), false)
  const next = await newcomer.socket.emitWithAck('pipOpen')
  assert.ok(next)
  const answer = update(newcomer.socket, next.id, 'answer')
  newcomer.socket.emit('pipTurn', next.id, { kind: 'question', text: 'What did they say?' })
  await answer
  assert.equal(prompts[9].summary, undefined)
  assert.deepEqual(prompts[9].conversation, [])
})

test('A departure aborts active work, discards queued turns and resets memory for those remaining', async (t) => {
  let release!: () => void
  const wait = new Promise<void>((resolve) => {
    release = resolve
  })
  let request: AbortSignal | undefined
  const { owner, peer, id, prompts } = await visit(t, 'team', 200, (signal) => {
    request = signal
    return wait
  })
  const story = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'story' })
  await story
  const left = update(owner, id, 'left')
  owner.emit('pipTurn', id, { kind: 'view', view })
  owner.emit('pipTurn', id, { kind: 'question', text: 'Queued' })
  await flush(owner)
  peer.disconnect()
  await left
  assert.equal(request?.aborted, true)
  release()
  const reopened = await owner.emitWithAck('pipOpen')
  assert.ok(reopened)
  const answer = update(owner, reopened.id, 'answer')
  owner.emit('pipTurn', reopened.id, { kind: 'question', text: 'Fresh' })
  await answer
  assert.equal(prompts.length, 2)
  assert.deepEqual(prompts[1].conversation, [])
})

test('Pip works without a key and closing a visit invalidates its ID', async (t) => {
  const { owner, peer, other, id, seen, prompts, chat, overheard } = await visit(t, 'solo', 'offline')
  const privateReplies: Chat[] = []
  owner.on('chat', (line) => privateReplies.push(line))
  const story = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'story' })
  const answer = await story
  assert(answer.kind === 'answer')
  assert.match(answer.text, /King’s College Chapel/)
  owner.emit('pipClose', id)
  const replies: PipUpdate[] = []
  owner.on('pipUpdate', (_, event) => replies.push(event))
  owner.emit('pipTurn', id, { kind: 'story' })
  await flush(owner)
  await Promise.all([flush(peer), flush(other)])
  assert.deepEqual(seen, [])
  assert.equal(privateReplies.length, 1)
  assert.equal(privateReplies[0].scope, 'team')
  assert.equal(privateReplies[0].text, answer.text)
  assert.deepEqual(chat, [])
  assert.deepEqual(overheard, [])
  assert.ok(!replies.some((event) => event.kind === 'answer'))
  assert.deepEqual(prompts, [])
})

test('Offline speech gives the team one fallback per burst without uploading audio', async (t) => {
  const { owner, peer, other, id, chat, overheard, uploads, prompts } = await visit(t, 'team', 'offline')
  owner.emit('voice', true, 'nearby', false)
  owner.emit('pipSpeaking', id, true)
  peer.emit('voice', true, 'team', true)
  peer.emit('pipSpeaking', id, true)
  await flush(owner)
  await flush(peer)
  assert.equal(chat.length, 0)
  owner.emit('voice', true, 'nearby', true)
  const reply = update(owner, id, 'answer')
  owner.emit('pipSpeaking', id, true)
  owner.emit('pipSpeaking', id, false)
  owner.emit('pipSpeaking', id, true)
  assert.deepEqual(await reply, { kind: 'answer', text: pipUnavailable })
  await flush(owner)
  await Promise.all([flush(peer), flush(other)])
  assert.equal(chat.length, 1)
  assert.equal(chat[0].name, 'Ada')
  assert.equal(chat[0].text, pipUnavailable)
  assert.deepEqual(overheard, [])
  assert.deepEqual([uploads.length, prompts.length], [0, 0])
})

test('A quiet visit times out for the owner and ends the visible visit', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { owner, peer, id, seen } = await visit(t, 'team', 'offline')
  const ended = update(owner, id, 'ended')
  t.mock.timers.tick(pipIdleMs + 1)
  await ended
  // Restore elapsed time before the next Socket.IO heartbeat check.
  t.mock.timers.reset()
  await flush(peer)
  assert.deepEqual(seen, [true, false])
})

test('A zero daily limit uses the temporary reply and disables voice uploads', async (t) => {
  const { owner, id, share, prompts, uploads } = await visit(t, 'solo', 'limited')
  owner.emit('voice', true, 'nearby', true)
  assert.equal(await share(owner), false)
  const description = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'view', view })
  const answer = await description
  assert(answer.kind === 'answer')
  assert.equal(answer.text, 'My API is broken now. Ask your own ChatGPT:)')
  assert.deepEqual([prompts.length, uploads.length], [0, 0])
})

test('Private follow-ups retain this visit’s answers and use the walker’s current location', async (t) => {
  const { owner, other, id, prompts, overheard } = await visit(t, 'solo')
  const first = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'view', view })
  assert.deepEqual(await first, { kind: 'answer', text: 'Answer 1' })
  assert.equal(prompts[0].view?.target, view.target)
  assert.deepEqual(prompts[0].view?.nearby, view.nearby)
  const market = spawn('market', 0)
  owner.emit('move', market, true)
  const second = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'question', text: 'What changed?', view })
  assert.deepEqual(await second, { kind: 'answer', text: 'Answer 2' })
  assert.match(prompts[1].location, /Market/)
  assert.equal(prompts[1].state, 'on foot')
  assert.equal(prompts[1].view?.x, market.x)
  assert.equal(prompts[1].conversation.at(-1)?.answer, 'Answer 1')
  await flush(other)
  assert.deepEqual(overheard, [])
})

test('A teammate with voice off gets the Pip visit and named replies without sharing speech', async (t) => {
  const { owner, peer, other, id, seen, chat, overheard } = await visit(t, 'team')
  const updates: PipUpdate[] = []
  peer.on('pipUpdate', (_, event) => updates.push(event))
  peer.emit('move', spawn('market', 0), true)
  peer.emit('voice', false)
  owner.emit('voice', true, 'nearby', true)
  other.emit('voice', true, 'nearby', true)
  await Promise.all([flush(owner), flush(peer), flush(other)])
  for (const kind of ['story', 'view'] as const) {
    const answer = update(owner, id, 'answer')
    owner.emit('pipTurn', id, { kind })
    await answer
  }
  owner.emit('pipClose', id)
  await flush(owner)
  await Promise.all([flush(peer), flush(other)])
  assert.deepEqual(seen, [true, false])
  assert.deepEqual(updates, [])
  assert.equal(chat.length, 2)
  assert.match(chat[0].text, /King’s College Chapel/)
  assert.equal(chat[1].text, 'Answer 1')
  for (const line of chat) {
    assert.equal(line.name, 'Ada')
    assert.equal(line.scope, 'team')
    assert.equal(line.by, 'pip')
    assert.equal(line.pipOwner, owner.id)
  }
  assert.deepEqual(overheard, [])
})

test('A guest can speak to Pip without inviting or accepting other Nearby walkers', async (t) => {
  const { owner, other, id, share, uploads, overheard } = await visit(t, 'solo')
  const audio = await speech()
  other.emit('voice', true, 'nearby', true)
  await flush(other)
  owner.emit('voice', true, 'nearby', true)
  assert.deepEqual(await share(owner), { revision: 0 })
  assert.equal(await share(other), false)
  other.emit('pipTurn', id, { kind: 'speech', audio })
  await flush(other)
  assert.equal(uploads.length, 0)
  const reply = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'speech', audio, view })
  assert.deepEqual(await reply, { kind: 'answer', text: 'Answer 1' })
  await flush(other)
  assert.equal(uploads.length, 1)
  assert.deepEqual(overheard, [])
})

test(
  'An exclusive walker can speak to Pip alone and keep the mic when the last friend leaves',
  { timeout: 15000 },
  async (t) => {
    const { owner, other, id, share, uploads, overheard, url, host } = await visit(t, 'exclusive')
    const audio = await speech()
    const links: string[][] = []
    owner.on('voiceLinks', (scope, peers) => {
      assert.equal(scope, 'team')
      links.push(peers.map((p) => p.id))
    })
    other.emit('voice', true, 'nearby', true)
    owner.emit('voice', true, 'team', false)
    assert.equal(await share(owner), false)
    owner.emit('voice', true, 'nearby', true)
    owner.emit('pipTurn', id, { kind: 'speech', audio })
    await flush(owner)
    assert.equal(uploads.length, 0)
    assert.deepEqual(await share(owner), { revision: 0 })
    const reply = update(owner, id, 'answer')
    owner.emit('pipTurn', id, { kind: 'speech', audio, view })
    assert.deepEqual(await reply, { kind: 'answer', text: 'Answer 1' })
    assert.equal(uploads.length, 1)
    assert.deepEqual(links.at(-1), [])

    const { socket: friend } = await joinWalker(url, 'Bob', host)
    friend.emit('voice', true, 'team', false)
    await flush(friend)
    await flush(owner)
    assert.deepEqual(links.at(-1), [friend.id])
    const alone = new Promise<typeof host.room>((resolve) => owner.once('room', resolve))
    friend.disconnect()
    const room = await alone
    assert.equal(room.members.length, 1)
    assert.equal(room.members[0].voice, true)
    assert.deepEqual(links.at(-1), [])

    // A membership change ends the visit. Pip needs fresh consent, but the mic is still live.
    const reopened = await owner.emitWithAck('pipOpen')
    assert.ok(reopened)
    assert.deepEqual(await owner.emitWithAck('pipShare', reopened.id, true, []), { revision: 0 })
    const again = update(owner, reopened.id, 'answer')
    owner.emit('pipTurn', reopened.id, { kind: 'speech', audio, view })
    assert.deepEqual(await again, { kind: 'answer', text: 'Answer 2' })
    assert.equal(uploads.length, 2)
    await flush(other)
    assert.deepEqual(overheard, [])
  }
)

test('A separate panel cannot erase spoken context by toggling an unused microphone', async (t) => {
  const { owner, peer, id, share, prompts } = await visit(t, 'team')
  owner.emit('voice', true, 'team', true)
  assert.ok(await share(owner))
  const reply = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'speech', audio: await speech(), view })
  await reply
  const panel = await peer.emitWithAck('pipOpen')
  assert.ok(panel)
  peer.emit('voice', true, 'team', true)
  assert.ok(await peer.emitWithAck('pipShare', panel.id, true, []))
  assert.ok(await peer.emitWithAck('pipShare', panel.id, false, []))
  const followup = update(owner, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'question', text: 'What about its width?' })
  await followup
  assert.equal(prompts[1].conversation[0].question, 'How tall is it?')
})

test('Team Pip ignores speech captured before consent or for an earlier audience', async (t) => {
  const { owner, peer, other, id, share, uploads, prompts, overheard, chat } = await visit(t, 'team')
  const audio = await speech()
  owner.emit('voice', true, 'nearby', false)
  assert.equal(await share(owner), false)
  owner.emit('voice', true, 'nearby', true)
  peer.emit('voice', true, 'nearby', true)
  other.emit('voice', true, 'nearby', true)
  assert.equal(await share(peer), false)
  assert.deepEqual(await share(owner), { revision: 0 })
  assert.equal(await share(other), false)
  other.emit('pipTurn', id, { kind: 'speech', audio })
  await flush(other)
  assert.equal(uploads.length, 0)
  assert.equal(await share(peer, [owner.id!]), false)
  const reset = update(owner, id, 'reset')
  assert.deepEqual(await share(peer), { revision: 1 })
  assert.deepEqual(await reset, { kind: 'reset', revision: 1 })
  // The host finished a sentence just before Jo joined. Its upload arrived late.
  owner.emit('pipTurn', id, { kind: 'speech', audio }, 0)
  peer.emit('pipSpeaking', id, true, 0)
  peer.emit('pipTurn', id, { kind: 'speech', audio: new Uint8Array(80) }, 1)
  await Promise.all([flush(owner), flush(peer)])
  assert.equal(uploads.length, 0)
  const listening = update(owner, id, 'listening')
  peer.emit('pipSpeaking', id, true, 1)
  assert.deepEqual(await listening, { kind: 'listening', active: true })
  peer.emit('pipSpeaking', id, false, 1)
  const answers = Promise.all([update(owner, id, 'answer'), update(peer, id, 'answer')])
  const market = { ...spawn('market', 0), yaw: -Math.PI / 2, pitch: 0.3 }
  peer.emit('move', market, true)
  peer.emit('pipTurn', id, { kind: 'speech', audio, view: { ...view, target: 'Market fountain' } }, 1)
  const [a, b] = await answers
  assert.deepEqual(a, b)
  assert.match(prompts[0].question, /How tall is it/)
  assert.deepEqual(a, { kind: 'answer', name: 'Jo', text: 'Answer 1' })
  assert.deepEqual(prompts[0].asker, { name: 'Jo', slot: 1 })
  assert.equal(prompts[0].view.target, 'Market fountain')
  assert.equal(prompts[0].view.x, market.x)
  assert.equal(prompts[0].view.pitch, market.pitch)
  assert.equal(prompts[0].heading, 90)
  assert.match(prompts[0].story, /Market/)
  await flush(peer)
  assert.equal(chat[0].pipOwner, peer.id)
  assert.equal(chat[0].name, 'Jo')
  const typed = update(owner, id, 'answer')
  peer.emit('pipTurn', id, { kind: 'question', text: 'And over there?', view }, 1)
  await typed
  assert.equal(prompts[1].conversation[0].question, 'How tall is it?')
  await flush(other)
  assert.deepEqual(overheard, [])
  assert.equal(uploads.length, 1)
})

test('When a third speaker mutes their mic, Pip forgets the conversation and keeps the other two', async (t) => {
  const { owner, peer, other, id, share, uploads, prompts } = await visit(t, 'trio')
  for (const [revision, walker] of [owner, peer, other].entries()) {
    walker.emit('voice', true, 'nearby', true)
    assert.deepEqual(await share(walker), { revision })
  }
  const audio = await speech()
  const first = update(other, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'speech', audio, view }, 2)
  await first
  const reset = update(peer, id, 'reset')
  const left = update(other, id, 'left')
  other.emit('voice', true, 'nearby', false)
  other.emit('pipTurn', id, { kind: 'speech', audio }, 2)
  await left
  assert.deepEqual(await reset, { kind: 'reset', revision: 3 })
  assert.equal(await share(other), false)
  const followup = update(peer, id, 'answer')
  owner.emit('pipTurn', id, { kind: 'speech', audio, view }, 3)
  assert.deepEqual(await followup, { kind: 'answer', text: 'Answer 2' })
  assert.equal(uploads.length, 2)
  assert.deepEqual(prompts[1].conversation, [])
})

test('Live teammates keep sharing Pip across voice channels and distance until they mute or opt out', async (t) => {
  const { owner, peer, other, id, share, overheard, uploads } = await visit(t, 'team')
  const invites: string[] = []
  peer.on('pipInvite', (invite, active) => {
    if (active) invites.push(invite.id)
  })
  owner.emit('voice', true, 'team', true)
  peer.emit('voice', true, 'nearby', true)
  peer.emit('move', spawn('market', 0), true)
  other.emit('voice', true, 'nearby', true)
  await Promise.all([flush(peer), flush(other)])
  assert.ok(await share(owner))
  await flush(peer)
  assert.deepEqual(invites, [id])
  assert.equal(await share(other), false)
  assert.deepEqual(await share(peer), { revision: 1 })
  owner.emit('voice', true, 'nearby', true)
  peer.emit('voice', true, 'team', true)
  await Promise.all([flush(owner), flush(peer)])
  const answer = update(owner, id, 'answer')
  peer.emit('pipTurn', id, { kind: 'speech', audio: await speech() }, 1)
  assert.deepEqual(await answer, { kind: 'answer', text: 'Answer 1', name: 'Jo' })
  assert.equal(uploads.length, 1)
  await flush(other)
  assert.deepEqual(overheard, [])
  peer.emit('voice', true, 'team', false)
  assert.equal(await share(peer), false)
  assert.equal(await owner.emitWithAck('pipShare', id, false, []), true)
  peer.emit('voice', true, 'team', true)
  assert.equal(await share(peer), false)
})
