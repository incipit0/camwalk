import type { RizzKey } from '@camwalk/shared'

const deadZone = 0.18
const jump = 1 << 0,
  rightFace = 1 << 1,
  leftFace = 1 << 2,
  topFace = 1 << 3,
  leftBumper = 1 << 4,
  rightBumper = 1 << 5,
  map = 1 << 8,
  menu = 1 << 9
type GamepadSample = Pick<Gamepad, 'axes' | 'buttons' | 'connected' | 'id' | 'index' | 'mapping'>
export type GamepadLayout = 'xbox' | 'playstation' | 'nintendo' | 'generic'
export type GamepadPanel = 'map' | 'settings' | 'back'
export type GamepadItemAction = 'use' | 'drop'
type Direction = 'up' | 'down' | 'left' | 'right'
export type MenuInput = Direction | 'select'
export type MapInput = {
  navigation?: MenuInput
  panX: number
  panZ: number
  zoom: number
  dropPin: boolean
  topFacePressed: boolean
}

function menuDirection(x: number, y: number, buttons?: readonly GamepadButton[]): Direction | undefined {
  const horizontal = Number(!!buttons?.[15]?.pressed) - Number(!!buttons?.[14]?.pressed)
  const vertical = Number(!!buttons?.[13]?.pressed) - Number(!!buttons?.[12]?.pressed)
  if (vertical) return vertical > 0 ? 'down' : 'up'
  if (horizontal) return horizontal > 0 ? 'right' : 'left'
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.55) return
  if (Math.abs(y) >= Math.abs(x)) return y > 0 ? 'down' : 'up'
  return x > 0 ? 'right' : 'left'
}

function gamepadLayout(id: string): GamepadLayout {
  if (/054c|dualsense|dualshock|playstation/i.test(id)) return 'playstation'
  if (/057e|nintendo|joy-con|switch pro/i.test(id)) return 'nintendo'
  if (/045e|xbox|xinput/i.test(id)) return 'xbox'
  return 'generic'
}

function stickScale(x: number, y: number) {
  const length = Math.hypot(x, y)
  return length > deadZone ? (Math.min(length, 1) - deadZone) / ((1 - deadZone) * length) : 0
}

export function gamepadControls() {
  let index: number | undefined
  let seenController = false
  let previousButtons = 0
  let waitForNeutral = false
  let controllerId: string | undefined
  let layout: GamepadLayout = 'generic'
  let previousDirection: Direction | undefined
  let nextRepeat = Infinity
  let rizzStarted: number | undefined
  const input = { x: 0, z: 0, lookX: 0, lookY: 0, sprint: false, jumpHeld: false }

  function read(
    pads: ArrayLike<GamepadSample | null>,
    paused: boolean,
    focused: boolean,
    open?: 'menu' | 'map',
    now = 0
  ) {
    const active = index === undefined ? undefined : pads[index]
    let pad = active?.connected && active.mapping === 'standard' ? active : undefined
    for (let i = 0; !pad && i < pads.length; i++) {
      const candidate = pads[i]
      if (candidate?.connected && candidate.mapping === 'standard') pad = candidate
    }
    if (pad?.index !== index) {
      // A replacement controller needs to start from neutral.
      if (seenController) suspend()
      index = pad?.index
      seenController = true
    }
    if (pad?.id !== controllerId) {
      controllerId = pad?.id
      layout = gamepadLayout(controllerId ?? '')
    }
    const [x = 0, z = 0, lookX = 0, lookY = 0] = pad?.axes ?? []
    const move = stickScale(x, z)
    const look = stickScale(lookX, lookY)
    const buttons = pad?.buttons
    const held =
      (buttons?.[0]?.pressed ? jump : 0) |
      (buttons?.[1]?.pressed ? rightFace : 0) |
      (buttons?.[2]?.pressed ? leftFace : 0) |
      (buttons?.[3]?.pressed ? topFace : 0) |
      (buttons?.[4]?.pressed ? leftBumper : 0) |
      (buttons?.[5]?.pressed ? rightBumper : 0) |
      (buttons?.[8]?.pressed ? map : 0) |
      (buttons?.[9]?.pressed ? menu : 0)
    const sprint = (buttons?.[7]?.value ?? 0) >= 0.5
    const pressed = focused ? held & ~previousButtons : 0
    previousButtons = held
    const inPanel = paused || !!open
    const panel: GamepadPanel | undefined =
      pressed & menu ? 'settings' : pressed & map ? 'map' : inPanel && pressed & rightFace ? 'back' : undefined
    const direction = menuDirection(x, z, buttons)
    let navigation: MenuInput | undefined
    if (!open || !focused || panel || !direction) nextRepeat = Infinity
    else if (direction !== previousDirection || now >= nextRepeat) {
      navigation = direction
      nextRepeat = now + (direction === previousDirection ? 85 : 320)
    }
    previousDirection = direction
    if (open && !panel && pressed & jump) navigation = 'select'

    let mapInput: MapInput | undefined
    if (open === 'map' && focused && !panel) {
      const zoom = (buttons?.[7]?.value ?? 0) - (buttons?.[6]?.value ?? 0)
      const dropPin = !!(pressed & leftFace)
      const topFacePressed = !!(pressed & topFace)
      if (navigation || look || Math.abs(zoom) > 0.05 || dropPin || topFacePressed) {
        mapInput = {
          navigation,
          panX: lookX * look,
          panZ: lookY * look,
          zoom: Math.abs(zoom) > 0.05 ? zoom : 0,
          dropPin,
          topFacePressed,
        }
      }
    }

    // Ignore input held through a dialog or focus change until it returns to neutral.
    if (!focused || inPanel || panel) waitForNeutral = true
    if (
      !move &&
      !look &&
      !sprint &&
      !(held & (jump | rightFace | leftFace | topFace | leftBumper | rightBumper))
    )
      waitForNeutral = false
    const playing = focused && !inPanel && !waitForNeutral && !panel
    if (!playing) cancelRizz()
    else if (pressed & leftFace) rizzStarted = now
    let chargingRizz: RizzKey | undefined, castRizz: RizzKey | undefined
    if (rizzStarted !== undefined) {
      const duration = now - rizzStarted
      const key = duration >= 650 ? 'c' : duration >= 250 ? 'x' : 'z'
      if (held & leftFace) chargingRizz = key
      else {
        castRizz = key
        cancelRizz()
      }
    }
    input.x = playing ? x * move : 0
    input.z = playing ? z * move : 0
    input.lookX = playing ? lookX * look : 0
    input.lookY = playing ? lookY * look : 0
    input.sprint = playing && sprint
    input.jumpHeld = playing && !!(held & jump)
    return {
      connected: !!pad,
      activity:
        panel ||
        navigation ||
        mapInput ||
        (playing && (move || look || sprint || pressed || chargingRizz || castRizz))
          ? layout
          : undefined,
      panel,
      menuInput: open === 'menu' ? navigation : undefined,
      mapInput,
      jumpPressed: playing && !!(pressed & jump),
      interactPressed: playing && !!(pressed & topFace),
      blinkPressed: playing && !!(pressed & rightFace),
      itemAction: playing
        ? pressed & leftBumper
          ? 'use'
          : pressed & rightBumper
            ? 'drop'
            : undefined
        : undefined,
      chargingRizz,
      castRizz,
    } as const
  }

  function cancelRizz() {
    rizzStarted = undefined
  }

  function suspend() {
    waitForNeutral = true
    previousButtons = jump | rightFace | leftFace | topFace | leftBumper | rightBumper | map | menu
    nextRepeat = Infinity
    input.x = input.z = input.lookX = input.lookY = 0
    input.sprint = input.jumpHeld = false
    cancelRizz()
  }

  return { input, read, suspend, cancelRizz }
}
