import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { bicycle } from './furniture'
import { yawOf } from './streetPlan'

// The two Georgian houses occupy the one OSM outline w149032884.
// Horizontal coordinates are along that face, positive Z towards the kerb.
// https://www.theedkins.co.uk/jo/walks/listed/marpem4.jpg
// https://www.theedkins.co.uk/jo/walks/listed/marpem5.jpg
const terraceCentre: Vec2 = [68.805, 208.18]
const yaw = yawOf([61.14, 212.17], [76.47, 204.19])
const railLeft = -5.81,
  railRight = -1.802,
  railZ = 0.493
const lamp: Vec2 = [-3.091, 3.629]
const board: Vec2 = [7.837, 1.874]
const boardYaw = 1.359

// April 2026, from No 7. Staggered bikes against No 4's area rail,
// two more parallel to No 5 under the windows on each side of the door.
const cycles: [number, number, number, string][] = [
  [-5.52, 0.865, 1.675, '#9caaa9'],
  [-4.519, 1.287, -1.677, '#254144'],
  [-3.594, 0.87, -1.448, '#45464a'],
  [-2.539, 1.279, 1.429, '#758890'],
  [-1.649, 0.836, 1.752, '#242932'],
  [0.246, 0.508, -1.477, '#923932'],
  [6.663, 0.436, 1.528, '#313b40'],
]

function signboard(k: Kit) {
  // https://luisbarbershop.co.uk/ — the neighbouring shop at 5a.
  const white = '#eeece2',
    red = '#a2312f',
    ink = '#25262c'
  for (const side of [0, Math.PI]) {
    k.at(0, 0, 0, side, () => {
      k.box(0, 0.56, 0.126, 0.59, 0.84, 0.031, white, -0.223)
      for (const s of [-1, 1]) k.box(s * 0.304, 0.491, 0.141, 0.027, 1.014, 0.036, 'metal:#ceccb9', -0.223)
      k.sign(0, 0.828, 0.104, 0.511, 0.152, 'LUI’S', white, ink, 0, { height: 0.82, border: false })
      k.sign(0, 0.686, 0.134, 0.519, 0.091, 'BARBERSHOP', white, ink, 0, { border: false })
      for (let i = 0; i < 7; i++) {
        const y = 0.593 - i * 0.057
        k.box(
          0,
          y,
          0.143 + (0.56 - y) * 0.227,
          i % 2 ? 0.313 : 0.437,
          0.018,
          0.008,
          i === 3 ? red : ink,
          -0.223
        )
      }
    })
  }
}

export function pembrokeStreet(k: Kit) {
  k.at(terraceCentre[0], 0.037, terraceCentre[1], yaw, () => {
    const iron = 'metal:#26292b',
      grey = 'metal:#90928f'
    for (const y of [0.166, 0.911]) {
      k.box((railLeft + railRight) / 2, y, railZ, railRight - railLeft, 0.042, 0.049, iron)
      for (const x of [railLeft, railRight]) k.box(x, y, railZ / 2, 0.041, 0.037, railZ, iron)
    }
    for (let i = 0; i <= 32; i++) {
      const x = railLeft + ((railRight - railLeft) * i) / 32
      k.cyl(x, 0.511, railZ, 0.013, 0.014, 1.022, iron, 6)
      k.cyl(x, 1.055, railZ, 0.003, 0.033, 0.117, iron, 5)
    }
    for (const [x, z, angle, color] of cycles) k.at(x, 0, z, angle, () => bicycle(k, color, false))
    k.at(lamp[0], 0, lamp[1], 0, () => {
      k.cyl(0, 2.551, 0, 0.041, 0.078, 5.102, grey)
      k.cyl(0, 0.47, 0, 0.095, 0.113, 0.94, 'metal:#585d5c')
      k.box(0, 2.812, -0.09, 0.628, 0.411, 0.049, 'metal:#7d7e7a')
      k.rod(0, 5.052, 0, 0, 5.185, 0.377, 0.049, grey)
      k.ball(0, 5.196, 0.58, 0.214, 0.106, 0.406, grey)
      k.ball(0, 5.147, 0.63, 0.179, 0.094, 0.337, 'light:#e4e1c7')
    })
    k.at(board[0], 0, board[1], boardYaw, () => signboard(k))
  })
}

// Keep the clear path between the cycles and the kerb-side lamp.
function footprints() {
  const result: { pos: Vec2; r: number; h: number }[] = []
  function add([x, z]: Vec2, r: number, h: number) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    result.push({ pos: [terraceCentre[0] + x * c + z * s, terraceCentre[1] - x * s + z * c], r, h })
  }
  for (let i = 0; i <= 12; i++) add([railLeft + ((railRight - railLeft) * i) / 12, railZ], 0.096, 1.152)
  for (const [x, z, angle] of cycles)
    for (const t of [-0.638, -0.319, 0, 0.319, 0.638])
      add([x + t * Math.sin(angle), z + t * Math.cos(angle)], 0.225, 1.139)
  add(lamp, 0.116, 5.34)
  for (const x of [-0.145, 0.145])
    add([board[0] + x * Math.cos(boardYaw), board[1] - x * Math.sin(boardYaw)], 0.273, 1.041)
  return result
}
export const pembrokeStreetFurniture = footprints()
