import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { type ClientEvents, type Join, type Player, type Room, type ServerEvents } from '@camwalk/shared'
import { Landing } from './Landing'
import { chime, soundOn, toggleSound } from './sound'

export type Connection = Socket<ServerEvents, ClientEvents>
// Keep the landing page independent of the renderer and the physics WASM.
const Walk = lazy(() => import('./Walk').then(({ Walk }) => ({ default: Walk })))
const socket: Connection = io({ autoConnect: false })
export function App() {
  const [sound, setSound] = useState(soundOn)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [room, setRoom] = useState<Room>()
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
        info.current = { ...info.current!, room: reply.room.code }
        history.replaceState(null, '', '?room=' + reply.room.code)
        setRoom(reply.room)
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
    chime([392, 523, 659])
    info.current = options
    socket.connect()
  }
  const onSound = () => setSound(toggleSound())
  if (offline && room && !error)
    return (
      <div className="veil">
        <div className="paper panel">Reconnecting to your walk…</div>
      </div>
    )
  if (!room || !me) return <Landing {...{ sound, onSound, join, error, loading }} />
  return (
    <Suspense fallback={<Landing {...{ sound, onSound, join, error }} loading />}>
      <Walk {...{ room, me, nearby, sound, onSound, socket }} token={token.current} />
    </Suspense>
  )
}
