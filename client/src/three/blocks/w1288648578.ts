import type { BuildingDetail } from './types'
import { front, upper, soot, display, fascia, blade, cream, iron } from '../GreenSouth'

// https://iolla.com/cambridge
// https://capturingcambridge.org/centre/green-street/36-green-street/
export default {
  id: 'w1288648578',
  name: 'iOLLA',
  aliases: ['36 Green Street', 'IOLLA Cambridge', 'IOLLA Eyewear'],
  view: [130.68, -310.33, 133.68, -305.4, 3.08],
  wall: soot,

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.247, 0.247])
    const ink = '#292931',
      coral = '#e0782c',
      room = 'retailWindow:#bd9369'
    const span = w / 2 - 1.012
    for (const s of [-1, 1]) {
      const x = s * (0.953 + span / 2)
      fascia(k, x, span + 0.086, ink, s < 0 ? 'iOLLA' : 'EYEWEAR')
      display(k, x, span, ink, room, 0.637)
      if (s < 0) {
        k.box(x, 1.447, 0.122, 0.836, 1.183, 0.049, ink)
        for (const [j, text] of ['A BETTER', 'WAY TO BUY', 'EYEWEAR'].entries()) {
          k.sign(x, 1.545 - j * 0.116, 0.151, 0.707, 0.117, text, 'transparent', cream, 0, {
            border: false,
            font: 'Arial',
            height: 0.97,
          })
        }
        k.sign(x, 1.868, 0.151, 0.366, 0.129, 'iOLLA', 'transparent', cream)
      } else {
        // A shallow, illuminated frame display behind the orange glazing bars.
        for (let row = 0; row < 4; row++) {
          const y = 1.002 + row * 0.274
          k.box(x, y, 0.138, 1.726, 0.035, 0.086, '#d5a774')
          k.box(x, y - 0.017, 0.157, 1.618, 0.014, 0.023, '!#f9ba74')
          for (let i = -2; i <= 2; i++) {
            const u = x + i * 0.348
            const frame = ['#493124', ink, '#9f653a'][(row + i + 2) % 3]
            for (const d of [-1, 1]) {
              k.cyl(u + d * 0.067, y + 0.077, 0.142, 0.057, 0.057, 0.025, frame, 12, Math.PI / 2)
              k.cyl(u + d * 0.067, y + 0.077, 0.156, 0.045, 0.045, 0.011, 'glass:#796e5a', 12, Math.PI / 2)
            }
            k.box(u, y + 0.092, 0.151, 0.041, 0.012, 0.016, frame)
          }
        }
      }
      for (const d of [-1, 1]) {
        k.box(x + d * (span / 2 - 0.207), 1.648, 0.242, 0.057, 2.025, 0.056, coral)
        k.box(x, 1.66 + d * 0.84, 0.233, span - 0.122, 0.055, 0.065, coral)
        for (const e of [-1, 1])
          k.cyl(x + d * (span / 2 - 0.207), 1.66 + e * 0.84, 0.279, 0.071, 0.071, 0.041, coral, 14, Math.PI / 2)
      }
    }
    k.box(0, 1.157, 0.053, 1.267, 2.264, 0.086, '#b43c1a')
    k.box(0, 1.254, 0.092, 0.978, 1.655, 0.041, room)
    k.cyl(0, 2.208, 0.048, 0.625, 0.625, 0.078, 'glass:#704538', 24, Math.PI / 2)
    for (let j = 0; j <= 16; j++) {
      const t = (Math.PI * j) / 16
      k.box(
        Math.cos(t) * 0.712,
        2.126 + Math.sin(t) * 0.712,
        0.1,
        0.192,
        0.133,
        0.153,
        j % 2 ? soot : 'stock:#998572',
        0,
        0,
        t
      )
    }
    k.box(0, 2.184, 0.141, 1.261, 0.096, 0.097, '#d75127')
    k.rod(0.453, 0.881, 0.174, 0.453, 1.238, 0.174, 0.021, iron)
    blade(k, 0.113, 3.586, coral, 'iOLLA', cream)
    return true
  },
} satisfies BuildingDetail
