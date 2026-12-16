import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import Database from 'better-sqlite3'
import { openStore } from '../src/store'

test('new databases omit photos and upgrades remove saved photos without losing rooms', (t) => {
  const file = join(tmpdir(), 'camwalk-' + randomUUID() + '.db')
  t.after(() => rmSync(file, { force: true }))
  const store = openStore(file)
  const room = store.create()
  store.close()

  const legacy = new Database(file)
  try {
    assert.equal(
      legacy.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='photos'").get(),
      undefined
    )
    legacy.exec(`CREATE TABLE photos(
      id INTEGER PRIMARY KEY, room TEXT REFERENCES rooms(code), caption TEXT NOT NULL,
      data TEXT NOT NULL, takenAt INTEGER NOT NULL
    );
    CREATE INDEX room_photos ON photos(room,id DESC);`)
    legacy.prepare("INSERT INTO photos VALUES(1, ?, 'Tea', zeroblob(81920), 123)").run(room)
  } finally {
    legacy.close()
  }

  const upgraded = openStore(file)
  try {
    assert.ok(upgraded.exists(room))
  } finally {
    upgraded.close()
  }
  const check = new Database(file, { readonly: true })
  try {
    assert.deepEqual(check.prepare("SELECT name FROM sqlite_master WHERE tbl_name='photos'").all(), [])
    assert.equal(check.pragma('freelist_count', { simple: true }), 0)
  } finally {
    check.close()
  }
})

test('SQLite keeps rooms and tickets across restarts, then expires each ticket on time', (t) => {
  const file = join(tmpdir(), 'camwalk-' + randomUUID() + '.db')
  t.after(() => rmSync(file, { force: true }))
  const day = 86_400_000
  const start = Date.UTC(2026, 0, 1, 12)
  let now = start
  t.mock.method(Date, 'now', () => now)

  const first = openStore(file)
  let pair: string, explorers: string
  try {
    pair = first.create()
    explorers = first.create()
    first.unlock(pair, 'observatory')
    first.unlock(explorers, 'pass')
  } finally {
    first.close()
  }

  const reopened = openStore(file)
  try {
    assert.ok(reopened.exists(pair))
    assert.ok(reopened.exists(explorers))
    now = start + day - 1
    assert.deepEqual(reopened.unlocked(pair), ['observatory'])
    now += 1
    assert.deepEqual(reopened.unlocked(pair), [])
    now = start + 30 * day - 1
    assert.deepEqual(reopened.unlocked(explorers).sort(), ['cavendish', 'observatory'])
    now += 1
    assert.deepEqual(reopened.unlocked(explorers), [])
  } finally {
    reopened.close()
  }
})
