import type { Server, Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@camwalk/shared'
import type { openFriends } from './friends'

type Grace = { token: string; timer: NodeJS.Timeout }

export function friendPresence(
  io: Server<ClientEvents, ServerEvents>,
  friends: Pick<ReturnType<typeof openFriends>, 'contacts' | 'invisible' | 'setInvisible'>
) {
  const room = (id: string) => 'friends:' + id
  const connected = (id: string) => io.sockets.adapter.rooms.has(room(id))
  // A visible player is connected (null) or briefly waiting for their last tab to reconnect.
  const visible = new Map<string, Grace | null>()
  const online = (id: string) => visible.has(id)
  const changed = (id: string) => io.to(room(id)).emit('friendsChanged')

  function publish(id: string, show: boolean) {
    const previous = online(id)
    clearTimeout(visible.get(id)?.timer)
    if (show) visible.set(id, null)
    else visible.delete(id)
    if (previous !== show) for (const friend of friends.contacts(id)) changed(friend)
  }

  function setInvisible(id: string, value: boolean) {
    if (!friends.setInvisible(id, value)) return
    publish(id, !value && connected(id))
    changed(id)
  }

  function subscribe(socket: Socket<ClientEvents, ServerEvents>, id: string) {
    const token = socket.handshake.auth.session
    socket.join('session:' + token)
    // Invisible players still receive messages, invitations and their own preference updates.
    socket.join(room(id))
    publish(id, !friends.invisible(id))
    socket.once('disconnect', () => {
      if (connected(id) || !online(id)) return
      const timer = setTimeout(() => publish(id, false), 1500).unref()
      visible.set(id, { token, timer })
    })
  }

  function endSession(id: string, token: string) {
    io.in('session:' + token).disconnectSockets()
    if (visible.get(id)?.token === token) publish(id, false)
  }

  function close() {
    for (const grace of visible.values()) clearTimeout(grace?.timer)
    visible.clear()
  }
  return { subscribe, online, changed, setInvisible, endSession, close }
}
