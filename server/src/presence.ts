import type { Server, Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@camwalk/shared'

type Presence = { token: string; timer?: NodeJS.Timeout }

// Home can receive invitations without showing the player online before
// they choose a walk. Only an accepted public walk or lobby sets presence.
export function friendPresence(io: Server<ClientEvents, ServerEvents>, contacts: (id: string) => string[]) {
  const room = (id: string) => 'friends:' + id
  // Each account can have only one active walk, even across tabs.
  const visible = new Map<string, Presence>()
  const online = (id: string) => visible.has(id)
  const changed = (id: string) => io.to(room(id)).emit('friendsChanged')
  function notify(id: string) {
    for (const friend of contacts(id)) changed(friend)
  }
  function hide(id: string) {
    clearTimeout(visible.get(id)?.timer)
    if (visible.delete(id)) notify(id)
  }
  function subscribe(socket: Socket<ClientEvents, ServerEvents>, id: string) {
    socket.join(room(id))
  }
  function show(socket: Socket<ClientEvents, ServerEvents>, id: string) {
    const first = !online(id)
    clearTimeout(visible.get(id)?.timer)
    const entry: Presence = { token: socket.handshake.auth.session }
    visible.set(id, entry)
    if (first) notify(id)
    socket.once('disconnect', () => {
      // Bridge a brief connection loss. Entering a private walk cancels
      // the grace period immediately, as does signing out.
      if (visible.get(id) === entry) entry.timer = setTimeout(() => hide(id), 1500).unref()
    })
  }
  function endSession(id: string, token: string) {
    for (const socketId of io.sockets.adapter.rooms.get(room(id)) ?? []) {
      const socket = io.sockets.sockets.get(socketId)
      if (socket && socket.handshake.auth.session === token) {
        socket.leave(room(id))
      }
    }
    if (visible.get(id)?.token === token) hide(id)
  }
  function close() {
    for (const entry of visible.values()) clearTimeout(entry.timer)
    visible.clear()
  }
  return { subscribe, show, hide, online, changed, endSession, close }
}
