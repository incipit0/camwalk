import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Chat, ChatScope } from '@camwalk/shared'
import { ChatHistory } from '../../client/src/chatHistory'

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
