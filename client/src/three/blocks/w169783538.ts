import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// South boathouse facing the University Centre on Granta Place.
// https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf
const timber = '#524430',
  frame = '#45545a',
  paint = '#30465a'
// The appraisal shows a blue noticeboard on the north brickwork.
// Use a punt and crossed paddles in place of the illegible notices.
function notices(k: Kit) {
  const cream = '#f6eed3',
    ochre = '#efbb64'
  k.box(0, 1.052, 0.067, 3.376, 1.58, 0.117, '#4d392a')
  k.box(0, 1.052, 0.137, 3.205, 1.428, 0.048, paint)
  k.box(0, 1.883, 0.123, 3.521, 0.086, 0.224, timber)
  k.sign(0, 1.513, 0.174, 2.93, 0.324, 'SCUDAMORE’S', paint, cream, 0, {
    tracking: 0.098,
    border: false,
  })
  for (const side of [-1, 1]) {
    k.box(0.74 * side, 0.884, 0.166, 1.316, 0.777, 0.02, cream)
    k.box(0.74 * side, 0.884, 0.184, 1.25, 0.702, 0.024, side < 0 ? '#34707e' : '#425b70')
    // Blades and shafts painted on the right panel.
    const a = -side * 0.598
    k.box(0.74, 0.884, 0.206, 0.842, 0.027, 0.013, cream, 0, 0, a)
    k.box(0.74 + side * 0.31, 0.673, 0.212, 0.248, 0.103, 0.014, ochre, 0, 0, a)
  }
  k.cyl(-1.061, 1.066, 0.207, 0.094, 0.094, 0.014, ochre, 12, Math.PI / 2)
  k.box(-0.55, 0.955, 0.204, 0.585, 0.021, 0.013, cream, 0, 0, 0.944)
  k.box(-0.74, 0.853, 0.209, 1.003, 0.069, 0.015, cream)
  k.box(-0.74, 0.798, 0.209, 0.909, 0.048, 0.015, cream)
  k.box(-0.74, 0.701, 0.209, 1.019, 0.024, 0.015, '#9bc9cd')
  k.box(-0.81, 0.623, 0.209, 0.628, 0.024, 0.015, '#9bc9cd')
}

export default {
  id: 'w169783538',
  name: 'Scudamore’s Punting Company',
  view: [-92.3, 305.8, -91.883, 323.545, 1.69],
  wall: 'brick:#b78b76',
  roof: 'slate:#836455',
  eaves: 3.134,
  facade(k, { w, yaw }) {
    const lane = Math.sin(yaw) > 0.77 && w > 18
    const river = Math.sin(yaw) < -0.77 && w > 18
    const north = w < 10 && Math.cos(yaw) < 0
    const n = lane ? 7 : w < 10 ? 2 : 6
    // The corner by the river path is 1.2 m below the doors. Carry
    // the brickwork down the two returns without bending the roof.
    const drop = k.scope === 'building' ? 0 : north || river ? 1.38 : 0.088
    k.box(0, 0.274 - drop / 2, 0.036, w, 0.552 + drop, 0.089, 'brick:#946953')
    k.box(0, 3.136, 0.114, w, 0.197, 0.387, timber)
    k.box(0, 3.067, 0.291, w, 0.101, 0.092, 'metal:#393c3a')
    if (north) {
      notices(k)
      return true
    }
    if (lane) {
      // Dark horizontal boarding above a low brick dado.
      for (let j = 0; j < 16; j++)
        k.box(0, 0.622 + 0.155 * j, 0.036, w, 0.149, 0.076, j % 3 ? '#544737' : '#4e4236')
    }
    for (let i = 0; i < n; i++) {
      // The ground under the first waterside bay still climbs
      // sharply. Start the doors on the level part of the next bay.
      const offset = river && i === 1 ? 0.431 : 0
      const u = w * ((i + 0.5) / n - 0.5) + offset,
        width = w / n - 0.486 - 2 * offset
      const door = lane ? i === n - 1 : !river || i !== 0
      const base = !door ? 1.166 : lane ? 0.233 : 0.12
      k.box(u, (2.641 + base) / 2, 0.064, width, 2.641 - base, 0.096, frame)
      k.box(u, (2.563 + base) / 2, 0.124, width - 0.194, 2.451 - base, 0.044, door ? paint : 'glass:#424644')
      if (door) {
        // Stone sole flush with the timber, including the uphill
        // street jamb where the pavement rises across the opening.
        const below = k.scope === 'building' ? 0 : -0.15
        k.box(u, (base + below) / 2, 0.107, width, base - below, 0.183, 'stone:#87776b')
        for (let j = -4; j <= 4; j++) k.box(u + width * j * 0.096, 1.398, 0.146, 0.022, 2.144, 0.032, frame)
        k.box(u, 1.413, 0.168, width - 0.267, 0.089, 0.068, frame)
        k.box(u, 1.4, 0.154, 0.03, 2.171, 0.033, '#222c32')
        for (const side of [-1, 1]) {
          k.box(u + side * 0.088, 1.139, 0.174, 0.057, 0.233, 0.047, 'metal:#93826a')
          for (const h of [0.638, 2.139])
            k.box(u + side * (width / 2 - 0.26), h, 0.168, 0.442, 0.054, 0.04, 'metal:#373a39')
        }
      } else {
        for (const j of [-1, 0, 1]) k.box(u + (width * j) / 4, 1.878, 0.154, 0.049, 1.322, 0.065, timber)
        k.box(u, 2.017, 0.164, width, 0.058, 0.057, timber)
        k.box(u, 1.098, 0.106, width + 0.182, 0.124, 0.248, timber)
      }
    }
    if (lane)
      k.sign(-w * 0.234, 2.829, 0.152, 3.856, 0.314, 'SCUDAMORE’S', paint, '#f6eed3', 0, {
        tracking: 0.114,
        border: false,
      })
    return true
  },
} satisfies BuildingDetail
