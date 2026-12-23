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
  const friends = openFriends(db)
  // Keep the original accounts table and walker subjects intact, including on rollback.
  // A Google login linked to a password account keeps that account's local: subject.
  db.exec(`
    CREATE TABLE IF NOT EXISTS identities(
      subject TEXT PRIMARY KEY REFERENCES walkers(subject),
      email TEXT UNIQUE NOT NULL COLLATE NOCASE,
      googleSub TEXT UNIQUE
    );
  `)
  const insert = db.prepare('INSERT INTO accounts(handle,salt,hash) VALUES(?,?,?)')
  const account = db.prepare('SELECT salt,hash FROM accounts WHERE handle=?')
  const resetAccount = db.prepare<[string], { handle: string; salt: Buffer }>(`
    SELECT handle,salt FROM identities JOIN accounts ON handle=substr(subject,7)
    WHERE email=? AND substr(subject,1,6)='local:'
  `)
  const changePassword = db.prepare(`
    UPDATE accounts SET salt=?, hash=? WHERE handle=? AND salt=?
      AND EXISTS (SELECT 1 FROM identities WHERE email=? AND subject='local:' || accounts.handle)
  `)
  const byEmail = db.prepare('SELECT subject,googleSub FROM identities WHERE email=?')
  const byGoogle = db.prepare('SELECT subject FROM identities WHERE googleSub=?').pluck()
  const walker = db.prepare('SELECT 1 FROM walkers WHERE subject=?')
  const identify = db.prepare('INSERT INTO identities(subject,email,googleSub) VALUES(?,?,?)')
  const linkGoogle = db.prepare('UPDATE identities SET googleSub=? WHERE subject=? AND googleSub IS NULL')
  friends.messages.purge()
  // Reads exclude expired messages immediately, even between cleanup runs.
  const cleanup = setInterval(friends.messages.purge, 60 * 60 * 1000).unref()
  return {
    friends,
    register: db.transaction((handle: string, salt: Buffer, hash: Buffer, email: string) => {
      if (account.get(handle) || byEmail.get(email)) return false
      insert.run(handle, salt, hash)
      const subject = 'local:' + handle
      friends.id(subject)
      identify.run(subject, email, null)
      return true
    }),
    account: (handle: string) => account.get(handle) as { salt: Buffer; hash: Buffer } | undefined,
    resetAccount: (email: string) => resetAccount.get(email),
    // An in-flight reset may only replace the credentials it was issued for.
    changePassword: (email: string, account: { handle: string; salt: Buffer }, salt: Buffer, hash: Buffer) =>
      changePassword.run(salt, hash, account.handle, account.salt, email).changes === 1,
    identity: (email: string) =>
      byEmail.get(email) as { subject: string; googleSub: string | null } | undefined,
    googleSubject: (sub: string) => byGoogle.get(sub) as string | undefined,
    existingGoogle: (sub: string) => !!walker.get('google:' + sub),
    registerGoogle: db.transaction((sub: string, email: string) => {
      const subject = 'google:' + sub
      friends.id(subject)
      identify.run(subject, email, sub)
    }),
    linkGoogle: (subject: string, sub: string) => linkGoogle.run(sub, subject).changes === 1,
    close() {
      clearInterval(cleanup)
      db.close()
    },
  }
}
