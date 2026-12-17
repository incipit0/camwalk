import type { BuildingDetail } from './types'
import { front, upper, fascia, blade, door, display, sans } from '../GreenSouth'

// https://www.tagvenue.com/venues/cambridge/58252/bill-s-cambridge-restaurant
// https://www.opentable.com/r/bills-restaurant-and-bar-cambridge
export default {
  id: 'w1288648591',
  name: 'Bill’s',
  aliases: ["Bill's", 'Bill’s Cambridge', '34 Green Street', '35 Green Street', '34–35 Green Street'],
  view: [123.92, -306.2, 126.92, -301.27, 3.08],
  wall: 'stock:#cebc9a',

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.263, 0.226], 'stock:#cebc9a')
    const green = '#355648',
      frame = '#6f8d7b',
      gold = '#edd583',
      room = 'restaurantWindow:#e0b184'
    fascia(k, 0, w, green)
    k.sign(-2.118, 3.013, 0.276, 1.638, 0.532, 'Bill’s', 'transparent', gold, 0, {
      border: false,
      weight: 500,
      font: 'Georgia',
      height: 0.997,
      raised: true,
    })
    k.sign(0.941, 3, 0.276, 3.438, 0.147, '• CAFÉ • RESTAURANT • BAR •', 'transparent', gold, 0, sans)
    k.sign(3.49, 3, 0.276, 0.71, 0.141, 'Nº 34–35', 'transparent', gold, 0, sans)
    door(k, 0.56, 1.571, frame, room)
    display(k, (-w / 2 - 0.222) / 2, w / 2 - 0.222, frame, room, 0.386)
    display(k, (w / 2 + 1.347) / 2, w / 2 - 1.347, frame, room, 0.386)
    for (const x of [-2.953, -2.064, -1.179, 1.773]) k.box(x, 1.545, 0.137, 0.081, 2.244, 0.083, frame)
    // The orange valance seen from the pavement has a scalloped lower
    // edge. Small bulbs hang from the underside facing the dining room.
    k.box(0, 2.698, 0.535, w - 0.213, 0.074, 0.981, '#dc601f', 0.303)
    k.box(0, 2.441, 0.99, w - 0.213, 0.248, 0.049, '#ec6b22')
    const count = 36
    for (let i = 0; i < count; i++) {
      const x = (w - 0.213) * ((i + 0.5) / count - 0.5)
      k.cyl(x, 2.346, 0.985, 0.113, 0.113, 0.046, '#ec6b22', 12, Math.PI / 2)
      if (i % 2 === 0) k.ball(x, 2.28, 0.942, 0.031, 0.042, 0.031, '!#ffd68e')
    }
    blade(k, 0.07, 4.021, green, 'Bill’s', gold)
    // Cut-stone urn silhouetted in the broad right-hand display.
    const urn = 2.959
    k.box(urn, 0.458, 0.158, 0.384, 0.094, 0.122, 'portland:#bdac8a')
    k.box(urn, 0.554, 0.158, 0.154, 0.161, 0.082, 'portland:#ddc7ac')
    k.ball(urn, 0.781, 0.154, 0.326, 0.188, 0.067, 'portland:#e6d6b6')
    k.box(urn, 0.89, 0.158, 0.688, 0.086, 0.148, 'portland:#caba9a')
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        x = urn + 0.39 * Math.cos(a),
        y = 1.27 + 0.211 * Math.sin(a)
      k.rod(urn, 0.905, 0.179, x, y, 0.179, 0.013, '#45502e')
      k.ball(x, y, 0.179, 0.097, 0.143, 0.059, j % 2 ? '#465834' : '#758249')
    }
    return true
  },
} satisfies BuildingDetail
