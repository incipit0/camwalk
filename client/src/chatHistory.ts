import type { Chat, ChatScope } from '@camwalk/shared'

const limit = 1000
export type ChatEntry = Chat & { sequence: number; mine: boolean; receivedAt: number }
export const captionHoldMs = 5000
export const captionFadeMs = 1500

// Age messages from delivery, even while chat or another overlay is open.
export function recentCaptions(
  history: ChatEntry[],
  scope: ChatScope,
  muted: ReadonlyMap<string, string>,
  now: number
) {
  const visible: ChatEntry[] = []
  for (let i = history.length - 1; i >= 0 && visible.length < 3; i--) {
    const line = history[i]
    if (now - line.receivedAt >= captionHoldMs + captionFadeMs) break
    if (line.pipOwner || muted.has(line.by) || (scope === 'team' && line.scope !== 'team')) continue
    visible.unshift(line)
  }
  return visible
}

// One in-memory log for the session, including messages that arrive while the walk is loading.
export class ChatHistory {
  private room?: string
  private exclusive = false
  private sequence = 0
  private counts = { global: 0, team: 0 }
  lines: ChatEntry[] = []
  muted?: ReadonlyMap<string, string>
  onMessage?: (line: ChatEntry) => void

  setRoom(room?: string, exclusive = false) {
    if (room && room === this.room && exclusive === this.exclusive) return
    this.room = room
    this.exclusive = exclusive
    this.lines = room && !exclusive ? this.lines.filter((line) => line.scope === 'global') : []
    this.counts = { global: this.lines.length, team: 0 }
  }

  append(line: Chat, localId?: string) {
    if (this.muted?.has(line.pipOwner ?? line.by)) return
    const scope = line.scope ?? 'global'
    if (this.exclusive && scope !== 'team') return
    // Socket IDs change on reconnect. Remember authorship when the message arrives.
    const entry = {
      ...line,
      scope,
      sequence: ++this.sequence,
      mine: line.by === localId,
      receivedAt: performance.now(),
    }
    // Preserve arrival order across both channels, but never evict a team reply for public traffic.
    const next = [...this.lines, entry]
    if (this.counts[scope] === limit)
      next.splice(
        next.findIndex((m) => m.scope === scope),
        1
      )
    else this.counts[scope]++
    this.lines = next
    this.onMessage?.(entry)
  }
}
