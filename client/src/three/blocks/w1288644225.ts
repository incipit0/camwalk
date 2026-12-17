import { arch, blade, dormer, drain } from '../GreenBend'
import type { BuildingDetail } from './types'

// No 24. The earlier green plaster visible in the council appraisal is now
// indigo. Model the central fanlight, wide paired lights and gold letters
// halfway up the building as in Patricia Niven's exterior photographs.
// https://www.love-cambridge.com/hidden-gems/meet-the-owners/mercado-central-a-taste-of-spain/
// https://www.maidenheadplanning.co.uk/image/20200108-mercado-central-exterior-036-patricia-niven.jpg
const navy = '#232841'
const edge = '#15182a'
const gold = '#ebc988'
const frame = '#847a76'
export default {
  id: 'w1288644225',
  name: 'Mercado Central',
  aliases: ['24 Green Street'],
  view: [76.89, -280.5, 77.52, -274.465, 3.31],
  wall: 'portland:#313652',
  facade(k, { w, h, yaw }) {
    if (Math.cos(yaw) > -0.96) return false
    k.box(0, h / 2, 0.018, w, h, 0.054, 'portland:#303451')
    k.box(0, h - 0.028, 0.099, w, 0.157, 0.263, edge)
    k.box(0, 0.176, 0.078, w, 0.33, 0.145, edge)
    drain(k, -w / 2 + 0.052, h)
    for (const s of [-1, 1]) dormer(k, s * 1.716, h)
    for (const x of [-2.137, 0, 2.137]) {
      const wide = x !== 0
      for (const [y, tall] of [
        [1.668, 2.091],
        [4.96, 1.948],
        [7.996, 1.142],
      ]) {
        if (!wide && y < 3) continue
        const width = wide ? 1.67 : 0.84
        k.box(x, y, 0.039, width + 0.23, tall + 0.206, 0.099, edge)
        k.box(x, y, 0.095, width + 0.106, tall + 0.103, 0.088, frame)
        k.box(x, y, 0.136, width, tall, 0.044, y < 6 ? 'restaurantWindow:#e1934c' : 'glass:#686167')
        k.box(x, y, 0.173, width, 0.048, 0.074, frame)
        if (wide) for (const s of [-1, 1]) k.box(x + s * 0.461, y, 0.169, 0.066, tall, 0.07, frame)
        k.box(x, y - tall / 2 - 0.11, 0.148, width + 0.288, 0.114, 0.279, edge)
        if (wide && y < 6 && y > 4) {
          k.box(x, 3.97, 0.263, 1.572, 0.199, 0.208, navy)
          for (let n = 0; n < 9; n++)
            k.ball(
              x + 0.164 * (n - 4),
              4.083 + 0.051 * Math.sin(n * 2),
              0.312,
              0.164,
              0.1,
              0.128,
              n % 2 ? '#4e5e3c' : '#6c7744'
            )
        }
      }
      k.rod(x, 7.256, 0.112, x, 7.306, 0.527, 0.021, edge)
      k.cyl(x, 7.236, 0.526, 0.051, 0.12, 0.112, edge)
      k.cyl(x, 7.18, 0.526, 0.11, 0.107, 0.013, '!#ffe1ad')
    }
    k.sign(0, 6.621, 0.076, 5.026, 0.702, 'MERCADO CENTRAL', 'transparent', gold, 0, {
      font: 'Arial',
      weight: 700,
      height: 0.604,
      tracking: 0.083,
      raised: true,
    })
    k.box(0, 1.173, 0.087, 1.45, 2.351, 0.149, edge)
    k.box(0, 1.161, 0.164, 1.126, 2.207, 0.068, frame)
    for (const s of [-1, 1]) {
      k.box(s * 0.274, 1.576, 0.201, 0.439, 1.136, 0.028, 'restaurantWindow:#edcca1')
      k.box(s * 0.274, 0.649, 0.201, 0.438, 0.522, 0.033, '#5c5355')
      k.ball(s * 0.086, 0.966, 0.271, 0.043, 0.043, 0.043, 'metal:#bf995e')
    }
    arch(k, 0, 2.273, 0.604, edge, '!#f2bf85', 0.184)
    k.box(0, 0.113, 0.29, 1.311, 0.194, 0.632, 'stone:#938377')
    k.box(0, 0.237, 0.186, 1.246, 0.095, 0.427, 'stone:#c8b39e')
    k.box(0.818, 1.366, 0.198, 0.336, 0.523, 0.148, edge)
    k.box(0.818, 1.366, 0.288, 0.286, 0.452, 0.046, '!#ead9ab')
    for (let i = 0; i < 6; i++) k.box(0.818, 1.282 + i * 0.049, 0.316, 0.196, 0.009, 0.009, '#896d52')
    blade(k, 2.87, 3.361, 0.792, 0.616, 'MERCADO', navy, gold)
    return true
  },
} satisfies BuildingDetail
