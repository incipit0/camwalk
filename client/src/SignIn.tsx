import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, X } from 'lucide-react'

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

export function SignIn({
  clientId,
  register,
  close,
  success,
}: {
  clientId?: string
  register: boolean
  close: () => void
  success: (name: string, playerId: string) => void
}) {
  const [create, setCreate] = useState(register)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const google = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const pending = useRef(false)
  async function submit(data: object) {
    if (pending.current) return
    pending.current = true
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      if (!dialog.current) return
      if (!response.ok || !result.token) return setError(result.error || 'Sign-in failed.')
      sessionStorage.setItem(sessionKey, result.token)
      success(result.handle, result.playerId)
    } catch {
      setError(
        ['localhost', '127.0.0.1'].includes(location.hostname)
          ? 'Can’t reach the account server. Run npm run dev from the CamWalk project folder, then retry.'
          : 'Can’t reach the account server. Try again in a moment.'
      )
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
    if (!clientId) return
    const render = () => {
      const api = window.google?.accounts.id
      if (!api || !google.current) return
      api.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (dialog.current) void submit({ credential })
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
    script.onerror = () => setError('Google is unavailable. Use a CamWalk account instead.')
    document.head.appendChild(script)
    return () => script.remove()
  }, [clientId])
  return (
    <dialog className="paper panel account" aria-label="Team sign-in" ref={dialog} onCancel={close}>
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      <h2>{create ? 'Create an account' : 'Team sign-in'}</h2>
      <p>
        {create
          ? 'No email needed. Save your password as there’s no reset option yet.'
          : 'Use your private CamWalk username. Other walkers see your display name and player ID.'}
      </p>
      {clientId && <div className="google-button" ref={google} />}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const username = String(data.get('username')).trim()
          const password = String(data.get('password'))
          if (!/^[a-z0-9_-]{3,24}$/i.test(username))
            return setError('Use 3–24 letters, numbers, underscores or hyphens for the username.')
          if (password.length < 12 || password.length > 128)
            return setError('Use a password with 12–128 characters.')
          void submit({ username, password, create })
        }}
      >
        <label>
          CamWalk username
          <input
            className="entry"
            name="username"
            autoComplete="username"
            minLength={3}
            maxLength={24}
            required
            placeholder="3–24 letters, numbers, - or _"
          />
        </label>
        <div>
          <label htmlFor="account-password">Password</label>
          <div className="password-wrap">
            <input
              id="account-password"
              className="entry"
              name="password"
              type={show ? 'text' : 'password'}
              placeholder="At least 12 characters"
              autoComplete={create ? 'new-password' : 'current-password'}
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
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="action primary" disabled={busy}>
          {busy ? 'One moment…' : create ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <button
        className="account-link"
        disabled={busy}
        onClick={() => {
          setCreate(!create)
          setShow(false)
          setError('')
        }}
      >
        {create ? 'Already registered? Sign in' : 'New here? Create an account'}
      </button>
    </dialog>
  )
}
