import type { BuildingDetail } from './types'

// South boathouse facing the University Centre on Granta Place.
// https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf
const timber = '#524430',
  frame = '#45545a',
  paint = '#30465a'
export default {
  id: 'w169783538',
  name: 'Scudamore’s Punting Company',
  view: [-92.3, 305.8, -91.883, 323.545, 1.69],
  wall: 'stock:#988367',
  roof: 'slate:#756a61',
  eaves: 3.134,
  facade(k, { w, yaw }) {
    const lane = Math.sin(yaw) > 0.77 && w > 18
    const n = lane ? 7 : w < 10 ? 2 : 6
    k.box(0, 0.274, 0.044, w, 0.552, 0.104, 'brick:#8e7963')
    k.box(0, 3.136, 0.114, w, 0.197, 0.387, timber)
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5),
        width = w / n - 0.486
      const door = i === n - 1 || !lane
      const base = door ? 0.113 : 1.166
      k.box(u, (2.641 + base) / 2, 0.064, width, 2.641 - base, 0.096, frame)
      k.box(u, (2.563 + base) / 2, 0.124, width - 0.194, 2.451 - base, 0.044, door ? paint : 'glass:#424644')
      if (door) {
        for (let j = -4; j <= 4; j++) k.box(u + width * j * 0.096, 1.366, 0.146, 0.022, 2.202, 0.032, frame)
        k.box(u, 1.413, 0.168, width - 0.267, 0.089, 0.068, frame)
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
