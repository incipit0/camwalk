import type { PipGaze } from '@camwalk/shared'

// Only in-game context belongs in a prompt. Never store a Player, socket or microphone buffer here.
export type PipScene = {
  asker: { name: string; slot: number }
  location: string
  state: string
  view: PipGaze
  heading: number
}
type Exchange = PipScene & { question: string; answer: string }
export type PipReply = { answer: string; summary?: string }

const maxExchanges = 8
const keepRecent = 3

// One instance per unchanged walk. Compaction is part of a normal answer, so a story
// never triggers an API call and a cancelled turn cannot change the summary.
export class PipMemory {
  private summary?: string
  private recent: Exchange[] = []

  context() {
    const full = this.recent.length === maxExchanges
    return {
      summary: this.summary,
      earlier: full ? this.recent.slice(0, -keepRecent) : undefined,
      conversation: full ? this.recent.slice(-keepRecent) : this.recent,
    }
  }

  remember(scene: PipScene, question: string, reply: PipReply) {
    if (reply.summary) {
      this.summary = reply.summary
      this.recent = this.recent.slice(-keepRecent)
    }
    this.recent.push({ ...scene, question, answer: reply.answer })
    // Local stories can fill the buffer without calling the model. Keep a short
    // extract until the next AI turn folds it into the running summary.
    if (this.recent.length > maxExchanges) {
      const oldest = this.recent.shift()!
      const place = oldest.view.target || oldest.location
      const note = 'Walker ' + oldest.asker.slot + ' at ' + place + ' asked ' + oldest.question.slice(0, 80)
      this.summary = [this.summary, note + ' — ' + oldest.answer.slice(0, 100)]
        .filter(Boolean)
        .join('\n')
        .slice(-1000)
    }
  }
}
