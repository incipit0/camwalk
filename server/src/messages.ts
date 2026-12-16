import type Database from 'better-sqlite3'
import type { Express } from 'express'
import {
  directMessageLimit,
  messageHistoryDays,
  type DirectMessage,
  type MessageHistory,
} from '@camwalk/shared'

export const messageCutoff = () => Date.now() - messageHistoryDays * 86_400_000
const pageSize = 50

export function openMessages(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender TEXT NOT NULL REFERENCES walkers(playerId),
      recipient TEXT NOT NULL REFERENCES walkers(playerId),
      text TEXT NOT NULL,
      sentAt INTEGER NOT NULL,
      readAt INTEGER,
      CHECK(sender <> recipient)
    );
    CREATE INDEX IF NOT EXISTS conversation ON messages(min(sender,recipient), max(sender,recipient), id);
    CREATE INDEX IF NOT EXISTS unread_messages ON messages(recipient,sender,sentAt) WHERE readAt IS NULL;
    CREATE INDEX IF NOT EXISTS message_expiry ON messages(sentAt);
  `)
  const accepted = db.prepare(`SELECT 1 FROM friendships WHERE accepted=1
    AND min(sender,recipient)=min(@me,@other) AND max(sender,recipient)=max(@me,@other)`)
  const history = db.prepare(`SELECT id,sender,text,sentAt FROM messages
    WHERE min(sender,recipient)=min(@me,@other) AND max(sender,recipient)=max(@me,@other)
      AND sentAt>@cutoff AND id<@before ORDER BY id DESC LIMIT @limit`)
  const insert = db.prepare(`INSERT INTO messages(sender,recipient,text,sentAt) VALUES(?,?,?,?)
    RETURNING id,sender,text,sentAt`)
  const mark = db.prepare(`UPDATE messages SET readAt=? WHERE recipient=? AND sender=?
    AND readAt IS NULL AND id<=? AND sentAt>?`)
  const expire = db.prepare('DELETE FROM messages WHERE sentAt<=?')
  return {
    allowed: (me: string, other: string) => !!accepted.get({ me, other }),
    history(me: string, other: string, before: number): MessageHistory {
      const cutoff = messageCutoff()
      const rows = history.all({ me, other, cutoff, before, limit: pageSize + 1 }) as DirectMessage[]
      return { messages: rows.slice(0, pageSize).reverse(), hasOlder: rows.length > pageSize, cutoff }
    },
    send: (me: string, other: string, text: string) => insert.get(me, other, text, Date.now()) as DirectMessage,
    markRead: (me: string, other: string, through: number) =>
      mark.run(Date.now(), me, other, through, messageCutoff()).changes,
    purge: () => expire.run(messageCutoff()).changes,
  }
}

// Mounted after the Friends authentication middleware. Never accept a sender ID from the client.
export function messageRoutes(
  app: Express,
  messages: ReturnType<typeof openMessages>,
  changed: (id: string) => void
) {
  const path = '/api/friends/:id/messages'
  const sent = new Map<string, { until: number; count: number }>()
  app.use(path, (req, res, next) => {
    if (!messages.allowed(res.locals.me, req.params.id))
      return void res.status(403).json({ error: 'You can only message current friends.' })
    next()
  })
  app.get(path, (req, res) => {
    const before = req.query.before === undefined ? Number.MAX_SAFE_INTEGER : Number(req.query.before)
    if (!Number.isSafeInteger(before) || before < 1)
      return void res.status(400).json({ error: 'Invalid message position.' })
    res.json(messages.history(res.locals.me, req.params.id, before))
  })
  app.post(path, (req, res) => {
    const me = res.locals.me as string
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
    if (!text || text.length > directMessageLimit)
      return void res.status(400).json({ error: `Enter a message of 1–${directMessageLimit} characters.` })
    const now = Date.now()
    for (const [id, rate] of sent) if (rate.until <= now) sent.delete(id)
    const rate = sent.get(me) ?? { until: now + 60_000, count: 0 }
    sent.set(me, rate)
    if (++rate.count > 40)
      return void res.status(429).json({ error: 'Please wait a minute before sending more messages.' })
    const message = messages.send(me, req.params.id, text)
    // Notify just these accounts. No message content goes over a room or lobby socket.
    changed(req.params.id)
    changed(me)
    res.status(201).json(message)
  })
  app.post(path + '/read', (req, res) => {
    const through = req.body?.through
    if (!Number.isSafeInteger(through) || through < 1)
      return void res.status(400).json({ error: 'Invalid message position.' })
    const me = res.locals.me as string
    if (messages.markRead(me, req.params.id, through)) changed(me)
    res.json({ ok: true })
  })
}
