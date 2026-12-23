import { randomInt } from 'node:crypto'
import type Database from 'better-sqlite3'
import type { Express } from 'express'
import type { teamInvitations } from './invitations'
import {
  coats,
  type ConnectionEntry,
  type FriendAction,
  type Profile,
  type Room,
  type SavedProfile,
  type Walker,
} from '@camwalk/shared'
import { messageCutoff, messageRoutes, openMessages } from './messages'

// Public codes have no relationship to a login, a Google subject, a session or an invite.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const defaultName = 'CamWalk player'
function newId() {
  const part = () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return part() + '-' + part()
}

export function openFriends(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS walkers(
      subject TEXT PRIMARY KEY,
      playerId TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL DEFAULT 'CamWalk player',
      coat TEXT,
      invisible INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS friendships(
      sender TEXT NOT NULL REFERENCES walkers(playerId),
      recipient TEXT NOT NULL REFERENCES walkers(playerId),
      accepted INTEGER NOT NULL DEFAULT 0,
      CHECK(sender <> recipient),
      PRIMARY KEY(sender, recipient)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS friendship_pair
      ON friendships(min(sender, recipient), max(sender, recipient));
    CREATE INDEX IF NOT EXISTS incoming_requests ON friendships(recipient);
  `)
  // Older walkers already have a public display name. Keep their IDs and
  // social data intact, leaving their unrecorded coat unset until next entry.
  const columns = db.pragma('table_info(walkers)') as { name: string }[]
  if (!columns.some((column) => column.name === 'coat')) db.exec('ALTER TABLE walkers ADD COLUMN coat TEXT')
  if (!columns.some((column) => column.name === 'invisible'))
    db.exec('ALTER TABLE walkers ADD COLUMN invisible INTEGER NOT NULL DEFAULT 0')
  const messages = openMessages(db)
  const bySubject = db.prepare('SELECT playerId FROM walkers WHERE subject=?').pluck()
  const add = db.prepare('INSERT OR IGNORE INTO walkers(subject, playerId, name) VALUES(?,?,?)')
  const save = db.prepare(`
    UPDATE walkers SET name=@name, coat=@coat
    WHERE playerId=@id AND (name<>@name OR coat IS NOT @coat)
  `)
  const profile = db.prepare<[string], { name: string; coat: string | null }>(
    'SELECT name, coat FROM walkers WHERE playerId=?'
  )
  const lookup = db.prepare('SELECT playerId, name FROM walkers WHERE playerId=?')
  const invisible = db.prepare('SELECT invisible FROM walkers WHERE playerId=?').pluck()
  const setInvisible = db.prepare(
    'UPDATE walkers SET invisible=@value WHERE playerId=@id AND invisible<>@value'
  )
  const accepted = db.prepare(`SELECT 1 FROM friendships WHERE accepted=1
    AND min(sender,recipient)=min(@me,@other) AND max(sender,recipient)=max(@me,@other)`)
  const contacts = db
    .prepare(
      `
    SELECT CASE WHEN sender=@me THEN recipient ELSE sender END
    FROM friendships WHERE accepted=1 AND (sender=@me OR recipient=@me)
  `
    )
    .pluck()
  const list = db.prepare(`
    SELECT w.playerId, w.name,
      CASE WHEN f.accepted THEN 'friends' WHEN f.sender=@me THEN 'outgoing' ELSE 'incoming' END AS state,
      CASE WHEN f.accepted THEN (
        SELECT count(*) FROM messages m WHERE m.recipient=@me AND m.sender=w.playerId
          AND m.readAt IS NULL AND m.sentAt>@cutoff
      ) ELSE 0 END AS unread
    FROM friendships f
    JOIN walkers w ON w.playerId=CASE WHEN f.sender=@me THEN f.recipient ELSE f.sender END
    WHERE f.sender=@me OR f.recipient=@me
    ORDER BY unread DESC, w.name COLLATE NOCASE, w.playerId
  `)
  // Each statement enforces who may transition a pending or confirmed relationship.
  const changes = {
    request: db.prepare('INSERT OR IGNORE INTO friendships(sender,recipient) VALUES(@me,@other)'),
    accept: db.prepare(
      'UPDATE friendships SET accepted=1 WHERE sender=@other AND recipient=@me AND accepted=0'
    ),
    decline: db.prepare('DELETE FROM friendships WHERE sender=@other AND recipient=@me AND accepted=0'),
    cancel: db.prepare('DELETE FROM friendships WHERE sender=@me AND recipient=@other AND accepted=0'),
    remove: db.prepare(`DELETE FROM friendships WHERE accepted=1 AND
      ((sender=@me AND recipient=@other) OR (sender=@other AND recipient=@me))`),
  }
  return {
    messages,
    id(subject: string): string {
      let id = bySubject.get(subject) as string | undefined
      while (!id) {
        add.run(subject, newId(), defaultName)
        id = bySubject.get(subject) as string | undefined
      }
      return id
    },
    saveProfile: (id: string, { name, coat }: Profile) => save.run({ id, name, coat }),
    profile(id: string): SavedProfile | undefined {
      const saved = profile.get(id)
      if (!saved?.name || (!saved.coat && saved.name === defaultName)) return
      const { name, coat } = saved
      return coat && Object.values(coats).includes(coat) ? { name, coat } : { name }
    },
    find: (id: string) => lookup.get(id) as Walker | undefined,
    invisible: (id: string) => invisible.get(id) === 1,
    setInvisible: (id: string, value: boolean) => setInvisible.run({ id, value: Number(value) }).changes === 1,
    isFriend: (me: string, other: string) => !!accepted.get({ me, other }),
    contacts: (me: string) => contacts.all({ me }) as string[],
    list: (me: string) => list.all({ me, cutoff: messageCutoff() }) as ConnectionEntry[],
    update: (me: string, other: string, action: FriendAction) =>
      Object.hasOwn(changes, action) && changes[action].run({ me, other }).changes === 1,
  }
}

export function friendRoutes(
  app: Express,
  friends: ReturnType<typeof openFriends>,
  lookup: (token: string) => { playerId: string } | undefined,
  presence: {
    changed: (id: string) => void
    online: (id: string) => boolean
    setInvisible: (id: string, value: boolean) => void
  },
  invites: ReturnType<typeof teamInvitations>,
  roomByCode: (code: string) => Room | undefined
) {
  const { changed, online } = presence
  const list = (me: string) => {
    const entries = friends.list(me)
    for (const entry of entries) {
      if (entry.state === 'friends') entry.online = online(entry.playerId)
    }
    return invites.list(me, entries)
  }
  const attempts = new Map<string, { until: number; count: number }>()
  app.use('/api/friends', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    const me = lookup(req.get('authorization')?.replace(/^Bearer /, '') ?? '')?.playerId
    if (!me) return void res.status(401).json({ error: 'Sign in again to manage friends.' })
    res.locals.me = me
    next()
  })
  app.get('/api/friends', (_, res) => res.json(list(res.locals.me)))
  app.get('/api/friends/visibility', (_, res) => res.json({ invisible: friends.invisible(res.locals.me) }))
  messageRoutes(app, friends.messages, friends.isFriend, changed)
  app.use('/api/friends/:id', (_, res, next) => {
    const me = res.locals.me as string
    const now = Date.now()
    for (const [id, entry] of attempts) if (entry.until <= now) attempts.delete(id)
    const rate = attempts.get(me) ?? { until: now + 60000, count: 0 }
    attempts.set(me, rate)
    if (++rate.count > 40)
      return void res.status(429).json({ error: 'Please wait a minute before trying again.' })
    next()
  })
  app.post('/api/friends/visibility', (req, res) => {
    const invisible = req.body?.invisible
    if (typeof invisible !== 'boolean')
      return void res.status(400).json({ error: 'Choose Online or Invisible.' })
    presence.setInvisible(res.locals.me, invisible)
    res.json({ invisible })
  })
  app.all('/api/friends/:id', (req, res) => {
    const me = res.locals.me as string
    const raw = req.params.id.toUpperCase().replace(/[ -]/g, '')
    const other = raw.slice(0, 4) + '-' + raw.slice(4)
    if (me === other) return void res.status(400).json({ error: 'That’s your own player ID.' })
    const person = raw.length === 8 && friends.find(other)
    if (!person) return void res.status(404).json({ error: 'No player found. Check the ID and try again.' })
    if (req.method === 'GET') return void res.json(person)
    if (req.method !== 'POST') return void res.sendStatus(405)
    const action = req.body?.action
    if (action === 'invite' || action === 'dismissInvite') {
      if (!friends.isFriend(me, other))
        return void res.status(403).json({ error: 'Only friends can exchange invitations.' })
      if (action === 'invite') {
        const error = invites.send(me, other, roomByCode(req.body.room))
        if (error) return void res.status(409).json({ error })
      } else if (!invites.dismiss(me, other, req.body.id)) {
        return void res.status(410).json({ error: 'This invitation has expired.' })
      }
      return void res.json(list(me))
    }
    if (typeof action !== 'string' || !friends.update(me, other, action as FriendAction))
      return void res.status(409).json({ error: 'That action is no longer available. Check your requests.' })
    if (action === 'remove') invites.unfriend(me, other)
    changed(other)
    changed(me)
    res.json(list(me))
  })
}
