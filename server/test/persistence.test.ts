import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { openStore } from '../src/store'

test('SQLite keeps room photos and tickets across restarts, then expires each ticket on time', (t) => {
  const file = join(tmpdir(), 'camwalk-' + randomUUID() + '.db')
  t.after(() => rmSync(file, { force: true }))
  const day = 86_400_000
  const takenAt = Date.UTC(2026, 0, 1, 12)
  let now = takenAt
  t.mock.method(Date, 'now', () => now)

  const caption = 'A punt in orbit'
  const data =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZHGIAAAAASUVORK5CYII='
  const first = openStore(file)
  let pair: string, explorers: string
  try {
    pair = first.create()
    explorers = first.create()
    first.unlock(pair, 'observatory')
    first.unlock(explorers, 'pass')
    first.save(pair, caption, data)
  } finally {
    first.close()
  }

  const reopened = openStore(file)
  try {
    assert.ok(reopened.exists(pair))
    assert.ok(reopened.exists(explorers))
    now = takenAt + day - 1
    assert.deepEqual(reopened.unlocked(pair), ['observatory'])
    now += 1
    assert.deepEqual(reopened.unlocked(pair), [])
    now = takenAt + 30 * day - 1
    assert.deepEqual(reopened.unlocked(explorers).sort(), ['cavendish', 'observatory'])
    now += 1
    assert.deepEqual(reopened.unlocked(explorers), [])
    assert.deepEqual(reopened.photos(pair, 0), [{ id: 1, caption, data, takenAt }])
    assert.deepEqual(reopened.photos(explorers, 0), [])
  } finally {
    reopened.close()
  }
})
