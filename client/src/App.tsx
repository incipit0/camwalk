import { lazy, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, Join, NearbyWalker, Player, Room, ServerEvents } from '@camwalk/shared'
import { poseVersion } from '@camwalk/shared/lobby'
import { Landing, rememberGuest, sessionEndedMessage } from './Landing'
import { ChatHistory } from './chatHistory'
import { TeamLobby } from './Lobby'
import { WalkOpening } from './WalkOpening'
import { sessionKey } from './SignIn'
import { audioContext, chime, soundOn, toggleSound, voiceOn } from './sound'

export type Connection = Socket<ServerEvents, ClientEvents>
// Keep the landing page independent of the renderer and the physics WASM.
// Share the whole Vite import (including its stylesheet promise) between the
// join gesture and React, even if the socket replies before CSS has arrived.
let pendingWalk: Promise<typeof import('./Walk')> | undefined
function loadWalk() {
  return (pendingWalk ??= import('./Walk'))
}
const Walk = lazy(() => loadWalk().then(({ Walk }) => ({ default: Walk })))
const socket: Connection = io({ autoConnect: false })

function rememberWalk(join: Join, room: Room) {
  if (!room.team) return
  // The server removes empty rooms. The last walker can restart directly,
  // while teammates need the room code and resume token to reunite.
  const alone = !room.lobby && room.members.length === 1
  join.team = alone ? (room.exclusive ? 'exclusive' : 'solo') : room.team
  join.room = alone ? undefined : room.code
}

export function App() {
  const [chatLog] = useState(() => new ChatHistory())
  const [sound, setSound] = useState(soundOn)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [room, setRoom] = useState<Room>()
  const [invitedName, setInvitedName] = useState<string>()
  const [meet, setMeet] = useState<string>()
  const [keepWorld, setKeepWorld] = useState(false)
  const [nearby, setNearby] = useState<Player[]>([])
  const [inRange, setInRange] = useState<NearbyWalker[]>([])
  const [onlineCount, setOnlineCount] = useState(1)
  const [offline, setOffline] = useState(false)
  const info = useRef<Join>()
  const token = useRef('')
  const me = room?.members.find((p) => p.id === socket.id)
  useEffect(() => {
    function connected() {
      if (!info.current) return
      socket.emit('join', info.current, (reply) => {
        setKeepWorld(false)
        setLoading(false)
        if ('error' in reply) {
          setRoom(undefined)
          setError(reply.error)
          socket.disconnect()
          return
        }
        const local = reply.room.members.find((player) => player.id === socket.id)
        if (local && !local.playerId) rememberGuest(local)
        token.current = reply.token
        info.current = {
          ...info.current!,
          invitation: undefined,
          invitePlayerId: undefined,
          resume: reply.token,
        }
        rememberWalk(info.current, reply.room)
        chatLog.setRoom(reply.room.code, reply.room.exclusive)
        setRoom(reply.room)
        setInvitedName(reply.invitedName)
        setMeet(reply.meet)
        setOffline(false)
      })
    }
    socket.on('connect', connected)
    socket.on('chat', (line) => chatLog.append(line, socket.id))
    socket.on('disconnect', (reason) => {
      setInRange([])
      const session = typeof socket.auth === 'object' && socket.auth.session
      // A revoked session won't reconnect. Release the walk and return to sign-in.
      if (reason === 'io server disconnect' && session) {
        if (sessionStorage.getItem(sessionKey) === session) {
          sessionStorage.removeItem(sessionKey)
          setError(sessionEndedMessage)
        }
        setLoading(false)
        leaveLobby()
        return
      }
      setOffline(true)
    })
    socket.on('connect_error', () => {
      if (!token.current) {
        setError('Can’t reach Cambridge. Try again in a moment.')
        setLoading(false)
      }
    })
    socket.on('room', (state) => {
      const local = state.members.find((p) => p.id === socket.id)
      if (info.current && local) {
        chatLog.setRoom(state.code, state.exclusive)
        info.current.zone = local.zone
        rememberWalk(info.current, state)
      }
      // The inviter may have been in the nearby list one frame earlier.
      setNearby((current) =>
        state.exclusive ? [] : current.filter((p) => !state.members.some((member) => member.id === p.id))
      )
      setRoom(state)
    })
    socket.on('onlineCount', setOnlineCount)
    socket.on('nearby', setNearby)
    socket.on('walkersInRange', setInRange)
    return () => {
      socket.off()
      socket.disconnect()
    }
  }, [chatLog])
  function join(options: Join) {
    if (!options.name) return setError('Enter a display name first.')
    // On a direct walk, fetch the renderer while sound starts and the socket
    // connects. A team can stay in the lobby without ever needing WebGL.
    if (options.team !== 'invite') {
      void loadWalk().catch(() => {
        // A failed speculative request must not poison a later join.
        pendingWalk = undefined
      })
    }
    setLoading(true)
    setError('')
    // Unlock listening on the join gesture even if the user muted game sounds.
    if (!sound && voiceOn() && window.AudioContext) void audioContext().resume()
    chime([392, 523, 659])
    chatLog.setRoom()
    info.current = options
    socket.auth = {
      poseVersion,
      session: options.team ? sessionStorage.getItem(sessionKey) : undefined,
    }
    socket.connect()
  }
  function leaveLobby() {
    info.current = undefined
    token.current = ''
    socket.disconnect()
    setNearby([])
    setOffline(false)
    setRoom(undefined)
    setKeepWorld(false)
    history.replaceState(null, '', location.pathname)
  }
  const onSound = () => setSound(toggleSound())
  async function switchTeam(invitation: string) {
    if (!room || !socket.connected) throw Error('Reconnect before joining a team.')
    // Apply the acknowledgement before any roster updates in the same polling response.
    return new Promise<void>((resolve, reject) => {
      socket.timeout(10000).emit('acceptInvite', invitation, (error, reply) => {
        if (error) return reject(Error('Couldn’t confirm the invitation. Check your connection and try again.'))
        if ('error' in reply) return reject(Error(reply.error))
        if (!room.lobby) setKeepWorld(true)
        if (reply.room.lobby || room.exclusive || reply.room.exclusive) {
          setNearby([])
          setInRange([])
        }
        chatLog.setRoom(reply.room.code, reply.room.exclusive)
        setMeet(reply.meet)
        setInvitedName(undefined)
        setRoom(reply.room)
        resolve()
      })
    })
  }
  if (offline && room && !error)
    return (
      <div className="veil">
        <div className="paper panel">Reconnecting to your walk…</div>
      </div>
    )
  // Dismiss the home invitation feed as soon as an invitation is accepted.
  if (loading && info.current?.invitation)
    return (
      <div className="veil">
        <div className="paper panel" role="status">
          Joining the team…
        </div>
      </div>
    )
  if (!room || !me) return <Landing {...{ sound, onSound, join, error, setError, loading }} />
  return (
    <>
      {room.lobby && (
        <TeamLobby
          key={room.code}
          {...{ room, me, socket, sound, onSound, switchTeam, invitedName }}
          lobby={room.lobby}
          leave={leaveLobby}
        />
      )}
      {(!room.lobby || keepWorld) && (
        <WalkOpening hidden={!!room.lobby}>
          <Walk
            {...{ room, me, meet, nearby, inRange, onlineCount, sound, onSound, socket, switchTeam, chatLog }}
          />
        </WalkOpening>
      )}
    </>
  )
}
