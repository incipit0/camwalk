import type { Vec2 } from '../../geo'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The 1894 Cheddars Lane pumping station chimney. The scheduled monument
// description identifies a panelled plinth and a banded octagon with an
// expanded cap. The mapped 53.34 m height sets the top of the coping.
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
const brick = 'stock:#c5a482',
  red = 'brick:#b76b4c'
function centre(points: Vec2[]): Vec2 {
  return points.reduce<Vec2>(([x, z], [u, v]) => [x + u / points.length, z + v / points.length], [0, 0])
}
const model: BuildingDetail = {
  id: 'w115607786',
  name: 'Cheddars Lane chimney',
  aliases: ['Pumping station chimney', 'Museum of Technology chimney'],
  view: [1732.1, -1017.2, 1762.6, -988.3, 21],
  wall: brick,
  roofRise: 0,
  roof: 'metal:#292521',
  shell(f) {
    // The inner core closes the shaft behind the tapered eight-sided skin.
    const [x, z] = centre(f.points)
    return { ...f, points: f.points.map(([u, v]): Vec2 => [x + (u - x) * 0.46, z + (v - z) * 0.46]) }
  },
  facade: () => true,
  extra(k, f, h) {
    const [x, z] = centre(f.points)
    const levels = [
      [0, 1],
      [4.8, 1],
      [4.83, 1.052],
      [5.19, 1.052],
      [5.45, 0.955],
      [h - 3, 0.61],
      [h - 2.88, 0.653],
      [h - 2.63, 0.653],
      [h - 2.5, 0.621],
      [h - 1.06, 0.709],
      [h - 0.89, 0.764],
      [h - 0.35, 0.764],
      [h - 0.32, 0.798],
      [h, 0.798],
      [h, 0.46],
    ]
    f.points.forEach((a, i) => {
      const b = f.points[(i + 1) % f.points.length],
        width = length(a, b)
      const point = ([u, v]: Vec2, y: number, scale: number): [number, number, number] => [
        x + (u - x) * scale,
        y,
        z + (v - z) * scale,
      ]
      for (let j = 1; j < levels.length; j++) {
        const [y, r] = levels[j - 1],
          [top, s] = levels[j],
          finish = j === 1 || j === 5 || j === 9 ? brick : red
        const p = point(a, y, r),
          q = point(b, y, r),
          u = point(a, top, s),
          v = point(b, top, s)
        k.tri(p, q, v, finish, [
          [0, y],
          [width * r, y],
          [width * s, top],
        ])
        k.tri(p, v, u, finish, [
          [0, y],
          [width * s, top],
          [0, top],
        ])
      }
      const u = (a[0] + b[0]) / 2,
        v = (a[1] + b[1]) / 2
      k.at(u, 0, v, yawOf(a, b), () => {
        k.box(0, 2.43, 0.028, width * 0.66, 3.84, 0.099, 'stock:#ae8966')
        k.box(0, 4.348, 0.066, width * 0.75, 0.14, 0.143, red)
      })
      for (let y = 8; y < h - 4; y += 5.5) {
        const s = 0.955 - ((y - 5.45) * 0.345) / (h - 8.45)
        k.at(x + (u - x) * s, y, z + (v - z) * s, yawOf(a, b), () =>
          k.box(0, 0, 0.012, width * s + 0.061, 0.242, 0.095, red)
        )
      }
    })
  },
}
export default model
