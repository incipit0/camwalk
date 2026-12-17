import type { BuildingDetail } from './types'
import { sedgwickCourt } from '../Sedgwick'

// The laboratory return, viewed from Downing Place.
// https://www.greatercambridgeplanning.org/media/ambp0xt2/downing-place.pdf#page=1
export default {
  id: 'w40900608',
  name: 'Sedgwick Building',
  view: [351.93, 105.16, 340.97, 109.13, 6.37],
  wall: 'stock:#be907d',
  extra(k, _, h) {
    sedgwickCourt(k, h)
  },
  facade(k, { x, z, w, h, yaw }) {
    // Omit generic windows on the courtyard portal and stair turret.
    if (x > 300 && x < 324 && z > 101 && z < 115 && Math.cos(yaw) > -0.55) return true
    if (x < 334 || z > 121 || w < 35) return false
    const stone = 'portland:#d4bf9f',
      brick = 'brick:#d8a492',
      iron = 'metal:#393b37'
    k.box(0, h / 2, 0.012, w, h, 0.058, brick)
    k.box(0, 0.37, 0.068, w, 0.733, 0.179, 'brick:#ac8066')
    for (const y of [4.664, 9.723, 14.585, h - 0.211]) k.box(0, y, 0.095, w, 0.137, 0.203, stone)
    for (let i = 0; i < 11; i++) {
      const u = w * ((i + 0.5) / 11 - 0.5)
      for (let j = 0; j < 3; j++) {
        const y = [2.241, 7.227, 12.291][j],
          tall = j === 0 ? 2.445 : 3.244
        k.box(u, y, 0.071, 1.845, tall, 0.093, 'glass:#5c6263')
        k.box(u, y - tall / 2, 0.164, 2.155, 0.157, 0.321, stone)
        for (const s of [-1, 1]) k.box(u + s * 0.984, y, 0.132, 0.136, tall, 0.189, stone)
        for (const r of [-1, 0, 1]) {
          k.box(u + r * 0.455, y, 0.15, r === 0 ? 0.102 : 0.029, tall, 0.081, r === 0 ? stone : iron)
          k.box(u, y + (r * tall) / 4, 0.149, 1.834, 0.034, 0.077, iron)
        }
        if (j > 0) {
          k.box(u, y + 0.496, 0.168, 1.936, 0.104, 0.142, stone)
          k.box(u, y + tall / 2, 0.142, 2.146, 0.142, 0.185, stone)
        } else {
          const top = y + tall / 2
          for (let m = 0; m < 17; m++) {
            const angle = (Math.PI * (m + 0.5)) / 17
            const pt = (a: number): [number, number, number] => [
              u + 0.928 * Math.cos(a),
              top + 0.928 * Math.sin(a),
              0.122,
            ]
            k.tri([u, top, 0.122], pt((m * Math.PI) / 17), pt(((m + 1) * Math.PI) / 17), 'glass:#505755')
            k.box(
              u + 1.023 * Math.cos(angle),
              top + 1.023 * Math.sin(angle),
              0.146,
              0.224,
              0.196,
              0.221,
              m % 2 ? stone : 'brick:#ee8a70',
              0,
              0,
              angle
            )
          }
          k.box(u, top, 0.145, 1.875, 0.071, 0.124, iron)
        }
      }
      if (i % 3 === 0) k.cyl(u - 1.676, h / 2, 0.216, 0.068, 0.068, h, iron)
    }
    return true
  },
} satisfies BuildingDetail
