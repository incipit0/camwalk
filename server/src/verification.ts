import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'

export type SendCode = (email: string, code: string, purpose: 'signup' | 'reset') => Promise<void>

export function emailSender(): SendCode | undefined {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.CAMWALK_EMAIL_FROM?.trim()
  if (!key || !from) return
  return async (email, code, purpose) => {
    const reset = purpose === 'reset'
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [email],
        subject: reset ? 'Reset your CamWalk password' : 'Verify your CamWalk email',
        text: [
          reset
            ? 'Your CamWalk password reset code is ' + code + '.'
            : 'Your CamWalk verification code is ' + code + '.',
          reset
            ? 'It expires in 10 minutes. Only enter it on the CamWalk password reset screen. Never share this code.'
            : 'It expires in 10 minutes. Only enter it on the CamWalk sign-up screen.',
          'If you didn’t request this code, ignore this email.',
        ].join('\n\n'),
      }),
    })
    if (!result.ok || !(await result.json()).id) throw new Error('Mail delivery failed')
  }
}

// Accept a single mailbox, never a display name, address list or mail header.
export function normalizeEmail(value: unknown) {
  if (typeof value !== 'string') return
  const email = value.trim().toLowerCase()
  if (email.length > 254) return
  const [name, domain, extra] = email.split('@')
  if (extra !== undefined || !domain?.includes('.') || name.length > 64) return
  if (!/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+$/.test(name) || /^\.|\.\.|\.$/.test(name)) return
  if (domain.split('.').some((part) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) return
  return email
}

type Request =
  | { purpose: 'signup'; email: string; handle: string; salt: Buffer; hash: Buffer }
  | { purpose: 'reset'; email: string; account?: { handle: string; salt: Buffer } }
type Challenge = { request: Request; digest?: Buffer; expires: number; attempts: number }

const resendSeconds = 60
export function verification(send: SendCode | undefined, now: () => number) {
  const secret = randomBytes(32)
  const challenges = new Map<string, Challenge>()
  const sends = new Map<string, { count: number; until: number; next: number }>()
  const digest = (id: string, code: string) => createHmac('sha256', secret).update(id).update(code).digest()
  const expired = { status: 410, error: 'This code is no longer valid. Start again to get a new one.' }
  function cleanup() {
    const time = now()
    for (const [id, challenge] of challenges) if (challenge.expires <= time) challenges.delete(id)
    for (const [key, limit] of sends) if (limit.until <= time) sends.delete(key)
  }
  function allow(key: string, max: number, delay = 0) {
    const time = now()
    const limit = sends.get(key) ?? { until: time + 3_600_000, count: 0, next: 0 }
    if (limit.count >= max || limit.next > time) return false
    sends.set(key, { ...limit, count: limit.count + 1, next: time + delay })
    return true
  }
  async function issue(request: Request, ip: string, prior?: string) {
    if (!send) return { status: 503, error: 'Email verification is unavailable. Please try again later.' }
    cleanup()
    const { purpose, email } = request
    if (
      !allow('ip:' + ip, 12) ||
      !allow(purpose + ':' + email, 5, resendSeconds * 1000) ||
      !allow('total', 100)
    )
      return { status: 429, error: 'Too many code requests. Wait a while before trying again.' }
    const id = randomBytes(32).toString('hex')
    const code = randomInt(1_000_000).toString().padStart(6, '0')
    if (purpose === 'signup') {
      try {
        await send(email, code, purpose)
      } catch {
        return { status: 503, error: 'Couldn’t send the email. Wait a minute and try again.' }
      }
      // A failed resend leaves the first signup code usable. A completed
      // signup must never be resurrected by a resend that was in flight.
      if (prior && !challenges.has(prior)) return expired
    }
    for (const [key, value] of challenges)
      if (value.request.email === email && value.request.purpose === purpose) challenges.delete(key)
    const challenge: Challenge = { request, expires: now() + 600_000, attempts: 5 }
    challenges.set(id, challenge)
    if (purpose === 'signup') challenge.digest = digest(id, code)
    else {
      // Respond before contacting the provider. Unknown and Google-only addresses
      // get the same challenge, cooldown and guess limit, but never a valid code.
      setImmediate(async () => {
        if (!request.account) return
        try {
          await send(email, code, purpose)
          challenge.digest = digest(id, code)
        } catch {
          // Keep delivery failures indistinguishable from an ineligible address.
        }
      })
    }
    return { status: 202, challenge: id, resendSeconds }
  }
  return {
    cleanup,
    issue,
    resend(id: string, ip: string, purpose: Request['purpose']) {
      cleanup()
      const request = challenges.get(id)?.request
      return request?.purpose === purpose ? issue(request, ip, id) : expired
    },
    consume(id: string, code: unknown, purpose: Request['purpose']) {
      cleanup()
      const challenge = challenges.get(id)
      if (!challenge || challenge.request.purpose !== purpose) return expired
      if (
        typeof code !== 'string' ||
        !/^\d{6}$/.test(code) ||
        !challenge.digest ||
        !timingSafeEqual(challenge.digest, digest(id, code))
      ) {
        if (--challenge.attempts > 0) return { status: 400, error: 'Incorrect verification code. Try again.' }
        challenges.delete(id)
        return expired
      }
      challenges.delete(id)
      return { request: challenge.request }
    },
  }
}
