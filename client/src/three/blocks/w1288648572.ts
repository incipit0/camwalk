import type { BuildingDetail } from './types'
import { front, upper, soot, blade, display, door, fascia, brass } from '../GreenSouth'

// https://gb.oska.com/en/shops/
// https://capturingcambridge.org/centre/green-street/29-green-street/
export default {
  id: 'w1288648572',
  name: 'OSKA',
  aliases: ['29 Green Street', 'OSKA Cambridge'],
  view: [104.67, -294.28, 107.67, -289.35, 3.16],
  wall: soot,

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.224, 0.224])
    const navy = '#343842',
      room = 'retailWindow:#e2c5ae'
    fascia(k, 0, w, navy, 'OSKA')
    k.box(0, 2.537, 0.141, w, 0.232, 0.214, navy)
    door(k, 0, 1.46, navy, room)
    for (const side of [-1, 1]) {
      const span = (w - 1.46) / 2
      display(k, side * (0.73 + span / 2), span, navy, room, 0.274)
      k.box(side * (w / 2 - 0.144), 2.411, 0.244, 0.138, 0.064, 0.122, brass)
      // Tailors' forms behind the outer stiles. Leave the doors clear.
      const x = side * 1.463,
        cloth = side < 0 ? '#be9560' : '#7b8c81'
      k.box(x, 0.346, 0.149, 0.395, 0.079, 0.105, brass)
      k.rod(x, 0.359, 0.151, x, 1.907, 0.151, 0.03, '#c8ab82')
      k.cyl(x, 1.934, 0.15, 0.058, 0.075, 0.08, '#c8ab82')
      k.ball(x, 1.688, 0.15, 0.242, 0.138, 0.06, cloth)
      k.box(x, 1.472, 0.146, 0.397, 0.365, 0.115, cloth)
      for (const d of [-1, 1]) {
        k.box(x + d * 0.262, 1.49, 0.148, 0.118, 0.468, 0.12, cloth, 0, 0, 0.235 * d)
        k.box(x + d * 0.079, 1.721, 0.209, 0.065, 0.231, 0.025, '#dbcfb9', 0, 0, -0.57 * d)
        k.box(x + d * 0.1, 0.918, 0.146, 0.159, 0.662, 0.097, '#323436')
      }
      k.box(x, 1.257, 0.146, 0.46, 0.182, 0.127, cloth)
      for (let j = 0; j < 4; j++) k.ball(x, 1.502 - j * 0.089, 0.212, 0.011, 0.011, 0.01, brass)
      k.box(x, 2.347, 0.143, 0.235, 0.035, 0.081, '!#f1cd8f')
    }
    k.sign(0.354, 0.392, 0.201, 0.273, 0.122, '29', 'transparent', '#deb577')
    blade(k, w / 2 - 0.191, 3.612, navy, 'OSKA')
    return true
  },
} satisfies BuildingDetail
