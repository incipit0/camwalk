import type { BuildingDetail } from './types'

// Blue panelled doorway immediately south of Giles & Co.
// https://www.greatercambridgeplanning.org/media/vw2pqmb1/trinity-street.pdf
export default {
  id: 'w1099847938',
  name: '3 Trinity Street',
  view: [30.76, -191.18, 35.06, -190.02, 2.042],
  wall: 'brick:#c99573',
  eaves: 9.79,
  facade(k, { w, yaw }) {
    if (Math.sin(yaw) > -0.8) return false
    const navy = '#14224a',
      iron = 'metal:#282930'
    const x = -w / 2 + 1.19
    k.box(x, 1.344, 0.062, 1.203, 2.697, 0.127, navy)
    for (const s of [-1, 1]) {
      for (const y of [0.47, 1.334, 2.212]) {
        k.box(x + s * 0.247, y, 0.132, 0.415, 0.724, 0.063, '#213469')
        k.box(x + s * 0.247, y, 0.172, 0.373, 0.678, 0.021, '#0e203f')
        k.box(x + s * 0.247, y, 0.183, 0.312, 0.625, 0.018, '#1d3158')
      }
      k.box(x + s * 0.629, 1.32, 0.116, 0.073, 2.678, 0.242, navy)
      k.box(x + s * 0.68, 1.362, 0.113, 0.066, 2.72, 0.282, 'brick:#c0846a')
      for (const y of [0.113, 0.255, 2.591, 2.668]) k.box(x + s * 0.626, y, 0.143, 0.104, 0.058, 0.236, navy)
      for (const y of [4.748, 7.846]) {
        const p = w * 0.23 * s
        k.box(p, y, 0.062, 1.28, 2.217, 0.111, 'sash:#ece5d8')
        k.box(p, y - 1.109, 0.112, 1.474, 0.106, 0.237, 'stone:#bcad98')
      }
    }
    k.sign(x + 0.845, 1.608, 0.064, 0.193, 0.236, '3', '#fffdeb', '#25212a')
    k.cyl(w * 0.448, 4.939, 0.11, 0.062, 0.076, 9.995, iron)
    k.box(x, 0.056, 0.143, 1.36, 0.095, 0.378, 'stone:#bcad9a')
    k.box(x, 0.958, 0.154, 0.345, 0.092, 0.059, 'metal:#b09563')
    k.box(x, 0.966, 0.187, 0.299, 0.032, 0.015, '#453525')
    k.ball(x + 0.497, 1.212, 0.214, 0.048, 0.055, 0.056, 'metal:#be9e62')
    for (let i = -6; i <= 6; i++)
      k.box(
        x + i * 0.111,
        2.864,
        0.082,
        0.106,
        0.328,
        0.153,
        i % 3 ? 'brick:#cc9375' : 'brick:#ae7654',
        0,
        0,
        -i * 0.018
      )
    k.box(x, 2.697, 0.153, 1.389, 0.064, 0.199, navy)
    k.box(w * 0.223, 1.716, 0.065, 1.576, 1.847, 0.121, 'sash:#dad0c3')
    k.box(w * 0.223, 0.784, 0.111, 1.686, 0.134, 0.232, 'stone:#bfab98')
    return true
  },
} satisfies BuildingDetail
