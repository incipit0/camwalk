import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'

// w171422730, opened in 1936. The 1955 Cambridgeshire Collection photograph
// shows the three tall lights, stepped parapet and the door on the right.
// https://friendsofrockroadlibrary.wordpress.com/governance/library-history/
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2014/10/rock_road_library4.pdf#page=1
// The plan is a single rectangle. Use shallow reveals to suggest the two
// recessed wings. Colours, returns, rear windows and bay depths are estimates.
const brick = 'brick:#c4896e'
const cast = 'stone:#e3d6be'
const bronze = 'metal:#413f39'
const pane = 'glass:#56707a'

function light(k: Kit, x: number, w: number, base: number, top: number, divisions: number, z: number) {
  const y = (top + base) / 2,
    h = top - base
  k.box(x, y, z, w + 0.254, h + 0.242, 0.132, cast)
  k.box(x, y, z + 0.066, w + 0.067, h + 0.069, 0.056, bronze)
  k.box(x, y, z + 0.094, w, h, 0.02, pane)
  for (let i = 1; i < divisions; i++)
    k.box(x + w * (i / divisions - 0.5), y, z + 0.117, 0.033, h, 0.048, bronze)
  for (const f of [0.302, 0.71]) k.box(x, base + f * h, z + 0.12, w, 0.048, 0.052, bronze)
  k.box(x, base - 0.082, z + 0.062, w + 0.365, 0.134, 0.221, cast)
}

function entry(k: Kit, x: number) {
  k.box(x, 1.679, 0.049, 2.064, 3.358, 0.117, cast)
  k.box(x, 1.399, 0.109, 1.739, 2.798, 0.062, bronze)
  k.box(x, 2.504, 0.145, 1.614, 0.409, 0.027, pane)
  for (const side of [-1, 1]) {
    k.box(x + side * 0.407, 1.33, 0.142, 0.724, 1.742, 0.043, pane)
    k.box(x + side * 0.407, 0.257, 0.159, 0.733, 0.264, 0.051, '#696158')
    k.box(x + side * 0.111, 1.063, 0.19, 0.052, 0.36, 0.061, 'metal:#c5b588')
  }
  k.box(x, 0.045, 0.137, 1.835, 0.09, 0.264, 'stone:#91897b')
  k.box(x, 3.34, 0.111, 2.21, 0.132, 0.313, cast)
}

// The two short parapets have a pierced diamond pattern. Keep the diagonals
// inside the backing strip, as the parapet here is part of the solid shell.
function screen(k: Kit, x: number, h: number) {
  k.box(x, h - 0.28, 0.039, 1.94, 0.392, 0.099, bronze)
  for (let i = -2; i <= 2; i++)
    for (const s of [-1, 1])
      k.box(x + i * 0.382, h - 0.28, 0.092, 0.053, 0.496, 0.062, cast, 0, 0, (s * Math.PI) / 4)
}

export function paintLibrary(k: Kit, { yaw, w, h }: Elevation) {
  const front = Math.sin(yaw) < -0.95
  k.box(0, 0.169, 0.024, w, 0.338, 0.113, 'brick:#8f5d4c')
  k.box(0, h - 0.057, 0.06, w, 0.114, 0.191, cast)
  if (!front) {
    // Long walls have high reading-room windows. Reduce the glazing at
    // the garden end, where the historical view supplies little evidence.
    const side = w > 20
    const bays = side ? 7 : 3
    k.box(0, h - 0.698, 0.028, w, 0.163, 0.135, cast)
    for (let j = 0; j < bays; j++) {
      const u = w * ((j + 0.5) / bays - 0.5)
      if (side && j === (Math.cos(yaw) > 0 ? 0 : bays - 1)) continue
      light(k, u, side ? 1.501 : 1.254, side ? 1.462 : 1.76, h - 1.118, 3, 0.047)
    }
    return
  }

  const width = w * 0.542,
    upper = width * 0.707
  k.box(0, h / 2, 0.039, width, h, 0.126, brick)
  k.box(0, h + 0.158, 0.019, width, 0.316, 0.226, brick)
  k.box(0, h + 0.568, 0.035, upper, 0.514, 0.249, brick)
  k.box(0, h + 0.875, 0.044, upper + 0.187, 0.11, 0.319, cast)
  k.box(0, h + 0.284, 0.167, 1.213, 0.442, 0.142, cast)
  k.box(0, h - 0.465, 0.142, width + 0.038, 0.237, 0.213, cast)
  for (const side of [-1, 1]) {
    const centre = (side * (width + w)) / 4
    k.box((side * (width + upper)) / 4, h + 0.316, 0.059, (width - upper) / 2 + 0.12, 0.081, 0.259, cast)
    screen(k, centre, h)
    k.box(centre, h - 0.573, 0.091, (w - width) / 2, 0.132, 0.157, cast)
    light(k, side * 1.969, 0.763, 1.427, 4.207, 2, 0.127)
    if (side < 0) light(k, centre, 1.462, 1.438, 3.363, 3, 0.055)
    else entry(k, centre)
  }
  light(k, 0, 1.173, 1.427, 4.207, 3, 0.127)
  // Blank bronze wall tablet. The text in the photograph is illegible.
  k.box(3.062, 2.24, 0.132, 0.755, 1.186, 0.104, bronze)
  k.box(3.062, 2.24, 0.183, 0.619, 1.056, 0.031, 'metal:#695842')
}
