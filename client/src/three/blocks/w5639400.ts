import type { BuildingDetail } from './types'
import { ivory, pale, recess, iron, near, forecourt } from './regionalDetails'

// The 15 round-headed bays of the original station building, the stone
// roundels in the spandrels and the oversailing eaves on paired brackets.
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/cambridge-station-175-years-old
// https://www.geograph.org.uk/photo/7651182
const model: BuildingDetail = {
  id: 'w5639400',
  name: 'Cambridge Railway Station',
  view: [1334, 1076, 1359, 1087, 3.73],
  eaves: 7.18,
  roofRise: 0,
  wall: 'stock:#d8c5a3',
  facade(k, { a, w }) {
    if (!near(a, 1366.1, 1060)) return false
    const red = 'metal:#612b2d',
      brick = 'stock:#d4bf97',
      roof = 'slate:#514b49'
    const step = w / 15,
      r = step * 0.424
    const paint = ['#656545', '#7b3032', '#5c6378', '#4c3d28']
    for (let j = -7; j <= 7; j++) {
      const x = j * step
      const door = Math.abs(j) < 2
      const glass = door ? 'glass:#303839' : j > 2 ? 'glass:#737779' : 'glass:#51565b'
      k.box(x, 1.996, 0.043, r * 2, 4.07, 0.07, glass)
      for (let i = 0; i < 16; i++) {
        const t = (i * Math.PI) / 16,
          u = t + Math.PI / 16
        const point = (p: number, h: number, d: number): [number, number, number] => [
          x + h * Math.cos(p),
          4 + h * Math.sin(p),
          d,
        ]
        k.tri([x, 4, 0.073], point(t, r, 0.073), point(u, r, 0.073), glass)
        const p = point(t, r, 0.18),
          q = point(u, r, 0.18),
          s = point(t, r + 0.188, 0.18),
          v = point(u, r + 0.188, 0.18)
        const stone = i % 2 ? ivory : pale
        k.tri(p, s, q, stone)
        k.tri(q, s, v, stone)
        k.rod(...p, ...q, 0.049, iron, 5)
        if (i % 2 === 0) k.rod(x, 4, 0.097, ...point(t, r, 0.097), 0.023, iron, 5)
      }
      for (const s of [-1, 1]) {
        k.box(x + s * (r + 0.079), 2, 0.101, 0.163, 4.07, 0.191, pale)
        k.box(x + s * (r + 0.09), 0.41, 0.132, 0.275, 0.82, 0.262, recess)
        k.box(x + s * (r + 0.079), 3.951, 0.139, 0.283, 0.211, 0.291, ivory)
        k.box(x + s * r * 0.51, 1.902, 0.112, 0.064, 3.913, 0.082, red)
        if (door) {
          k.box(x + s * 0.065, 1.2, 0.109, 0.057, 2.42, 0.067, red)
          k.box(x + s * 0.849, 1.06, 0.178, r - 0.012, 0.049, 0.041, '#c1bda3')
        } else if (j > 1) k.box(x + s * r * 0.5, 2.47, 0.152, r * 0.903, 2.124, 0.076, '#b9b2a0')
      }
      k.box(x, 4.021, 0.13, 2 * r, 0.159, 0.154, iron)
      k.box(x, 3.605, 0.132, 2 * r, 0.215, 0.146, red)
      if (door) k.box(x, 2.571, 0.146, 2 * r, 0.186, 0.124, red)
      else k.box(x, 0.356, 0.129, 2 * r, 0.738, 0.216, 'stone:#afa28e')
      if (j !== 7) {
        const u = x + step / 2
        k.cyl(u, 5.804, 0.082, 0.342, 0.342, 0.162, ivory, 20, Math.PI / 2)
        k.cyl(u, 5.804, 0.179, 0.233, 0.233, 0.048, paint[(j + 7) % 4], 18, Math.PI / 2)
        k.cyl(u, 5.804, 0.224, 0.122, 0.122, 0.047, 'metal:#b09e6b', 9, Math.PI / 2)
      }
      for (let i = -2; i <= 2; i++) k.box(x + i * step * 0.2, 6.794, 0.211, 0.131, 0.336, 0.617, brick)
    }
    k.box(0, 6.721, 0.108, w, 0.14, 0.273, ivory)
    k.box(0, 7.002, 0.171, w + 0.32, 0.175, 0.933, brick)
    k.box(0, 7.217, -2.386, w + 0.571, 0.17, 6.382, roof, 0.045)
    k.box(0, 7.185, 0.71, w + 0.625, 0.14, 0.138, iron)
    k.sign(0, 2.717, 0.291, 2.882, 0.357, 'Cambridge', '#25334a', '#fffdfa', 0, { font: 'Arial', weight: 500 })
    // Hard surface in front of the ticket hall.
    forecourt(k, -w / 2, w / 2, 22)
    return true
  },
}

export default model
