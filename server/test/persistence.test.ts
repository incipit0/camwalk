import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import Database from 'better-sqlite3'
import { coats } from '@camwalk/shared'
import { openStore } from '../src/store'

function databaseFile(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'camwalk-storage-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return join(dir, 'test.db')
}

function checkTables(file: string) {
  const db = new Database(file, { readonly: true })
  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .pluck()
      .all()
    assert.deepEqual(tables, ['accounts', 'friendships', 'identities', 'messages', 'walkers'])
    assert.deepEqual(db.pragma('foreign_key_check'), [])
    assert.equal(db.pragma('freelist_count', { simple: true }), 0)
  } finally {
    db.close()
  }
}

test('a new database stores identities separately from public profiles and messages', (t) => {
  const file = databaseFile(t)
  openStore(file).close()
  checkTables(file)
})

test('message pages are ordered and the rolling 30-day cutoff applies before and after cleanup', (t) => {
  const file = databaseFile(t)
  const start = Date.UTC(2026, 0, 1)
  let now = start
  t.mock.method(Date, 'now', () => now)
  const db = openStore(file)
  const { friends } = db
  const { messages } = friends
  const a = friends.id('local:first')
  const b = friends.id('local:second')
  try {
    friends.update(a, b, 'request')
    friends.update(b, a, 'accept')
    messages.send(a, b, 'oldest')
    now++
    for (let i = 1; i <= 50; i++) messages.send(b, a, String(i))
    const newest = messages.history(a, b, Number.MAX_SAFE_INTEGER)
    assert.equal(newest.hasOlder, true)
    assert.equal(newest.messages.length, 50)
    assert.equal(newest.messages[0].text, '1')
    assert.equal(newest.messages.at(-1)?.text, '50')
    const before = newest.messages[0].id
    assert.equal(messages.history(b, a, before).messages[0].text, 'oldest')
    assert.equal(friends.list(b)[0].unread, 1)
    now = start + 30 * 86_400_000
    assert.equal(friends.list(b)[0].unread, 0)
    assert.deepEqual(messages.history(b, a, before).messages, [])
    assert.equal(messages.purge(), 1)
    assert.equal(friends.list(a)[0].unread, 50)
    now++
  } finally {
    db.close()
  }
  const restarted = openStore(file)
  try {
    assert.equal(restarted.friends.messages.purge(), 0)
    assert.equal(restarted.friends.list(a)[0].unread, 0)
  } finally {
    restarted.close()
  }
  const raw = new Database(file, { readonly: true })
  try {
    assert.equal(raw.prepare('SELECT count(*) FROM messages').pluck().get(), 0)
  } finally {
    raw.close()
  }
})

test('upgrading removes old rooms, teams, tickets and photos while preserving social data', (t) => {
  const file = databaseFile(t)
  const first = openStore(file)
  const salt = Buffer.from('salt')
  const hash = Buffer.from('hash')
  const ada = first.friends.id('local:ada')
  const lin = first.friends.id('google:123')
  try {
    first.register('ada', salt, hash, 'ada@example.org')
    first.friends.saveProfile(lin, { name: 'Lin', coat: coats.Lagoon })
    first.friends.update(ada, lin, 'request')
    first.friends.update(lin, ada, 'accept')
  } finally {
    first.close()
  }
  const old = new Database(file)
  try {
    old.exec(`
      CREATE TABLE rooms(code TEXT PRIMARY KEY, created INTEGER NOT NULL);
      CREATE TABLE teams(room TEXT PRIMARY KEY REFERENCES rooms(code), kind TEXT NOT NULL);
      CREATE TABLE tickets(room TEXT REFERENCES rooms(code), kind TEXT, until INTEGER, PRIMARY KEY(room,kind));
      CREATE TABLE photos(id INTEGER PRIMARY KEY, room TEXT REFERENCES rooms(code), caption TEXT, data TEXT, takenAt INTEGER);
      CREATE INDEX room_photos ON photos(room,id DESC);
      INSERT INTO rooms VALUES('TEST', 1);
      INSERT INTO teams VALUES('TEST', 'match');
      INSERT INTO tickets VALUES('TEST', 'pass', 123);
      INSERT INTO photos VALUES(1, 'TEST', 'Tea', zeroblob(81920), 123);
    `)
  } finally {
    old.close()
  }

  const upgraded = openStore(file)
  try {
    assert.deepEqual(upgraded.account('ada'), { salt, hash })
    assert.equal(upgraded.identity('ada@example.org')?.subject, 'local:ada')
    assert.equal(upgraded.friends.id('local:ada'), ada)
    assert.equal(upgraded.friends.id('google:123'), lin)
    assert.deepEqual(upgraded.friends.profile(lin), { name: 'Lin', coat: coats.Lagoon })
    assert.deepEqual(upgraded.friends.list(ada), [{ playerId: lin, name: 'Lin', state: 'friends', unread: 0 }])
  } finally {
    upgraded.close()
  }
  checkTables(file)
})
