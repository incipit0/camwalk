import type { BuildingDetail } from './types'
import { front, upper, soot, fascia, blade, door, display, iron, sans } from '../GreenSouth'

// https://www.geograph.org.uk/photo/7725454
// https://knoops.com/uk/pages/store-locations/cambridge-1
// The entrance spans the chamfer at the lane, the Georgian windows face north.
export default {
  id: 'w1288648592',
  name: 'Knoops',
  aliases: ['28 Green Street', 'Knoops Cambridge'],
  view: [97.93, -289.34, 101.51, -285.72, 3.09],
  wall: soot,
  shell(b) {
    return { ...b, points: [...b.points.slice(0, 4), [101.081, -285.451], [100.397, -283.262], b.points[5]] }
  },
  facade(k, face) {
    const { w } = face
    const black = '#212026',
      room = 'cafeWindow:#ffcf95'
    if (front(face)) {
      upper(k, face, [-0.119, 0.269])
      fascia(k, 0.592, w - 1.14, black, 'KNOOPS')
      display(k, 0.592, w - 1.18, black, room, 0.574)
      const shelf = '#b18965'
      for (const x of [-0.372, 1.548]) {
        k.box(x, 0.726, 0.131, 1.731, 0.092, 0.092, shelf)
        k.box(x, 2.463, 0.125, 1.717, 0.039, 0.082, '!#ffe094')
        for (let j = 0; j < 8; j++) {
          const u = x + (j - 3.5) * 0.179
          k.box(u, 0.916, 0.139, 0.156, 0.283, 0.085, j % 2 ? black : '#dbcebb')
          k.box(u, 0.978, 0.184, 0.091, 0.043, 0.009, j % 2 ? '#ded7b9' : black)
        }
      }
      for (const [j, title] of ['Milkshakes', 'Coffees'].entries())
        k.sign(-0.372 + 1.92 * j, 2.151, 0.159, 1.153, 0.132, title, 'transparent', '#f8e9cd', 0, sans)
      k.box(0.592, 1.611, 0.131, 0.061, 2.07, 0.071, black)
      k.box(-w / 2 + 0.59, 1.656, 0.078, 1.156, 3.291, 0.108, 'plaster:#e9dfd5')
      k.box(-w / 2 + 0.59, 1.222, 0.152, 0.914, 2.405, 0.058, black)
      k.sign(-w / 2 + 0.59, 1.768, 0.192, 0.291, 0.139, '28A', 'transparent', '#c9b999', 0, sans)
      blade(k, -w / 2 + 1.396, 3.864, black, 'KNOOPS')
      k.rod(-w / 2 + 1.308, 2.744, 0.103, -w / 2 + 1.308, 2.744, 0.695, 0.029, iron)
      k.cyl(-w / 2 + 1.308, 2.744, 0.698, 0.268, 0.268, 0.069, '#efeee7', 32, 0, 0, Math.PI / 2)
      for (const s of [-1, 1])
        k.sign(
          -w / 2 + 1.308 + s * 0.04,
          2.744,
          0.698,
          0.238,
          0.305,
          'K',
          'transparent',
          black,
          (s * Math.PI) / 2,
          sans
        )
    } else if (w < 2.4 && face.x < 101) {
      door(k, 0, w, black, room)
      fascia(k, 0, w, black, '28')
    } else if (Math.sin(face.yaw) < -0.8 && w > 10) {
      const x = -w / 2 + 1.574
      fascia(k, x, 3.15, black)
      display(k, x, 3.15, black, room, 0.57)
      for (const s of [-1, 1]) k.box(x + s * 0.581, 1.645, 0.158, 0.055, 2.131, 0.077, black)
      k.cyl(x + 1.669, face.h / 2, 0.119, 0.058, 0.058, face.h, iron)
    } else return false
    return true
  },
} satisfies BuildingDetail
