import type { Chat } from '@camwalk/shared'

const limit = 1000
export type ChatEntry = Chat & { sequence: number; mine: boolean }

// One in-memory log for the session, including messages that arrive while the walk is loading.
export class ChatHistory {
  private room?: string
  private sequence = 0
  private counts = { global: 0, team: 0 }
  lines: ChatEntry[] = []
  muted?: ReadonlyMap<string, string>
  onMessage?: (line: ChatEntry) => void

  setRoom(room?: string) {
    if (room && room === this.room) return
    this.room = room
    this.lines = room ? this.lines.filter((line) => line.scope === 'global') : []
    this.counts = { global: this.lines.length, team: 0 }
  }

  append(line: Chat, localId?: string) {
    if (this.muted?.has(line.pipOwner ?? line.by)) return
    const scope = line.scope ?? 'global'
    // Socket IDs change on reconnect. Remember authorship when the message arrives.
    const entry = { ...line, scope, sequence: ++this.sequence, mine: line.by === localId }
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
