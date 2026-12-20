import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  PackageOpen,
  CloudRain,
  Globe2,
  MapPin,
  Moon,
  Sun,
  MessageCircle,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  zones,
  type PipGaze,
  type Pose,
  type TeleportPhase,
  type Player,
  type Room,
  type Chat,
  type MarketStall,
} from '@camwalk/shared'
import { type Connection } from './App'
import { World } from './World'
import { CameraSettings, loadCameraPreferences } from './CameraSettings'
import { onSidneyStreet } from './three/SidneyPaving'
import { nearbyStreet } from './three/streetPlan'
import { pinGap } from './geo/arrival'
import {
  exteriorEntrances,
  resolveWaypoint,
  travelIntent,
  walkingRoute,
  type Waypoint,
} from './geo/walkingRoute'
import type { Leader, Travel } from './three/navigation'
import { travelTransition, TravelTransition } from './travelTransition'
import { travelEffect } from './travelEffect'
import { CityMap } from './CityMap'
import { MarketMenu, servingLabel } from './MarketMenu'
import { Bell } from './Dialogs'
import { PipPanel } from './PipPanel'
import { usePip } from './usePip'
import { Friends } from './Friends'
import { HelpButton, HelpDialog } from './ProjectLinks'
import type { Place } from './three/layout'
import { audioContext } from './sound'
import { servingCue, servingSound } from './audio/servingSound'
import { streetSound, type Listening } from './audio/streetSound'
import { tipCoins } from './three/life/tipCoins'
import { StreetConditions } from './three/life/conditions'
import { useVoice, VoiceControls, VoiceSettings } from './voice'
import './walk.css'
import './survey.css'

const streetName = (p: Pose) => (p.punt ? 'River Cam' : onSidneyStreet(p) ? 'Sidney Street' : nearbyStreet(p))

type Props = {
  room: Room
  me: Player
  meet?: string
  nearby: Player[]
  onlineCount: number
  sound: boolean
  onSound: () => void
  socket: Connection
  switchTeam: (id: string) => Promise<void>
}
type Overlay = 'guide' | 'chat' | 'settings' | 'voice' | 'friends' | 'help' | MarketStall | null
export function Walk({ room, me, meet, nearby, onlineCount, sound, onSound, socket, switchTeam }: Props) {
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const [preferences, setPreferences] = useState(loadCameraPreferences)
  const [waypoint, setWaypoint] = useState<Waypoint>()
  const tripId = useRef(0)
  const [travel, setTravel] = useState<Travel | null>(null)
  const following = useRef<Leader | 'pending'>()
  const [night, setNight] = useState(false)
  const [rain, setRain] = useState(false)
  const [open, setOpen] = useState<Overlay>(null)
  const [hudHidden, setHudHidden] = useState(false)
  const [toast, setToast] = useState('')
  const [chat, setChat] = useState<Chat[]>([])
  const [message, setMessage] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const timeout = useRef<number>()
  const teammates = useMemo(() => room.members.filter((p) => p.id !== me.id), [room.members, me.id])
  const waiting = !!room.lobby
  const close = () => setOpen(null)
  const voice = useVoice(socket, room, notify)
  const { muted, togglePerson } = voice
  const pipGaze = useRef<() => PipGaze>()
  const pip = usePip(socket, room, voice, pipGaze, notify, waiting || !!open || hudHidden)
  const currentPosition = useRef<Pose>(me)
  const tips = useMemo(() => tipCoins(), [room.code])
  const servedAt = useMemo(() => new Map<number, number>(), [room.code])
  const servedTo = useMemo(() => new Map<number, string>(), [room.code])
  const walkers = useMemo(() => new Map<string, RefObject<Pose>>(), [room.code])
  const weather = useMemo(
    () => ({ night, rain, listener: currentPosition, tips, servedAt, servedTo, walkers }),
    [night, rain, tips, servedAt, servedTo, walkers]
  )
  useEffect(() => tips.dispose, [tips])
  useEffect(() => {
    function served(id: number, buyer: string) {
      servedAt.set(id, Date.now() / 1000)
      servedTo.set(id, buyer)
    }
    socket.on('servedFood', served)
    return () => {
      socket.off('servedFood', served)
    }
  }, [socket, servedAt, servedTo])
  const talking = voice.speaking.size > 0 || voice.localSpeaking
  const mix = useRef<Listening>({ night, rain, talking })
  const fade = useRef<HTMLDivElement>(null)
  const effect = useMemo(
    () =>
      travelEffect(
        () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        () => {
          if (socket.connected) socket.emit('teleport', true)
          const stop = mix.current.onTeleport?.('rise')
          return () => {
            if (socket.connected) socket.emit('teleport', false)
            stop?.()
          }
        }
      ),
    [socket]
  )
  useEffect(() => {
    const observe = (id: string, phase: TeleportPhase, point: Pose) => {
      if (id === me.id || (document.hidden && phase !== 'cancel')) return
      effect.visitors.observe(id, phase, point, performance.now(), mix.current.onTeleport)
    }
    socket.on('teleport', observe)
    return () => {
      socket.off('teleport', observe)
      effect.visitors.clear()
    }
  }, [effect, socket, me.id, room.code])
  const transition = useMemo(
    () =>
      travelTransition(
        (active) => {
          const layer = fade.current
          if (!layer) return
          if (active || !effect.active) layer.replaceChildren()
          layer.toggleAttribute('data-active', active)
        },
        (pose) => {
          const visible = effect.land(currentPosition.current, pose)
          mix.current.onJump?.(pose)
          if (visible) mix.current.onTeleport?.('fall')
        },
        effect,
        (source) => {
          const layer = fade.current
          if (!layer || layer.firstChild) return
          // Copy just the final, fully lit frame while the WebGL drawing
          // buffer is still valid. Bound the temporary surface on high-DPI displays.
          const snapshot = document.createElement('canvas')
          const scale = Math.min(1, 1920 / Math.max(source.width, source.height))
          snapshot.width = Math.round(source.width * scale)
          snapshot.height = Math.round(source.height * scale)
          const context = snapshot.getContext('2d')
          if (!context) return
          context.drawImage(source, 0, 0, snapshot.width, snapshot.height)
          layer.append(snapshot)
        }
      ),
    [effect]
  )
  useEffect(() => {
    Object.assign(mix.current, { night, rain, talking })
  }, [night, rain, talking])
  useEffect(() => {
    if (sound && !waiting && typeof window.AudioContext?.prototype.createStereoPanner === 'function')
      return streetSound(audioContext(), currentPosition, mix, servedAt)
  }, [sound, waiting, servedAt])
  const cue = me.item && servingCue(me.item)
  useEffect(() => {
    if (sound && !waiting && cue && window.AudioContext) return servingSound(audioContext(), socket, me.id, cue)
  }, [sound, waiting, socket, me.id, room.code, cue])
  const [street, setStreet] = useState(() => streetName(me))
  const locationName = street || zones[me.zone]
  // Switching rooms keeps the same renderer and controls. Discard the previous
  // walk's chat and navigation, and meet the inviter exactly once.
  useEffect(() => {
    following.current = undefined
    const id = ++tripId.current
    setWaypoint(undefined)
    setChat([])
    setMessage('')
    setToast('')
    close()
    const host = room.members.find((p) => p.id === meet)
    if (host) transition.begin()
    setTravel(
      host ? { id, kind: 'teleport', label: host.name, point: [host.x, host.z], meetSlot: me.slot } : null
    )
    return () => {
      transition.effect?.clear()
      transition.reset()
    }
  }, [room.code, meet, transition])
  useEffect(() => {
    const track = (p: Pose) => {
      // A server correction can move the crew back to Mill Lane.
      if (following.current === 'pending') stopTravel()
      mix.current.onJump?.(p)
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
    transition.cancelPending()
    tripId.current++
    // Clear even a pending follow before sending a replacement. Clearing
    // from an old reply could undo the new request and defeat cycle checks.
    if (following.current) socket.emit('follow', null)
    following.current = undefined
    setTravel(null)
  }
  function follow(player: Player, mirror: boolean) {
    stopTravel()
    close()
    const id = tripId.current
    if (mirror) transition.begin()
    following.current = 'pending'
    socket.emit('follow', player.id, (pose) => {
      if (id !== tripId.current) return
      if (!pose) {
        following.current = undefined
        transition.cancelPending()
        return notify('Can’t follow this player. Check they’re still here and not following you.')
      }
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
      if (!leader || leader === 'pending' || leader.id !== id) return
      leader.pose = pose
      if (teleport && leader.mirror) {
        leader.warp = true
        if (!open && !waiting) transition.begin()
      }
    }
    socket.on('moved', track)
    return () => {
      socket.off('moved', track)
    }
  }, [socket, transition, open, waiting])
  function finishTravel(id: number, message?: string) {
    if (id !== tripId.current) return
    stopTravel()
    if (message) notify(message)
  }
  function startTravel(destination: Waypoint, kind: Travel['kind']) {
    stopTravel()
    setWaypoint(destination)
    const { x, z } = currentPosition.current
    // Commands from chat and map search can bypass the disabled Walk
    // button. Keep the selected view and let the player choose an alternative.
    if (kind === 'walk' && !walkingRoute([x, z], destination.pos).length) {
      setToast('')
      setOpen('guide')
      return
    }
    close()
    const entrance = exteriorEntrances.get(destination.name)
    const label = entrance ? entrance + ' · Exterior only' : destination.name
    if (kind === 'teleport') transition.begin()
    setTravel({ id: tripId.current, point: destination.pos, label, kind })
    if (kind === 'walk') notify('Walking to ' + label + ' · WASD to stop')
  }
  function travelRequest(text: string) {
    if (/^(?:stop walking|stop auto[- ]?walk|cancel walk)[.!]?$/i.test(text.trim())) {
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
      close()
      notify('Place not found. Press M to search the map.')
    }
    return true
  }
  function interact({ action, stall }: Place) {
    if (stall) setOpen(stall)
    if (action === 'tip') socket.emit('tip')
    if (action === 'lore') void pip.summon()
  }
  function takeServing() {
    if (!me.item || me.item.servings === 0) return
    socket.emit('sip')
  }
  useEffect(() => {
    if (waiting) return
    const onTip = (id: string) => {
      if (id === me.id) notify('You tipped the saxophonist a £1 coin')
    }
    const onChat = (line: Chat) => {
      const owner = line.pipOwner ?? line.by
      if (muted.has(owner)) return
      setChat((history) => [...history.slice(-79), line])
      if (line.pipOwner) pip.showReply(line.pipOwner, line.text)
      else if (open !== 'chat' && owner !== me.id) notify(line.name + ' · ' + line.text)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Escape') {
        if (open) close()
        else if (pip.active) pip.close()
        else if (following.current === 'pending') stopTravel()
        else setHudHidden(false)
        return
      }
      if (
        e.defaultPrevented ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable || e.target.matches('input, textarea, select')))
      )
        return
      // Pilot only receives a Travel once the server replies.
      if (!open && following.current === 'pending' && /^(Key[WASDE]|Space)$/.test(e.code)) stopTravel()
      if (!open && e.code === 'KeyH') {
        e.preventDefault()
        setHudHidden((hidden) => !hidden)
        return
      }
      const openMap = !open && (e.code === 'KeyM' || e.code === 'KeyT')
      if (openMap || (open === 'guide' && e.code === 'KeyM')) {
        e.preventDefault()
        setOpen(openMap ? 'guide' : null)
        return
      }
      if (open) return
      if (e.code === 'KeyP') {
        e.preventDefault()
        setHudHidden(false)
        void pip.toggle()
      }
      if (pip.panel?.choose && /^(Digit|Numpad)[12]$/.test(e.code)) {
        e.preventDefault()
        pip.panel.choose(e.code.endsWith('1') ? 1 : 2)
      }
      if (e.code === 'KeyF') takeServing()
      if (e.code === 'KeyG' && me.item) socket.emit('drop')
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        setOpen('chat')
      }
    }
    socket.on('tipped', onTip)
    socket.on('notice', notify)
    socket.on('chat', onChat)
    window.addEventListener('keydown', onKey)
    return () => {
      socket.off('chat', onChat)
      socket.off('tipped', onTip)
      socket.off('notice', notify)
      window.removeEventListener('keydown', onKey)
    }
  }, [socket, open, me.id, me.item, waiting, muted, pip])
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [chat, open])
  function send() {
    const text = message.trim()
    if (!text) return
    if (/^(?:\/pip\b|(?:hey\s+)?pip[!,:])/i.test(text)) {
      close()
      setHudHidden(false)
      void pip.summon()
    } else if (!travelRequest(text)) socket.emit('chat', text)
    setMessage('')
  }
  function releaseForHud(e: React.SyntheticEvent) {
    if (
      following.current === 'pending' &&
      e.target instanceof Element &&
      e.target.closest('.stick, .jump, .prompt')
    )
      stopTravel()
    if (canvas.current && document.pointerLockElement === canvas.current && e.target !== canvas.current)
      document.exitPointerLock()
  }
  return (
    <main
      className="relative exploring"
      aria-hidden={waiting || undefined}
      data-hud-hidden={hudHidden}
      onPointerDownCapture={releaseForHud}
      onClickCapture={releaseForHud}
    >
      <TravelTransition.Provider value={transition}>
        <StreetConditions.Provider value={weather}>
          <World
            pipGaze={pipGaze}
            speaking={voice.speaking}
            {...{ travel, finishTravel, hudHidden }}
            {...{ canvas, me, nearby, socket, room, rain, night, interact, preferences, notify }}
            localMove={(p) => {
              currentPosition.current = p
              setStreet(streetName(p))
              // Keep the pin if a route ends on safe ground short of the destination.
              if (waypoint && !p.punt && open !== 'guide' && !pinGap([p.x, p.z], waypoint.pos))
                setWaypoint(undefined)
            }}
            settings={() => setOpen('settings')}
            paused={waiting || !!open}
          />
        </StreetConditions.Provider>
      </TravelTransition.Provider>
      <div
        ref={fade}
        aria-hidden="true"
        className="travel-fade"
        onTransitionEnd={({ currentTarget }) => {
          if (!currentTarget.hasAttribute('data-active')) currentTarget.replaceChildren()
        }}
      />
      <header className="location">
        <button className="key" title="Travel map" onClick={() => setOpen('guide')}>
          <MapPin size={19} />
          {locationName}
        </button>
        <span className="key online-count" title="Players online across CamWalk, including you">
          <Globe2 size={17} />
          {onlineCount} online
        </span>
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
        hidden={open !== 'guide' && (hudHidden || !!open)}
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
        {me.playerId && !waiting && (
          <Friends
            playerId={me.playerId}
            socket={socket}
            room={room}
            onJoin={switchTeam}
            open={open === 'friends'}
            onOpen={() => setOpen('friends')}
            onClose={close}
            people={[...teammates, ...nearby]}
          />
        )}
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
        <button className="tool" title="Toggle game sounds" onClick={onSound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <HelpButton onClick={() => setOpen('help')} />
      </div>
      <div className="talk tools">
        <button className="key" title="Text chat" onClick={() => setOpen('chat')}>
          <MessageCircle size={21} />
          Chat
        </button>
        <VoiceControls voice={voice} open={() => setOpen('voice')} />
      </div>
      <div className="pip-launcher tools">
        <button className="key bell" aria-keyshortcuts="P" aria-expanded={pip.active} onClick={pip.toggle}>
          <Bell />
          Pip <span aria-hidden="true">(P)</span>
        </button>
      </div>
      {me.item && (
        <div className="summon tools">
          <button
            className="key item"
            aria-keyshortcuts="F"
            title={me.item.itemName}
            disabled={me.item.servings === 0}
            onClick={takeServing}
          >
            {me.item.emoji} {servingLabel(me.item)}
            <kbd aria-hidden="true">F</kbd>
          </button>
          <button
            className="tool"
            title="Drop item (G)"
            aria-label="Drop item"
            aria-keyshortcuts="G"
            onClick={() => socket.emit('drop')}
          >
            <PackageOpen size={18} />
          </button>
        </div>
      )}
      {open && typeof open === 'object' && (
        <MarketMenu stall={open} item={me.item} {...{ socket, close, notify }} />
      )}
      {open === 'settings' && <CameraSettings value={preferences} onChange={setPreferences} close={close} />}
      {open === 'help' && <HelpDialog close={close} />}
      {open === 'voice' && <VoiceSettings voice={voice} close={close} />}
      {pip.panel && <PipPanel key={pip.panel.id + pip.panel.revision} {...pip.panel} />}
      {open === 'chat' && (
        <div className="veil aside-veil chat-veil" onClick={close}>
          <section role="dialog" aria-label="Chat" className="paper panel" onClick={(e) => e.stopPropagation()}>
            <button className="close" aria-label="Close" onClick={close}>
              <X />
            </button>
            <h2>Commons chat</h2>
            <p className="fine">
              {room.team
                ? 'Chat reaches your team and nearby walkers. Only your team sees Pip’s replies.'
                : 'Nearby walkers can read your messages. Pip’s replies are private.'}
            </p>
            <div className="messages" ref={list} aria-live="polite">
              {chat
                .filter((m) => !muted.has(m.pipOwner ?? m.by))
                .map((m) => (
                  <p key={m.id}>
                    {m.by !== me.id && m.by !== 'pip' && (
                      <button
                        className="chat-mute"
                        aria-label={'Mute ' + m.name + ' for me'}
                        title="Mute voice and walk chat"
                        onClick={() => togglePerson(m.by, m.name)}
                      >
                        <VolumeX size={15} /> Mute
                      </button>
                    )}
                    <strong>{m.by === 'pip' ? '(' + m.name + ')' : m.name}</strong> {m.text}
                  </p>
                ))}
            </div>
            {muted.size > 0 && (
              <div className="chat-muted">
                {Array.from(muted, ([id, name]) => (
                  <button
                    key={id}
                    className="chat-mute"
                    aria-label={'Unmute ' + name + ' for me'}
                    title="Unmute voice and walk chat"
                    onClick={() => togglePerson(id, name)}
                  >
                    <Volume2 size={15} /> Unmute {name}
                  </button>
                ))}
              </div>
            )}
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
      {!hudHidden && toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  )
}
