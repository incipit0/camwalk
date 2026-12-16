import { useRef, useEffect, useState, Suspense, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { Physics } from '@react-three/rapier'
import { WorldModel } from './three/WorldModel'
import { DroppedItems } from './three/MarketLife'
import { Footprints, Plus, Settings, UserRound, View } from 'lucide-react'
import { type Player, type Pose, type Room } from '@camwalk/shared'
import { type Connection } from './App'
import type { CameraPreferences } from './CameraSettings'
import { chime } from './sound'
import { Avatar, type Effects } from './three/Characters'
import type { Travel } from './three/navigation'
import { Pilot, type Pad } from './three/Pilot'
import type { Place } from './three/layout'
import { Rain } from './three/Environment'
import { Optics } from './three/Optics'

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
  preferences: CameraPreferences
  settings: () => void
  canvas: MutableRefObject<HTMLCanvasElement | null>
  interact: (place: Place) => void
  localMove: (p: Pose) => void
}
const noEffects = () => ({ bell: -Infinity, sip: -Infinity, sparkle: -Infinity })

function Visitor({
  player,
  socket,
  pose,
  third,
  hudHidden,
}: {
  hudHidden: boolean
  player: Player
  socket: Connection
  pose?: MutableRefObject<Pose>
  third: MutableRefObject<number>
}) {
  const remote = useRef<Pose>({ ...player }),
    target = useRef<Pose>(player)
  const ages = useRef<Effects>(noEffects())
  useEffect(() => {
    target.current = player
  }, [player])
  useEffect(() => {
    const moved = (id: string, p: Pose) => {
      if (player.id === id) target.current = p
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
    socket.on('effect', effect)
    socket.on('moved', moved)
    return () => {
      socket.off('effect', effect)
      socket.off('moved', moved)
    }
  }, [socket, player.id])
  useFrame((_, dt) => {
    if (pose) return
    const p = remote.current,
      to = target.current
    const blend = Math.hypot(p.x - to.x, p.z - to.z) > 5 ? 1 : 1 - Math.exp(-15 * dt)
    for (const key of ['x', 'y', 'z', 'pitch'] as const) p[key] = MathUtils.lerp(p[key], to[key], blend)
    const d = to.yaw - p.yaw
    p.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * blend
    p.bodyYaw = to.bodyYaw ?? to.yaw
    p.seated = to.seated
  }, -2)
  return (
    <Avatar
      player={player}
      pose={pose ?? remote}
      local={!!pose}
      third={third}
      ages={ages}
      hudHidden={hudHidden}
    />
  )
}

const renderer = {
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
} as const
const camera = { near: 0.08, far: 310, fov: 75 }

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
  preferences,
  settings,
  canvas,
  interact,
  localMove,
}: WorldProps) {
  const { comfort, sensitivity } = preferences
  const pose = useRef<Pose>({ ...me, bodyYaw: me.bodyYaw ?? me.yaw })
  const third = useRef(1)
  const [follow, setFollow] = useState(true)
  useEffect(() => {
    if (comfort) setFollow(true)
  }, [comfort])
  const [capture, lock] = useState<'idle' | 'locked' | 'unavailable'>('idle')
  const [zoom, setZoom] = useState(1)
  const [target, show] = useState<Place>()
  const pad = useRef<Pad>({ x: 0, z: 0, jump: false, use: false })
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
      <Canvas
        gl={renderer}
        camera={camera}
        dpr={[1, 1.5]}
        flat
        shadows
        onCreated={({ gl }) => {
          canvas.current = gl.domElement
        }}
      >
        <Optics />
        <Suspense fallback={null}>
          <Physics gravity={[0, -20, 0]} timeStep={1 / 60} updatePriority={-2} colliders={false}>
            <WorldModel night={night} rain={rain}>
              <DroppedItems socket={socket} />
              {rain && <Rain />}
              <Pilot
                {...{ travel, finishTravel }}
                walkingSpeed={preferences.walkingSpeed}
                centred={preferences.centred}
                paused={paused}
                notify={notify}
                {...{ socket, pose, third, follow, toggle, pad, lock, show, localMove, interact }}
                sensitivity={(sensitivity / 100) * (comfort ? 0.6 : 1)}
                onZoom={setZoom}
              />
              {[...room.members, ...nearby].map((p) => (
                <Visitor
                  key={p.id}
                  player={p}
                  socket={socket}
                  third={third}
                  hudHidden={hudHidden}
                  pose={p.id === me.id ? pose : undefined}
                />
              ))}
            </WorldModel>
          </Physics>
        </Suspense>
      </Canvas>
      {!paused && !hudHidden && (
        <>
          <div className={'reticle' + (target ? ' aimed' : '')} aria-hidden="true">
            <Plus className="reticle-outline" strokeWidth={6} size={20} />
            <Plus strokeWidth={3} size={20} />
          </div>
          {target && (
            <button
              className="action primary prompt"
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
            <span className="control-tip" role="status">
              {zoom > 1
                ? zoom.toFixed(1) + '× · Wheel to zoom · 0 to reset'
                : capture === 'unavailable'
                  ? 'Drag or arrows to look · Wheel to zoom'
                  : capture === 'locked'
                    ? 'Wheel to zoom · Esc for cursor · V for view'
                    : 'Click scene to look · Esc for cursor · V for view'}
            </span>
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
          <button
            className="tool jump"
            title="Jump"
            onPointerDown={() => {
              pad.current.jump = true
            }}
          >
            <Footprints />
          </button>
        </>
      )}
    </div>
  )
}
