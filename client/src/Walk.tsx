import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookHeart,
  PackageOpen,
  Camera,
  CloudRain,
  Globe2,
  LockKeyhole,
  MapPin,
  Moon,
  Sun,
  MessageCircle,
  Send,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { teamSize, zones, type Pose, type Player, type Room, type Chat, type PipReply } from '@camwalk/shared'
import { type Connection } from './App'
import { World } from './World'
import { CameraSettings, loadCameraPreferences } from './CameraSettings'
import { onSidneyStreet } from './three/SidneyPaving'
import { nearbyStreet } from './three/streetPlan'
import { resolveWaypoint, travelIntent, type Waypoint } from './geo/walkingRoute'
import type { Leader, Travel } from './three/navigation'
import { CityMap } from './CityMap'
import { Bell, Invite, Pip } from './Dialogs'
import { Friends } from './Friends'
import { Album, snapshot } from './Album'
import { type Place, outdoor } from './three/layout'
import { ambience, chime } from './sound'
import { useVoice } from './voice'
import './walk.css'
import './survey.css'

const streetName = (p: Pose) => (onSidneyStreet(p) ? 'Sidney Street' : nearbyStreet(p))

type Props = {
  room: Room
  me: Player
  nearby: Player[]
  sound: boolean
  onSound: () => void
  socket: Connection
  token: string
}
type Open = 'guide' | 'invite' | 'pip' | 'chat' | 'album' | 'settings' | 'friends' | null
export function Walk({ room, me, nearby, sound, onSound, socket, token }: Props) {
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const [preferences, setPreferences] = useState(loadCameraPreferences)
  const [waypoint, setWaypoint] = useState<Waypoint>()
  const [travel, setTravel] = useState<Travel | null>(null)
  const tripId = useRef(0)
  const following = useRef<Leader>()
  const [night, setNight] = useState(false)
  const [rain, setRain] = useState(false)
  const [open, setOpen] = useState<Open>(null)
  const [capture, setCapture] = useState<ReturnType<typeof snapshot>>()
  const [toast, setToast] = useState('')
  const [chat, setChat] = useState<Chat[]>([])
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const timeout = useRef<number>()
  const teammates = useMemo(() => room.members.filter((p) => p.id !== me.id), [room.members, me.id])
  const mingles = outdoor(me.zone)
  const background = rain ? 'rain' : undefined
  useEffect(() => ambience(background), [background, sound])
  const close = () => setOpen(null)
  const controls = useVoice(socket, !!room.team, (reason) => {
    notify(reason)
    setOpen('chat')
  })
  const currentPosition = useRef<Pose>(me)
  const [street, setStreet] = useState(() => streetName(me))
  const locationName = street || zones[me.zone]
  useEffect(() => {
    const track = (p: Pose) => {
      currentPosition.current = p
      setStreet(streetName(p))
    }
    socket.on('warp', track)
    return () => {
      socket.off('warp', track)
    }
  }, [socket])
  function notify(text: string) {
    clearTimeout(timeout.current)
    setToast(text)
    timeout.current = window.setTimeout(() => setToast(''), 3600)
  }
  function stopTravel() {
    tripId.current++
    if (following.current) socket.emit('follow', null)
    following.current = undefined
    setTravel(null)
  }
  function follow(player: Player, mirror: boolean) {
    stopTravel()
    close()
    const id = tripId.current
    socket.emit('follow', player.id, (pose) => {
      if (id !== tripId.current) {
        if (pose && !following.current) socket.emit('follow', null)
        return
      }
      if (!pose) return notify('Can’t follow this player. Check they’re still here and not following you.')
      // Start from the server pose, since the map refreshes at a lower frequency.
      following.current = { id: player.id, pose, slot: me.slot, mirror, warp: mirror }
      setWaypoint(undefined)
      setTravel({
        id,
        label: player.name,
        kind: 'walk',
        point: [pose.x, pose.z],
        leader: following.current,
      })
      notify('Following ' + player.name + (mirror ? ' · Teleports on' : ' · On foot'))
    })
  }
  useEffect(() => {
    const leader = travel?.leader
    if (!leader) return
    if (!teammates.some((p) => p.id === leader.id)) {
      finishTravel(travel.id, travel.label + ' left the walk.')
    }
  }, [travel, teammates])
  useEffect(() => {
    function track(id: string, pose: Pose, teleport?: boolean) {
      const leader = following.current
      if (!leader || leader.id !== id) return
      leader.pose = pose
      if (teleport && leader.mirror) leader.warp = true
    }
    socket.on('moved', track)
    return () => {
      socket.off('moved', track)
    }
  }, [socket])
  function finishTravel(id: number, message?: string) {
    if (id !== tripId.current) return
    stopTravel()
    if (message) notify(message)
  }
  function startTravel(destination: Waypoint, kind: Travel['kind']) {
    stopTravel()
    close()
    setWaypoint(destination)
    setTravel({ id: tripId.current, point: destination.pos, label: destination.name, kind })
    if (kind === 'walk') notify('Walking to ' + destination.name + ' · WASD to stop')
  }
  function travelRequest(text: string) {
    if (/^(?:\/?pip[,! ]+)?(?:stop walking|stop auto[- ]?walk|cancel walk)[.!]?$/i.test(text.trim())) {
      stopTravel()
      close()
      notify('Auto-walk stopped.')
      return true
    }
    const kind = travelIntent(text)
    if (!kind) return false
    const destination = resolveWaypoint(text)
    if (destination) startTravel(destination, kind)
    else {
      setOpen('pip')
      setReply(
        'I couldn’t match that place. Try “Walk me to Market Square” or select a point on the map with M.'
      )
    }
    return true
  }
  function interact({ action }: Place) {
    if (action === 'tea') summon()
    if (action === 'lore') summon('Tell me a local story')
  }
  useEffect(() => {
    const onChat = (line: Chat) => {
      setChat((history) => [...history.slice(-79), line])
      if (open !== 'chat' && line.by !== me.id && line.by !== 'pip') notify(line.name + ' · ' + line.text)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if ((open === null || open === 'guide') && e.code === 'KeyM' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        setOpen(open === 'guide' ? null : 'guide')
      }
      if (!open && e.code === 'KeyG' && me.item) socket.emit('drop')
      if (e.key === 'Escape') {
        close()
      }
      if (!open && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        setOpen('chat')
      }
    }
    socket.on('notice', notify)
    socket.on('chat', onChat)
    window.addEventListener('keydown', onKey)
    return () => {
      socket.off('chat', onChat)
      socket.off('notice', notify)
      window.removeEventListener('keydown', onKey)
    }
  }, [socket, open, me.id, me.item])
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [chat, open])
  async function ask(request: string) {
    if (busy || travelRequest(request)) return
    setBusy(true)
    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, request }),
      })
      if (!response.ok) throw Error()
      const { message, action }: PipReply = await response.json()
      setReply(message)
      if (action.kind === 'spawn_item') chime([659, 784, 988])
    } catch {
      setReply('Pip is on a tea break. Try again in a moment.')
    } finally {
      setBusy(false)
    }
  }
  function summon(q?: string) {
    setOpen('pip')
    setReply('')
    socket.emit('bell')
    if (q) void ask(q)
  }
  function send() {
    const text = message.trim()
    if (!text) return
    if (/^\/pip\b/i.test(text)) summon(text.slice(4).trim())
    else if (!travelRequest(text)) socket.emit('chat', text)
    setMessage('')
  }
  function photo(source?: HTMLCanvasElement) {
    const shot = source && snapshot(source, locationName)
    if (shot) chime([1100, 620], 0.12)
    setCapture(shot)
    setOpen('album')
  }
  function releaseForHud(e: React.SyntheticEvent) {
    if (canvas.current && document.pointerLockElement === canvas.current && e.target !== canvas.current)
      document.exitPointerLock()
  }
  return (
    <main className="relative exploring" onPointerDownCapture={releaseForHud} onClickCapture={releaseForHud}>
      <World
        {...{ travel, finishTravel }}
        {...{ canvas, me, nearby, socket, room, rain, night, interact, preferences, notify }}
        localMove={(p) => {
          currentPosition.current = p
          setStreet(streetName(p))
        }}
        settings={() => setOpen('settings')}
        paused={!!open}
      />
      <header className="location">
        <button className="key" title="Travel map" onClick={() => setOpen('guide')}>
          <MapPin size={19} />
          {locationName}
        </button>
        {mingles && (
          <button
            className="key"
            title="Switch visibility"
            aria-pressed={me.public}
            onClick={() => socket.emit('mingle', !me.public)}
          >
            {me.public ? <Globe2 size={17} /> : <LockKeyhole size={16} />}
            {me.public
              ? 'Public · ' +
                (nearby.length + 1 + teammates.filter((p) => p.public && p.zone === me.zone).length)
              : room.team
                ? 'Team only'
                : 'Private'}
          </button>
        )}
      </header>
      <CityMap
        waypoint={waypoint}
        walking={travel?.kind === 'walk'}
        onSelect={(p) => {
          stopTravel()
          setWaypoint(p)
        }}
        onWalk={(p) => startTravel(p, 'walk')}
        onTeleport={(p) => startTravel(p, 'teleport')}
        onStop={stopTravel}
        pose={currentPosition}
        teammates={teammates}
        onFollow={room.team ? follow : undefined}
        following={travel?.leader && travel.label}
        socket={socket}
        open={open === 'guide'}
        onOpen={() => setOpen('guide')}
        onClose={close}
        hidden={!!open && open !== 'guide'}
      />
      <div className="osm-credit">
        <a href="/reconstructions/credits.html" target="_blank" rel="noreferrer">
          Photo credits
        </a>
        {' · '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
      </div>
      <div className="utilities tools">
        {me.playerId && (
          <Friends
            playerId={me.playerId}
            socket={socket}
            open={open === 'friends'}
            onOpen={() => setOpen('friends')}
            onClose={close}
            people={[...teammates, ...nearby]}
          />
        )}
        <button className="key" title="Invite a friend" onClick={() => setOpen('invite')}>
          <UserPlus size={20} />
          {room.team ? (
            'Team · ' + room.members.length + '/' + teamSize
          ) : (
            <>
              {teammates[0]?.name ?? 'Invite'} <span>{room.code}</span>
            </>
          )}
        </button>
        <button
          className="tool"
          title="Toggle rain"
          aria-pressed={rain}
          onClick={() => {
            setRain(!rain)
          }}
        >
          <CloudRain />
        </button>
        <button
          className="tool"
          title={night ? 'Sunset' : 'Night'}
          aria-pressed={night}
          onClick={() => setNight(!night)}
        >
          {night ? <Sun /> : <Moon />}
        </button>
        <button className="tool" title="Toggle sound" onClick={onSound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
      <div className="talk tools">
        <button className="key" title="Text chat" onClick={() => setOpen('chat')}>
          <MessageCircle size={21} />
          Chat
        </button>
        {controls}
      </div>
      <div className="summon tools">
        <button className="key bell" onClick={() => summon()}>
          <Bell />
          Hey Pip!
        </button>
        {me.item && (
          <button
            className="key item"
            title={me.item.itemName}
            onClick={() => {
              socket.emit('sip')
              chime([480, 604], 0.16)
            }}
          >
            {me.item.emoji} Sip / use
          </button>
        )}
        {me.item && (
          <button
            className="tool"
            title="Drop item (G)"
            aria-label="Drop item"
            onClick={() => socket.emit('drop')}
          >
            <PackageOpen size={18} />
          </button>
        )}
      </div>
      <div className="memories tools">
        <button className="tool" title="Take a Polaroid" onClick={() => photo(canvas.current!)}>
          <Camera />
        </button>
        <button className="tool" title="Open scrapbook" onClick={() => photo()}>
          <BookHeart />
        </button>
      </div>
      {open === 'settings' && <CameraSettings value={preferences} onChange={setPreferences} close={close} />}
      {open === 'invite' && <Invite room={room} close={close} />}
      {open === 'pip' && <Pip {...{ close, busy, reply, ask }} />}
      {open === 'album' && <Album {...{ socket, capture, close, notify }} />}
      {open === 'chat' && (
        <div className="veil aside-veil chat-veil" onClick={close}>
          <section role="dialog" aria-label="Chat" className="paper panel" onClick={(e) => e.stopPropagation()}>
            <button className="close" aria-label="Close" onClick={close}>
              <X />
            </button>
            <h2>{me.public && mingles ? 'Commons chat' : 'Private chat'}</h2>
            <p className="fine">
              {me.public && mingles
                ? 'Your group and public visitors here can read new messages.'
                : 'Only your group can read new messages.'}{' '}
              Try “walk me to Market Square” or /pip tea for two.
            </p>
            <div className="messages" ref={list} aria-live="polite">
              {chat.map((m) => (
                <p key={m.id}>
                  <strong>{m.name}</strong> {m.text}
                </p>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
            >
              <input
                autoFocus
                className="entry min-w-0"
                placeholder="Say hello…"
                value={message}
                maxLength={280}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="tool shrink-0" title="Send">
                <Send size={19} />
              </button>
            </form>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  )
}
