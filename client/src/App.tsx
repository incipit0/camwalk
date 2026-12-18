import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { type ClientEvents, type Join, type Player, type Room, type ServerEvents } from '@camwalk/shared'
import { Landing } from './Landing'
import { TeamLobby } from './Lobby'
import { sessionKey } from './SignIn'
import { audioContext, chime, soundOn, toggleSound, voiceOn } from './sound'

export type Connection = Socket<ServerEvents, ClientEvents>
// Keep the landing page independent of the renderer and the physics WASM.
const Walk = lazy(() => import('./Walk').then(({ Walk }) => ({ default: Walk })))
const socket: Connection = io({ autoConnect: false })
export function App() {
  const [sound, setSound] = useState(soundOn)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [room, setRoom] = useState<Room>()
  const [invitedName, setInvitedName] = useState<string>()
  const [meet, setMeet] = useState<string>()
  const [nearby, setNearby] = useState<Player[]>([])
  const [offline, setOffline] = useState(false)
  const info = useRef<Join>()
  const token = useRef('')
  const me = room?.members.find((p) => p.id === socket.id)
  useEffect(() => {
    function connected() {
      if (!info.current) return
      socket.emit('join', info.current, (reply) => {
        setLoading(false)
        if ('error' in reply) {
          setRoom(undefined)
          setError(reply.error)
          socket.disconnect()
          return
        }
        token.current = reply.token
        info.current = {
          ...info.current!,
          invitation: undefined,
          invitePlayerId: undefined,
          room: reply.room.team ? reply.room.code : undefined,
          resume: reply.token,
        }
        setRoom(reply.room)
        setInvitedName(reply.invitedName)
        setMeet(reply.meet)
        setOffline(false)
      })
    }
    socket.on('connect', connected)
    socket.on('disconnect', () => setOffline(true))
    socket.on('connect_error', () => {
      if (!token.current) {
        setError('Can’t reach Cambridge. Try again in a moment.')
        setLoading(false)
      }
    })
    socket.on('room', (state) => {
      const local = state.members.find((p) => p.id === socket.id)
      if (info.current && local) {
        info.current.zone = local.zone
        info.current.public = local.public
        // A friend may have joined a solo walk since the initial handshake.
        if (state.team) {
          info.current.team = state.team
          info.current.room = state.code
        }
      }
      setRoom(state)
    })
    socket.on('nearby', setNearby)
    return () => {
      socket.off()
      socket.disconnect()
    }
  }, [])
  function join(options: Join) {
    if (!options.name) return setError('Enter a display name first.')
    setLoading(true)
    setError('')
    // Unlock listening on the join gesture even if the user muted game sounds.
    if (!sound && voiceOn() && window.AudioContext) void audioContext().resume()
    chime([392, 523, 659])
    info.current = options
    socket.auth = options.team ? { session: sessionStorage.getItem(sessionKey) } : {}
    socket.connect()
  }
  function leaveLobby() {
    info.current = undefined
    token.current = ''
    socket.disconnect()
    setNearby([])
    setOffline(false)
    setRoom(undefined)
    history.replaceState(null, '', location.pathname)
  }
  const onSound = () => setSound(toggleSound())
  function switchTeam(invitation: string) {
    if (!me) return
    leaveLobby()
    join({ invitation, name: me.name, coat: me.coat, public: me.public, team: 'invite' })
  }
  if (offline && room && !error)
    return (
      <div className="veil">
        <div className="paper panel">Reconnecting to your walk…</div>
      </div>
    )
  if (loading && info.current?.invitation)
    return (
      <div className="veil">
        <div className="paper panel" role="status">
          Joining the team…
        </div>
      </div>
    )
  if (!room || !me) return <Landing {...{ sound, onSound, join, error, loading }} />
  if (room.lobby)
    return (
      <TeamLobby
        {...{ room, me, socket, sound, onSound, switchTeam, invitedName }}
        lobby={room.lobby}
        leave={leaveLobby}
      />
    )
  return (
    <Suspense
      fallback={
        <div className="veil">
          <div className="paper panel" role="status">
            Opening Cambridge…
          </div>
        </div>
      }
    >
      <Walk {...{ room, me, meet, nearby, sound, onSound, socket, switchTeam }} token={token.current} />
    </Suspense>
  )
}
