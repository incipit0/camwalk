import type { BuildingDetail } from './types'
import { front, upper, soot, display, fascia, door, cream } from '../GreenSouth'

// https://www.40greenstreet.com/
// https://www.sophie-green.com/retailers
// https://capturingcambridge.org/centre/green-street/40-41-green-street/
export default {
  id: 'w1288648575',
  name: '40 Green Street',
  aliases: ['40 Green St', 'Forty Green Street'],
  view: [153.28, -323.79, 156.28, -318.86, 3.18],
  wall: soot,

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.334, 0.049, 0.318])
    const paint = '#373943',
      frame = '#5a5540',
      room = 'shopWindow:#d3a576'
    k.box(0, 1.717, 0.02, w, 3.409, 0.055, 'plaster:#efebe3')
    k.box(-2.581, 1.351, 0.081, 1.451, 2.69, 0.082, '#6c9988')
    for (const s of [-1, 1]) {
      const x = -2.581 + s * 0.304
      k.box(-2.581 + s * 0.654, 1.347, 0.143, 0.121, 2.69, 0.164, '#5e847a')
      for (const y of [0.581, 1.673]) {
        k.box(x, y, 0.133, 0.458, 0.9, 0.039, '#4c7567')
        k.box(x, y, 0.154, 0.385, 0.817, 0.043, '#739b8a')
      }
    }
    k.box(-2.581, 1.091, 0.17, 0.346, 0.067, 0.053, '#383339')
    k.box(-2.581, 2.451, 0.13, 1.161, 0.24, 0.033, 'glass:#625d55')
    k.ball(-2.047, 0.951, 0.195, 0.04, 0.04, 0.057, 'metal:#caaa74')
    door(k, 2.504, 1.405, paint, room, 1)
    fascia(k, 0, w - 0.289, paint)
    k.sign(0.02, 3.016, 0.278, 4.083, 0.46, '40 GREEN STREET', 'transparent', '#f3cd73', 0, {
      border: false,
      font: 'Georgia',
      weight: 700,
      tracking: 0.046,
      raised: true,
    })
    display(k, 0, 3.711, frame, room, 0.339)
    k.box(0, 2.163, 0.162, 3.66, 0.063, 0.07, frame)
    for (let j = 0; j < 18; j++) {
      const x = (j - 8.5) * 0.193
      for (const y of [0.445, 2.043]) k.box(x, y, 0.122, 0.193, 0.152, 0.029, j % 2 ? paint : cream)
    }
    for (let j = 0; j < 11; j++) {
      const x = (j - 5) * 0.263
      const y = 1.693 + 0.121 * Math.cos(j * 0.563)
      k.tri(
        [x - 0.121, y, 0.185],
        [x, y - 0.242, 0.185],
        [x + 0.121, y, 0.185],
        ['#ab533e', '#dfb768', '#427777'][j % 3]
      )
    }
    k.sign(0, 1.216, 0.19, 2.156, 0.173, 'Homeware • Gifts • Jewellery', 'transparent', '#eac785', 0, {
      border: false,
      font: 'Georgia',
      weight: 500,
    })
    return true
  },
} satisfies BuildingDetail
