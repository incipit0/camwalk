import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { Express } from 'express'
import { OAuth2Client } from 'google-auth-library'
import type { openStore } from './store'

type Session = { playerId: string; handle: string; expires: number }
function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (err, hash) =>
      err ? reject(err) : resolve(hash)
    )
  )
}

export function accounts(app: Express, db: ReturnType<typeof openStore>) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const google = clientId && new OAuth2Client(clientId)
  const sessions = new Map<string, Session>()
  const attempts = new Map<string, { until: number; count: number }>()
  let pending = 0
  function lookup(token: unknown) {
    const session = typeof token === 'string' && sessions.get(token)
    return session && session.expires > Date.now() ? session : undefined
  }
  app.use('/api/session', (_, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.get('/api/session', (req, res) => {
    const session = lookup(req.get('authorization')?.replace(/^Bearer /, ''))
    res.json({ clientId, handle: session?.handle, playerId: session?.playerId })
  })
  app.delete('/api/session', (req, res) => {
    sessions.delete(req.get('authorization')?.replace(/^Bearer /, '') ?? '')
    res.sendStatus(204)
  })
  app.post('/api/session', async (req, res) => {
    const fail = (status: number, error: string) => {
      res.status(status).json({ error })
    }
    const now = Date.now()
    for (const [key, s] of sessions) if (s.expires <= now) sessions.delete(key)
    for (const [key, a] of attempts) if (a.until <= now) attempts.delete(key)
    const ip = req.ip ?? ''
    const limit = attempts.get(ip) ?? { until: now + 60_000, count: 0 }
    attempts.set(ip, limit)
    if (++limit.count > 20 || pending >= 4) return fail(429, 'Too many attempts. Try again in a minute.')
    pending++
    try {
      const { credential, username, password, create } = req.body ?? {}
      let subject: string, handle: string
      if (typeof credential === 'string') {
        if (!google) return fail(400, 'Google sign-in is not configured.')
        const ticket = await google.verifyIdToken({ idToken: credential, audience: clientId })
        const payload = ticket.getPayload()
        if (!payload?.sub) return fail(401, 'Google sign-in failed.')
        subject = 'google:' + payload.sub
        handle = payload.given_name || 'Google user'
      } else {
        if (typeof username !== 'string' || !/^[a-z0-9_-]{3,24}$/i.test(username.trim()))
          return fail(400, 'Use 3–24 letters, numbers, underscores or hyphens for the username.')
        if (typeof password !== 'string' || password.length < 12 || password.length > 128)
          return fail(400, 'Use a password with 12–128 characters.')
        handle = username.trim().toLowerCase()
        subject = 'local:' + handle
        const account = db.account(handle)
        const salt = create === true || !account ? randomBytes(16) : account.salt
        const hash = await derive(password, salt)
        if (create === true) {
          if (!db.register(handle, salt, hash)) return fail(409, 'That username is taken.')
        } else if (!account || !timingSafeEqual(account.hash, hash)) {
          return fail(401, 'Incorrect username or password.')
        }
      }
      const token = randomBytes(32).toString('hex')
      const playerId = db.friends.id(subject)
      sessions.set(token, { playerId, handle, expires: Date.now() + 86_400_000 })
      res.json({ token, handle, playerId })
    } catch {
      fail(401, 'Could not sign in. Please try again.')
    } finally {
      pending--
    }
  })
  return lookup
}
