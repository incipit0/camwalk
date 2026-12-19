import { useContext, useRef, useMemo, useEffect, useLayoutEffect, useState, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { PlayScene } from './three/PlayScene'
import { beginTextureDetail, updateTextureDetail } from './three/textureDetail'
import { DroppedItems } from './three/MarketLife'
import { Footprints, Plus, Settings, UserRound, View } from 'lucide-react'
import { type Player, type Pose, type Room } from '@camwalk/shared'
import { type Connection } from './App'
import type { CameraPreferences } from './CameraSettings'
import { chime } from './sound'
import { Avatar, type Effects } from './three/Characters'
import type { Travel } from './three/navigation'
import { Pilot, samplePose, type Pad } from './three/Pilot'
import type { Place } from './three/layout'
import { hireFleet, rideVisitor, type HireFleetState } from './three/life/hireFleet'
import type { PuntMode } from './three/life/selfHire'
import { StreetConditions } from './three/life/conditions'

type WorldProps = {
  travel: Travel | null
  finishTravel: (id: number, message?: string) => void
  notify: (text: string) => void
  socket: Connection
  room: Room
  me: Player
  nearby: Player[]
  rain: boolean
  night: boolean
  paused: boolean
  hudHidden: boolean
  speaking: ReadonlySet<string>
  preferences: CameraPreferences
  settings: () => void
  canvas: MutableRefObject<HTMLCanvasElement | null>
  interact: (place: Place) => void
  localMove: (p: Pose) => void
}
const noEffects = () => ({ bell: -Infinity, sip: -Infinity, sparkle: -Infinity, tip: -Infinity })

function StreetDetail() {
  useFrame(updateTextureDetail, 2)
  return null
}

function Visitor({
  player,
  socket,
  self,
  third,
  hudHidden,
  speaking,
  fleet,
}: {
  fleet: HireFleetState
  hudHidden: boolean
  speaking: boolean
  player: Player
  socket: Connection
  self?: { pose: MutableRefObject<Pose>; ages: MutableRefObject<Effects> }
  third: MutableRefObject<number>
}) {
  const remote = useRef(samplePose(player)),
    target = useRef<Pose>(player)
  const remoteAges = useRef<Effects>(noEffects())
  const ages = self?.ages ?? remoteAges
  const pose = self?.pose
  const { tips, walkers } = useContext(StreetConditions)
  // Read the same interpolated positions as the avatars. Teleports replace
  // pose.current, so keep the ref rather than a snapshot of its value.
  useEffect(() => {
    walkers?.set(player.id, pose ?? remote)
    return () => {
      walkers?.delete(player.id)
    }
  }, [walkers, player.id, pose])
  useEffect(() => {
    target.current = player
  }, [player])
  useEffect(() => {
    const moved = (id: string, p: Pose, teleport?: boolean) => {
      if (player.id !== id) return
      target.current = p
      // Even a jump across the street changes place in a single step.
      // Interpolating would slide the avatar between the two light columns.
      if (teleport) remote.current = samplePose(p)
    }
    const effect = (id: string, kind: keyof Effects) => {
      if (player.id === id) {
        const now = performance.now() / 1000
        if (kind === 'bell' && now - ages.current.bell < 6) {
          // Extend an ongoing visit without replaying the entrance or chime.
          ages.current.bell = Math.max(ages.current.bell, now - 0.25)
          return
        }
        ages.current[kind] = now
        if (kind === 'bell') chime([784, 1046, 1318])
      }
    }
    const tipped = (id: string, origin: Pose) => {
      if (id !== player.id) return
      effect(id, 'tip')
      tips?.fromPlayer(origin, ages.current.tip, !!player.item)
    }
    // Our own throw has already started on input. Only animate other
    // players from the server echo, or we would land two coins per press.
    if (!pose) socket.on('tipped', tipped)
    socket.on('effect', effect)
    socket.on('moved', moved)
    return () => {
      socket.off('tipped', tipped)
      socket.off('effect', effect)
      socket.off('moved', moved)
    }
  }, [socket, player.id, player.item, pose, ages, tips])
  useFrame((_, dt) => {
    if (pose) return
    const p = remote.current,
      to = target.current
    const blend = Math.hypot(p.x - to.x, p.z - to.z) > 5 ? 1 : 1 - Math.exp(-15 * dt)
    if (to.punt) {
      rideVisitor(p, to, fleet.hulls[to.punt.id], blend)
      return
    }
    p.punt = undefined
    for (const key of ['x', 'y', 'z', 'pitch'] as const) p[key] = MathUtils.lerp(p[key], to[key], blend)
    const d = to.yaw - p.yaw
    p.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * blend
    p.bodyYaw = to.bodyYaw ?? to.yaw
    p.seated = to.seated
  }, -1.5)
  return (
    <Avatar
      player={player}
      pose={pose ?? remote}
      local={!!pose}
      third={third}
      ages={ages}
      hudHidden={hudHidden}
      speaking={speaking}
    />
  )
}

export function World({
  travel,
  finishTravel,
  room,
  notify,
  socket,
  me,
  nearby,
  night,
  rain,
  paused,
  hudHidden,
  speaking,
  preferences,
  settings,
  canvas,
  interact,
  localMove,
}: WorldProps) {
  useLayoutEffect(beginTextureDetail, [])
  const { comfort, sensitivity } = preferences
  const pose = useRef(samplePose(me))
  const ages = useRef<Effects>(noEffects())
  const { tips } = useContext(StreetConditions)
  function activate(place: Place) {
    if (place.action === 'tip') {
      ages.current.tip = performance.now() / 1000
      tips?.fromPlayer(pose.current, ages.current.tip, !!me.item)
    }
    interact(place)
  }
  const third = useRef(1)
  const [follow, setFollow] = useState(true)
  useEffect(() => {
    if (comfort) setFollow(true)
  }, [comfort])
  const [capture, lock] = useState<'idle' | 'locked' | 'unavailable'>('idle')
  const [zoom, setZoom] = useState(1)
  const [target, show] = useState<Place>()
  const [deck, onDeck] = useState<PuntMode>()
  const fleet = useMemo(() => hireFleet(me.id), [me.id])
  useEffect(() => {
    socket.on('fleet', fleet.sync)
    socket.on('moved', fleet.moved)
    socket.emit('fleet')
    return () => {
      socket.off('fleet', fleet.sync)
      socket.off('moved', fleet.moved)
    }
  }, [socket, fleet])
  const pad = useRef<Pad>({ x: 0, z: 0, jump: false, use: false, paused })
  // The HUD and the Three canvas commit separately. Resume input as the
  // dialog leaves the DOM, even if the canvas is still drawing its last frame.
  useLayoutEffect(() => {
    pad.current.paused = paused
    pad.current.onPauseChange?.(paused)
  }, [paused])
  const toggle = () => setFollow((v) => !v)
  function stick(e: React.PointerEvent<HTMLDivElement>) {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 2 - 1,
      z = ((e.clientY - box.top) / box.height) * 2 - 1
    const scale = Math.max(1, Math.hypot(x, z))
    pad.current.x = x / scale
    pad.current.z = z / scale
    e.currentTarget.style.setProperty('--sx', pad.current.x * 28 + 'px')
    e.currentTarget.style.setProperty('--sy', pad.current.z * 28 + 'px')
  }
  return (
    <div className="world">
      <PlayScene canvas={canvas} hulls={fleet.hulls} night={night} rain={rain} suspended={!!room.lobby}>
        <StreetDetail />
        <DroppedItems socket={socket} />
        <Pilot
          {...{ travel, finishTravel }}
          walkingSpeed={preferences.walkingSpeed}
          fleet={fleet}
          onDeck={onDeck}
          centred={preferences.centred}
          notify={notify}
          {...{ socket, pose, third, follow, toggle, pad, lock, show, localMove }}
          interact={activate}
          sensitivity={(sensitivity / 100) * (comfort ? 0.6 : 1)}
          onZoom={setZoom}
        />
        {[...room.members, ...nearby].map((p) => (
          <Visitor
            key={p.id}
            player={p}
            fleet={fleet}
            socket={socket}
            third={third}
            hudHidden={hudHidden}
            speaking={speaking.has(p.id)}
            self={p.id === me.id ? { pose, ages } : undefined}
          />
        ))}
      </PlayScene>
      {!paused && !hudHidden && (
        <>
          {!deck && (
            <div className={'reticle' + (target ? ' aimed' : '')} aria-hidden="true">
              <Plus className="reticle-outline" strokeWidth={6} size={20} />
              <Plus strokeWidth={3} size={20} />
            </div>
          )}
          {target && (
            <button
              className={'action primary prompt' + (deck ? ' punt-action' : '')}
              onClick={() => {
                pad.current.use = true
              }}
            >
              <kbd>E</kbd>
              {target.label}
            </button>
          )}
          <div className="view-tools">
            <button
              className="tool"
              title="Camera settings"
              aria-label="Camera settings"
              aria-haspopup="dialog"
              onClick={settings}
            >
              <Settings />
            </button>
            <button
              className="tool"
              title={follow ? 'First person (V)' : 'Third person (V)'}
              aria-pressed={follow}
              onClick={toggle}
            >
              {follow ? <View /> : <UserRound />}
            </button>
            {deck ? (
              <div className="punt-tip control-tip" role="status">
                {deck === 'launch' ? (
                  <>
                    <span>Hold S to back out of the berth</span>
                    <span>Pull the stick down to back out of the berth</span>
                  </>
                ) : deck === 'helm' || deck === 'moor' ? (
                  <>
                    <span>W forward · S reverse · A / D to steer</span>
                    <span>Stick up / down to pole · Left / right to steer</span>
                  </>
                ) : deck === 'seated' ? (
                  'Stand up to walk on deck'
                ) : deck === 'sit' ? (
                  'Choose a side to take a seat'
                ) : deck === 'riding' ? (
                  'Walk to the cushions to sit down'
                ) : deck === 'berth' ? (
                  'Walk to the landing to step ashore'
                ) : deck === 'bow' ? (
                  'Walk past the seats to take control'
                ) : deck === 'till' ? (
                  'Return to your berth to step ashore'
                ) : (
                  'Walk to the rear deck to take control'
                )}
              </div>
            ) : (
              <span className="control-tip" role="status">
                {zoom > 1
                  ? zoom.toFixed(1) + '× · Wheel to zoom · 0 to reset'
                  : capture === 'unavailable'
                    ? 'Drag or arrows to look · Wheel to zoom'
                    : capture === 'locked'
                      ? 'Wheel to zoom · Esc for cursor · V for view'
                      : 'Click scene to look · Esc for cursor · V for view'}
              </span>
            )}
          </div>
          <div
            className="stick"
            onPointerDown={stick}
            onPointerMove={stick}
            onLostPointerCapture={(e) => {
              pad.current.x = pad.current.z = 0
              e.currentTarget.style.cssText = ''
            }}
          >
            <span />
          </div>
          {!deck && (
            <button
              className="tool jump"
              title="Jump"
              onPointerDown={() => {
                pad.current.jump = true
              }}
            >
              <Footprints />
            </button>
          )}
        </>
      )}
    </div>
  )
}
