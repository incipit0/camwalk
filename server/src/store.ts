import Database from 'better-sqlite3'
import { openFriends } from './friends'

// Drop only the known CamWalk schemas, with dependent tables before rooms.
const retired = {
  photos: 'id,room,caption,data,takenAt',
  tickets: 'room,kind,until',
  teams: 'room,kind',
  rooms: 'code,created',
}

export function openStore(filename: string) {
  const db = new Database(filename)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  const obsolete = Object.entries(retired).filter(([table, schema]) => {
    const columns = db.pragma(`table_info(${table})`) as { name: string }[]
    return columns.map((column) => column.name).join(',') === schema
  })
  if (obsolete.length) {
    db.transaction(() => {
      for (const [table] of obsolete) db.exec(`DROP TABLE ${table}`)
    })()
    db.exec('VACUUM')
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts(
      handle TEXT PRIMARY KEY, salt BLOB NOT NULL, hash BLOB NOT NULL
    );
  `)
  const register = db.prepare('INSERT OR IGNORE INTO accounts VALUES(?,?,?)')
  const account = db.prepare('SELECT salt,hash FROM accounts WHERE handle=?')
  const friends = openFriends(db)
  friends.messages.purge()
  // Reads exclude expired messages immediately, even between cleanup runs.
  const cleanup = setInterval(friends.messages.purge, 60 * 60 * 1000).unref()
  return {
    friends,
    register: (handle: string, salt: Buffer, hash: Buffer) => register.run(handle, salt, hash).changes === 1,
    account: (handle: string) => account.get(handle) as { salt: Buffer; hash: Buffer } | undefined,
    close() {
      clearInterval(cleanup)
      db.close()
    },
  }
}
