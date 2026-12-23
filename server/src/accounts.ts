import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { Express } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { clientAddress } from './clientAddress'
import type { openStore } from './store'
import { emailSender, normalizeEmail, verification, type SendCode } from './verification'

type Session = { playerId: string; handle: string; expires: number }
function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (err, hash) =>
      err ? reject(err) : resolve(hash)
    )
  )
}

type GoogleUser = { sub: string; email?: string; email_verified?: boolean; given_name?: string }
export type AuthServices = {
  sendCode?: SendCode
  google?: { clientId: string; verify: (credential: string) => Promise<GoogleUser | undefined> }
  now?: () => number
}
function configuredServices(): AuthServices {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const sendCode = emailSender()
  if (!clientId) return { sendCode }
  const google = new OAuth2Client(clientId)
  return {
    sendCode,
    google: {
      clientId,
      verify: async (idToken) => (await google.verifyIdToken({ idToken, audience: clientId })).getPayload(),
    },
  }
}

const validHandle = /^[a-z0-9_-]{3,24}$/i

function validPassword(password: unknown): password is string {
  return typeof password === 'string' && password.length >= 12 && password.length <= 128
}

export function accounts(
  app: Express,
  db: ReturnType<typeof openStore>,
  services = configuredServices(),
  onEnd?: (playerId: string, token: string) => void
) {
  const { google, sendCode, now = Date.now } = services
  const codes = verification(sendCode, now)
  const sessions = new Map<string, Session>()
  async function matches(password: string, handle: string) {
    const hash = await derive(password, db.account(handle)?.salt ?? randomBytes(16))
    // A reset may have completed while scrypt was running.
    const account = db.account(handle)
    return !!account && timingSafeEqual(account.hash, hash)
  }
  function end(token: string) {
    const session = sessions.get(token)
    if (!session) return
    sessions.delete(token)
    onEnd?.(session.playerId, token)
  }
  const attempts = new Map<string, { until: number; count: number }>()
  let pending = 0
  const cleanup = setInterval(() => {
    codes.cleanup()
    const time = now()
    for (const [key, s] of sessions) if (s.expires <= time) end(key)
    for (const [key, a] of attempts) if (a.until <= time) attempts.delete(key)
  }, 60_000).unref()
  function lookup(token: unknown) {
    const session = typeof token === 'string' && sessions.get(token)
    return session && session.expires > now() ? session : undefined
  }
  app.use('/api/session', (_, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.get('/api/session', (req, res) => {
    const session = lookup(req.get('authorization')?.replace(/^Bearer /, ''))
    res.json({
      clientId: google?.clientId,
      emailSignup: !!sendCode,
      handle: session?.handle,
      playerId: session?.playerId,
      profile: session && db.friends.profile(session.playerId),
    })
  })
  app.delete('/api/session', (req, res) => {
    end(req.get('authorization')?.replace(/^Bearer /, '') ?? '')
    res.sendStatus(204)
  })
  app.post('/api/session', async (req, res) => {
    const fail = (status: number, error: string) => {
      res.status(status).json({ error })
    }
    const time = now()
    const ip = clientAddress(req)
    const previous = attempts.get(ip)
    const limit = previous && previous.until > time ? previous : { until: time + 60_000, count: 0 }
    attempts.set(ip, limit)
    if (++limit.count > 20 || pending >= 4) return fail(429, 'Too many attempts. Try again in a minute.')
    pending++
    try {
      const { credential, username, email, password, create, challenge, code, resend, reset } = req.body ?? {}
      const issued = ({ status, ...body }: { status: number; error?: string; challenge?: string }) => {
        res.status(status).json(body)
      }
      let subject: string, handle: string
      if (typeof challenge === 'string') {
        const purpose = reset === true ? 'reset' : 'signup'
        if (resend === true) return issued(await codes.resend(challenge, ip, purpose))
        if (purpose === 'reset' && !validPassword(password))
          return fail(400, 'Use a password with 12–128 characters.')
        const verified = codes.consume(challenge, code, purpose)
        if ('error' in verified) return issued(verified)
        const request = verified.request
        if (request.purpose === 'reset') {
          const { account, email } = request
          const salt = randomBytes(16)
          const hash = await derive(password, salt)
          if (!account || !db.changePassword(email, account, salt, hash))
            return fail(410, 'This code is no longer valid. Start again to get a new one.')
          const playerId = db.friends.id('local:' + account.handle)
          for (const [token, session] of sessions) if (session.playerId === playerId) end(token)
          res.json({ passwordReset: true })
          return
        }
        if (!db.register(request.handle, request.salt, request.hash, request.email))
          return fail(409, 'That username or email is already registered. Try signing in.')
        handle = request.handle
        subject = 'local:' + handle
      } else if (reset === true) {
        const address = normalizeEmail(email)
        if (!address) return fail(400, 'Enter a valid email address.')
        return issued(
          await codes.issue({ purpose: 'reset', email: address, account: db.resetAccount(address) }, ip)
        )
      } else if (typeof credential === 'string') {
        if (!google) return fail(400, 'Google sign-in is not configured.')
        const payload = await google.verify(credential).catch(() => undefined)
        const address = normalizeEmail(payload?.email)
        if (!payload?.sub || !address || payload.email_verified !== true)
          return fail(401, 'Sign in with a verified Google account.')
        const linked = db.googleSubject(payload.sub)
        const identity = db.identity(address)
        subject = linked ?? 'google:' + payload.sub
        if (!linked && !db.existingGoogle(payload.sub) && identity) {
          // A matching email alone never authorises access to an existing player.
          if (!identity.subject.startsWith('local:') || identity.googleSub)
            return fail(409, 'Use the Google account originally linked to this address.')
          if (password === undefined) {
            res.status(409).json({ linkRequired: true })
            return
          }
          if (
            typeof password !== 'string' ||
            password.length > 128 ||
            !(await matches(password, identity.subject.slice(6)))
          )
            return fail(401, 'Incorrect CamWalk password.')
          if (!db.linkGoogle(identity.subject, payload.sub)) return fail(409, 'Please sign in again.')
          subject = identity.subject
        } else if (!linked && !identity) {
          db.registerGoogle(payload.sub, address)
        }
        handle = subject.startsWith('local:') ? subject.slice(6) : payload.given_name || 'Google user'
      } else {
        const identifier = typeof username === 'string' ? username.trim().toLowerCase() : ''
        if (!validPassword(password)) return fail(400, 'Use a password with 12–128 characters.')
        if (create === true) {
          const address = normalizeEmail(email)
          if (!address) return fail(400, 'Enter a valid email address.')
          if (!validHandle.test(identifier))
            return fail(400, 'Use 3–24 letters, numbers, underscores or hyphens for the username.')
          if (!sendCode) return fail(503, 'Email registration is unavailable. Please try again later.')
          if (db.account(identifier)) return fail(409, 'That username is taken.')
          const salt = randomBytes(16)
          const hash = await derive(password, salt)
          return issued(
            await codes.issue({ purpose: 'signup', email: address, handle: identifier, salt, hash }, ip)
          )
        }
        const address = normalizeEmail(identifier || email)
        const owner = address ? db.identity(address)?.subject : undefined
        handle = validHandle.test(identifier) ? identifier : ''
        if (owner?.startsWith('local:')) handle = owner.slice(6)
        if (!(await matches(password, handle))) return fail(401, 'Incorrect username, email or password.')
        subject = 'local:' + handle
      }
      const token = randomBytes(32).toString('hex')
      const playerId = db.friends.id(subject)
      sessions.set(token, { playerId, handle, expires: now() + 86_400_000 })
      res.json({ token, handle, playerId, profile: db.friends.profile(playerId) })
    } catch {
      fail(500, 'Could not sign in. Please try again.')
    } finally {
      pending--
    }
  })
  return { lookup, close: () => clearInterval(cleanup) }
}
