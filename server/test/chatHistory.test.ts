import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Chat, ChatScope } from '@camwalk/shared'
import { ChatHistory, recentCaptions } from '../../client/src/chatHistory'

function message(id: string, scope: ChatScope = 'global'): Chat {
  return { id, scope, by: 'sam', name: 'Sam', text: id }
}

test('Global and Team retain their latest 1,000 messages each in arrival order', () => {
  const log = new ChatHistory()
  log.setRoom('walk')
  log.append(message('old'))
  log.append({ ...message('story', 'team'), pipOwner: 'sam' })
  for (let i = 0; i < 1000; i++) log.append(message('g' + i))
  assert.equal(log.lines[0].id, 'story')
  assert.equal(log.lines.length, 1001)
  for (let i = 0; i < 1000; i++) log.append(message('t' + i, 'team'))
  log.append(message('latest'))
  assert.equal(log.lines.length, 2000)
  assert.equal(log.lines[0].id, 'g1')
  assert.deepEqual(
    log.lines.slice(-2).map((m) => m.id),
    ['t999', 'latest']
  )
})

test('Rejoining retains history, changing teams clears private lines and a fresh session starts empty', () => {
  const log = new ChatHistory()
  log.setRoom('one')
  log.append(message('street'), 'sam')
  log.append(message('secret', 'team'))
  log.append({ ...message('story', 'team'), pipOwner: 'sam' })
  log.setRoom('one')
  assert.equal(log.lines.length, 3)
  log.setRoom('two')
  assert.deepEqual(
    log.lines.map((m) => m.id),
    ['street']
  )
  assert.ok(log.lines[0].mine)
  log.setRoom()
  assert.deepEqual(log.lines, [])
})

test('starting an exclusive walk clears prior public chat even when the lobby code stays the same', () => {
  const log = new ChatHistory()
  log.setRoom('public')
  log.append(message('street'))
  log.setRoom('lobby')
  log.setRoom('lobby', true)
  log.append(message('late'))
  log.append(message('private', 'team'))
  log.setRoom('lobby', true)
  assert.deepEqual(
    log.lines.map((line) => line.id),
    ['private']
  )
  log.setRoom('another')
  assert.deepEqual(log.lines, [])
})

test('Muted messages and Pip replies never enter history or trigger live notifications', () => {
  const log = new ChatHistory()
  const seen: Chat[] = []
  log.onMessage = (line) => seen.push(line)
  log.muted = new Map([['sam', 'Sam']])
  log.append(message('hello'))
  log.append({ ...message('story', 'team'), by: 'pip', pipOwner: 'sam' })
  log.muted = undefined
  log.append(message('again'))
  assert.deepEqual(
    log.lines.map((m) => m.id),
    ['again']
  )
  assert.deepEqual(seen, log.lines)
})

test('Captions keep the latest three eligible lines including your own, on their original timers', (t) => {
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const log = new ChatHistory()
  const muted = new Map<string, string>()
  const captions = (scope: ChatScope = 'global') =>
    recentCaptions(log.lines, scope, muted, now).map((line) => line.id)
  log.append(message('first'))
  now = 1000
  log.append({ ...message('my reply'), by: 'me' }, 'me')
  log.append(message('just team', 'team'))
  log.append({ ...message('story', 'team'), pipOwner: 'sam' })
  now = 2500
  log.append(message('another'))
  assert.deepEqual(captions(), ['my reply', 'just team', 'another'])
  assert.deepEqual(captions('team'), ['just team'])
  muted.set('sam', 'Sam')
  assert.deepEqual(captions(), ['my reply'])
  muted.clear()
  now = 7499
  assert.deepEqual(captions(), ['my reply', 'just team', 'another'])
  now++
  assert.deepEqual(captions(), ['another'])
  now = 9000
  assert.deepEqual(captions(), [])
  assert.equal(log.lines.length, 5)
})
