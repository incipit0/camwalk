import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import {
  PackageOpen,
  CloudRain,
  Globe2,
  MapPin,
  Moon,
  Lock,
  Sun,
  MessageCircle,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  zones,
  rizzRange,
  type PipGaze,
  type Pose,
  type TeleportPhase,
  type Player,
  type NearbyWalker,
  type Room,
  type RizzKey,
  type ChatScope,
  type MarketStall,
} from '@camwalk/shared'
import { type Connection } from './App'
import { BlinkButton } from './BlinkButton'
import { ControllerButton, controllerButtonLabel } from './ControllerButton'
import { World } from './World'
import type { Pad } from './three/Pilot'
import type { GamepadLayout } from './three/gamepad'
import { CameraSettings, loadCameraPreferences } from './CameraSettings'
import { onSidneyStreet } from './three/SidneyPaving'
import { nearbyStreet } from './three/streetPlan'
import { onPinLevel, pinGap } from './geo/arrival'
import { exteriorEntrances, walkingRoute, type Waypoint } from './geo/walkingRoute'
import type { Leader, Travel } from './three/navigation'
import type { GroundWalk } from './three/groundWalk'
import { invitationTrip } from './three/companions'
import { travelTransition, TravelTransition } from './travelTransition'
import { travelEffect } from './travelEffect'
import { CityMap } from './CityMap'
import { MarketMenu, servingLabel } from './MarketMenu'
import { Bell } from './Dialogs'
import { PipPanel } from './PipPanel'
import { WalkChat } from './WalkChat'
import type { ChatHistory } from './chatHistory'
import { usePip } from './usePip'
import { Friends, type WalkFriends } from './Friends'
import { WalkersPanel } from './WalkersPanel'
import { HelpButton, HelpDialog } from './ProjectLinks'
import type { Place } from './three/layout'
import { audioContext } from './sound'
import { voiceVolume } from './audio/volume'
import { servingCue, servingSound } from './audio/servingSound'
import { streetSound, type Listening } from './audio/streetSound'
import { tipCoins } from './three/life/tipCoins'
import { StreetConditions } from './three/life/conditions'
import { useVoice, VoiceControls, VoiceSettings } from './voice'
import './walk.css'
import './survey.css'

const streetName = (p: Pose) => (p.punt ? 'River Cam' : onSidneyStreet(p) ? 'Sidney Street' : nearbyStreet(p))
const groundHint = 'Choose open ground to walk there.'

type Props = {
  room: Room
  me: Player
  meet?: string
  nearby: Player[]
  inRange: NearbyWalker[]
  onlineCount: number
  sound: boolean
  onSound: () => void
  socket: Connection
  chatLog: ChatHistory
  switchTeam: (id: string) => Promise<void>
}
type Overlay = 'guide' | 'chat' | 'settings' | 'voice' | 'walkers' | 'friends' | 'help' | MarketStall | null
export function Walk({
  room,
  me,
  meet,
  nearby,
  inRange,
  onlineCount,
  sound,
  onSound,
  socket,
  switchTeam,
  chatLog,
}: Props) {
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const [blinkReadyAt, setBlinkReadyAt] = useState(0)
  const [gamepadLayout, setGamepadLayout] = useState<GamepadLayout>()
  const [rizzCharge, setRizzCharge] = useState<RizzKey>()
  const pad = useRef<Pad>({
    x: 0,
    z: 0,
    jump: false,
    use: false,
    paused: !!room.lobby,
    onBlink: (readyAt) => {
      setBlinkReadyAt(readyAt)
      mix.current.onBlink?.()
    },
    onRizzStart: () => stopTravel(),
    onRizzImpact: () => mix.current.onRizz?.(),
    onRizzCharge: setRizzCharge,
  })
  const [preferences, setPreferences] = useState(loadCameraPreferences)
  const [waypoint, setWaypoint] = useState<Waypoint>()
  const tripId = useRef(0)
  const [travel, setTravel] = useState<Travel | null>(null)
  const following = useRef<Leader | 'pending'>()
  const [night, setNight] = useState(false)
  const [rain, setRain] = useState(false)
  const [open, setOpen] = useState<Overlay>(null)
  const [chatScope, setChatScope] = useState<ChatScope>('global')
  const [hudHidden, setHudHidden] = useState(false)
  const [toast, setToast] = useState('')
  const timeout = useRef<number>()
  const notify = useCallback((text: string) => {
    clearTimeout(timeout.current)
    setToast(text)
    timeout.current = window.setTimeout(() => setToast(''), 3600)
  }, [])
  const teammates = useMemo(() => room.members.filter((p) => p.id !== me.id), [room.members, me.id])
  const exclusive = !!room.exclusive
  // The public population includes this connection even on an ordinary solo walk.
  const others = Math.max(0, onlineCount - 1)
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
  const hearVoice = useSyncExternalStore(voiceVolume.subscribe, voiceVolume.audible)
  const talking = voice.localSpeaking || (hearVoice && voice.speaking.size > 0)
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
  // Switching rooms keeps the renderer and controls. Reset navigation and meet the inviter once.
  useEffect(() => {
    following.current = undefined
    const id = ++tripId.current
    setWaypoint(undefined)
    setChatScope('global')
    setToast('')
    close()
    const host = room.members.find((p) => p.id === meet)
    if (host) transition.begin()
    setTravel(host ? invitationTrip(id, me.slot, host) : null)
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
    const friend = travel?.leader ?? travel?.meet
    if (!travel || !friend) return
    if (!teammates.some((p) => p.id === friend.id)) {
      finishTravel(travel.id, travel.label + ' left the walk.')
    }
  }, [travel, teammates])
  useEffect(() => {
    function track(id: string, pose: Pose, teleport?: boolean | 'blink') {
      if (travel?.meet?.id === id) travel.meet.pose = pose
      const leader = following.current
      if (!leader || leader === 'pending' || leader.id !== id) return
      leader.pose = pose
      if (teleport === true && leader.mirror) {
        leader.warp = true
        if (!open && !waiting) transition.begin()
      }
    }
    socket.on('moved', track)
    return () => {
      socket.off('moved', track)
    }
  }, [socket, transition, open, waiting, travel?.meet])
  function finishTravel(id: number, message?: string) {
    if (id !== tripId.current) return
    stopTravel()
    if (message) notify(message)
  }
  function walkToGround(ground?: GroundWalk) {
    if (!ground) return notify(groundHint)
    setToast((current) => (current === groundHint ? '' : current))
    stopTravel()
    const { x, z } = ground.target
    // A local movement command leaves any selected map pin in place.
    setTravel({ id: tripId.current, kind: 'walk', point: [x, z], label: 'Ground', ground })
  }
  function startTravel(destination: Waypoint, kind: Travel['kind']) {
    stopTravel()
    setWaypoint(destination)
    const { x, y, z } = currentPosition.current
    // Recheck the route from the current position before closing the map.
    if (kind === 'walk' && !walkingRoute([x, z], destination.pos, y).length) {
      setToast('')
      setOpen('guide')
      return
    }
    close()
    const entrance = exteriorEntrances.get(destination.name)
    const label = entrance ? entrance + ' · Exterior only' : destination.name
    if (kind === 'teleport') transition.begin()
    setTravel({ id: tripId.current, point: destination.pos, label, kind })
    if (kind === 'walk')
      notify('Walking to ' + label + (gamepadLayout ? ' · Move the left stick to stop' : ' · WASD to stop'))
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
  function dropItem() {
    if (me.item) socket.emit('drop')
  }
  useEffect(() => {
    if (waiting) return
    const onTip = (id: string) => {
      if (id === me.id) notify('You tipped the saxophonist a £1 coin')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      setGamepadLayout(undefined)
      if (e.key === 'Escape') {
        if (open) close()
        else if (pip.active) pip.close()
        else if (following.current === 'pending') stopTravel()
        else setHudHidden(false)
        return
      }
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || e.target.matches('input, textarea, select'))
      )
        return
      // Pilot can consume movement keys before this listener runs, but
      // only receives the follow command once the server replies.
      if (!open && following.current === 'pending' && /^(Key[WASDEB]|Space)$/.test(e.code)) stopTravel()
      if (e.defaultPrevented) return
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
      if (e.code === 'KeyG') dropItem()
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        if (e.shiftKey && !room.team) return notify('Sign in to use Team chat.')
        setChatScope(e.shiftKey ? 'team' : 'global')
        setOpen('chat')
      }
    }
    socket.on('tipped', onTip)
    socket.on('notice', notify)
    window.addEventListener('keydown', onKey)
    return () => {
      socket.off('tipped', onTip)
      socket.off('notice', notify)
      window.removeEventListener('keydown', onKey)
    }
  }, [socket, open, me.id, me.item, room.team, waiting, pip])
  function send(text: string, scope: ChatScope) {
    socket.emit('chat', { text, scope, roomCode: room.code })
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
  const notification = !hudHidden && toast && (
    <div className="toast" role="status">
      {toast}
    </div>
  )
  function walkersPanel(friends?: WalkFriends) {
    // Keep the HUD notification in the modal's top layer, outside the scrolling card.
    return <WalkersPanel {...{ others, inRange, teammates, voice, friends, notification, close }} />
  }
  return (
    <main
      className="relative exploring"
      aria-hidden={waiting || undefined}
      data-gamepad={!!gamepadLayout || undefined}
      data-hud-hidden={hudHidden}
      onPointerDownCapture={(e) => {
        if (gamepadLayout) setGamepadLayout(undefined)
        releaseForHud(e)
      }}
      onPointerMoveCapture={(e) => {
        if (gamepadLayout && (e.movementX || e.movementY)) setGamepadLayout(undefined)
      }}
      onClickCapture={releaseForHud}
    >
      <TravelTransition.Provider value={transition}>
        <StreetConditions.Provider value={weather}>
          <World
            pad={pad}
            gamepadLayout={gamepadLayout}
            pipGaze={pipGaze}
            speaking={voice.speaking}
            {...{ travel, walkToGround, finishTravel, hudHidden }}
            {...{ canvas, me, nearby, socket, room, rain, night, interact, preferences, notify }}
            localMove={(p) => {
              currentPosition.current = p
              setStreet(streetName(p))
              // A path under a bridge can cross the pin without reaching the deck.
              if (
                waypoint &&
                !p.punt &&
                open !== 'guide' &&
                !pinGap([p.x, p.z], waypoint.pos) &&
                onPinLevel(p.y, waypoint.pos)
              )
                setWaypoint(undefined)
            }}
            settings={() => setOpen('settings')}
            onGamepadItem={(action) => (action === 'use' ? takeServing() : dropItem())}
            onGamepadPanel={(button) => {
              setOpen((panel) => {
                if (button === 'back')
                  return panel === 'guide' || panel === 'settings' || typeof panel === 'object' ? null : panel
                const target = button === 'map' ? 'guide' : 'settings'
                return panel === target ? null : (panel ?? target)
              })
            }}
            onGamepadTakeover={() => {
              if (following.current === 'pending') stopTravel()
            }}
            onGamepadActivity={(layout) => {
              if (layout !== gamepadLayout) setGamepadLayout(layout)
            }}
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
        {exclusive ? (
          <span className="key exclusive-badge" title="Only your team can join this walk">
            <Lock size={17} aria-hidden />
            Exclusive walk
          </span>
        ) : (
          <button
            className="key online-count"
            title={`${others} other ${others === 1 ? 'player' : 'players'} online, ${inRange.length} nearby`}
            aria-label={`${others} online, ${inRange.length} nearby`}
            aria-haspopup="dialog"
            aria-expanded={open === 'walkers'}
            onClick={() => setOpen('walkers')}
          >
            <Globe2 size={17} aria-hidden />
            {others} online
            <small aria-hidden>{inRange.length}</small>
          </button>
        )}
      </header>
      <CityMap
        pad={pad}
        gamepadLayout={gamepadLayout}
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
        team={room.team ? room : undefined}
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
            displayName={me.name}
            socket={socket}
            room={room}
            onJoin={switchTeam}
            open={open === 'friends'}
            onOpen={() => setOpen('friends')}
            onClose={close}
            people={[...teammates, ...nearby]}
            renderWalkers={open === 'walkers' ? walkersPanel : undefined}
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
        <button
          className="key"
          title="Text chat"
          aria-keyshortcuts={room.team ? 'Enter Shift+Enter' : 'Enter'}
          onClick={() => setOpen('chat')}
        >
          <MessageCircle size={21} />
          Chat
        </button>
        <VoiceControls voice={voice} open={() => setOpen('voice')} />
      </div>
      <div className="pip-launcher tools">
        {gamepadLayout && rizzCharge && !open && (
          <output className="control-tip rizz-charge">Rizz · {rizzRange[rizzCharge]} m</output>
        )}
        <BlinkButton
          readyAt={blinkReadyAt}
          gamepadLayout={gamepadLayout}
          onClick={() => {
            if (pad.current.paused) return
            if (following.current === 'pending') stopTravel()
            pad.current.blink = 'facing'
            canvas.current?.focus({ preventScroll: true })
          }}
        />
        <button className="key bell" aria-keyshortcuts="P" aria-expanded={pip.active} onClick={pip.toggle}>
          <Bell />
          Pip <kbd aria-hidden="true">P</kbd>
        </button>
      </div>
      {me.item && (
        <div className="summon tools">
          <button
            className="key item"
            aria-keyshortcuts="F"
            aria-description={
              gamepadLayout &&
              `Press ${controllerButtonLabel(gamepadLayout, 'leftBumper')} to use the held item`
            }
            title={me.item.itemName}
            disabled={me.item.servings === 0}
            onClick={takeServing}
          >
            {me.item.emoji} {servingLabel(me.item)}
            {gamepadLayout ? (
              <ControllerButton layout={gamepadLayout} face="leftBumper" />
            ) : (
              <kbd aria-hidden="true">F</kbd>
            )}
          </button>
          <button
            className="tool item-drop"
            title={gamepadLayout ? 'Drop item' : 'Drop item (G)'}
            aria-label="Drop item"
            aria-description={
              gamepadLayout &&
              `Press ${controllerButtonLabel(gamepadLayout, 'rightBumper')} to drop the held item`
            }
            aria-keyshortcuts="G"
            onClick={dropItem}
          >
            <PackageOpen size={18} />
            {gamepadLayout && (
              <ControllerButton layout={gamepadLayout} face="rightBumper" className="item-drop-binding" />
            )}
          </button>
        </div>
      )}
      {open && typeof open === 'object' && (
        <MarketMenu stall={open} item={me.item} {...{ socket, close, notify, pad, gamepadLayout }} />
      )}
      {open === 'settings' && (
        <CameraSettings
          value={preferences}
          onChange={setPreferences}
          sound={sound}
          voice={voice.enabled}
          pad={pad}
          controllerActive={!!gamepadLayout}
          close={close}
        />
      )}
      {open === 'help' && <HelpDialog close={close} exclusive={exclusive} />}
      {open === 'voice' && <VoiceSettings voice={voice} close={close} />}
      {!me.playerId && open === 'walkers' && walkersPanel()}
      {pip.panel && <PipPanel key={pip.panel.id + pip.panel.revision} {...pip.panel} />}
      {!waiting && (
        <WalkChat
          key={room.code}
          team={!!room.team}
          exclusive={exclusive}
          scope={exclusive ? 'team' : chatScope}
          setScope={setChatScope}
          open={open === 'chat'}
          captions={!open && !hudHidden && !pip.active}
          showReply={pip.showReply}
          {...{ send, close, muted, togglePerson, chatLog }}
        />
      )}
      {open !== 'walkers' && notification}
    </main>
  )
}
