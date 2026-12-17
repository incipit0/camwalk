import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { ivory, lead, rainPipe, sans, sash, terrace } from '../AndrewWest'

// https://historicengland.org.uk/listing/the-list/list-entry/1068665
// https://www.geograph.org.uk/photo/7481457 (2024, No. 6 empty at the time)
// https://www.clampoptometrists.com/contact-us
// https://www.rudyspizza.co.uk/location/cambridge/
// Both rendered houses share one mapped roof. Shop widths are inferred
// from the first-floor sashes. Display furnishings are illustrative.
function pizza(k: Kit, w: number) {
  // Cream joinery and long transom above the orange pendant lights.
  const paint = '#f7eee2',
    ink = '#2a2827',
    gold = 'metal:#a0794b'
  const step = (w - 1.447) / 4
  k.box(0, 1.469, 0.071, w - 0.107, 2.843, 0.069, 'restaurantWindow:#d9bba1')
  k.box(0, 3.147, 0.149, w, 0.658, 0.305, paint)
  k.box(0, 3.506, 0.188, w, 0.092, 0.448, 'stone:#d8ccbc')
  k.sign(0, 3.232, 0.313, 2.05, 0.448, 'Rudy’s', 'transparent', ink, 0, {
    font: '"Segoe Script", "Brush Script MT", cursive',
    height: 0.962,
    weight: 700,
  })
  k.sign(-0.094, 2.965, 0.315, 1.84, 0.127, 'PIZZA NAPOLETANA', 'transparent', ink, 0, {
    ...sans,
    height: 0.95,
    tracking: 0.214,
  })
  for (const y of [2.318, 2.75, 2.832]) k.box(0, y, 0.178, w, 0.087, 0.217, paint)
  const door = -w / 2 + 0.723
  for (const i of [-1, 0, 1, 2, 3, 4]) {
    const u = i < 0 ? -w / 2 + 0.074 : -w / 2 + 1.379 + i * step
    k.box(u, 1.391, 0.187, i === -1 || i === 4 ? 0.135 : 0.085, 2.756, 0.192, paint)
    if (i === 4) continue
    const x = u + 0.5 * step
    if (i >= 0) {
      k.box(x, 0.252, 0.175, step, 0.479, 0.161, paint)
      k.box(x, 0.491, 0.209, step, 0.067, 0.214, paint)
      k.box(x, 1.34, 0.186, step, 0.047, 0.173, paint)
      k.box(x, 0.816, 0.153, step - 0.232, 0.067, 0.079, '#845439')
      k.cyl(x, 2.029, 0.164, 0.009, 0.009, 0.56, lead, 8)
      k.cyl(x, 1.774, 0.165, 0.067, 0.137, 0.117, gold)
      k.ball(x, 1.733, 0.158, 0.113, 0.099, 0.063, '!#f7a24f')
      k.cyl(x, 0.886, 0.169, 0.209, 0.134, 0.042, ivory)
      k.cyl(x + 0.39, 0.934, 0.164, 0.041, 0.044, 0.182, '#bac3b3')
      k.cyl(x + 0.392, 1.054, 0.161, 0.015, 0.022, 0.065, lead)
      for (const s of [-1, 1]) k.box(x + s * 0.291, 0.642, 0.156, 0.042, 0.276, 0.07, '#543c2b')
    }
  }
  k.box(door, 0.08, 0.195, 1.202, 0.147, 0.37, 'stone:#aa9b85')
  k.box(door, 0.245, 0.163, 1.173, 0.186, 0.085, paint)
  k.rod(door + 0.443, 0.777, 0.249, door + 0.443, 1.299, 0.249, 0.024, gold)
  k.sign(door, 1.672, 0.177, 0.895, 0.241, 'Rudy’s', 'transparent', ivory, 0, { weight: 600, height: 0.836 })
  // Central collection board in front of the display mullion.
  for (const side of [-1, 1]) {
    const x = 0.656 + side * 0.378
    k.box(x, 0.727, 0.351, 0.068, 1.364, 0.07, paint)
    k.box(x, 0.063, 0.395, 0.086, 0.056, 0.253, paint)
  }
  k.box(0.656, 0.792, 0.357, 0.736, 1.137, 0.047, paint)
  k.sign(0.656, 1.139, 0.388, 0.727, 0.352, 'RUDY’S', '#c16633', ivory, 0, { ...sans, height: 0.809 })
  for (const [i, word] of ['CLICK + COLLECT', 'WALK IN', 'ORDER HERE'].entries()) {
    k.sign(0.656, 0.884 - i * 0.133, 0.388, 0.706, 0.111, word, 'transparent', ink, 0, {
      ...sans,
      height: 0.819,
    })
    k.box(0.656, 0.947 - i * 0.133, 0.387, 0.708, 0.016, 0.018, ink)
  }
}

function clamp(k: Kit, w: number) {
  const frame = '#282629',
    gold = '#e7bd57'
  const door = -w / 2 + 0.642,
    display = w - 1.293
  k.box(0, 1.411, 0.067, w - 0.091, 2.8, 0.054, 'retailWindow:#b1aa97')
  k.box(0, 3.087, 0.165, w, 0.646, 0.285, frame)
  k.box(0, 3.457, 0.173, w, 0.127, 0.38, lead)
  k.sign(0, 3.089, 0.325, w - 0.396, 0.532, 'CLAMP OPTOMETRISTS', 'transparent', ivory, 0, {
    ...sans,
    tracking: 0.068,
    weight: 500,
  })
  k.box(0.605, 0.337, 0.199, display, 0.646, 0.224, frame)
  for (const y of [0.132, 0.593, 0.666]) k.box(0.605, y, 0.262, display, 0.069, 0.116, lead)
  for (const y of [2.209, 2.763]) k.box(0, y, 0.157, w, 0.099, 0.169, frame)
  for (let i = 0; i <= 3; i++) {
    const u = w / 2 - 0.081 - (i * display) / 3
    k.box(u, 1.381, 0.166, i === 0 || i === 3 ? 0.155 : 0.056, 2.753, 0.198, frame)
    if (i === 3) continue
    const x = u - display / 6
    k.box(x, 2.468, 0.155, display / 3 - 0.106, 0.435, 0.03, gold)
    // Spectacle frames on the amber fanlights and shallow oak shelves.
    for (const row of [0, 1, 2]) {
      const top = row === 2,
        y = top ? 2.468 : 0.932 + 0.475 * row
      if (!top) k.box(x, y - 0.141, 0.176, display / 3 - 0.192, 0.044, 0.116, '#9c7951')
      const tint = top ? frame : row ? '#987341' : lead
      const r = top ? 0.133 : 0.082
      for (const dx of top ? [0] : [-0.358, 0.305]) {
        for (const s of [-1, 1]) {
          const cx = x + dx + 1.38 * r * s
          k.cyl(cx, y, 0.197, r, r, 0.022, tint, 16, Math.PI / 2)
          k.cyl(cx, y, 0.214, r * 0.838, r * 0.838, 0.019, top ? gold : 'glass:#53575a', 16, Math.PI / 2)
        }
        k.box(x + dx, y + 0.02, 0.193, r, 0.024, 0.028, tint)
        if (!top) k.cyl(x + dx, y - 0.069, 0.169, 0.012, 0.019, 0.139, 'metal:#a88156')
      }
    }
  }
  k.box(-w / 2 + 0.07, 1.4, 0.163, 0.12, 2.791, 0.217, frame)
  k.box(door, 0.079, 0.205, 1.175, 0.149, 0.404, 'stone:#8c8176')
  k.rod(door + 0.403, 0.792, 0.224, door + 0.403, 1.356, 0.224, 0.022, 'metal:#ad905f')
  k.sign(door, 1.72, 0.175, 0.852, 0.172, 'CLAMP', 'transparent', ivory, 0, sans)
}

export default {
  id: 'w1039074774',
  name: 'Rudy’s Pizza Napoletana',
  aliases: ['6 St Andrew’s Street', '6 Saint Andrew’s Street', 'Rudy’s', 'Rudy’s Pizza'],
  view: [334.11, -83.07, 328.52, -80.35, 2.88],
  eaves: 9.85,
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < 0.84 || w < 12) return false
    terrace(k, w, h, 'plaster:#f5e9dc')
    const join = -0.079 * w
    const left = join + w / 2,
      right = w / 2 - join
    for (const side of [-1, 1]) {
      const d = side < 0 ? left : right
      for (const f of [0.215, 0.754]) {
        const x = join + side * d * f
        sash(k, x, 4.996, 1.161, 1.888, side < 0 ? 3 : 2)
        sash(k, x, 7.815, 1.161, 1.528, side < 0 ? 3 : 2)
      }
    }
    for (let i = 0; i < 42; i++) k.box(w * ((i + 0.5) / 42 - 0.5), h - 0.712, 0.151, 0.143, 0.145, 0.162, ivory)
    k.at(join - left / 2, 0, 0, 0, () => clamp(k, left - 0.015))
    k.at(join + right / 2, 0, 0, 0, () => pizza(k, right - 0.019))
    rainPipe(k, -w / 2 + 0.095, h)
    return true
  },
} satisfies BuildingDetail
