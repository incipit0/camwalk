import { sessionHeaders } from './SignIn'

export async function friendApi<T>(path = '', body?: object): Promise<T> {
  const response = await fetch('/api/friends' + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...sessionHeaders(), 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const result = await response.json().catch(() => null)
  if (!result || !response.ok) throw Error(result?.error ?? 'Friends are unavailable. Try again shortly.')
  return result
}
