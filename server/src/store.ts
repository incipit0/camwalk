import Database from 'better-sqlite3'
import { openFriends } from './friends'
import { randomBytes, randomInt } from 'node:crypto'
import { landmarks, type Landmark, type Photo, type Team } from '@camwalk/shared'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function openStore(filename: string) {
  const db = new Database(filename)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.exec(`
    CREATE TABLE IF NOT EXISTS rooms(
      code TEXT PRIMARY KEY,
      created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tickets(
      room TEXT REFERENCES rooms(code),
      kind TEXT NOT NULL,
      until INTEGER NOT NULL,
      PRIMARY KEY(room,kind)
    );
    CREATE TABLE IF NOT EXISTS photos(
      id INTEGER PRIMARY KEY,
      room TEXT REFERENCES rooms(code),
      caption TEXT NOT NULL,
      data TEXT NOT NULL,
      takenAt INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS room_photos ON photos(room,id DESC);
    CREATE TABLE IF NOT EXISTS accounts(
      handle TEXT PRIMARY KEY, salt BLOB NOT NULL, hash BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS teams(
      room TEXT PRIMARY KEY REFERENCES rooms(code), kind TEXT NOT NULL
    );
  `)
  const create = db.prepare('INSERT OR IGNORE INTO rooms VALUES(?, ?)')
  const exists = db.prepare('SELECT code FROM rooms WHERE code=?')
  const team = db.prepare('SELECT kind FROM teams WHERE room=?').pluck()
  const register = db.prepare('INSERT OR IGNORE INTO accounts VALUES(?,?,?)')
  const account = db.prepare('SELECT salt,hash FROM accounts WHERE handle=?')
  const tickets = db.prepare('SELECT kind FROM tickets WHERE room=? AND until>?').pluck()
  const ticket = db.prepare('INSERT OR REPLACE INTO tickets VALUES(?,?,?)')
  const save = db.prepare('INSERT INTO photos(room,caption,data,takenAt) VALUES(?,?,?,?)')
  const photos = db.prepare(
    'SELECT id,caption,data,takenAt FROM photos WHERE room=? ORDER BY id DESC LIMIT 6 OFFSET ?'
  )
  return {
    friends: openFriends(db),
    register: (handle: string, salt: Buffer, hash: Buffer) => register.run(handle, salt, hash).changes === 1,
    account: (handle: string) => account.get(handle) as { salt: Buffer; hash: Buffer } | undefined,
    team: (code: string) => team.get(code) as Team | undefined,
    create(kind?: Team) {
      let code: string
      do {
        code = kind
          ? randomBytes(16).toString('hex').toUpperCase()
          : Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
      } while (!create.run(code, Date.now()).changes)
      if (kind) db.prepare('INSERT INTO teams VALUES(?,?)').run(code, kind)
      return code
    },
    exists: (code: string) => !!exists.get(code),
    unlocked(code: string) {
      const active = tickets.all(code, Date.now())
      return landmarks.filter((kind) => active.includes(kind) || active.includes('pass'))
    },
    unlock(code: string, kind: Landmark | 'pass') {
      ticket.run(code, kind, Date.now() + (kind === 'pass' ? 30 : 1) * 86_400_000)
    },
    save(code: string, caption: string, data: string) {
      save.run(code, caption, data, Date.now())
    },
    photos: (code: string, page: number) => photos.all(code, page * 6) as Photo[],
    close: () => db.close(),
  }
}
