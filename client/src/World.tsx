import { useContext, useRef, useMemo, useEffect, useLayoutEffect, useState, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { PlayScene } from './three/PlayScene'
import { useTravelTransition } from './travelTransition'
import { useMouseHints } from './useMouseHints'
import { beginTextureDetail, updateTextureDetail } from './three/textureDetail'
import { DroppedItems } from './three/MarketLife'
import { Footprints, Plus, Settings } from 'lucide-react'
import { pipMaxMs, type PipGaze, type Player, type Pose, type Room, type ServerEvents } from '@camwalk/shared'
import { type Connection } from './App'
import type { CameraPreferences } from './CameraSettings'
import { chime } from './sound'
import { Avatar, type Effects } from './three/Characters'
import type { Travel } from './three/navigation'
import type { GroundWalk } from './three/groundWalk'
import { WalkMarker } from './three/WalkMarker'
import { BlinkEffects, type BlinkEffect } from './three/BlinkEffects'
import { RizzStars, type RizzEffect } from './three/RizzStars'
import { Pilot, samplePose, type Pad } from './three/Pilot'
import { ControllerButton, controllerButtonLabel } from './ControllerButton'
import type { GamepadItemAction, GamepadLayout, GamepadPanel } from './three/gamepad'
import type { Place } from './three/layout'
import { hireFleet, rideVisitor, type HireFleetState } from './three/life/hireFleet'
import type { PuntMode } from './three/life/selfHire'
import { StreetConditions } from './three/life/conditions'

type WorldProps = {
  pad: MutableRefObject<Pad>
  travel: Travel | null
  walkToGround: (walk?: GroundWalk) => void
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
  gamepadLayout?: GamepadLayout
  canvas: MutableRefObject<HTMLCanvasElement | null>
  pipGaze?: MutableRefObject<(() => PipGaze) | undefined>
  interact: (place: Place) => void
  localMove: (p: Pose) => void
  onGamepadPanel: (button: GamepadPanel) => void
  onGamepadItem: (action: GamepadItemAction) => void
  onGamepadTakeover: () => void
  onGamepadActivity: (layout?: GamepadLayout) => void
}
const noEffects = () => ({
  pipUntil: -Infinity,
  sip: -Infinity,
  sparkle: -Infinity,
  tip: -Infinity,
  rizz: -Infinity,
})

function StreetDetail() {
  const { effect } = useTravelTransition()
  useFrame((state) => updateTextureDetail(state, effect?.destination), 2)
  return null
}

function Visitor({
  player,
  socket,
  self,
  hudHidden,
  speaking,
  fleet,
  blinks,
  reduced,
}: {
  reduced: boolean
  blinks: MutableRefObject<BlinkEffect[]>
  fleet: HireFleetState
  hudHidden: boolean
  speaking: boolean
  player: Player
  socket: Connection
  self?: { pose: MutableRefObject<Pose>; ages: MutableRefObject<Effects> }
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
    const visit: ServerEvents['pipVisit'] = (id, active) => {
      if (id !== player.id) return
      // Clear an orphaned visit shortly after the server's time limit.
      ages.current.pipUntil = active ? (performance.now() + pipMaxMs) / 1000 + 5 : -Infinity
    }
    // Someone arriving mid-conversation sees Pip without hearing another bell.
    visit(player.id, !!player.pip)
    socket.on('pipVisit', visit)
    return () => {
      socket.off('pipVisit', visit)
    }
  }, [socket, player.id, player.pip, ages])
  useEffect(() => {
    const moved: ServerEvents['moved'] = (id, p, teleport) => {
      if (player.id !== id) return
      target.current = p
      // Even a jump across the street changes place in a single step.
      // Interpolating would slide the avatar between the two light columns.
      if (teleport) {
        const from = remote.current
        remote.current = samplePose(p)
        if (teleport === 'blink' && !document.hidden) blinks.current.push({ at: remote.current, from })
      }
    }
    const effect: ServerEvents['effect'] = (id, kind) => {
      if (player.id !== id) return
      if (kind === 'bell') chime([784, 1046, 1318])
      else ages.current[kind] = performance.now() / 1000
    }
    const tipped = (id: string, origin: Pose) => {
      if (id !== player.id) return
      ages.current.tip = performance.now() / 1000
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
  }, [socket, player.id, player.item, pose, ages, tips, blinks])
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
      reduced={reduced}
      ages={ages}
      hudHidden={hudHidden}
      speaking={speaking}
    />
  )
}

export function World({
  pad,
  travel,
  walkToGround,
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
  gamepadLayout,
  canvas,
  pipGaze,
  interact,
  localMove,
  onGamepadPanel,
  onGamepadItem,
  onGamepadTakeover,
  onGamepadActivity,
}: WorldProps) {
  useLayoutEffect(beginTextureDetail, [])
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
  const { capture, lock, learn, hint, fade } = useMouseHints()
  const [touchAim, setTouchAim] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [target, show] = useState<Place>()
  const [deck, onDeck] = useState<PuntMode>()
  const [shoreJump, onShoreJump] = useState(false)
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
  const blinks = useRef<BlinkEffect[]>([])
  const rizz = useRef<RizzEffect[]>([])
  useEffect(() => {
    const impact: ServerEvents['rizz'] = (at, players, caster) => {
      if (document.hidden) return
      rizz.current.push({ at, players, caster })
      if (caster === me.id) pad.current.onRizzImpact()
    }
    socket.on('rizz', impact)
    return () => {
      socket.off('rizz', impact)
      rizz.current.length = 0
    }
  }, [socket, me.id, pad])
  const reduced =
    useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []) ||
    !!preferences.beforeComfort
  // The HUD and the Three canvas commit separately. Resume input as the
  // dialog leaves the DOM, even if the canvas is still drawing its last frame.
  useLayoutEffect(() => {
    pad.current.paused = paused
    pad.current.onPauseChange?.(paused)
  }, [paused, pad])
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
    <div
      className="world"
      onPointerDownCapture={(e) => setTouchAim(e.pointerType === 'touch')}
      onPointerMove={
        touchAim
          ? (e) => {
              if (e.pointerType === 'mouse') setTouchAim(false)
            }
          : undefined
      }
    >
      <PlayScene canvas={canvas} hulls={fleet.hulls} night={night} rain={rain} suspended={!!room.lobby}>
        <StreetDetail />
        <DroppedItems key={room.exclusive ? room.code : 'public'} socket={socket} />
        <Pilot
          {...{ travel, walkToGround, finishTravel }}
          walkingSpeed={preferences.walkingSpeed}
          fleet={fleet}
          onDeck={onDeck}
          onShoreJump={onShoreJump}
          notify={notify}
          pipGaze={pipGaze}
          {...{ socket, pose, pad, lock, learn, show, localMove, blinks }}
          interact={activate}
          onGamepadPanel={onGamepadPanel}
          onGamepadItem={onGamepadItem}
          onGamepadTakeover={onGamepadTakeover}
          onGamepadActivity={onGamepadActivity}
          sensitivity={preferences.sensitivity / 100}
        />
        <WalkMarker point={travel?.ground?.target} hidden={hudHidden} />
        <BlinkEffects effects={blinks} reduced={reduced} />
        <RizzStars effects={rizz} reduced={reduced} />
        {[...room.members, ...nearby].map((p) => (
          <Visitor
            key={p.id}
            blinks={blinks}
            reduced={reduced}
            player={p}
            fleet={fleet}
            socket={socket}
            hudHidden={hudHidden}
            speaking={speaking.has(p.id)}
            self={p.id === me.id ? { pose, ages } : undefined}
          />
        ))}
      </PlayScene>
      {!paused && !hudHidden && (
        <>
          {!deck && (capture === 'locked' || touchAim) && (
            <div className={'reticle' + (target ? ' aimed' : '')} aria-hidden="true">
              <Plus className="reticle-outline" strokeWidth={6} size={20} />
              <Plus strokeWidth={3} size={20} />
            </div>
          )}
          {target && (
            <button
              className={'action primary prompt' + (deck ? ' punt-action' : '')}
              aria-description={
                gamepadLayout && `Press ${controllerButtonLabel(gamepadLayout, 'top')} to interact`
              }
              onClick={() => {
                pad.current.use = true
              }}
            >
              {gamepadLayout ? <ControllerButton layout={gamepadLayout} face="top" /> : <kbd>E</kbd>}
              {target.label}
            </button>
          )}
          <div className="view-tools">
            <button
              className="tool"
              title="Camera and audio settings"
              aria-label="Camera and audio settings"
              aria-haspopup="dialog"
              onClick={settings}
            >
              <Settings />
            </button>
            {deck ? (
              <div className="punt-tip control-tip" role="status">
                {shoreJump ? (
                  gamepadLayout ? (
                    <div className="punt-jump-tip">
                      <ControllerButton layout={gamepadLayout} face="bottom" /> Jump ashore
                    </div>
                  ) : (
                    <>
                      <span>Space to jump ashore</span>
                      <span>Tap jump to go ashore</span>
                    </>
                  )
                ) : deck === 'launch' ? (
                  gamepadLayout ? (
                    'Pull the left stick down to back out · Hold RT / R2 to pole faster'
                  ) : (
                    <>
                      <span>Hold S to back out · Hold Shift to pole faster</span>
                      <span>Pull the stick down to back out of the berth</span>
                    </>
                  )
                ) : deck === 'helm' || deck === 'moor' ? (
                  gamepadLayout ? (
                    'Left stick up / down to pole · Left / right moves the stern · Hold RT / R2 to pole faster'
                  ) : (
                    <>
                      <span>
                        W forward · S reverse · A turns right · D turns left · Hold Shift to pole faster
                      </span>
                      <span>Up / down to pole · Left / right moves the stern</span>
                    </>
                  )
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
                  'Moor beside a reachable bank or return to your berth'
                ) : (
                  'Walk to the rear deck to take control'
                )}
              </div>
            ) : gamepadLayout ? (
              <span className="control-tip controller-hint" role="status" data-reduced={reduced}>
                Left stick to move · Right stick to look
              </span>
            ) : (
              hint && (
                <span
                  key={capture}
                  className="control-tip mouse-hint"
                  role="status"
                  data-reduced={reduced}
                  onAnimationEnd={fade}
                >
                  {hint}
                </span>
              )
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
          {(!deck || shoreJump) && (
            <button
              className="tool jump"
              title={shoreJump ? 'Jump ashore' : 'Jump'}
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
