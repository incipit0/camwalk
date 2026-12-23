import { randomUUID } from 'node:crypto'
import { teamSize, type ConnectionEntry, type Room } from '@camwalk/shared'

type Invitation = {
  id: string
  from: string
  to: string
  room: Room
  created: number
}

// The invitation ID is bound to its recipient. A room ID cannot grant access.
export function teamInvitations(changed: (id: string) => void, now = Date.now) {
  const pending = new Map<string, Invitation>()
  const lastSent = new Map<string, number>()
  function remove(invite: Invitation) {
    pending.delete(invite.id)
    changed(invite.from)
    changed(invite.to)
  }
  function prune(room?: Room) {
    for (const invite of pending.values()) {
      if (room && invite.room !== room) continue
      const { members } = invite.room
      if (
        now() - invite.created >= 600_000 ||
        members.length >= teamSize ||
        !members.some((p) => p.playerId === invite.from) ||
        members.some((p) => p.playerId === invite.to)
      )
        remove(invite)
    }
    for (const [pair, time] of lastSent) if (now() - time >= 30_000) lastSent.delete(pair)
  }
  const timer = setInterval(prune, 15_000).unref()
  return {
    close: () => clearInterval(timer),
    roomChanged(room: Room) {
      prune(room)
      for (const invite of pending.values()) if (invite.room === room) changed(invite.to)
    },
    list(me: string, entries: ConnectionEntry[]) {
      prune()
      const friends = new Map(entries.filter((e) => e.state === 'friends').map((e) => [e.playerId, e]))
      for (const { from, to, room, id } of pending.values()) {
        const incoming = to === me && friends.get(from)
        if (incoming)
          incoming.invitation = {
            id,
            walking: !room.lobby,
            members: room.members.length,
            exclusive: room.exclusive,
          }
        const outgoing = from === me && friends.get(to)
        if (outgoing) outgoing.sentInvite = id
      }
      return entries
    },
    send(from: string, to: string, room: Room | undefined) {
      // A signed-in solo walker can invite directly into the current walk.
      if (!room?.members.some((p) => p.playerId === from)) return 'Join a walk first.'
      if (room.members.length >= teamSize) return 'Your team is full.'
      if (room.members.some((p) => p.playerId === to)) return 'Your friend is already on this team.'
      prune()
      const pair = from + ':' + to
      if (lastSent.has(pair)) return 'Wait 30 seconds before inviting this friend again.'
      for (const invite of pending.values()) {
        if (invite.from === from && invite.to === to) return 'This invitation is still pending.'
      }
      const id = randomUUID()
      pending.set(id, { id, from, to, room, created: now() })
      lastSent.set(pair, now())
      changed(to)
      changed(from)
    },
    dismiss(me: string, other: string, id: unknown) {
      const invite = typeof id === 'string' && pending.get(id)
      if (
        !invite ||
        !((invite.to === me && invite.from === other) || (invite.from === me && invite.to === other))
      )
        return false
      remove(invite)
      return true
    },
    unfriend(me: string, other: string) {
      for (const invite of pending.values()) {
        if ((invite.from === me && invite.to === other) || (invite.from === other && invite.to === me))
          remove(invite)
      }
    },
    resolve(id: unknown, me?: string) {
      if (!me || typeof id !== 'string') return
      prune()
      const invite = pending.get(id)
      return invite?.to === me ? invite : undefined
    },
  }
}
