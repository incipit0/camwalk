import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'

export type SendCode = (email: string, code: string) => Promise<void>

export function emailSender(): SendCode | undefined {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.CAMWALK_EMAIL_FROM?.trim()
  if (!key || !from) return
  return async (email, code) => {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [email],
        subject: 'Verify your CamWalk email',
        text: [
          'Your CamWalk verification code is ' + code + '.',
          'It expires in 10 minutes. Only enter it on the CamWalk sign-up screen.',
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

type Signup = { email: string; handle: string; salt: Buffer; hash: Buffer }
type Challenge = Signup & { digest: Buffer; expires: number; attempts: number }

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
  async function issue(signup: Signup, ip: string, prior?: string) {
    if (!send) return { status: 503, error: 'Email registration is unavailable. Please try again later.' }
    cleanup()
    const { handle, email, salt, hash } = signup
    if (!allow('ip:' + ip, 12) || !allow(email, 5, resendSeconds * 1000) || !allow('total', 100))
      return { status: 429, error: 'Too many code requests. Wait a while before trying again.' }
    const id = randomBytes(32).toString('hex')
    const code = randomInt(1_000_000).toString().padStart(6, '0')
    try {
      await send(email, code)
    } catch {
      return { status: 503, error: 'Couldn’t send the email. Wait a minute and try again.' }
    }
    // A failed resend must leave the original code usable. A completed signup
    // must never be resurrected by a resend that was in flight.
    if (prior && !challenges.has(prior)) return expired
    for (const [key, value] of challenges) if (value.email === email) challenges.delete(key)
    challenges.set(id, {
      handle,
      email,
      salt,
      hash,
      digest: digest(id, code),
      expires: now() + 600_000,
      attempts: 5,
    })
    return { status: 202, challenge: id, resendSeconds }
  }
  return {
    cleanup,
    issue,
    resend(id: string, ip: string) {
      cleanup()
      const signup = challenges.get(id)
      return signup ? issue(signup, ip, id) : expired
    },
    consume(id: string, code: unknown) {
      cleanup()
      const signup = challenges.get(id)
      if (!signup) return expired
      if (
        typeof code !== 'string' ||
        !/^\d{6}$/.test(code) ||
        !timingSafeEqual(signup.digest, digest(id, code))
      ) {
        if (--signup.attempts > 0) return { status: 400, error: 'Incorrect verification code. Try again.' }
        challenges.delete(id)
        return expired
      }
      challenges.delete(id)
      return { signup }
    },
  }
}
