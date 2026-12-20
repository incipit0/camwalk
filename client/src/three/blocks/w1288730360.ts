import type { BuildingDetail } from './types'
import { nameplate } from '../Wayfinding'

// MarketPhoto supplies the Market Hill front. This is the return along Rose
// Crescent and its chamfered entrance, per the two street-level views:
// https://unsplash.com/photos/R5P1haqb7YU
// https://www.thefork.co.uk/restaurant/franco-manca-cambridge-r802667
const ink = '#27302d',
  brass = 'metal:#b6965a',
  white = '#f4ece1',
  red = '#b12522'
export default {
  id: 'w1288730360',
  name: 'Franco Manca · 15 Market Hill',
  view: [102.52, -199.47, 105.89, -201.68, 3.15],
  facade(k, { w, h, x, z, yaw }) {
    if (x > 110 || Math.sin(yaw) > -0.25 || z < -204.5) return false
    const corner = w < 3,
      n = corner ? 1 : 4
    k.box(0, h / 2, 0.019, w + 0.025, h, 0.042, 'stock:#edcc9f')
    k.box(0, 2.99, 0.161, w + 0.084, 0.809, 0.338, ink)
    for (const y of [2.544, 2.647, 3.327, 3.462]) k.box(0, y, 0.161, w + 0.071, 0.062, 0.439, ink)
    k.sign(
      0,
      2.995,
      0.334,
      corner ? 1.78 : 3.181,
      corner ? 0.256 : 0.402,
      corner ? 'SOURDOUGH PIZZA' : 'FRANCO MANCA',
      ink,
      white,
      0,
      { tracking: 0.133, height: 0.592 }
    )
    for (let i = 0; i < n; i++) {
      const pitch = w / n,
        u = pitch * (i + 0.5 - n / 2)
      for (let y = 4.944; y < h - 0.959; y += 2.974) {
        k.box(u, y, 0.046, 1.076, 1.862, 0.072, white)
        k.box(u, y, 0.091, 0.956, 1.727, 0.032, 'glass:#625d5b')
        for (const a of [-1, 1]) k.box(u + a * 0.169, y, 0.127, 0.031, 1.73, 0.043, white)
        for (const a of [-1, 0, 1]) k.box(u, y + a * 0.436, 0.132, 0.985, 0.038, 0.043, white)
        k.box(u, y - 0.954, 0.091, 1.233, 0.095, 0.238, 'stone:#cfb995')
      }
      k.box(u, 1.285, 0.089, pitch - 0.092, 2.57, 0.131, 'cafeWindow:#c9b98e')
      for (const s of [-1, 1]) {
        k.box(u + s * (pitch / 2 - 0.073), 1.284, 0.128, 0.144, 2.568, 0.244, 'stone:#e7cca6')
        k.box(u + s * 0.336, 1.365, 0.191, 0.044, 2.034, 0.074, white)
      }
      for (const y of [0.377, 1.113, 1.725, 2.128]) k.box(u, y, 0.192, pitch - 0.232, 0.051, 0.062, white)
      if (!corner) {
        // Rose Crescent rises towards the north bay. Keep the hinge under
        // the fascia and flatten the canvas enough to walk below the rail.
        k.box(u, 2.464, 0.781, pitch - 0.121, 0.062, 1.223, red, 0.155)
        for (const s of [-1, 1]) {
          const arm = u + s * (pitch / 2 - 0.116)
          k.rod(arm, 2.342, 0.227, arm, 2.359, 1.388, 0.022, ink)
        }
        k.box(u, 2.358, 1.385, pitch - 0.121, 0.089, 0.053, red)
      }
    }
    if (!corner) {
      k.box(-1.64, 3.98, 0.663, 0.068, 0.728, 1.039, ink)
      k.box(-1.64, 4.393, 0.633, 0.067, 0.047, 1.145, brass)
      for (const s of [-1, 1])
        for (const [i, line] of ['FRANCO', 'MANCA'].entries())
          k.sign(-1.64 + s * 0.037, 4.11 - i * 0.272, 0.671, 0.957, 0.242, line, ink, white, (s * Math.PI) / 2)
    }
    return true
  },
  extra(k) {
    nameplate(k, [104.18, -205.96], [107.49, -197.65], 8.061, 3.871, 0.189, 1.415, 0.211, 'ROSE CRESCENT', true)
  },
} satisfies BuildingDetail
