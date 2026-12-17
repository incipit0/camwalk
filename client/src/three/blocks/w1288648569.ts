import type { BuildingDetail } from './types'
import { front, upper, display, fascia, door, blade, sans } from '../GreenSouth'

// https://www.geograph.org.uk/photo/7414764
// https://images.unsplash.com/photo-1751280429397-4c294843f8dc
// Green Street frontage with red timber window surrounds and pale first floor.
export default {
  id: 'w1288648569',
  name: 'Yori',
  aliases: [
    'Yori Korean BBQ',
    'Yori BBQ',
    'Yori Cambridge',
    '38 Green Street',
    '39 Green Street',
    '38–39 Green Street',
  ],
  view: [145.04, -318.78, 148.04, -313.85, 3.2],
  wall: 'stock:#e1d8c7',

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.391, -0.133, 0.133, 0.391], 'stock:#e1d8c7')
    const ink = '#222625',
      frame = '#683928',
      room = 'restaurantWindow:#e6b98f'
    fascia(k, 0, w, ink, 'YORI')
    k.sign(w / 2 - 1.682, 3.005, 0.273, 2.539, 0.231, 'KOREAN RESTAURANT', 'transparent', '#f9f6ea', 0, sans)
    k.box(0, 1.37, 0.03, w, 2.732, 0.071, ink)
    door(k, w / 2 - 1.372, 2.045, frame, room)
    k.sign(w / 2 - 1.372, 2.517, 0.159, 1.784, 0.239, '어서오세요', '#232021', '#f9eee1', 0, sans)
    for (let j = 0; j < 3; j++) {
      const x = -w / 2 + 0.355 + ((j + 0.5) * (w - 3.094)) / 3
      display(k, x, (w - 3.094) / 3 - 0.228, frame, room, 0.617)
      k.box(x, 1.617, 0.15, 0.067, 2.036, 0.102, frame)
      if (j === 2) {
        const u = x + 0.644
        k.box(u, 1.52, 0.121, 0.608, 0.846, 0.044, ink)
        k.sign(u, 1.815, 0.146, 0.494, 0.145, 'YORI', 'transparent', '#eed5b8', 0, sans)
        for (let i = 0; i < 10; i++)
          k.box(u, 1.202 + i * 0.051, 0.146, 0.47 - (i % 3) * 0.041, 0.012, 0.012, '#e1d6b8')
      }
    }
    blade(k, w / 2 - 0.319, 3.722, '#f7f3ea', 'YORI', ink)
    return true
  },
} satisfies BuildingDetail
