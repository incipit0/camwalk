import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js'
import { Ray, Raycaster, Vector2, Vector3, Euler } from 'three'
import {
  blinkCooldownMs,
  blinkRange,
  canOrderMarket,
  canTipSax,
  clamp,
  poseDistance,
  rizzCooldownMs,
  rizzImpactMs,
  rizzRange,
  saxCase,
  tipCooldownMs,
  type PipGaze,
  type Pose,
  type RizzKey,
} from '@camwalk/shared'
import type { Connection } from '../App'
import { useOpeningPhase } from '../WalkOpening'
import type { MouseCapture, MouseControl } from '../useMouseHints'
import { useTravelTransition } from '../travelTransition'
import { arrivalMessage } from '../geo/arrival'
import { type Place, target as makeTarget } from './layout'
import { streetTargets } from './streetPlan'
import { marketTargets } from './MarketLife'
import { onPembrokeLawn } from './pembrokePlan'
import {
  RigidBody,
  CapsuleCollider,
  useBeforePhysicsStep,
  useRapier,
  type RapierCollider,
  type RapierRigidBody,
} from '@react-three/rapier'
import { axisHeight, halfHeight, radius, pedestrian, standingEyeHeight } from './motor'
import { followRoute, safeLanding, type Travel } from './navigation'
import { blinkAim, castTarget, groundWalk, type GroundWalk } from './groundWalk'
import type { BlinkEffect } from './BlinkEffects'
import { besideLeader, companionLanding } from './companions'
import { initialHeight, walkHeight } from './walkHeight'
import { cameraGesture, focusLens, wheelZoom } from './zoom'
import { hireApproaches } from '../geo/walkingRoute'
import { passengerEyeHeight } from './Characters'
import type { HireFleetState } from './life/hireFleet'
import { cameraArm, cameraRadius, sweepCamera } from './cameraArm'
import { pipGazeRange, readPipGaze } from './pipGaze'
import {
  canMoorByBank,
  puntMode,
  puntReadyForShore,
  togglePunt,
  updatePunt,
  type PuntMode,
} from './life/selfHire'
import { findPuntShore, shoreJumpPosition, shoreJumpSeconds } from './life/puntShore'
import { cameraRoutes, onArrivalFrame } from './districtPlan'
import {
  gamepadControls,
  type GamepadItemAction,
  type GamepadLayout,
  type GamepadPanel,
  type MapInput,
  type MenuInput,
} from './gamepad'

export type Pad = {
  x: number
  z: number
  jump: boolean
  blink?: 'aim' | 'facing'
  onBlink: (readyAt: number) => void
  onRizzStart: () => void
  onRizzImpact: () => void
  onRizzCharge: (key?: RizzKey) => void
  use: boolean
  paused: boolean
  onPauseChange?: (paused: boolean) => void
  onMenuInput?: (input: MenuInput) => void
  onMapInput?: (input: MapInput, elapsed: number) => void
}
export type PilotProps = {
  blinks: MutableRefObject<BlinkEffect[]>
  travel: Travel | null
  walkToGround: (walk?: GroundWalk) => void
  walkingSpeed: number
  finishTravel: (id: number, message?: string) => void
  notify: (text: string) => void
  pose: MutableRefObject<Pose>
  pipGaze?: MutableRefObject<(() => PipGaze) | undefined>
  socket: Connection
  pad: MutableRefObject<Pad>
  interact: (p: Place) => void
  show: (p?: Place) => void
  fleet: HireFleetState
  onDeck: (mode: PuntMode) => void
  onShoreJump: (available: boolean) => void
  sensitivity: number
  lock: (state: MouseCapture) => void
  learn: (control: MouseControl) => void
  localMove: (p: Pose) => void
  onGamepadPanel: (button: GamepadPanel) => void
  onGamepadItem: (action: GamepadItemAction) => void
  onGamepadTakeover: () => void
  onGamepadActivity: (layout?: GamepadLayout) => void
}

export function samplePose({ x, y, z, yaw, pitch, bodyYaw = yaw, seated, punt }: Pose): Pose {
  return { x, y, z, yaw, pitch, bodyYaw, seated, punt: punt && { ...punt } }
}

const stand = makeTarget('seat', 'Stand up', 0, 0, 0, 1, 1, 1)
const sit = makeTarget('seat', 'Sit down', 0, 0, 0, 1, 1, 1)
const take = makeTarget('punting', 'Take control', 0, 0, 0, 1, 1, 1)
const release = makeTarget('punting', 'Release control', 0, 0, 0, 1, 1, 1)
const tieUp = makeTarget('punting', 'Moor & release', 0, 0, 0, 1, 1, 1)
const tip = makeTarget('tip', 'Tip a coin', saxCase.x, 0.98, saxCase.z, 2.6, 2.15, 2.6, 3.5)
// Delay pavement lookups until the physical world is mounted. Building
// the local-space target lists alone should not index every pavement.
function interactionTargets(): Place[] {
  return [...marketTargets, ...streetTargets, tip].map((place) => {
    const centre = place.box.getCenter(new Vector3())
    const y = walkHeight(centre.x, centre.z)
    return { ...place, box: place.box.clone().translate(centre.set(0, y, 0)) }
  })
}

const forward = new Vector3(),
  arm = new Vector3(),
  eye = new Vector3(),
  aim = new Ray(),
  hit = new Vector3()
const rotation = new Euler(0, 0, 0, 'YXZ')
const rizzKeys: Partial<Record<string, RizzKey>> = { KeyZ: 'z', KeyX: 'x', KeyC: 'c' }

export function Pilot(props: PilotProps) {
  const { camera, gl } = useThree()
  const transition = useTravelTransition()
  const { pose, socket, pad, pipGaze } = props
  const current = useRef(props)
  current.current = props
  const keys = useRef(new Set<string>())
  const [gamepad] = useState(gamepadControls)
  const gamepadUnavailable = useRef(false)
  const controllerJump = useRef(false)
  const previous = useRef<Pose>()
  const nextTip = useRef(0)
  const cursor = useRef<Vector2>()
  function cursorRay(point: Vector2) {
    const bounds = gl.domElement.getBoundingClientRect()
    const ndc = new Vector2(
      (2 * (point.x - bounds.left)) / bounds.width - 1,
      1 - (2 * (point.y - bounds.top)) / bounds.height
    )
    const caster = new Raycaster()
    caster.setFromCamera(ndc, camera)
    return caster.ray
  }
  const nextBlink = useRef(0)
  const pendingRizz = useRef(new Set<RizzKey>())
  const displayedRizzCharge = useRef<RizzKey>()
  function showRizzCharge(charge?: RizzKey) {
    if (displayedRizzCharge.current === charge) return
    displayedRizzCharge.current = charge
    pad.current.onRizzCharge(charge)
  }
  const nextRizz = useRef({ z: 0, x: 0, c: 0 })
  const casting = useRef<{ key: RizzKey; impact: number }[]>([])
  function advanceCasts(now: number) {
    const queue = casting.current
    while (queue.length && now >= queue[0].impact) {
      const { key, impact } = queue.shift()!
      nextRizz.current[key] = impact + rizzCooldownMs
    }
  }
  function clearQueuedCasts() {
    pendingRizz.current.clear()
    advanceCasts(performance.now())
    if (casting.current.length > 1) {
      casting.current.length = 1
      socket.emit('clearRizzQueue')
    }
  }
  const body = useRef<RapierRigidBody>(null)
  const collider = useRef<RapierCollider>(null)
  const { world, rapier } = useRapier()
  const shoreCheck = useRef<{
    boat: NonNullable<Pose['punt']>
    control: boolean
    until: number
    available: boolean
  }>()
  const shorePrompt = useRef(false)
  const shoreJump = useRef<{
    from: Pick<Pose, 'x' | 'y' | 'z'>
    to: Pick<Pose, 'x' | 'y' | 'z'>
    elapsed: number
  }>()
  const [interactions] = useState(interactionTargets)
  const [start] = useState<[number, number, number]>(() => [
    pose.current.x,
    initialHeight(pose.current) + axisHeight,
    pose.current.z,
  ])
  const motor = useRef<ReturnType<typeof pedestrian>>()
  const trip = useRef<number>()
  const guide = useRef<ReturnType<typeof followRoute>>()
  useLayoutEffect(() => {
    cameraRoutes.set(camera, guide)
    return () => {
      cameraRoutes.delete(camera)
      onArrivalFrame(camera, undefined)
    }
  }, [camera])
  const teleported = useRef(false)
  const replan = useRef({ x: 0, y: 0, z: 0, wait: 0 })
  const cancel = useRef<number>()
  const inGrass = useRef(false)
  const cameraBall = useRef<InstanceType<typeof rapier.Ball>>()
  useLayoutEffect(() => {
    const k = pedestrian(world)
    motor.current = k
    cameraBall.current = new rapier.Ball(cameraRadius)
    return () => {
      k.dispose()
      motor.current = undefined
    }
  }, [world, rapier])
  const lastEmit = useRef(0),
    beforeSeat = useRef<Pick<Pose, 'x' | 'y' | 'z' | 'bodyYaw'>>()
  const target = useRef<Place>()
  useLayoutEffect(() => {
    if (!pipGaze) return
    pipGaze.current = () => {
      const ray = new Ray(camera.position, camera.getWorldDirection(new Vector3()))
      const stop = world.castRay(
        new rapier.Ray(ray.origin, ray.direction),
        pipGazeRange,
        true,
        rapier.QueryFilterFlags.ONLY_FIXED
      )
      return readPipGaze(pose.current, ray, camera.zoom, interactions, stop?.timeOfImpact)
    }
    return () => {
      pipGaze.current = undefined
    }
  }, [camera, interactions, pipGaze, pose, rapier, world])
  const deck = useRef<PuntMode>()
  const trigger = useRef(false)
  const mouse = useRef<PointerLockControls>()
  const zoom = useRef(1)
  function setZoom(value: number) {
    if (value === zoom.current) return
    zoom.current = value
    gl.domElement.setAttribute('aria-description', 'Camera zoom ' + value.toFixed(1) + '×')
  }

  // PointerLockControls applies each mouse delta straight to the camera.
  // Changing sensitivity must never recreate the controls.
  useLayoutEffect(() => {
    if (mouse.current) mouse.current.pointerSpeed = props.sensitivity / camera.zoom
  }, [props.sensitivity, camera])

  useEffect(() => {
    const canvas = gl.domElement
    const input = pad.current
    const controls = new PointerLockControls(camera, canvas)
    mouse.current = controls
    controls.pointerSpeed = current.current.sensitivity / camera.zoom
    controls.enabled = !input.paused
    input.onPauseChange = (paused) => {
      controls.enabled = !paused
      if (paused) clearSceneInput()
    }
    controls.minPolarAngle = 0.16
    controls.maxPolarAngle = Math.PI - 0.16
    const look = () => {
      if (input.paused || document.pointerLockElement !== canvas) return
      rotation.setFromQuaternion(camera.quaternion, 'YXZ')
      // Pointer lock can emit a change with zero mouse movement.
      if (Math.abs(rotation.y - pose.current.yaw) > 1e-6 || Math.abs(rotation.x - pose.current.pitch) > 1e-6)
        current.current.learn('look')
      pose.current.yaw = rotation.y
      pose.current.pitch = rotation.x
    }
    controls.addEventListener('change', look)
    const gesture = cameraGesture((dx, dy, touch) => {
      const p = pose.current
      if (!touch && (dx || dy)) current.current.learn('drag')
      const scale = ((touch ? 0.005 : 0.002) * current.current.sensitivity) / camera.zoom
      p.yaw -= dx * scale
      p.pitch = clamp(p.pitch - dy * scale, -1.39, 1.39)
    }, setZoom)
    let blocked = false
    const locked = () => {
      blocked = false
      clearCursor()
      gesture.reset()
      if (input.paused) return controls.unlock()
      current.current.lock('locked')
      canvas.focus({ preventScroll: true })
    }
    let resetOnKey = false
    const unlocked = () => {
      current.current.lock('idle')
      if (!resetOnKey) reset()
      resetOnKey = false
    }
    controls.addEventListener('lock', locked)
    controls.addEventListener('unlock', unlocked)
    const unavailable = () => {
      blocked = true
      if (mouse.current === controls && document.pointerLockElement !== canvas)
        current.current.lock('unavailable')
    }
    function wheel(e: WheelEvent) {
      if (input.paused || e.ctrlKey || e.metaKey || e.defaultPrevented) return
      const next = wheelZoom(zoom.current, e)
      if (!e.deltaY) return
      e.preventDefault()
      setZoom(next)
    }
    // Decide once on pointer-down. A context menu can arrive after unlock.
    function contextMenu(e: MouseEvent) {
      if (e.button === 2) e.preventDefault()
    }
    function rememberCursor(e: PointerEvent) {
      const point = (cursor.current ??= new Vector2())
      return point.set(e.clientX, e.clientY)
    }
    function clearCursor() {
      cursor.current = undefined
    }
    function down(e: PointerEvent) {
      if (input.paused) return
      if (e.button === 2 && e.pointerType === 'mouse') {
        e.preventDefault()
        if (document.pointerLockElement === canvas) {
          current.current.learn('release')
          return controls.unlock()
        }
        if (transition.effect?.active || current.current.travel?.kind === 'teleport') return
        canvas.focus({ preventScroll: true })
        if (pose.current.punt) return current.current.notify('Step ashore before walking.')
        const ray = cursorRay(rememberCursor(e))
        const walk = groundWalk(world, rapier, ray, beforeSeat.current ?? pose.current, camera.far)
        if (walk) {
          current.current.learn('walk')
          clearQueuedCasts()
        }
        current.current.walkToGround(walk)
        return
      }
      if (e.button === 1) {
        e.preventDefault()
        setZoom(1)
        return
      }
      if (e.button !== 0) return
      if (document.pointerLockElement === canvas) return
      canvas.focus({ preventScroll: true })
      gesture.start(e, zoom.current)
      if (e.pointerType === 'touch') {
        canvas.setPointerCapture(e.pointerId)
        return
      }
      if (!canvas.requestPointerLock) return unavailable()
      try {
        canvas.requestPointerLock()?.catch(unavailable)
      } catch {
        unavailable()
      }
    }
    function swipe(e: PointerEvent) {
      if (!input.paused && !controls.isLocked && e.pointerType === 'mouse') rememberCursor(e)
      if ((e.pointerType !== 'touch' && (!blocked || !(e.buttons & 1))) || input.paused || controls.isLocked)
        return
      gesture.move(e)
    }
    function releaseTouch(e: PointerEvent) {
      gesture.end(e.pointerId)
    }
    function reset() {
      keys.current.clear()
      clearCursor()
      input.blink = undefined
      gamepad.cancelRizz()
      showRizzCharge()
      clearQueuedCasts()
      trigger.current = false
      pad.current.x = pad.current.z = 0
      pad.current.jump = pad.current.use = false
      controllerJump.current = false
      gesture.reset()
    }
    function clearSceneInput() {
      reset()
      if (document.pointerLockElement === canvas) controls.unlock()
    }
    function blur() {
      gamepad.suspend()
      clearSceneInput()
    }
    function resetAfterUnlock() {
      // The browser can release the pointer a frame before the lock event.
      // Clear held inputs once, before accepting a new movement or cast.
      if (controls.isLocked && document.pointerLockElement !== canvas && !resetOnKey) {
        reset()
        resetOnKey = true
      }
    }
    function press(e: KeyboardEvent) {
      if (
        input.paused ||
        e.isComposing ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable || e.target.matches('input,textarea,select')))
      )
        return
      const key = rizzKeys[e.code]
      if (e.code === 'KeyB' || key) {
        if (e.repeat || e.defaultPrevented) return
        e.preventDefault()
        resetAfterUnlock()
        if (key) pendingRizz.current.add(key)
        else input.blink = 'aim'
        return
      }
      if (e.code === 'Digit0' || e.code === 'Numpad0') {
        setZoom(1)
        return
      }
      if (e.code === 'Tab' || e.code === 'Escape') {
        // Cancel on the physics step, like walking. Clearing the overlay
        // alone leaves a pending trip that could start the lift again.
        if (e.code === 'Escape' && transition.effect?.rising) cancel.current = current.current.travel?.id
        // A menu, focus loss or Pip can also unlock the pointer without a player command.
        if (controls.isLocked || document.pointerLockElement === canvas) current.current.learn('release')
        if (document.pointerLockElement === canvas) {
          e.preventDefault()
          controls.unlock()
        }
        reset()
        return
      }
      if (!/^(Key[WASDE]|Space|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code)) return
      if (e.code.startsWith('Arrow')) clearCursor()
      e.preventDefault()
      if (e.repeat) return
      resetAfterUnlock()
      keys.current.add(e.code)
      if (/^(Key[WASDE]|Space)$/.test(e.code)) {
        clearQueuedCasts()
        cancel.current = current.current.travel?.id
      }
      if (e.code === 'KeyE') trigger.current = true
      if (e.code === 'Space') pad.current.jump = true
    }
    function release(e: KeyboardEvent) {
      keys.current.delete(e.code)
    }
    const warp = (position: Pose) => {
      shoreJump.current = undefined
      shoreCheck.current = undefined
      setZoom(1)
      cancel.current = current.current.travel?.id
      pose.current = samplePose(position)
      pose.current.y = initialHeight(position)
      motor.current?.reset()
      body.current?.setEnabled(!position.punt && !position.seated)
      const centre = { x: position.x, y: pose.current.y + axisHeight, z: position.z }
      body.current?.setTranslation(centre, true)
      body.current?.setNextKinematicTranslation(centre)
      beforeSeat.current = undefined
      previous.current = samplePose(position)
      casting.current.length = 0
      reset()
    }
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'Cambridge 3D world')
    canvas.addEventListener('wheel', wheel, { passive: false })
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('contextmenu', contextMenu)
    canvas.addEventListener('pointermove', swipe)
    canvas.addEventListener('pointerleave', clearCursor)
    canvas.addEventListener('lostpointercapture', releaseTouch)
    window.addEventListener('pointerup', releaseTouch)
    window.addEventListener('pointercancel', releaseTouch)
    document.addEventListener('pointerlockerror', unavailable)
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', blur)
    socket.on('warp', warp)
    current.current.lock('idle')
    return () => {
      delete input.onPauseChange
      reset()
      socket.off('warp', warp)
      canvas.removeEventListener('wheel', wheel)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('contextmenu', contextMenu)
      canvas.removeEventListener('pointermove', swipe)
      canvas.removeEventListener('pointerleave', clearCursor)
      canvas.removeEventListener('lostpointercapture', releaseTouch)
      window.removeEventListener('pointerup', releaseTouch)
      window.removeEventListener('pointercancel', releaseTouch)
      document.removeEventListener('pointerlockerror', unavailable)
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', blur)
      if (document.pointerLockElement === canvas) controls.unlock()
      mouse.current = undefined
      controls.dispose()
    }
  }, [camera, gl, pose, socket, pad, transition, world, rapier])
  // The input listeners above are live even if detail is still arriving.
  useOpeningPhase('ready')

  function sendMove(p: Pose, now: number, jump?: true | 'blink', aboardWith?: string) {
    previous.current = samplePose(p)
    if (aboardWith) socket.emit('move', previous.current, true, aboardWith)
    else if (jump) socket.emit('move', previous.current, jump)
    else socket.emit('move', previous.current)
    props.localMove(previous.current)
    lastEmit.current = now
  }

  function canCast() {
    const { travel } = current.current
    return (
      !pad.current.paused && !transition.effect?.active && travel?.kind !== 'teleport' && !travel?.leader?.warp
    )
  }

  function tryRizz(player: RapierRigidBody, p: Pose, now: number) {
    if (!canCast() || p.punt || p.seated) {
      pendingRizz.current.clear()
      return
    }
    const facing = p.bodyYaw ?? p.yaw
    const forward: [number, number] = [-Math.sin(facing), -Math.cos(facing)]
    // Submit valid orders now. The server starts each queued wind-up on
    // the previous hit, independent of frame rate and network round trips.
    const queue = casting.current
    let sent = false
    for (const key of pendingRizz.current) {
      if (now < nextRizz.current[key] || queue.some((cast) => cast.key === key)) continue
      const at = castTarget('rizz', world, rapier, p, forward, rizzRange[key], player)
      if (!at) continue
      if (!sent) sendMove(p, now)
      sent = true
      socket.emit('rizz', key, at)
      queue.push({ key, impact: (queue.at(-1)?.impact ?? now) + rizzImpactMs })
    }
    pendingRizz.current.clear()
    if (!sent) return
    // Replace the old movement order, including a held movement key.
    for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) keys.current.delete(code)
    pad.current.x = pad.current.z = 0
    guide.current = undefined
    cancel.current = undefined
    pad.current.onRizzStart()
  }

  function tryBlink(player: RapierRigidBody, p: Pose) {
    const blink = pad.current.blink
    pad.current.blink = undefined
    const { blinks, travel, notify } = current.current
    if (!canCast()) return
    if (p.punt || p.seated) {
      notify(p.punt ? 'Step ashore first.' : 'Stand up first.')
      return
    }
    const now = performance.now()
    if (now < nextBlink.current) return
    // Orbiting the camera keeps the walker's last heading. The free
    // cursor is the only control that can override it for a Blink.
    const facing = p.bodyYaw ?? p.yaw
    let direction: [number, number] = [-Math.sin(facing), -Math.cos(facing)]
    let distance = blinkRange
    if (blink === 'aim' && cursor.current && document.pointerLockElement !== gl.domElement) {
      const point = blinkAim(world, rapier, cursorRay(cursor.current), camera.far, p.y)
      if (point) {
        direction = [point.x - p.x, point.z - p.z]
        distance = Math.min(distance, Math.hypot(...direction))
      } else distance = 0
    }
    const at = castTarget('blink', world, rapier, p, direction, distance, player)
    if (at) {
      // Send any movement since the last frame before the server measures the jump.
      const old = previous.current
      if (!old || old.punt || old.seated || poseDistance(old, p) > 0.001) sendMove(p, now)
      // Keep the arrival wind around the walker even if a movement
      // key stays down. Only the departure is fixed to the pavement.
      const from = samplePose(p)
      Object.assign(p, at, { bodyYaw: Math.atan2(-direction[0], -direction[1]) })
      blinks.current.push({ at: p, from })
      motor.current!.place(player, p)
      sendMove(p, now, 'blink')
      nextBlink.current = now + blinkCooldownMs
      pad.current.onBlink(nextBlink.current)
      cancel.current = travel?.id
    } else notify('No room to blink here.')
  }

  useFrame((_, dt) => {
    props.fleet.step(dt)
    if (gamepadUnavailable.current || !navigator.getGamepads) return
    let pads
    try {
      pads = navigator.getGamepads()
    } catch {
      // A host page can block the Gamepad API for embedded walks.
      gamepad.suspend()
      showRizzCharge()
      gamepadUnavailable.current = true
      return
    }
    const { paused, onMenuInput, onMapInput } = pad.current
    const focused = !document.hidden && document.hasFocus()
    const wasMoving = !!(gamepad.input.x || gamepad.input.z)
    const open = onMapInput ? 'map' : onMenuInput ? 'menu' : undefined
    const canCharge = canCast() && !pose.current.punt && !pose.current.seated
    if (!canCharge) gamepad.cancelRizz()
    const {
      connected,
      activity,
      panel,
      menuInput,
      mapInput,
      jumpPressed,
      interactPressed,
      blinkPressed,
      itemAction,
      chargingRizz,
      castRizz,
    } = gamepad.read(pads, paused, focused, open, performance.now())
    showRizzCharge(canCharge ? chargingRizz : undefined)
    if (activity || !connected) current.current.onGamepadActivity(activity)
    if (!connected || !focused || paused || panel) controllerJump.current = false
    if (panel) current.current.onGamepadPanel(panel)
    if (menuInput) onMenuInput?.(menuInput)
    if (mapInput) onMapInput?.(mapInput, dt)
    if (itemAction) current.current.onGamepadItem(itemAction)
    const { x, z, lookX, lookY } = gamepad.input
    if (lookX || lookY) cursor.current = undefined
    if ((!wasMoving && (x || z)) || jumpPressed || interactPressed || blinkPressed) {
      clearQueuedCasts()
      current.current.onGamepadTakeover()
    }
    if (jumpPressed) controllerJump.current = true
    if (interactPressed) trigger.current = true
    if (blinkPressed) pad.current.blink = 'facing'
    if (canCharge && castRizz) pendingRizz.current.add(castRizz)
  }, -3)
  useBeforePhysicsStep(() => {
    const player = body.current,
      capsule = collider.current,
      kcc = motor.current
    if (!player || !capsule || !kcc) return
    const p = pose.current,
      k = keys.current,
      held = (code: string) => +k.has(code)
    const { paused } = pad.current
    const controls = gamepad.input
    const { travel, walkingSpeed, finishTravel } = current.current
    if (!paused) {
      const turn = (world.timestep * current.current.sensitivity) / camera.zoom
      p.yaw += (held('ArrowLeft') - held('ArrowRight') - controls.lookX) * turn * 1.7
      p.pitch = clamp(
        p.pitch + (held('ArrowUp') - held('ArrowDown') - controls.lookY) * turn * 1.25,
        -1.39,
        1.39
      )
    }
    const crossing = shoreJump.current
    if (crossing) {
      crossing.elapsed += world.timestep
      const progress = Math.min(1, crossing.elapsed / shoreJumpSeconds)
      Object.assign(p, shoreJumpPosition(crossing.from, crossing.to, progress))
      if (progress === 1) {
        shoreJump.current = undefined
        kcc.place(player, p)
      }
      controllerJump.current = pad.current.jump = false
      return
    }
    const now = performance.now()
    advanceCasts(now)
    if (pendingRizz.current.size) tryRizz(player, p, now)
    // Keep gravity and camera controls live. A new walk command can
    // start at impact, without waiting for the recovery animation.
    if (casting.current.length && !p.punt && !p.seated) {
      kcc.move(player, capsule, p, 0, 0, false, controls.jumpHeld)
      controllerJump.current = pad.current.jump = false
      return
    }
    const f = paused ? 0 : held('KeyW') - held('KeyS') - pad.current.z - controls.z
    const s = paused ? 0 : held('KeyD') - held('KeyA') + pad.current.x + controls.x
    const sprinting = k.has('ShiftLeft') || k.has('ShiftRight') || controls.sprint
    const speed = walkingSpeed * (sprinting ? 1.6 : 1)
    const jump = !paused && (pad.current.jump || (controllerJump.current && 'variable'))
    const scale = speed / Math.max(1, Math.hypot(f, s))
    let dx = (s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * scale
    let dz = (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * scale

    if (pad.current.blink) tryBlink(player, p)
    if (!travel) {
      guide.current = undefined
      cancel.current = undefined
    } else if (!paused) {
      const { id, kind, point, label, leader, ground } = travel
      const finish = (message?: string) => {
        guide.current = undefined
        finishTravel(id, message)
      }
      if (cancel.current === id || f || s || jump || pad.current.use || trigger.current) {
        cancel.current = undefined
        // Rapier may take another step before React removes this follow.
        if (leader) leader.warp = false
        if (leader || trip.current !== id || guide.current) finish(ground ? undefined : 'Walk stopped')
        trip.current = id
      } else if (trip.current !== id || leader?.warp) {
        guide.current = undefined
        if (kind === 'teleport' || leader?.warp) {
          // Keep the actual player here during the lift. Recheck the ground
          // and the friend's current position once, at the handoff.
          if (transition.effect?.waiting(performance.now())) return
          const landing = companionLanding(travel, (at, feet) => safeLanding(world, rapier, player, at, feet))
          if (landing && transition.effect && !gl.xr.isPresenting && transition.depart(p, landing)) return
          trip.current = id
          if (leader) leader.warp = false
          if (!landing)
            finish(
              travel.meet
                ? 'No safe spot beside ' + label + '. Find them on the map.'
                : 'No safe ground nearby. Try a different pin.'
            )
          else {
            if (!leader) setZoom(1)
            const punt = 'punt' in landing ? landing.punt : undefined
            Object.assign(p, {
              x: landing.x,
              y: landing.y,
              z: landing.z,
              yaw: landing.yaw ?? p.yaw,
              bodyYaw: landing.yaw ?? p.bodyYaw,
              pitch: landing.pitch ?? (landing.yaw === undefined ? p.pitch : -0.025),
              seated: false,
              punt,
            })
            if (punt) {
              player.setEnabled(false)
              kcc.reset()
              current.current.fleet.aboard(p, punt)
            } else kcc.place(player, p)
            const hop = transition.commit(p)
            if (hop) onArrivalFrame(camera, () => transition.ready(hop))
            beforeSeat.current = undefined
            if (punt) {
              // Send the passenger arrival before a second physics step
              // can walk the deck or request a seat.
              sendMove(p, now, true, (leader ?? travel.meet)!.id)
            } else {
              lastEmit.current = 0
              teleported.current = true
            }
            if (travel.meet) finish('Joined ' + label + (punt ? ' on the punt.' : ' on their walk.'))
            else if (!leader) finish(arrivalMessage(landing, point, label))
          }
          return
        }
        trip.current = id
        if (p.punt) {
          finish('Step ashore at your berth or teleport to a pin.')
          return
        }
        if (p.seated) {
          Object.assign(p, beforeSeat.current, { seated: false })
          beforeSeat.current = undefined
          kcc.place(player, p)
        }
        if (!leader) guide.current = followRoute(p, point, ground?.target.y, ground?.path)
        return
      } else if (leader && p.punt) {
        // Ride the hull, even when the leader is several metres away at
        // the other end. A mirrored teleport ashore still runs above.
        guide.current = undefined
        if (leader.pose.punt?.id !== p.punt.id) finish(label + ' stepped off the punt.')
      } else if (leader) {
        const { x, y, z, punt } = leader.pose
        const last = replan.current
        last.wait -= world.timestep
        // Hysteresis keeps walkers still when their leader stops or turns in place.
        if (besideLeader(p, leader.pose, guide.current ? 1.55 : 2.15)) guide.current = undefined
        else if (!guide.current || (last.wait <= 0 && poseDistance(leader.pose, last) > 0.8)) {
          guide.current = followRoute(p, [x, z], punt ? undefined : y)
          replan.current = { x, y, z, wait: 0.45 }
        }
      }
      if (guide.current) {
        const motion = guide.current.step(p, speed, world.timestep)
        if (motion === 'arrived' && leader) {
          // Keep an exhausted route until the leader moves, preventing
          // fresh plans every tick at a snapped endpoint just out of reach.
          if (!besideLeader(p, leader.pose, 3)) finish('No closer walking route to ' + label + '.')
        } else if (motion === 'arrived' && ground) finish()
        else if (motion === 'arrived') {
          const site = hireApproaches.find(({ pos }) => Math.hypot(point[0] - pos[0], point[1] - pos[1]) < 0.01)
          if (site) {
            p.yaw = p.bodyYaw = Math.atan2(p.x - site.view[0], p.z - site.view[1])
            p.pitch = site.pitch
          }
          finish(arrivalMessage(p, point, label))
        } else if (motion === 'unreachable') finish('No walking route found. Try another pin.')
        else if (motion === 'blocked')
          finish(ground ? 'The way is blocked.' : 'The way is blocked. Walk around it or pick another pin.')
        else {
          dx = motion.x
          dz = motion.z
        }
      }
    }
    if (p.seated && !p.punt) return
    if (jump && p.punt && !p.punt.control && !p.seated && puntReadyForShore(p.punt, current.current.fleet)) {
      const to = findPuntShore(world, rapier, p, player)
      if (to) {
        if (previous.current?.punt?.control) sendMove(p, now)
        player.setEnabled(false)
        const from = { x: p.x, y: p.y, z: p.z }
        shoreJump.current = { from, to, elapsed: 0 }
        p.punt = undefined
        p.bodyYaw = Math.atan2(from.x - to.x, from.z - to.z)
        controllerJump.current = pad.current.jump = false
        return
      }
    }
    if (p.punt || !guide.current) {
      const state = updatePunt(p, dx, dz, f, s, world.timestep, current.current.fleet, sprinting)
      if (state) {
        if (state === 'boarded') {
          player.setEnabled(false)
          kcc.reset()
        } else if (state === 'landed') kcc.place(player, p)
        controllerJump.current = pad.current.jump = false
        return
      }
    }
    kcc.move(player, capsule, p, dx, dz, jump, !paused && controls.jumpHeld)
    controllerJump.current = pad.current.jump = false
    const lawn = onPembrokeLawn(p.x, p.z)
    if (lawn && !inGrass.current) current.current.notify('Pip · Keep off the grass! The daisies are studying.')
    inGrass.current = lawn
  })
  useFrame((_, elapsed) => {
    const dt = Math.min(elapsed, 0.09),
      p = pose.current,
      k = keys.current
    const { paused } = pad.current
    if (
      p.seated &&
      !paused &&
      (trigger.current ||
        pad.current.use ||
        pad.current.jump ||
        controllerJump.current ||
        gamepad.input.x ||
        gamepad.input.z ||
        pad.current.x ||
        pad.current.z ||
        ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((c) => k.has(c)))
    ) {
      if (p.punt) togglePunt(p, props.fleet)
      else {
        Object.assign(p, beforeSeat.current, { seated: false })
        beforeSeat.current = undefined
        if (body.current) motor.current?.place(body.current, p)
      }
      controllerJump.current = trigger.current = pad.current.jump = pad.current.use = false
    }
    p.yaw = Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))
    const now = performance.now(),
      old = previous.current
    if (
      (teleported.current ||
        !old ||
        Math.abs(p.x - old.x) > 0.001 ||
        Math.abs(p.y - old.y) > 0.002 ||
        Math.abs(p.z - old.z) > 0.001 ||
        p.yaw !== old.yaw ||
        p.bodyYaw !== old.bodyYaw ||
        p.pitch !== old.pitch ||
        p.punt?.id !== old.punt?.id ||
        p.punt?.seat !== old.punt?.seat ||
        p.punt?.control !== old.punt?.control ||
        p.punt?.phase !== old.punt?.phase ||
        p.punt?.steer !== old.punt?.steer ||
        p.punt?.speed !== old.punt?.speed ||
        p.punt?.low !== old.punt?.low ||
        p.seated !== old.seated) &&
      now - lastEmit.current > 45
    ) {
      sendMove(p, now, teleported.current || undefined)
      teleported.current = false
    }
    // Ease the lens while keeping look angles immediate.
    focusLens(camera, zoom.current, dt)
    if (mouse.current) mouse.current.pointerSpeed = props.sensitivity / camera.zoom
    const low = p.punt?.low ?? 0
    const height = p.seated ? (p.punt ? passengerEyeHeight : 1.3) : standingEyeHeight - 0.54 * low
    eye.set(p.x, p.y + height, p.z)
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
    camera.getWorldDirection(forward)
    cameraArm(arm, forward)
    if (p.punt) {
      // Leave space to see both the stroke and the bow. Bring the camera
      // down with the punter before the pole passes under an arch.
      arm.addScaledVector(forward, -1.5)
      arm.y += (p.seated ? 0.8 : 0.08) - 1.13 * low
    }
    const reach = sweepCamera(world, rapier, eye, arm, cameraBall.current, body.current ?? undefined)
    camera.position.copy(eye).addScaledVector(arm, reach)
    camera.updateMatrixWorld()
    aim.set(camera.position, forward)
    let best: Place | undefined
    let range = Infinity
    let mode: PuntMode = puntMode(p, props.fleet)
    const boat = p.punt
    let shoreAvailable = false
    if (boat && !p.seated && puntReadyForShore(boat, props.fleet) && (!boat.control || mode === 'helm')) {
      const cached = shoreCheck.current
      if (cached?.boat === boat && cached.control === boat.control && cached.until > now) {
        shoreAvailable = cached.available
      } else {
        const reachesShore = (from: Pick<Pose, 'x' | 'y' | 'z'>) =>
          !!findPuntShore(world, rapier, from, body.current ?? undefined)
        shoreAvailable = boat.control ? canMoorByBank(p, boat, reachesShore) : reachesShore(p)
        shoreCheck.current = { boat, control: boat.control, until: now + 240, available: shoreAvailable }
      }
    } else shoreCheck.current = undefined
    if (boat?.control && shoreAvailable) mode = 'moor'
    const canJumpAshore = !!boat && !boat.control && shoreAvailable
    if (canJumpAshore !== shorePrompt.current) {
      shorePrompt.current = canJumpAshore
      props.onShoreJump(canJumpAshore)
    }
    if (mode !== deck.current) {
      deck.current = mode
      props.onDeck(mode)
    }
    if (mode === 'till' || mode === 'berth') best = take
    else if (mode === 'helm' || mode === 'launch') best = release
    else if (mode === 'moor') best = tieUp
    else if (mode === 'sit') best = sit
    if (!mode && !shoreJump.current)
      for (const place of interactions) {
        const id = place.action
        if (
          place.stall &&
          (Math.abs(p.x - place.stall.x) > 4 ||
            Math.abs(p.z - place.stall.z) > 4 ||
            !canOrderMarket(p, place.stall.id))
        )
          continue
        // The server checks the last transmitted pose. Wait for the move
        // that crossed into reach before offering the action.
        if (
          id === 'tip' &&
          (now < nextTip.current || !canTipSax(p) || !previous.current || !canTipSax(previous.current))
        )
          continue
        if (place.box.containsPoint(camera.position)) hit.copy(camera.position)
        else if (!aim.intersectBox(place.box, hit)) continue
        const dist = camera.position.distanceTo(hit)
        if (dist >= range || eye.distanceTo(hit) > place.reach) continue
        // A target on the far side of a wall can be in reach, but hidden.
        // Allow a small margin at its surface for the fixture's own collider.
        if (
          dist > 0.3 &&
          world.castRay(
            new rapier.Ray(camera.position, forward),
            dist - 0.3,
            true,
            rapier.QueryFilterFlags.ONLY_FIXED
          )
        )
          continue
        if (id === 'seat' && p.seated) continue
        best = place
        range = dist
      }
    if (p.seated) best = stand
    if (target.current !== best) {
      target.current = best
      props.show(best)
    }
    if (!paused && (trigger.current || pad.current.use) && best) {
      if (p.punt) togglePunt(p, props.fleet)
      else if (best.seat) {
        beforeSeat.current = { x: p.x, y: p.y, z: p.z, bodyYaw: p.bodyYaw }
        body.current?.setEnabled(false)
        const { x, z, yaw: bodyYaw } = best.seat
        Object.assign(p, { x, y: walkHeight(x, z), z, bodyYaw, seated: true })
      } else {
        if (best.action === 'tip') nextTip.current = now + tipCooldownMs
        props.interact(best)
      }
    }
    trigger.current = pad.current.use = false
  }, -1)
  return (
    <RigidBody type="kinematicPosition" colliders={false} position={start} ref={body} lockRotations>
      <CapsuleCollider ref={collider} args={[halfHeight, radius]} friction={0} />
    </RigidBody>
  )
}
