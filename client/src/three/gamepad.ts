const deadZone = 0.18
const jump = 1 << 0,
  back = 1 << 1,
  interact = 1 << 2,
  map = 1 << 8
type GamepadSample = Pick<Gamepad, 'axes' | 'buttons' | 'connected' | 'index' | 'mapping'>

function stickScale(x: number, y: number) {
  const length = Math.hypot(x, y)
  return length > deadZone ? (Math.min(length, 1) - deadZone) / ((1 - deadZone) * length) : 0
}

export function gamepadControls() {
  let index: number | undefined
  let seenController = false
  let previousButtons = 0
  let waitForNeutral = false
  const input = { x: 0, z: 0, lookX: 0, lookY: 0, sprint: false, jumpHeld: false }

  function read(pads: ArrayLike<GamepadSample | null>, paused: boolean, focused: boolean) {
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
    const [x = 0, z = 0, lookX = 0, lookY = 0] = pad?.axes ?? []
    const move = stickScale(x, z)
    const look = stickScale(lookX, lookY)
    const buttons = pad?.buttons
    const held =
      (buttons?.[0]?.pressed ? jump : 0) |
      (buttons?.[1]?.pressed ? back : 0) |
      (buttons?.[2]?.pressed ? interact : 0) |
      (buttons?.[8]?.pressed ? map : 0)
    const sprint = (buttons?.[7]?.value ?? 0) >= 0.5
    const pressed = focused ? held & ~previousButtons : 0
    previousButtons = held
    const mapButton = pressed & map ? 'toggle' : pressed & back ? 'close' : undefined

    // Ignore input held through a dialog or focus change until it returns to neutral.
    if (!focused || paused || mapButton === 'toggle') waitForNeutral = true
    if (!move && !look && !sprint && !(held & (jump | interact))) waitForNeutral = false
    const playing = focused && !paused && !waitForNeutral && mapButton !== 'toggle'
    input.x = playing ? x * move : 0
    input.z = playing ? z * move : 0
    input.lookX = playing ? lookX * look : 0
    input.lookY = playing ? lookY * look : 0
    input.sprint = playing && sprint
    input.jumpHeld = playing && !!(held & jump)
    return {
      connected: !!pad,
      mapButton,
      jumpPressed: playing && !!(pressed & jump),
      interactPressed: playing && !!(pressed & interact),
    } as const
  }

  function suspend() {
    waitForNeutral = true
    previousButtons = jump | back | interact | map
    input.x = input.z = input.lookX = input.lookY = 0
    input.sprint = input.jumpHeld = false
  }

  return { input, read, suspend }
}
