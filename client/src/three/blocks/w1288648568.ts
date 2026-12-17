import type { BuildingDetail } from './types'
import { front, upper, soot, blade, display, door, fascia } from '../GreenSouth'

// https://capturingcambridge.org/centre/green-street/32-green-street/
// https://www.geograph.org.uk/photo/4983651
export default {
  id: 'w1288648568',
  name: 'TK Maxx Green Street entrance',
  aliases: ['32 Green Street', 'TK Maxx Green Street'],
  view: [118.31, -302.75, 121.31, -297.82, 3.36],
  wall: soot,

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.226, 0.226])
    const red = '#af1727',
      frame = 'metal:#736c63',
      room = 'retailWindow:#dbccc9'
    display(k, 1.041, w - 2.08, frame, room, 0.177)
    door(k, -w / 2 + 1.04, 2.08, frame, room)
    fascia(k, 0, w, red)
    k.sign(0, 3.016, 0.277, 2.118, 0.489, 'TKmaxx', 'transparent', '#fff8ef', 0, {
      border: false,
      raised: true,
      font: 'Arial',
      weight: 800,
      tracking: -0.075,
      height: 1.02,
    })
    blade(k, w / 2 - 0.148, 3.697, red, 'TKmaxx')
    for (const s of [-1, 1]) {
      const x = 1.047 + s * 0.621
      const radius = s < 0 ? 0.358 : 0.493
      k.cyl(x, 1.572, 0.095, radius, radius, 0.016, red, 28, Math.PI / 2)
      k.cyl(x, 1.572, 0.105, radius * 0.885, radius * 0.885, 0.008, '#eed3c3', 28, Math.PI / 2)
      k.cyl(x, 1.572, 0.112, radius * 0.863, radius * 0.863, 0.008, red, 28, Math.PI / 2)
      k.sign(x, 1.572, 0.121, 0.61, 0.235, s < 0 ? 'TKmaxx' : 'small prices', 'transparent', '#fff8ef', 0, {
        border: false,
        font: 'Arial',
        weight: 800,
        tracking: -0.076,
      })
    }
    return true
  },
} satisfies BuildingDetail
