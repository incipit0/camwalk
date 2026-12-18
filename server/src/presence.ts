import type { Server, Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@camwalk/shared'

// The private notification room already includes all signed-in tabs, including
// the home screen. Never broadcast a roster or put presence in a public pose.
export function friendPresence(io: Server<ClientEvents, ServerEvents>, contacts: (id: string) => string[]) {
  const room = (id: string) => 'friends:' + id
  const connected = (id: string) => io.sockets.adapter.rooms.has(room(id))
  const pending = new Map<string, NodeJS.Timeout>()
  const online = (id: string) => connected(id) || pending.has(id)
  const changed = (id: string) => io.to(room(id)).emit('friendsChanged')
  function notify(id: string) {
    for (const friend of contacts(id)) if (connected(friend)) changed(friend)
  }
  function cancel(id: string) {
    clearTimeout(pending.get(id))
    pending.delete(id)
  }
  function connect(socket: Socket<ClientEvents, ServerEvents>, id: string) {
    const first = !online(id)
    cancel(id)
    socket.join(room(id))
    if (first) notify(id)
    socket.once('disconnecting', () => {
      if (!socket.rooms.has(room(id)) || io.sockets.adapter.rooms.get(room(id))?.size !== 1) return
      // A page reload or handover between home and the walk can briefly
      // leave the account with no sockets.
      pending.set(
        id,
        setTimeout(() => {
          pending.delete(id)
          notify(id)
        }, 1500).unref()
      )
    })
  }
  function endSession(id: string, token: string) {
    if (!online(id)) return
    for (const socketId of io.sockets.adapter.rooms.get(room(id)) ?? []) {
      const socket = io.sockets.sockets.get(socketId)
      if (socket && socket.handshake.auth.session === token) {
        socket.leave(room(id))
      }
    }
    if (connected(id)) return
    cancel(id)
    notify(id)
  }
  function close() {
    for (const timer of pending.values()) clearTimeout(timer)
    pending.clear()
  }
  return { connect, online, changed, endSession, close }
}
