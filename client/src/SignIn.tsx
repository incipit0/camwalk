import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, MailCheck, X } from 'lucide-react'
import type { SavedProfile } from '@camwalk/shared'

export type SignedInPlayer = { handle: string; playerId: string; profile?: SavedProfile }
export const sessionKey = 'camwalk-session'
export function sessionHeaders() {
  return { Authorization: 'Bearer ' + (sessionStorage.getItem(sessionKey) ?? '') }
}
type GoogleID = {
  initialize: (options: { client_id: string; callback: (r: { credential: string }) => void }) => void
  renderButton: (target: HTMLElement, options: Record<string, string>) => void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleID } }
  }
}

type Step = 'login' | 'create' | 'verify' | 'link' | 'forgot' | 'reset'
const titles = {
  login: 'Team sign-in',
  create: 'Create an account',
  verify: 'Check your email',
  link: 'Connect Google',
  forgot: 'Forgot password?',
  reset: 'Reset password',
}
const actions = {
  login: 'Sign in',
  create: 'Send verification code',
  verify: 'Verify and create account',
  link: 'Connect and sign in',
  forgot: 'Send reset code',
  reset: 'Reset password',
}
const back: Record<Step, [Step, string]> = {
  login: ['create', 'New here? Create an account'],
  create: ['login', 'Already registered? Sign in'],
  verify: ['create', 'Change email or username'],
  link: ['login', 'Back to sign-in'],
  forgot: ['login', 'Back to sign-in'],
  reset: ['forgot', 'Change email address'],
}

export function SignIn({
  clientId,
  emailSignup,
  register,
  close,
  success,
}: {
  clientId?: string
  emailSignup?: boolean
  register: boolean
  close: () => void
  success: (player: SignedInPlayer) => void
}) {
  const [step, setStep] = useState<Step>(register ? 'create' : 'login')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState({ username: '', email: '' })
  const [resetEmail, setResetEmail] = useState('')
  const [passwordReset, setPasswordReset] = useState(false)
  const [challenge, setChallenge] = useState('')
  const [remaining, setRemaining] = useState(0)
  const [resent, setResent] = useState(false)
  const credential = useRef('')
  const identifier = useRef<HTMLInputElement>(null)
  const google = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const pending = useRef(false)
  const login = step === 'login'
  const create = step === 'create'
  const verify = step === 'verify'
  const link = step === 'link'
  const forgot = step === 'forgot'
  const reset = step === 'reset'
  const showGoogle = !!clientId && (login || create)
  const unavailable = (create || forgot) && emailSignup === false
  const [backStep, backLabel] = back[step]

  function navigate(next: Step, nextChallenge = '') {
    setStep(next)
    setShow(false)
    setError('')
    setResent(false)
    setPasswordReset(false)
    setChallenge(nextChallenge)
    if (next !== 'link') credential.current = ''
  }

  async function submit(data: { credential?: string; [field: string]: unknown }) {
    if (pending.current) return
    pending.current = true
    setError('')
    setPasswordReset(false)
    setBusy(true)
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      if (!dialog.current) return
      if (response.status === 202 && result.challenge) {
        navigate(data.reset ? 'reset' : 'verify', result.challenge)
        setRemaining(result.resendSeconds)
        setResent(!!data.resend)
        return
      }
      if (response.ok && data.reset && result.passwordReset) {
        navigate('login')
        setPasswordReset(true)
        return
      }
      if (result.linkRequired && data.credential) {
        credential.current = data.credential
        navigate('link')
        return
      }
      if (!response.ok || !result.token) {
        if (response.status === 410) navigate(data.reset ? 'forgot' : 'create')
        else if (verify && response.status === 409) navigate('create')
        setError(result.error || 'Sign-in failed.')
        return
      }
      sessionStorage.setItem(sessionKey, result.token)
      success({ handle: result.handle, playerId: result.playerId, profile: result.profile })
    } catch {
      setError('Can’t reach the account server. Try again in a moment.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    if (!challenge) return
    const deadline = Date.now() + remaining * 1000
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(seconds)
      if (!seconds) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [challenge])
  useEffect(() => {
    if (!clientId || !showGoogle) return
    const render = () => {
      const api = window.google?.accounts.id
      if (!api || !google.current) return
      api.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (google.current) void submit({ credential })
        },
      })
      api.renderButton(google.current, {
        type: 'standard',
        text: 'continue_with',
        shape: 'pill',
        size: 'large',
      })
    }
    if (window.google) return render()
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = render
    script.onerror = () => setError('Google is unavailable. Try again later.')
    document.head.appendChild(script)
    return () => script.remove()
  }, [clientId, showGoogle])

  return (
    <dialog className="paper panel account" aria-label="Team sign-in" ref={dialog} onCancel={close}>
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      <h2>{titles[step]}</h2>
      {passwordReset && (
        <p role="status" className="mail-note">
          Password reset. Sign in with your new password.
        </p>
      )}
      {showGoogle && <div className="google-button" ref={google} />}
      {showGoogle && !unavailable && <div className="account-divider">{create ? 'or use email' : 'or'}</div>}
      {create && unavailable && (
        <p>
          Email registration is currently unavailable.{' '}
          {clientId ? 'Continue with Google above.' : 'Try again later.'}
        </p>
      )}
      {forgot && (
        <p>
          {unavailable
            ? 'Password reset by email is currently unavailable. Try again later.'
            : 'Enter the email address you verified for your CamWalk account.'}
          {clientId && ' If you signed up with Google, go back and choose Continue with Google.'}
        </p>
      )}
      {link && (
        <p>
          This email belongs to a CamWalk account. Enter its password once to connect Google and keep your
          player ID.
        </p>
      )}
      {(verify || reset) && (
        <div className="mail-note">
          <MailCheck size={24} aria-hidden="true" />
          <p role="status">
            {reset ? (
              <>
                If <strong>{resetEmail}</strong> has a CamWalk password, check your inbox for a{' '}
                {resent && 'new '}six-digit code.
              </>
            ) : (
              <>
                {resent ? 'We sent a new code to ' : 'We sent a six-digit code to '}
                <strong>{draft.email}</strong>.
              </>
            )}{' '}
            It expires in 10 minutes.
          </p>
        </div>
      )}
      <form
        key={step}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const code = String(data.get('code') ?? '').trim()
          if ((verify || reset) && !/^[0-9]{6}$/.test(code)) return setError('Enter all six digits.')
          if (verify) return void submit({ challenge, code })
          const email = String(data.get('email') ?? '').trim()
          const username = String(data.get('username') ?? '').trim()
          const password = String(data.get('password') ?? '')
          if ((create || forgot) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return setError('Enter a valid email address.')
          if (forgot) {
            setResetEmail(email)
            return void submit({ reset: true, email })
          }
          if (create && !/^[a-z0-9_-]{3,24}$/i.test(username))
            return setError('Use 3–24 letters, numbers, underscores or hyphens for the username.')
          if (login && !username) return setError('Enter your username or email.')
          if (password.length < 12 || password.length > 128)
            return setError('Use a password with 12–128 characters.')
          if (reset) void submit({ reset: true, challenge, code, password })
          else if (link) void submit({ credential: credential.current, password })
          else if (create) {
            setDraft({ username, email })
            void submit({ username, password, create: true, email })
          } else void submit({ username, password })
        }}
      >
        {(verify || reset) && (
          <label>
            Verification code
            <input
              key={challenge}
              className="entry account-code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              maxLength={6}
              autoFocus
              required
            />
          </label>
        )}
        {!unavailable && (create || forgot) && (
          <label>
            Email address
            <input
              className="entry"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus={forgot}
              defaultValue={create ? draft.email : resetEmail}
              maxLength={254}
              required
              placeholder="you@example.com"
            />
          </label>
        )}
        {!unavailable && (login || create) && (
          <label>
            {create ? 'CamWalk username' : 'Username or email'}
            <input
              className="entry"
              ref={identifier}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              defaultValue={create ? draft.username : resetEmail}
              maxLength={create ? 24 : 254}
              required
              placeholder={create ? '3–24 letters, numbers, - or _' : 'Username or email address'}
            />
          </label>
        )}
        {reset && <input type="hidden" name="username" autoComplete="username" value={resetEmail} />}
        {!unavailable && !verify && !forgot && (
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <label htmlFor="account-password">{reset ? 'New password' : 'Password'}</label>
            <div className="password-wrap order-last w-full">
              <input
                id="account-password"
                className="entry"
                name="password"
                type={show ? 'text' : 'password'}
                placeholder={create || reset ? 'At least 12 characters' : 'Your CamWalk password'}
                autoComplete={create || reset ? 'new-password' : 'current-password'}
                autoFocus={passwordReset}
                minLength={12}
                maxLength={128}
                required
              />
              <button
                type="button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {(login || link) && (
              <button
                type="button"
                className="account-link min-h-6"
                disabled={busy}
                onClick={() => {
                  const value = identifier.current?.value.trim()
                  setResetEmail(value?.includes('@') ? value : '')
                  navigate('forgot')
                }}
              >
                Forgot password?
              </button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {!unavailable && (
          <button className="action primary" disabled={busy}>
            {busy ? 'One moment…' : actions[step]}
          </button>
        )}
      </form>
      {(verify || reset) && (
        <button
          className="account-link"
          disabled={busy || remaining > 0}
          onClick={() => void submit({ challenge, resend: true, reset })}
        >
          {remaining > 0 ? 'Resend in ' + remaining + 's' : 'Resend code'}
        </button>
      )}
      <button className="account-link" disabled={busy} onClick={() => navigate(backStep)}>
        {backLabel}
      </button>
      {reset && <p className="account-privacy">Resetting your password signs you out on all devices.</p>}
      {(login || create) && !unavailable && (
        <p className="account-privacy">
          Other walkers see your display name and player ID. Your login details stay private.
        </p>
      )}
    </dialog>
  )
}
